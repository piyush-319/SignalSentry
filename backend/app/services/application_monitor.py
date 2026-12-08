import ipaddress
import socket
import time
from urllib.parse import urlparse

import httpx


def validate_public_url(url: str) -> None:
    parsed = urlparse(url)

    if parsed.scheme not in ("http", "https"):
        raise ValueError("Only HTTP and HTTPS URLs are allowed")

    if not parsed.hostname:
        raise ValueError("Invalid URL: hostname is missing")

    if parsed.username or parsed.password:
        raise ValueError("URLs containing credentials are not allowed")

    try:
        addresses = socket.getaddrinfo(
            parsed.hostname,
            parsed.port or (443 if parsed.scheme == "https" else 80),
            type=socket.SOCK_STREAM,
        )
    except socket.gaierror:
        raise ValueError("Unable to resolve hostname")

    if not addresses:
        raise ValueError("Hostname did not resolve to an IP address")

    for address in addresses:
        ip = ipaddress.ip_address(address[4][0])

        if not ip.is_global:
            raise ValueError("Private or reserved IP addresses are not allowed")


def check_application(application) -> dict:
    checked_at = time.time()

    try:
        validate_public_url(application.url)

        with httpx.Client(
            timeout=application.timeout_seconds,
            follow_redirects=False,
        ) as client:
            response = client.request(
                method=application.http_method,
                url=application.url,
            )

        response_time_ms = round(
            (time.time() - checked_at) * 1000,
            2,
        )

        is_online = (
            response.status_code == application.expected_status_code
        )

        return {
            "status": "online" if is_online else "offline",
            "http_status_code": response.status_code,
            "response_time_ms": response_time_ms,
            "error_message": None if is_online else (
                f"Expected HTTP {application.expected_status_code}, "
                f"received {response.status_code}"
            ),
        }

    except (httpx.HTTPError, ValueError, OSError) as error:
        return {
            "status": "offline",
            "http_status_code": None,
            "response_time_ms": round(
                (time.time() - checked_at) * 1000,
                2,
            ),
            "error_message": str(error)[:500],
        }
