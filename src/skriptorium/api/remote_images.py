"""Fetching images from addresses named in character cards (step 12.6, ADR-139).

A card may name its pictures as addresses anywhere on the internet. The server fetches one
such picture only when the owner asks for it and follows the rules of ADR-139, because an
address out of a foreign card could otherwise point the server at services in its own
network (server-side request forgery):

* only ``https`` on port 443, no user name or password, no IP address written as the host;
* the host name is resolved once, every address it gives must be public, and the connection
  goes to exactly that checked address, while ``Host`` and the certificate check keep the
  name (no second lookup, so no DNS rebinding);
* no proxy or other setting from the environment, no cookies, no referrer;
* redirects are checked like a new address, at most three;
* one hard deadline over everything, at most 12 MB counted while reading, at most three
  fetches at once and thirty per minute;
* only PNG, JPEG and WebP recognised from the bytes, at most 4,096 pixels per side.

Nothing is stored here: the picture goes back to the interface, which shrinks it and saves it
through the ordinary image upload. Every refusal carries a plain German sentence.
"""

import asyncio
import ipaddress
import logging
import re
import socket
import ssl
from collections import deque
from collections.abc import Awaitable, Callable, Sequence
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Final, Literal

import httpx2

from skriptorium.storage import InvalidInput
from skriptorium.storage.images import MAX_IMAGE_BYTES, MAX_IMAGE_SIDE, ImageKind, inspect_image

Reason = Literal[
    "eigenes_netz",
    "nur_https",
    "umleitung_gesperrt",
    "zu_viele_umleitungen",
    "zu_gross",
    "kein_bild",
    "zu_viele_pixel",
    "keine_antwort",
    "unbekannt",
    "zertifikat",
    "fehler",
    "zu_viele_abrufe",
]

MESSAGES: Final[dict[Reason, str]] = {
    "eigenes_netz": "Zeigt auf eine Adresse im eigenen Netz, aus Sicherheitsgründen gesperrt.",
    "nur_https": "Nur sichere Adressen (https) werden geholt.",
    "umleitung_gesperrt": "Leitet auf ein gesperrtes Ziel um.",
    "zu_viele_umleitungen": "Leitet zu oft um.",
    "zu_gross": f"Größer als {MAX_IMAGE_BYTES // (1024 * 1024)} MB.",
    "kein_bild": "Keine Bilddatei (erlaubt sind PNG, JPEG und WebP).",
    "zu_viele_pixel": f"Bild ist größer als {MAX_IMAGE_SIDE:,} Pixel.".replace(",", "."),
    "keine_antwort": "Die Seite antwortet nicht.",
    "unbekannt": "Diese Adresse gibt es nicht.",
    "zertifikat": "Die Seite hat kein gültiges Sicherheitszertifikat.",
    "fehler": "Die Seite meldet einen Fehler.",
    "zu_viele_abrufe": "Zu viele Abrufe in kurzer Zeit, bitte gleich noch einmal.",
}
"""The fixed sentences of ADR-139 rule 10; nothing of the foreign server is passed on."""

MAX_ADDRESS: Final = 2048
MAX_REDIRECTS: Final = 3
CONNECT_SECONDS: Final = 5.0
TOTAL_SECONDS: Final = 15.0
AT_ONCE: Final = 3
PER_MINUTE: Final = 30

_REDIRECTS: Final = frozenset({301, 302, 303, 307, 308})
_HEADERS: Final = {
    "User-Agent": "Skriptorium",
    "Accept": "image/png, image/jpeg, image/webp",
    "Accept-Encoding": "identity",
}
_HOST: Final = re.compile(r"[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*")
_FORBIDDEN_CHARS: Final = re.compile(r"[\x00-\x20\x7f\\]")
# Only global unicast IPv6 (2000::/3) is accepted; inside it, and before it, the ranges that carry
# an IPv4 address are refused, because that address is not checked there.
_GLOBAL_UNICAST: Final = ipaddress.IPv6Network("2000::/3")
_EMBEDDED_IPV4: Final = (
    ipaddress.IPv6Network("::/96"),
    ipaddress.IPv6Network("::ffff:0:0/96"),
    ipaddress.IPv6Network("::ffff:0:0:0/96"),
    ipaddress.IPv6Network("64:ff9b::/96"),
    ipaddress.IPv6Network("64:ff9b:1::/48"),
    ipaddress.IPv6Network("2002::/16"),
    ipaddress.IPv6Network("2001::/32"),
)

Resolver = Callable[[str], Awaitable[Sequence[str]]]
"""Looks a host name up once and returns its addresses as text."""

TransportFactory = Callable[[], httpx2.AsyncBaseTransport]
"""Builds a fresh transport for one step of a fetch."""

_log = logging.getLogger(__name__)


class Refused(Exception):  # noqa: N818 - name follows the error names of the api module
    """A picture was not fetched; ``reason`` names why, :data:`MESSAGES` says it in German."""

    def __init__(self, reason: Reason) -> None:
        """Keep the reason."""
        super().__init__(reason)
        self.reason: Reason = reason

    @property
    def message(self) -> str:
        """The plain German sentence for the interface."""
        return MESSAGES[self.reason]


