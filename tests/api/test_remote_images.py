"""Fetching pictures named in character cards (step 12.6, ADR-139)."""

import asyncio
import logging
import socket
import ssl
from collections.abc import AsyncIterator, Callable, Sequence
from datetime import timedelta
from pathlib import Path

import httpx2
import pytest
from fastapi.testclient import TestClient

from skriptorium.ai_gateway import ImageCatalog, ModelCatalog
from skriptorium.api import create_app
from skriptorium.api.remote_images import (
    MESSAGES,
    PER_MINUTE,
    FetchedImage,
    Refused,
    RemoteImages,
    default_transport,
    new_client,
    system_resolver,
)
from skriptorium.api.settings import Settings
from skriptorium.storage.images import MAX_IMAGE_BYTES
from tests.api.conftest import (
    ORIGIN,
    PASSWORD,
    FakeBreached,
    FakeClock,
    cheap_hasher,
    fake_image_server,
    set_up_password,
)
from tests.image_samples import jpeg, png, webp_lossy

PUBLIC = "93.184.215.14"
PUBLIC_V6 = "2606:2800:21f:cb07:6820:80da:af6b:8b2c"

Handler = Callable[[httpx2.Request], httpx2.Response]


class FakeNet:
    """Name lookups and a server behind a mock transport; records what went out."""

    def __init__(self, handler: Handler, names: dict[str, list[str]] | None = None) -> None:
        self.handler = handler
        self.names = names if names is not None else {"bilder.example": [PUBLIC]}
        self.lookups: list[str] = []
        self.requests: list[httpx2.Request] = []

    async def resolve(self, host: str) -> Sequence[str]:
        self.lookups.append(host)
        if host not in self.names:
            raise Refused("unbekannt")
        return self.names[host]

    def transport(self) -> httpx2.AsyncBaseTransport:
        return _Transport(self)


class _Bytes(httpx2.AsyncByteStream):
    def __init__(self, data: bytes) -> None:
        self.data = data

    async def __aiter__(self) -> AsyncIterator[bytes]:
        yield self.data


class _Transport(httpx2.AsyncBaseTransport):
    """Like a mock transport, but leaves the body unread, as a real connection does."""

    def __init__(self, net: FakeNet) -> None:
        self.net = net

    async def handle_async_request(self, request: httpx2.Request) -> httpx2.Response:
        self.net.requests.append(request)
        answer = self.net.handler(request)
        if isinstance(answer.stream, httpx2.AsyncByteStream) and not isinstance(
            answer.stream, httpx2.ByteStream
        ):
            return answer
        return httpx2.Response(
            answer.status_code, headers=answer.headers, stream=_Bytes(answer.content)
        )


def image(data: bytes = b"", **headers: str) -> Handler:
    sent = {name.replace("_", "-"): value for name, value in headers.items()}
    return lambda _: httpx2.Response(200, content=data or png(), headers=sent)


def remote(net: FakeNet, clock: FakeClock | None = None) -> RemoteImages:
    return RemoteImages(clock or FakeClock(), net.resolve, net.transport)


def fetch(net: FakeNet, address: str) -> FetchedImage:
    return asyncio.run(remote(net).fetch(address))


def refused(net: FakeNet, address: str) -> str:
    with pytest.raises(Refused) as caught:
        fetch(net, address)
    return caught.value.reason


# --- the happy path and what goes out ---


@pytest.mark.parametrize(
    ("data", "kind"), [(png(), "png"), (jpeg(), "jpeg"), (webp_lossy(), "webp")]
)
def test_fetches_png_jpeg_and_webp(data: bytes, kind: str) -> None:
    got = fetch(FakeNet(image(data)), "https://bilder.example/a.png")
    assert got == FetchedImage(kind, data)  # type: ignore[arg-type]  # kind from the table


def test_connects_to_the_checked_address_and_keeps_the_name() -> None:
    net = FakeNet(image(set_cookie="a=b"))
    fetch(net, "https://bilder.example/pfad/a.png?schluessel=1")
    sent = net.requests[0]
    assert sent.method == "GET"
    assert sent.url.host == PUBLIC
    assert sent.url.raw_path == b"/pfad/a.png?schluessel=1"
    assert sent.headers["host"] == "bilder.example"
    assert sent.extensions["sni_hostname"] == "bilder.example"
    assert sent.headers["accept-encoding"] == "identity"
    assert sent.headers["accept"] == "image/png, image/jpeg, image/webp"
    assert sent.headers["user-agent"] == "Skriptorium"
    for absent in ("cookie", "referer", "authorization"):
        assert absent not in sent.headers
    assert net.lookups == ["bilder.example"]


