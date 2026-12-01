#!/usr/bin/env python3
"""Download the real, freely licensed Wikimedia photographs used by Welcome to Bolivia.

Runs in GitHub Actions (not in students' browsers). Produces self-hosted JPEGs
and a photography attribution manifest. Uses the Commons API for source metadata.
"""
from __future__ import annotations
import hashlib
import html
import json
import pathlib
import time
import urllib.error
import urllib.parse
import urllib.request
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parents[1]
PHOTO_DIR = ROOT / "assets" / "photos"
CREDITS = ROOT / "PHOTO_CREDITS.md"
API = "https://commons.wikimedia.org/w/api.php"
USER_AGENT = "WelcomeToBolivia/1.0 (https://github.com/VagabonDigital/WelcomeToBolivia; educational project)"
PHOTOS = [
    ("cover", "Mi Teleférico, La Paz, Bolivia (cropped).jpg"),
    ("navy", "Armada boliviana.jpg"),
    ("clock", "Reloj con números en orden antihorario del Palacio de gobierno.jpg"),
    ("dinosaurs", "Cal Orcko fossil tracks 1.jpg"),
    ("zebras", "La Paz traffic zebra.jpg"),
    ("frog", "Telmatobius culeus VA.jpg"),
    ("salar", "SAL - Reflections in shallow water at Salar de Uyuni, Bolivia, 2013.jpg"),
    ("potosi", "Cerro Rico over Potosí, Bolivia.jpg"),
    ("languages", "Mujeres aymaras en Comanche (1).jpg"),
    ("dolphin", "Inia geoffrensis boliviensis 9274062.jpg"),
    ("tiwanaku", "Puerta del Sol, Tiwanaku.jpg"),
]

class TextOnly(HTMLParser):
    def __init__(self):
        super().__init__()
        self.pieces = []
    def handle_data(self, data):
        self.pieces.append(data)

def strip_markup(value):
    p = TextOnly()
    p.feed(value or "")
    return " ".join(html.unescape("".join(p.pieces)).split())

def get_bytes(url, expect_image=False):
    last = None
    for attempt in range(4):
        try:
            req = urllib.request.Request(
                url,
                headers={"User-Agent": USER_AGENT, "Accept": "image/jpeg,image/*;q=0.9,*/*;q=0.5" if expect_image else "application/json"}
            )
            with urllib.request.urlopen(req, timeout=75) as response:
                data = response.read(18 * 1024 * 1024)
                if expect_image:
                    if not data.startswith(b"\xff\xd8\xff"):
                        raise ValueError(f"Not JPEG data; content type {response.headers.get('content-type')!r}")
                    if len(data) < 2500:
                        raise ValueError("Downloaded JPEG is suspiciously small")
                return data
        except (urllib.error.HTTPError, urllib.error.URLError, ValueError, TimeoutError) as exc:
            last = exc
            print(f"    Attempt {attempt+1}/4: {exc}", flush=True)
            time.sleep(2 + attempt * 3)
    raise RuntimeError(f"Could not retrieve {url}: {last}")

def info_for(filename):
    title = "File:" + filename
    qs = urllib.parse.urlencode({
        "action": "query", "format": "json", "formatversion": "2",
        "prop": "imageinfo", "iiprop": "url|extmetadata",
        "iiurlwidth": 1280, "titles": title
    })
    doc = json.loads(get_bytes(API + "?" + qs))
    pages = doc.get("query", {}).get("pages", [])
    if not pages or "imageinfo" not in pages[0]:
        raise RuntimeError(f"Commons returned no image metadata for {title}")
    return pages[0]["imageinfo"][0]

def original_url(filename):
    canonical = filename.replace(" ", "_")
    h = hashlib.md5(canonical.encode("utf-8")).hexdigest()
    return "https://upload.wikimedia.org/wikipedia/commons/" + h[0] + "/" + h[:2] + "/" + urllib.parse.quote(canonical)

def commons_page(filename):
    return "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(filename.replace(" ", "_"))

def get_photo(filename):
    metadata = None
    try:
        metadata = info_for(filename)
        candidates = [metadata.get("thumburl"), metadata.get("url"), original_url(filename)]
    except Exception as exc:
        print(f"    Commons metadata warning: {exc}; attempting file URL", flush=True)
        candidates = [original_url(filename)]
    errors = []
    for url in dict.fromkeys(filter(None, candidates)):
        try:
            return get_bytes(url, expect_image=True), metadata
        except Exception as exc:
            errors.append(str(exc))
    raise RuntimeError("; ".join(errors))

def main():
    PHOTO_DIR.mkdir(parents=True, exist_ok=True)
    credit_lines = [
        "# Photo sources and licences",
        "",
        "Photographs are sourced from Wikimedia Commons. Each image is self-hosted by this",
        "educational repository to avoid broken cross-site image hotlinks.",
        "View the linked original files for their licence details and any conditions.",
        "",
    ]
    failed = []
    for idx, (slug, filename) in enumerate(PHOTOS, 1):
        destination = PHOTO_DIR / (slug + ".jpg")
        print(f"[{idx:02d}/{len(PHOTOS)}] {slug}: {filename}", flush=True)
        try:
            if destination.exists() and destination.stat().st_size > 2500:
                data = destination.read_bytes()
                if not data.startswith(b"\xff\xd8\xff"):
                    destination.unlink()
                    data, info = get_photo(filename)
                    destination.write_bytes(data)
                else:
                    info = info_for(filename)
            else:
                data, info = get_photo(filename)
                destination.write_bytes(data)
            meta = (info or {}).get("extmetadata", {})
            author = strip_markup(meta.get("Artist", {}).get("value", "")) or "See original file"
            licence = strip_markup(meta.get("LicenseShortName", {}).get("value", "")) or "See original file"
            licence_url = meta.get("LicenseUrl", {}).get("value", "")
            size_kb = len(data) // 1024
            print(f"    OK: {size_kb} KiB; {licence}", flush=True)
            credit_lines.extend([
                f"## {idx:02d}. {slug.title()}",
                f"- **Image:** [{filename}]({commons_page(filename)})",
                f"- **Creator / credit:** {author}",
                f"- **Licence:** {licence}" + (f" — {licence_url}" if licence_url else ""),
                f"- **Local file:** assets/photos/{slug}.jpg",
                ""
            ])
        except Exception as exc:
            failed.append(f"{slug}: {exc}")
            print(f"    FAILED: {exc}", flush=True)
        time.sleep(1)
    if failed:
        print("\nThe following photos could not be downloaded:", flush=True)
        for fail in failed:
            print(" - " + fail, flush=True)
        raise SystemExit(1)
    CREDITS.write_text("\n".join(credit_lines), encoding="utf-8")
    print(f"\nSuccessfully downloaded all {len(PHOTOS)} actual photographs.", flush=True)

if __name__ == "__main__":
    main()
