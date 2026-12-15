"""Prepare header rules for an already approved, owner-protected static preview.

No deployment, authentication changes, API requests, DNS changes, or HSTS.
Do not run on the public artifact. Never pass credentials as arguments.
"""
import argparse
import base64
import hashlib
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

PAGES = ("index.html", "work.html", "samples.html", "resume.html", "privacy.html")
TURNSTILE = "https://challenges.cloudflare.com"

class PageMetadata(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.noindex = False
        self.release = None
        self.endpoint = None
        self.sitekey = None
        self.script_hashes = set()
        self._inline_script = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta":
            name = (attrs.get("name") or "").lower()
            value = attrs.get("content") or ""
            if name == "robots":
                self.noindex |= "noindex" in re.split(r"[\s,]+", value.lower())
            if name == "pwa-release":
                self.release = value
        if attrs.get("id") == "portfolio-assistant":
            self.endpoint = attrs.get("data-endpoint")
            self.sitekey = attrs.get("data-turnstile-sitekey")
        if tag == "script" and not attrs.get("src"):
            self._inline_script = []

    def handle_data(self, data):
        if self._inline_script is not None:
            self._inline_script.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self._inline_script is not None:
            source = "".join(self._inline_script)
            digest = base64.b64encode(hashlib.sha256(source.encode("utf-8")).digest()).decode("ascii")
            self.script_hashes.add("'sha256-" + digest + "'")
            self._inline_script = None

def origin(url):
    parts = urlsplit(url)
    if (parts.scheme != "https" or parts.username or parts.password or parts.port
        or not parts.hostname or parts.query or parts.fragment
        or not re.fullmatch(r"[A-Za-z0-9.-]+", parts.hostname)):
        raise ValueError("Expected an exact HTTPS staging URL, without credentials or query")
    return "https://" + parts.hostname.lower()

def render(root, expected_release, allowed_endpoint=None):
    root = Path(root)
    if "-private." not in expected_release:
        raise ValueError("Expected an explicitly private release marker")
    hashes = set()
    endpoints = set()
    turnstile = False
    for path in PAGES:
        parser = PageMetadata()
        parser.feed((root / path).read_text(encoding="utf-8"))
        parser.close()
        if not parser.noindex or parser.release != expected_release:
            raise ValueError(f"{path}: missing noindex or mismatched private release")
        hashes.update(parser.script_hashes)
        if bool(parser.endpoint) != bool(parser.sitekey):
            raise ValueError(f"{path}: hosted endpoint and Turnstile must be configured together")
        if parser.endpoint:
            if not allowed_endpoint or parser.endpoint != allowed_endpoint:
                raise ValueError(f"{path}: endpoint does not match approved staging URL")
            endpoints.add(origin(parser.endpoint))
            turnstile = True
    if allowed_endpoint and not endpoints:
        raise ValueError("Approved endpoint is not present in the supplied preview")
    if not hashes:
        raise ValueError("Expected inline script hashes; inspect candidate before proceeding")
    turnstile_sources = [TURNSTILE] if turnstile else []
    csp = "; ".join([
        "default-src 'self'",
        "script-src " + " ".join(["'self'", *sorted(hashes), *turnstile_sources]),
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "font-src 'self' data:",
        "media-src 'self' blob:",
        "connect-src " + " ".join(["'self'", *sorted(endpoints), *turnstile_sources]),
        "worker-src 'self'",
        "manifest-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "frame-src " + (TURNSTILE if turnstile else "'none'"),
        "frame-ancestors 'none'",
        "form-action 'self'",
    ])
    headers = [
        "/*",
        "  Content-Security-Policy: " + csp,
        "  X-Frame-Options: DENY",
        "  X-Content-Type-Options: nosniff",
        "  Referrer-Policy: strict-origin-when-cross-origin",
        "  Permissions-Policy: microphone=(self), camera=(), geolocation=()",
        "  X-Robots-Tag: noindex, nofollow",
    ]
    if any(len(line) > 2000 for line in headers):
        raise ValueError("Cloudflare _headers line limit exceeded; inspect hashes")
    return "\n".join(headers) + "\n"

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("asset_directory", type=Path)
    ap.add_argument("--release", required=True)
    ap.add_argument("--approved-endpoint")
    args = ap.parse_args()
    output = render(args.asset_directory, args.release, args.approved_endpoint)
    with (args.asset_directory / "_headers").open("x", encoding="utf-8") as f:
        f.write(output)
    print("Header candidate written; deploy only behind preconfigured owner-only Access.")
    print("HSTS intentionally excluded. Actual HTTPS compatibility not established.")

if __name__ == "__main__":
    main()