class _Unreachable(Refused):
    """One checked address could not be reached; the next one may be tried."""

    def __init__(self) -> None:
        """Always the reason ``keine_antwort``."""
        super().__init__("keine_antwort")


@dataclass(frozen=True)
class FetchedImage:
    """A checked picture: its format, as read from the bytes, and the bytes."""

    kind: ImageKind
    data: bytes


async def system_resolver(host: str) -> list[str]:
    """Resolve ``host`` once through the operating system.

    Raises:
        Refused: ``unbekannt`` if the name does not exist.
    """
    loop = asyncio.get_running_loop()
    try:
        found = await loop.getaddrinfo(host, 443, type=socket.SOCK_STREAM)
    except socket.gaierror:
        raise Refused("unbekannt") from None
    return [str(info[4][0]) for info in found]


def default_transport() -> httpx2.AsyncBaseTransport:
    """A plain transport: certificates checked against the system list only, no retries.

    ``trust_env=False`` here too, so ``SSL_CERT_FILE`` and ``SSL_CERT_DIR`` cannot add a
    certificate the server would then trust (rule 3a).
    """
    return httpx2.AsyncHTTPTransport(retries=0, trust_env=False)


def new_client(transport: httpx2.AsyncBaseTransport) -> httpx2.AsyncClient:
    """A client that reads nothing from the environment and follows nothing on its own.

    ``trust_env=False`` keeps ``HTTPS_PROXY``, ``ALL_PROXY``, ``SSL_CERT_FILE`` and ``.netrc``
    out (rule 3a); a fresh client per step keeps cookies of one step from the next.
    """
    return httpx2.AsyncClient(
        transport=transport,
        trust_env=False,
        follow_redirects=False,
        timeout=httpx2.Timeout(TOTAL_SECONDS, connect=CONNECT_SECONDS),
    )


class RemoteImages:
    """Fetches pictures by address following ADR-139."""

    def __init__(
        self,
        clock: Callable[[], datetime],
        resolver: Resolver = system_resolver,
        transport: TransportFactory = default_transport,
    ) -> None:
        """Use ``clock`` for the per-minute limit; tests pass a resolver and a transport."""
        self._clock = clock
        self._resolver = resolver
        self._transport = transport
        self._at_once = asyncio.Semaphore(AT_ONCE)
        self._started: deque[datetime] = deque()

    async def fetch(self, address: str) -> FetchedImage:
        """Fetch and check the picture at ``address``.

        Raises:
            Refused: The address, the target, the answer or the picture breaks a rule, or the
                limit per minute is used up.
        """
        self._count()
        host = "-"
        try:
            url = _checked(address)
            host = url.raw_host.decode("ascii")
            # One deadline over everything, waiting for a free slot included (rule 5).
            async with asyncio.timeout(TOTAL_SECONDS), self._at_once:
                image = await self._follow(url)
        except Refused as refused:
            _log.info("Bildabruf %s: %s", host, refused.reason)
            raise
        except TimeoutError:
            _log.info("Bildabruf %s: keine_antwort", host)
            raise Refused("keine_antwort") from None
        except Exception:
            # Whatever else the network layer raises: a plain reason, no text of the client.
            _log.info("Bildabruf %s: fehler", host)
            raise Refused("fehler") from None
        _log.info("Bildabruf %s: ok, %d Bytes", host, len(image.data))
        return image

    def _count(self) -> None:
        now = self._clock()
        while self._started and self._started[0] <= now - timedelta(minutes=1):
            self._started.popleft()
        if len(self._started) >= PER_MINUTE:
            _log.info("Bildabruf -: zu_viele_abrufe")
            raise Refused("zu_viele_abrufe")
        self._started.append(now)

    async def _follow(self, url: httpx2.URL) -> FetchedImage:
        for step in range(MAX_REDIRECTS + 1):
            targets = await self._pinned(url) if step == 0 else await self._redirected(url)
            found = await self._first_reachable(url, targets)
            if isinstance(found, FetchedImage):
                return found
            url = found
        raise Refused("zu_viele_umleitungen")

    async def _first_reachable(
        self, url: httpx2.URL, targets: Sequence[str]
    ) -> FetchedImage | httpx2.URL:
        """Try the checked addresses in turn; only one that cannot be reached passes on."""
        for target in targets:
            try:
                async with new_client(self._transport()) as client:
                    return await _get(client, url, target)
            except _Unreachable:
                continue
        raise Refused("keine_antwort")

    async def _redirected(self, url: httpx2.URL) -> list[str]:
        try:
            return await self._pinned(url)
        except Refused as refused:
            if refused.reason in ("eigenes_netz", "nur_https"):
                raise Refused("umleitung_gesperrt") from None
            raise

    async def _pinned(self, url: httpx2.URL) -> list[str]:
        """Resolve the host once; every address must be public. IPv4 first, because a server
        without IPv6 would otherwise give up on the first address."""
        found = await self._resolver(url.raw_host.decode("ascii"))
        if not found:
            raise Refused("unbekannt")
        for each in found:
            if not _public(each):
                raise Refused("eigenes_netz")
        return sorted(dict.fromkeys(found), key=lambda each: ":" in each)


