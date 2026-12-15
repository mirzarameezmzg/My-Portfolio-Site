"""Local acceptance fixture only: not a deployment or production header configuration."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from hashlib import sha256
from base64 import b64encode
import re

ROOT = Path(__file__).resolve().parent.parent
PAGES = ("index.html", "work.html", "samples.html", "resume.html", "privacy.html")
hashes = set()
for page in PAGES:
    html = (ROOT / page).read_text(encoding="utf-8")
    for attrs, script in re.findall(r"<script\b([^>]*)>([\s\S]*?)</script\s*>", html, re.I):
        if not re.search(r"\bsrc\s*=", attrs, re.I):
            hashes.add("'sha256-" + b64encode(sha256(script.encode("utf-8")).digest()).decode("ascii") + "'")
CSP = "; ".join([
    "default-src 'self'",
    "script-src 'self' " + " ".join(sorted(hashes)),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
])
HEADERS = {
    "Content-Security-Policy": CSP,
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "microphone=(self), camera=(), geolocation=()",
}

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def end_headers(self):
        for key, value in HEADERS.items():
            self.send_header(key, value)
        # HSTS intentionally not sent: this fixture is localhost HTTP.
        super().end_headers()

if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 4173), Handler).serve_forever()