def test_ipv6_target_is_written_in_brackets() -> None:
    net = FakeNet(image(), {"bilder.example": [PUBLIC_V6]})
    fetch(net, "https://bilder.example/a.png")
    assert net.requests[0].url.host == PUBLIC_V6
    assert str(net.requests[0].url).startswith(f"https://[{PUBLIC_V6}]/")


def test_international_name_goes_out_as_ascii() -> None:
    net = FakeNet(image(), {"xn--bcher-kva.example": [PUBLIC]})
    fetch(net, "https://bücher.example/a.png")
    assert net.lookups == ["xn--bcher-kva.example"]
    assert net.requests[0].headers["host"] == "xn--bcher-kva.example"


def test_transport_takes_no_certificates_from_the_environment(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    # With the environment trusted, a missing file here would already fail to load.
    monkeypatch.setenv("SSL_CERT_FILE", "/gibt/es/nicht.pem")
    monkeypatch.setenv("SSL_CERT_DIR", "/gibt/es/nicht")

    async def run() -> None:
        await default_transport().aclose()

    asyncio.run(run())


def test_client_reads_nothing_from_the_environment(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("HTTPS_PROXY", "http://127.0.0.1:9")
    monkeypatch.setenv("ALL_PROXY", "http://127.0.0.1:9")
    net = FakeNet(image())

    async def run() -> None:
        async with new_client(default_transport()) as client:
            assert client.trust_env is False
            assert client.follow_redirects is False
            assert client.cookies.jar.__len__() == 0
        await remote(net).fetch("https://bilder.example/a.png")

    asyncio.run(run())
    assert net.requests[0].url.host == PUBLIC


# --- rule 2: the address itself ---


@pytest.mark.parametrize(
    ("address", "reason"),
    [
        ("http://bilder.example/a.png", "nur_https"),
        ("ftp://bilder.example/a.png", "nur_https"),
        ("https://bilder.example:8443/a.png", "nur_https"),
        ("https://nutzer:pw@bilder.example/a.png", "unbekannt"),
        ("https://bilder.example/" + "a" * 2048, "unbekannt"),
        ("https://bilder.example/a b.png", "unbekannt"),
        ("https://bilder.example/a\\b.png", "unbekannt"),
        ("https://bilder.example/a\nb.png", "unbekannt"),
        ("https://bild_er.example/a.png", "unbekannt"),
        ("https://bilder.example./a.png", "unbekannt"),
        ("https://kaputt", "unbekannt"),
        ("https://[::1/a.png", "unbekannt"),
        ("https://127.0.0.1/a.png", "eigenes_netz"),
        ("https://93.184.215.14/a.png", "eigenes_netz"),
        ("https://2130706433/a.png", "eigenes_netz"),
        ("https://0x7f.0x1/a.png", "eigenes_netz"),
        ("https://0177.0.0.1/a.png", "unbekannt"),  # the parser refuses it already
        ("https://[::1]/a.png", "eigenes_netz"),
        ("https://[fe80::1%25eth0]/a.png", "eigenes_netz"),
        ("https://1.2.3/a.png", "eigenes_netz"),
    ],
)
def test_address_rules(address: str, reason: str) -> None:
    net = FakeNet(image())
    assert refused(net, address) == reason
    assert net.requests == []


def test_default_port_written_out_is_fine() -> None:
    assert fetch(FakeNet(image()), "https://bilder.example:443/a.png").kind == "png"


# --- rule 3: where the name points ---


@pytest.mark.parametrize(
    "target",
    [
        "127.0.0.1",
        "169.254.169.254",
        "100.64.0.1",
        "10.0.0.1",
        "172.17.0.1",
        "192.168.1.1",
        "0.0.0.0",  # noqa: S104 - a refused target, nothing binds here
        "224.0.0.1",
        "::1",
        "::ffff:127.0.0.1",
        "::ffff:93.184.215.14",
        "fd00::1",
        "fe80::1",
        "fe80::1%eth0",
        "64:ff9b::7f00:1",
        "64:ff9b:1::1",
        "2002:7f00:1::",
        "2001:0:4136:e378:8000:63bf:3fff:fdd2",
        "ff02::1",
        "::7f00:1",
        "::127.0.0.1",
        "::ffff:0:7f00:1",
        "fec0::1",
        "5f00::1",
        "kein-ip",
    ],
)
def test_internal_targets_are_refused(target: str) -> None:
    net = FakeNet(image(), {"bilder.example": [target]})
    assert refused(net, "https://bilder.example/a.png") == "eigenes_netz"
    assert net.requests == []


def test_one_internal_address_among_public_ones_is_enough_to_refuse() -> None:
    net = FakeNet(image(), {"bilder.example": [PUBLIC, "10.0.0.1"]})
    assert refused(net, "https://bilder.example/a.png") == "eigenes_netz"


def test_unknown_or_empty_name() -> None:
    assert refused(FakeNet(image(), {}), "https://bilder.example/a.png") == "unbekannt"
    empty = FakeNet(image(), {"bilder.example": []})
    assert refused(empty, "https://bilder.example/a.png") == "unbekannt"


# --- rule 4: redirects ---


def redirects(*locations: str, final: bytes = b"") -> Handler:
    steps = iter(locations)

    def answer(_: httpx2.Request) -> httpx2.Response:
        location = next(steps, None)
        if location is None:
            return httpx2.Response(200, content=final or png())
        return httpx2.Response(302, headers={"location": location})

    return answer


def test_redirects_are_followed_and_checked_each() -> None:
    names = {"bilder.example": [PUBLIC], "cdn.example": [PUBLIC_V6]}
    net = FakeNet(redirects("https://cdn.example/b.png", "/c.png", "d.png"), names)
    assert fetch(net, "https://bilder.example/x/a.png").kind == "png"
    assert net.lookups == ["bilder.example", "cdn.example", "cdn.example", "cdn.example"]
    paths = [request.url.path for request in net.requests]
    assert paths == ["/x/a.png", "/b.png", "/c.png", "/d.png"]
    assert [request.headers["host"] for request in net.requests][1:] == ["cdn.example"] * 3


def test_more_than_three_redirects_are_refused() -> None:
    net = FakeNet(redirects("/1", "/2", "/3", "/4"))
    assert refused(net, "https://bilder.example/a.png") == "zu_viele_umleitungen"
    assert len(net.requests) == 4


@pytest.mark.parametrize(
    "location",
    [
        "http://bilder.example/a.png",
        "https://127.0.0.1/a.png",
        "https://intern.example/a.png",
    ],
)
def test_redirect_to_a_blocked_target(location: str) -> None:
    names = {"bilder.example": [PUBLIC], "intern.example": ["10.0.0.5"]}
    net = FakeNet(redirects(location), names)
    assert refused(net, "https://bilder.example/a.png") == "umleitung_gesperrt"
    assert len(net.requests) == 1


def test_redirect_without_location_or_to_unknown_name() -> None:
    bare = FakeNet(lambda _: httpx2.Response(301))
    assert refused(bare, "https://bilder.example/a.png") == "fehler"
    unknown = FakeNet(redirects("https://weg.example/a.png"))
    assert refused(unknown, "https://bilder.example/a.png") == "unbekannt"
    broken = FakeNet(redirects("https://ka put/a.png"))
    assert refused(broken, "https://bilder.example/a.png") == "unbekannt"


def test_cookies_of_one_step_do_not_go_to_the_next() -> None:
    def answer(request: httpx2.Request) -> httpx2.Response:
        if request.url.path == "/a.png":
            return httpx2.Response(302, headers={"location": "/b.png", "set-cookie": "s=1"})
        return httpx2.Response(200, content=png())

    net = FakeNet(answer)
    fetch(net, "https://bilder.example/a.png")
    assert "cookie" not in net.requests[1].headers


# --- rules 5 and 6: the answer ---


def test_error_status_is_refused() -> None:
    net = FakeNet(lambda _: httpx2.Response(404, content=png()))
    assert refused(net, "https://bilder.example/a.png") == "fehler"


def test_announced_size_above_the_limit_is_refused_before_reading() -> None:
    net = FakeNet(image(content_length=str(MAX_IMAGE_BYTES + 1)))
    assert refused(net, "https://bilder.example/a.png") == "zu_gross"


def test_size_is_counted_while_reading() -> None:
    class Endless(httpx2.AsyncByteStream):
        def __init__(self) -> None:
            self.sent = 0

        async def __aiter__(self):  # type: ignore[no-untyped-def]  # async generator
            while True:
                self.sent += 1 << 20
                yield png() + bytes((1 << 20) - len(png()))

    body = Endless()
    net = FakeNet(lambda _: httpx2.Response(200, stream=body, headers={"content-length": "10"}))
    assert refused(net, "https://bilder.example/a.png") == "zu_gross"
    assert body.sent == (MAX_IMAGE_BYTES // (1 << 20) + 1) << 20


def test_compressed_answer_is_not_unpacked() -> None:
    import gzip

    packed = gzip.compress(png())
    headers = {"content-encoding": "gzip"}
    net = FakeNet(lambda _: httpx2.Response(200, stream=_Bytes(packed), headers=headers))
    assert refused(net, "https://bilder.example/a.png") == "kein_bild"


@pytest.mark.parametrize(
    "data",
    [b"<svg xmlns='http://www.w3.org/2000/svg'/>", b"GIF89a....", b"", b"\x89PNG\r\n\x1a\n"],
)
def test_only_png_jpeg_and_webp_whatever_the_server_claims(data: bytes) -> None:
    net = FakeNet(
        lambda _: httpx2.Response(200, content=data, headers={"content-type": "image/png"})
    )
    assert refused(net, "https://bilder.example/a.png") == "kein_bild"


def test_too_many_pixels() -> None:
    net = FakeNet(image(png(4097, 10)))
    assert refused(net, "https://bilder.example/a.png") == "zu_viele_pixel"
    assert fetch(FakeNet(image(png(4096, 4096))), "https://bilder.example/a.png").kind == "png"


@pytest.mark.parametrize(
    ("error", "reason"),
    [
        (httpx2.ConnectTimeout("zu langsam"), "keine_antwort"),
        (httpx2.ConnectError("verbindung abgelehnt"), "keine_antwort"),
        (httpx2.ReadError("abgerissen"), "fehler"),
    ],
)
def test_client_errors_become_plain_reasons(error: Exception, reason: str) -> None:
    def fail(_: httpx2.Request) -> httpx2.Response:
        raise error

    assert refused(FakeNet(fail), "https://bilder.example/a.png") == reason


def test_refused_certificate() -> None:
    def fail(_: httpx2.Request) -> httpx2.Response:
        try:
            raise ssl.SSLCertVerificationError("certificate verify failed")
        except ssl.SSLError as cause:
            raise httpx2.ConnectError("tls") from cause

    assert refused(FakeNet(fail), "https://bilder.example/a.png") == "zertifikat"

    def by_text(_: httpx2.Request) -> httpx2.Response:
        raise httpx2.ConnectError("[SSL: CERTIFICATE_VERIFY_FAILED] Hostname mismatch")

    assert refused(FakeNet(by_text), "https://bilder.example/a.png") == "zertifikat"


def test_errors_while_reading() -> None:
    class Breaking(httpx2.AsyncByteStream):
        def __init__(self, error: Exception) -> None:
            self.error = error

        async def __aiter__(self):  # type: ignore[no-untyped-def]  # async generator
            yield png()
            raise self.error

    for error, reason in (
        (httpx2.ReadTimeout("still"), "keine_antwort"),
        (httpx2.ReadError("weg"), "fehler"),
    ):
        net = FakeNet(lambda _, e=error: httpx2.Response(200, stream=Breaking(e)))  # type: ignore[misc]
        assert refused(net, "https://bilder.example/a.png") == reason


def test_one_hard_deadline_over_everything(monkeypatch: pytest.MonkeyPatch) -> None:
    import skriptorium.api.remote_images as module

    monkeypatch.setattr(module, "TOTAL_SECONDS", 0.05)

    class Slow:
        async def resolve(self, host: str) -> Sequence[str]:
            await asyncio.sleep(1)
            return [PUBLIC]

    images = RemoteImages(FakeClock(), Slow().resolve, FakeNet(image()).transport)
    with pytest.raises(Refused) as caught:
        asyncio.run(images.fetch("https://bilder.example/a.png"))
    assert caught.value.reason == "keine_antwort"


def test_deadline_covers_a_dripping_body_and_redirects(monkeypatch: pytest.MonkeyPatch) -> None:
    import skriptorium.api.remote_images as module

    monkeypatch.setattr(module, "TOTAL_SECONDS", 0.2)

    class Drip(httpx2.AsyncByteStream):
        async def __aiter__(self) -> AsyncIterator[bytes]:
            yield png()
            for _ in range(100):
                await asyncio.sleep(0.01)
                yield b"\0"

    def answer(request: httpx2.Request) -> httpx2.Response:
        if request.url.path != "/d.png":
            return httpx2.Response(302, headers={"location": "/d.png"})
        return httpx2.Response(200, stream=Drip())

    assert refused(FakeNet(answer), "https://bilder.example/a.png") == "keine_antwort"


def test_waiting_for_a_free_slot_counts_against_the_deadline(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    import skriptorium.api.remote_images as module

    monkeypatch.setattr(module, "TOTAL_SECONDS", 0.1)

    async def slow_lookup(host: str) -> Sequence[str]:
        await asyncio.sleep(0.08)
        return [PUBLIC]

    images = RemoteImages(FakeClock(), slow_lookup, FakeNet(image()).transport)

    async def run() -> list[object]:
        jobs = (images.fetch("https://bilder.example/a.png") for _ in range(6))
        return await asyncio.gather(*jobs, return_exceptions=True)

    results = asyncio.run(run())
    assert sum(isinstance(result, FetchedImage) for result in results) == 3
    late = [result for result in results if isinstance(result, Refused)]
    assert [result.reason for result in late] == ["keine_antwort"] * 3


def test_ipv4_first_and_the_next_address_when_one_is_unreachable() -> None:
    def answer(request: httpx2.Request) -> httpx2.Response:
        if request.url.host == PUBLIC:
            raise httpx2.ConnectError("Netz nicht erreichbar")
        return httpx2.Response(200, content=png())

    names = {"bilder.example": [PUBLIC_V6, PUBLIC, PUBLIC]}
    net = FakeNet(answer, names)
    assert fetch(net, "https://bilder.example/a.png").kind == "png"
    assert [request.url.host for request in net.requests] == [PUBLIC, PUBLIC_V6]
    for request in net.requests:
        assert request.headers["host"] == "bilder.example"


def test_unexpected_errors_of_the_network_layer_become_fehler(
    caplog: pytest.LogCaptureFixture,
) -> None:
    def broken(_: httpx2.Request) -> httpx2.Response:
        raise OSError("geheimes Detail 10.0.0.9")

    caplog.set_level(logging.INFO, logger="skriptorium.api.remote_images")
    assert refused(FakeNet(broken), "https://bilder.example/a.png") == "fehler"
    assert [record.getMessage() for record in caplog.records] == [
        "Bildabruf bilder.example: fehler"
    ]


# --- limits ---


def test_thirty_per_minute() -> None:
    clock = FakeClock()
    images = remote(FakeNet(image()), clock)

    async def run(count: int) -> None:
        for _ in range(count):
            await images.fetch("https://bilder.example/a.png")

    asyncio.run(run(PER_MINUTE))
    with pytest.raises(Refused) as caught:
        asyncio.run(run(1))
    assert caught.value.reason == "zu_viele_abrufe"
    clock.advance(timedelta(minutes=1))
    asyncio.run(run(1))


def test_at_most_three_at_once() -> None:
    running = 0
    most = 0

    async def slow_lookup(host: str) -> Sequence[str]:
        nonlocal running, most
        running += 1
        most = max(most, running)
        await asyncio.sleep(0.01)
        running -= 1
        return [PUBLIC]

    images = RemoteImages(FakeClock(), slow_lookup, FakeNet(image()).transport)

    async def run() -> None:
        await asyncio.gather(*(images.fetch("https://bilder.example/a.png") for _ in range(8)))

    asyncio.run(run())
    assert most == 3


# --- the real name lookup and the log ---


def test_system_resolver_finds_localhost_and_refuses_unknown_names() -> None:
    found = asyncio.run(system_resolver("localhost"))
    assert set(found) & {"127.0.0.1", "::1"}
    with pytest.raises(Refused) as caught:
        asyncio.run(system_resolver("gibt-es-nicht.invalid"))
    assert caught.value.reason == "unbekannt"


def test_system_resolver_is_used_by_default(monkeypatch: pytest.MonkeyPatch) -> None:
    async def lookup(*_: object, **__: object) -> list[tuple[object, ...]]:
        return [(socket.AF_INET, socket.SOCK_STREAM, 6, "", ("10.1.2.3", 443))]

    monkeypatch.setattr(asyncio.AbstractEventLoop, "getaddrinfo", lookup, raising=False)
    monkeypatch.setattr(asyncio.BaseEventLoop, "getaddrinfo", lookup)
    with pytest.raises(Refused) as caught:
        asyncio.run(RemoteImages(FakeClock()).fetch("https://bilder.example/a.png"))
    assert caught.value.reason == "eigenes_netz"


def test_log_names_host_and_outcome_never_the_full_address(
    caplog: pytest.LogCaptureFixture,
) -> None:
    caplog.set_level(logging.INFO, logger="skriptorium.api.remote_images")
    fetch(FakeNet(image()), "https://bilder.example/a.png?token=geheim")
    refused(FakeNet(lambda _: httpx2.Response(500)), "https://bilder.example/b.png?token=geheim")
    refused(FakeNet(image()), "https://127.0.0.1/c.png?token=geheim")
    lines = [record.getMessage() for record in caplog.records]
    assert lines[0].startswith("Bildabruf bilder.example: ok, ")
    assert lines[1] == "Bildabruf bilder.example: fehler"
    assert lines[2] == "Bildabruf -: eigenes_netz"
    assert not any("geheim" in line or "a.png" in line for line in lines)


def test_every_reason_has_a_plain_sentence() -> None:
    assert MESSAGES["zu_gross"] == "Größer als 12 MB."
    assert MESSAGES["zu_viele_pixel"] == "Bild ist größer als 4.096 Pixel."
    assert Refused("fehler").message == "Die Seite meldet einen Fehler."
    assert all(sentence.endswith(".") for sentence in MESSAGES.values())


# --- the endpoint ---


@pytest.fixture
def net() -> FakeNet:
    names = {"bilder.example": [PUBLIC], "intern.example": ["172.17.0.1"]}
    return FakeNet(image(jpeg()), names)


@pytest.fixture
def app_client(tmp_path: Path, net: FakeNet) -> TestClient:
    clock = FakeClock()
    app = create_app(
        Settings(data_dir=tmp_path / "data", ui_dir=tmp_path / "no-ui"),
        hasher=cheap_hasher(),
        breached=FakeBreached(),
        clock=clock,
        provider_factory=lambda _: None,
        catalog=ModelCatalog(transport=httpx2.MockTransport(lambda _: httpx2.Response(503))),
        image_provider_factory=lambda _: None,
        image_catalog=ImageCatalog(transport=httpx2.MockTransport(fake_image_server)),
        remote_images=RemoteImages(clock, net.resolve, net.transport),
    )
    client = TestClient(app, base_url=ORIGIN, headers={"Origin": ORIGIN})
    set_up_password(client)
    assert client.post("/api/auth/login", json={"password": PASSWORD}).status_code == 204
    return client


def test_endpoint_returns_the_picture_as_base64(app_client: TestClient) -> None:
    import base64

    response = app_client.post("/api/import/image", json={"url": "https://bilder.example/a"})
    assert response.status_code == 200, response.text
    assert response.json() == {
        "content": base64.b64encode(jpeg()).decode("ascii"),
        "media_type": "image/jpeg",
    }


def test_endpoint_refuses_with_the_plain_sentence(app_client: TestClient) -> None:
    response = app_client.post("/api/import/image", json={"url": "https://intern.example/a"})
    assert response.status_code == 422
    assert response.json() == {"detail": MESSAGES["eigenes_netz"]}
    assert "172.17" not in response.text


def test_endpoint_answers_429_when_the_minute_is_used_up(app_client: TestClient) -> None:
    for _ in range(PER_MINUTE):
        app_client.post("/api/import/image", json={"url": "https://bilder.example/a"})
    response = app_client.post("/api/import/image", json={"url": "https://bilder.example/a"})
    assert response.status_code == 429
    assert response.json() == {"detail": MESSAGES["zu_viele_abrufe"]}


def test_endpoint_needs_a_session(tmp_path: Path, net: FakeNet) -> None:
    app = create_app(
        Settings(data_dir=tmp_path / "data", ui_dir=tmp_path / "no-ui"),
        hasher=cheap_hasher(),
        breached=FakeBreached(),
        provider_factory=lambda _: None,
        image_provider_factory=lambda _: None,
        remote_images=RemoteImages(FakeClock(), net.resolve, net.transport),
    )
    client = TestClient(app, base_url=ORIGIN, headers={"Origin": ORIGIN})
    response = client.post("/api/import/image", json={"url": "https://bilder.example/a"})
    assert response.status_code == 401
    assert net.requests == []