def _checked(address: str, base: httpx2.URL | None = None) -> httpx2.URL:
    """Parse once and apply rule 2; the parsed host is used for the check and the connection."""
    if len(address) > MAX_ADDRESS or _FORBIDDEN_CHARS.search(address):
        raise Refused("unbekannt")
    try:
        url = httpx2.URL(address) if base is None else base.join(address)
    except httpx2.InvalidURL, ValueError, UnicodeError:
        raise Refused("unbekannt") from None
    if url.scheme != "https" or url.port not in (None, 443):
        raise Refused("nur_https")
    if url.userinfo or len(str(url)) > MAX_ADDRESS:
        raise Refused("unbekannt")
    host = url.raw_host.decode("ascii").lower()
    if _is_ip(host):
        raise Refused("eigenes_netz")
    if not _HOST.fullmatch(host) or not host.rsplit(".", 1)[-1][:1].isalpha():
        raise Refused("unbekannt")
    return url


def _is_ip(host: str) -> bool:
    """IP literals in any spelling: dotted, one number, octal, hexadecimal, IPv6."""
    if ":" in host or host.startswith("["):
        return True
    try:
        ipaddress.ip_address(host)
    except ValueError:
        return all(re.fullmatch(r"(0x[0-9a-f]*|[0-9]+)", label) for label in host.split("."))
    return True


def _public(text: str) -> bool:
    """Rule 3: only addresses that are reachable on the internet, no hidden IPv4 in IPv6."""
    if "%" in text:
        return False
    try:
        address = ipaddress.ip_address(text)
    except ValueError:
        return False
    if not address.is_global or address.is_multicast:
        return False
    if isinstance(address, ipaddress.IPv6Address):
        return address in _GLOBAL_UNICAST and not any(
            address in network for network in _EMBEDDED_IPV4
        )
    return True


async def _get(
    client: httpx2.AsyncClient, url: httpx2.URL, target: str
) -> FetchedImage | httpx2.URL:
    """One step: connect to ``target``, keep the name for ``Host`` and the certificate."""
    host = url.raw_host.decode("ascii")
    request = client.build_request(
        "GET",
        url.copy_with(host=target),
        headers={**_HEADERS, "Host": host},
        extensions={"sni_hostname": host},
    )
    try:
        response = await client.send(request, stream=True)
    except httpx2.TimeoutException:
        raise Refused("keine_antwort") from None
    except httpx2.ConnectError as error:
        if _certificate(error):
            raise Refused("zertifikat") from None
        raise _Unreachable from None
    except httpx2.HTTPError:
        raise Refused("fehler") from None
    try:
        if response.status_code in _REDIRECTS:
            location = response.headers.get("location")
            if not location:
                raise Refused("fehler")
            try:
                return _checked(location, url)
            except Refused as refused:
                if refused.reason in ("eigenes_netz", "nur_https"):
                    raise Refused("umleitung_gesperrt") from None
                raise
        if response.status_code != 200:
            raise Refused("fehler")
        return _picture(await _body(response))
    finally:
        await response.aclose()


async def _body(response: httpx2.Response) -> bytes:
    """Read at most :data:`MAX_IMAGE_BYTES`; the announced length is only a hint."""
    announced = response.headers.get("content-length", "")
    if announced.isdigit() and int(announced) > MAX_IMAGE_BYTES:
        raise Refused("zu_gross")
    chunks: list[bytes] = []
    size = 0
    try:
        async for chunk in response.aiter_raw():
            size += len(chunk)
            if size > MAX_IMAGE_BYTES:
                raise Refused("zu_gross")
            chunks.append(chunk)
    except httpx2.TimeoutException:
        raise Refused("keine_antwort") from None
    except httpx2.HTTPError:
        raise Refused("fehler") from None
    return b"".join(chunks)


def _picture(data: bytes) -> FetchedImage:
    """Rule 6: format from the bytes, size from the header."""
    try:
        info = inspect_image(data, max_side=1 << 30)
    except InvalidInput:
        raise Refused("kein_bild") from None
    if info.width > MAX_IMAGE_SIDE or info.height > MAX_IMAGE_SIDE:
        raise Refused("zu_viele_pixel")
    return FetchedImage(info.kind, data)


def _certificate(error: BaseException) -> bool:
    """Whether a failed connection was a refused certificate."""
    seen: BaseException | None = error
    while seen is not None:
        if isinstance(seen, ssl.SSLCertVerificationError):
            return True
        seen = seen.__cause__ or seen.__context__
    return "CERTIFICATE_VERIFY_FAILED" in str(error)
