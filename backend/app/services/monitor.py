
import ipaddress
import re
import subprocess


PING_PATH = "/usr/bin/ping"


def check_host(ip_address: str, count: int = 4, timeout: int = 2) -> dict:
    try:
        target = str(ipaddress.ip_address(ip_address))

        if not 1 <= count <= 10:
            raise ValueError("Ping count must be between 1 and 10")

        if not 1 <= timeout <= 10:
            raise ValueError("Timeout must be between 1 and 10 seconds")

        result = subprocess.run(
            [
                PING_PATH,
                "-n",
                "-c", str(count),
                "-W", str(timeout),
                "--",
                target,
            ],
            capture_output=True,
            text=True,
            timeout=(count * timeout) + 5,
            check=False,
        )

        output = result.stdout + result.stderr

        loss_match = re.search(
            r"(\d+(?:\.\d+)?)%\s+packet loss",
            output,
        )

        latency_match = re.search(
            r"(?:rtt|round-trip) min/avg/max/(?:mdev|stddev)\s*=\s*"
            r"[\d.]+/([\d.]+)/[\d.]+/[\d.]+",
            output,
        )

        packet_loss = (
            float(loss_match.group(1))
            if loss_match
            else 100.0
        )

        latency = (
            float(latency_match.group(1))
            if latency_match and packet_loss < 100
            else None
        )

        return {
            "status": "online" if packet_loss < 100 else "offline",
            "latency_ms": latency,
            "packet_loss_percent": packet_loss,
        }

    except (ValueError, subprocess.TimeoutExpired) as error:
        return {
            "status": "offline",
            "latency_ms": None,
            "packet_loss_percent": 100.0,
            "error": str(error),
        }
