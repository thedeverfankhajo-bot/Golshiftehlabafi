#!/usr/bin/env python3
"""Dependency-free release checks for the static GitHub Pages site."""
from __future__ import annotations

import json
import math
from datetime import date, datetime
import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
BASE_URL = "https://thedeverfankhajo-bot.github.io/Golshiftehlabafi/"
ERRORS: list[str] = []
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input",
        "link", "meta", "param", "source", "track", "wbr"}


def require(condition: bool, message: str) -> None:
    if not condition:
        ERRORS.append(message)


def load_json(name: str):
    try:
        return json.loads((ROOT / name).read_text(encoding="utf-8"))
    except Exception as exc:
        ERRORS.append(f"{name}: invalid JSON ({exc})")
        return None


def safe_https(value: object) -> bool:
    if not isinstance(value, str):
        return False
    try:
        parsed = urlparse(value.strip())
        return (parsed.scheme == "https" and bool(parsed.hostname)
                and not parsed.username and not parsed.password)
    except ValueError:
        return False


def safe_relative_file(value: object, pattern: re.Pattern[str], folder: str) -> Path | None:
    if not isinstance(value, str) or not pattern.fullmatch(value):
        return None
    candidate = (ROOT / value).resolve()
    try:
        candidate.relative_to((ROOT / folder).resolve())
    except ValueError:
        return None
    return candidate


def media_signature_ok(path: Path) -> bool:
    try:
        head = path.read_bytes()[:32]
    except OSError:
        return False
    suffix = path.suffix.lower()
    if suffix in {".jpg", ".jpeg"}:
        return head.startswith(b"\xff\xd8\xff")
    if suffix == ".png":
        return head.startswith(b"\x89PNG\r\n\x1a\n")
    if suffix == ".webp":
        return len(head) >= 12 and head[:4] == b"RIFF" and head[8:12] == b"WEBP"
    if suffix == ".gif":
        return head.startswith((b"GIF87a", b"GIF89a"))
    if suffix == ".avif":
        return len(head) >= 12 and head[4:8] == b"ftyp" and head[8:12] in {b"avif", b"avis"}
    if suffix in {".mp4", ".mov"}:
        return len(head) >= 8 and head[4:8] == b"ftyp"
    if suffix == ".webm":
        return head.startswith(b"\x1a\x45\xdf\xa3")
    return False


data = load_json("data/site.json")
manifest = load_json("manifest.webmanifest")
IMAGE_RE = re.compile(r"^uploads/[\w.-]+\.(?:jpg|jpeg|png|webp|gif|avif)$", re.I)
VIDEO_RE = re.compile(r"^uploads/[\w.-]+\.(?:mp4|webm|mov)$", re.I)

require(isinstance(data, dict), "data/site.json must be an object")
if isinstance(data, dict):
    require(data.get("schemaVersion") == 1, "unsupported data schemaVersion")
    updated_at = data.get("updatedAt")
    if updated_at is not None:
        require(isinstance(updated_at, str), "updatedAt must be ISO 8601 text")
        if isinstance(updated_at, str):
            try:
                parsed_updated_at = datetime.fromisoformat(updated_at.replace("Z", "+00:00"))
                require(parsed_updated_at.tzinfo is not None,
                        "updatedAt must include a timezone")
            except ValueError:
                ERRORS.append("updatedAt must be a valid ISO 8601 timestamp")
    profile = data.get("profile")
    items = data.get("items")
    require(isinstance(profile, dict), "profile must be an object")
    require(isinstance(items, list), "items must be an array")

    if isinstance(profile, dict):
        limits = {
            "name": 80, "tagline": 120, "bio": 700, "phone": 25,
            "instagram": 2048, "threads": 2048, "seoTitle": 70,
            "seoDescription": 160,
        }
        for field, limit in limits.items():
            value = profile.get(field, "")
            require(isinstance(value, str) and len(value) <= limit,
                    f"profile.{field} must be text up to {limit} characters")
        require(bool(profile.get("name", "").strip()), "profile.name is required")
        phone = profile.get("phone", "")
        if phone:
            digits = re.sub(r"\D", "", phone)
            require(bool(re.fullmatch(r"[+\d\s().-]+", phone)) and 7 <= len(digits) <= 15,
                    "profile.phone must contain 7 to 15 digits and safe phone characters")
        for field in ("instagram", "threads"):
            value = profile.get(field, "")
            require(not value or safe_https(value), f"profile.{field} must be safe HTTPS")
        services = profile.get("services", [])
        require(isinstance(services, list) and len(services) <= 12
                and all(isinstance(item, str) and 0 < len(item.strip()) <= 120 for item in services),
                "profile.services must contain at most 12 non-empty strings up to 120 characters")

    if isinstance(items, list):
        require(len(items) <= 500, "site gallery cannot exceed 500 items")
        ids: set[str] = set()
        for number, item in enumerate(items, 1):
            label = f"gallery item {number}"
            require(isinstance(item, dict), f"{label} must be an object")
            if not isinstance(item, dict):
                continue
            item_id = item.get("id")
            require(isinstance(item_id, str) and bool(item_id.strip()) and len(item_id) <= 100,
                    f"{label}: id is required and must be at most 100 characters")
            if isinstance(item_id, str):
                require(item_id not in ids, f"{label}: duplicate id {item_id}")
                ids.add(item_id)

            item_type = item.get("type")
            require(item_type in {"image", "video", "link"}, f"{label}: invalid type")
            require(isinstance(item.get("title"), str) and len(item.get("title", "")) <= 200,
                    f"{label}: title must be text up to 200 characters")
            require(isinstance(item.get("category", ""), str) and len(item.get("category", "")) <= 100,
                    f"{label}: category must be text up to 100 characters")
            require(isinstance(item.get("description", ""), str) and len(item.get("description", "")) <= 1000,
                    f"{label}: description must be text up to 1000 characters")
            require(isinstance(item.get("published"), bool), f"{label}: published must be boolean")
            order = item.get("sortOrder", 0)
            require(isinstance(order, (int, float)) and not isinstance(order, bool)
                    and math.isfinite(float(order)) and order >= 0,
                    f"{label}: sortOrder must be a finite non-negative number")

            source = item.get("src")
            if item_type == "image":
                media = safe_relative_file(source, IMAGE_RE, "uploads")
                require(media is not None, f"{label}: invalid image path")
                if media:
                    require(media.is_file(), f"{label}: missing image {source}")
                    if media.is_file():
                        size = media.stat().st_size
                        maximum = 2.5 * 1024 * 1024 if media.suffix.lower() == ".gif" else 4 * 1024 * 1024
                        require(0 < size <= maximum, f"{label}: image is outside the allowed size")
                        require(media_signature_ok(media), f"{label}: image signature does not match extension")
            elif item_type == "video":
                media = safe_relative_file(source, VIDEO_RE, "uploads")
                require(media is not None, f"{label}: invalid video path")
                if media:
                    require(media.is_file(), f"{label}: missing video {source}")
                    if media.is_file():
                        require(0 < media.stat().st_size <= 10 * 1024 * 1024,
                                f"{label}: video exceeds 10 MB")
                        require(media_signature_ok(media), f"{label}: video signature does not match extension")
            elif item_type == "link":
                require(safe_https(source), f"{label}: link must be safe HTTPS")

if isinstance(manifest, dict):
    require(manifest.get("start_url") == "./", "manifest start_url must be relative")
    require(manifest.get("scope") == "./", "manifest scope must be relative")
    require(bool(manifest.get("name")) and bool(manifest.get("short_name")),
            "manifest names are required")
    icons = manifest.get("icons", [])
    require(isinstance(icons, list) and bool(icons), "manifest must define at least one icon")
    if isinstance(icons, list):
        for icon in icons:
            source = icon.get("src") if isinstance(icon, dict) else None
            require(isinstance(source, str) and (ROOT / source).is_file(),
                    f"manifest icon missing: {source}")


class HtmlAudit(HTMLParser):
    """Check page structure, script closure, document metadata and JSON-LD."""

    def __init__(self, filename: str):
        super().__init__(convert_charrefs=True)
        self.filename = filename
        self.ids: set[str] = set()
        self.references: list[str] = []
        self.meta: dict[str, str] = {}
        self.canonical: str | None = None
        self.html_attrs: dict[str, str] = {}
        self.html_seen = self.html_closed = False
        self.head_seen = self.head_closed = False
        self.body_seen = self.body_closed = False
        self.doctype_seen = False
        self.title_open = self.title_closed = False
        self.title_parts: list[str] = []
        self.main_count = self.h1_count = 0
        self.script_starts = self.script_ends = self.open_scripts = 0
        self.active_jsonld: list[str] | None = None
        self.jsonld_blocks: list[str] = []

    def handle_decl(self, decl: str) -> None:
        if decl.strip().lower() == "doctype html":
            self.doctype_seen = True

    def handle_starttag(self, tag: str, attrs) -> None:
        values = dict(attrs)
        if tag == "html":
            self.html_seen = True
            self.html_attrs = values
        elif tag == "head":
            self.head_seen = True
        elif tag == "body":
            self.body_seen = True
        elif tag == "main":
            self.main_count += 1
        elif tag == "h1":
            self.h1_count += 1
        elif tag == "title":
            self.title_open = True
        elif tag == "script":
            self.script_starts += 1
            self.open_scripts += 1
            if (values.get("type") or "").strip().lower() == "application/ld+json":
                if self.active_jsonld is not None:
                    ERRORS.append(f"{self.filename}: nested JSON-LD script blocks")
                self.active_jsonld = []

        element_id = values.get("id")
        if element_id:
            require(element_id not in self.ids, f"{self.filename}: duplicate id {element_id}")
            self.ids.add(element_id)

        for key in ("src", "href"):
            value = values.get(key, "")
            if not value or value.startswith(("#", "http://", "https://", "mailto:", "tel:", "data:", "blob:", "//")):
                continue
            path = urlparse(value).path
            if path:
                self.references.append(path)

        if tag == "meta":
            key = values.get("name") or values.get("property")
            if key:
                self.meta[key.lower()] = values.get("content", "")
        if tag == "link" and values.get("rel", "").lower() == "canonical":
            self.canonical = values.get("href")

    def handle_endtag(self, tag: str) -> None:
        if tag == "script":
            if self.open_scripts:
                self.open_scripts -= 1
                self.script_ends += 1
            else:
                ERRORS.append(f"{self.filename}: unexpected closing script tag")
            if self.active_jsonld is not None:
                self.jsonld_blocks.append("".join(self.active_jsonld))
                self.active_jsonld = None
        elif tag == "title":
            self.title_open = False
            self.title_closed = True
        elif tag == "head":
            self.head_closed = True
        elif tag == "body":
            self.body_closed = True
        elif tag == "html":
            self.html_closed = True

    def handle_data(self, value: str) -> None:
        if self.active_jsonld is not None:
            self.active_jsonld.append(value)
        if self.title_open:
            self.title_parts.append(value)

    def handle_startendtag(self, tag: str, attrs) -> None:
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)


HTML_FILES = ("index.html", "admin.html", "privacy.html", "offline.html", "404.html")
for filename in HTML_FILES:
    page = ROOT / filename
    require(page.is_file(), f"missing required page {filename}")
    if not page.is_file():
        continue
    audit = HtmlAudit(filename)
    try:
        audit.feed(page.read_text(encoding="utf-8"))
        audit.close()
    except Exception as exc:
        ERRORS.append(f"{filename}: malformed HTML ({exc})")
        continue

    require(audit.doctype_seen, f"{filename}: HTML5 doctype is required")
    require(audit.html_seen and audit.html_closed, f"{filename}: html element must be present and closed")
    require(audit.head_seen and audit.head_closed, f"{filename}: head element must be present and closed")
    require(audit.body_seen and audit.body_closed, f"{filename}: body element must be present and closed")
    require(audit.script_starts == audit.script_ends and audit.open_scripts == 0,
            f"{filename}: script element is unclosed or unexpectedly closed")
    require(audit.title_closed and bool("".join(audit.title_parts).strip()),
            f"{filename}: a non-empty, closed title is required")

    for reference in audit.references:
        if reference.startswith(("../", "/")):
            ERRORS.append(f"{filename}: absolute or parent-directory reference is not allowed: {reference}")
            continue
        local = (ROOT / reference).resolve()
        try:
            local.relative_to(ROOT.resolve())
        except ValueError:
            ERRORS.append(f"{filename}: asset escapes repository: {reference}")
            continue
        require(local.exists(), f"{filename}: missing local asset {reference}")

    if filename == "index.html":
        require(audit.html_attrs.get("lang", "").lower().startswith("fa"),
                "homepage language must be declared as Persian")
        require(audit.html_attrs.get("dir", "").lower() == "rtl",
                "homepage direction must be RTL")
        require(audit.canonical == BASE_URL, "homepage canonical URL mismatch")
        require(len(audit.meta.get("description", "")) >= 70, "homepage meta description too short")
        require("noindex" not in audit.meta.get("robots", "").lower(),
                "homepage must remain indexable")
        require(bool(audit.meta.get("og:title")), "homepage missing Open Graph title")
        require(bool(audit.meta.get("og:description")), "homepage missing Open Graph description")
        require(safe_https(audit.meta.get("og:image", "")),
                "homepage Open Graph image must be an HTTPS URL")
        require(audit.main_count == 1, "homepage must contain exactly one main element")
        require(audit.h1_count >= 1, "homepage must contain a primary h1 heading")
        homepage_source = page.read_text(encoding="utf-8")
        for control_id in ("themeToggle", "shareButton", "gallerySort", "galleryResults",
                           "dialogPrevious", "dialogNext", "scrollProgress", "backToTop"):
            require(f'id="{control_id}"' in homepage_source,
                    f"homepage missing enhanced control {control_id}")
        app_source = (ROOT / "app.js").read_text(encoding="utf-8")
        css_source = (ROOT / "styles.css").read_text(encoding="utf-8")
        require("navigator.share" in app_source,
                "app.js must support native website sharing")
        require("localStorage.setItem(\"golshifteh.theme\"" in app_source,
                "app.js must persist the display preference")
        require("ArrowLeft" in app_source and "ArrowRight" in app_source,
                "gallery lightbox must support keyboard navigation")
        require("innerHTML" not in app_source,
                "public app.js must avoid dynamic HTML string injection")
        require(':root[data-theme="dark"]' in css_source,
                "styles.css must include the dark theme")

        require(bool(audit.jsonld_blocks), "homepage missing a closed JSON-LD script block")
        for number, block in enumerate(audit.jsonld_blocks, 1):
            try:
                parsed = json.loads(block)
                require(isinstance(parsed, dict), f"JSON-LD block {number} must be an object")
                require(parsed.get("@context") == "https://schema.org",
                        f"JSON-LD block {number} has an invalid schema context")
                require(isinstance(parsed.get("@graph"), list) and bool(parsed["@graph"]),
                        f"JSON-LD block {number} must define a non-empty graph")
            except Exception as exc:
                ERRORS.append(f"homepage JSON-LD block {number}: invalid JSON ({exc})")
    elif filename == "admin.html":
        require("noindex" in audit.meta.get("robots", "").lower(),
                "admin page must remain noindex")
    elif filename == "404.html":
        require("noindex" in audit.meta.get("robots", "").lower(),
                "404 page must be noindex")

robots_path = ROOT / "robots.txt"
robots = robots_path.read_text(encoding="utf-8") if robots_path.exists() else ""
require("User-agent: *" in robots and "Allow: /" in robots,
        "robots.txt must allow public crawling")
require("Disallow: /admin.html" not in robots,
        "robots.txt must not hide admin noindex directive from crawlers")
require("Disallow: /workers/" in robots,
        "robots.txt should exclude implementation-only Worker files")
require(f"Sitemap: {BASE_URL}sitemap.xml" in robots,
        "robots.txt sitemap URL mismatch")

sitemap_path = ROOT / "sitemap.xml"
if sitemap_path.exists():
    try:
        sitemap = ET.parse(sitemap_path).getroot()
        ns = {
            "sm": "http://www.sitemaps.org/schemas/sitemap/0.9",
            "image": "http://www.google.com/schemas/sitemap-image/1.1",
        }
        loc_nodes = sitemap.findall("sm:url/sm:loc", ns)
        urls = [node.text for node in loc_nodes]
        url_set = set(urls)
        require(BASE_URL in url_set, "sitemap missing homepage")
        require(BASE_URL + "privacy.html" in url_set, "sitemap missing privacy page")
        require(len(urls) == len(url_set), "sitemap contains duplicate page URLs")
        require(all("/admin.html" not in (url or "") for url in urls),
                "sitemap must not list admin page")
        for node in loc_nodes:
            require(bool(node.text and node.text.startswith(BASE_URL)),
                    "unexpected sitemap host or path")
        for node in sitemap.findall(".//image:image/image:loc", ns):
            image_url = node.text or ""
            require(image_url.startswith(BASE_URL), "sitemap image must use site HTTPS origin")
            if image_url.startswith(BASE_URL):
                image_path = safe_relative_file(
                    image_url[len(BASE_URL):], IMAGE_RE, "uploads"
                )
                require(image_path is not None and image_path.is_file(),
                        f"sitemap image is missing or unsafe: {image_url}")
        for node in sitemap.findall(".//image:image/image:title", ns):
            require(bool((node.text or "").strip()), "sitemap image title must not be empty")

        sitemap_image_nodes = sitemap.findall(".//image:image/image:loc", ns)
        sitemap_image_urls = [node.text or "" for node in sitemap_image_nodes]
        require(len(sitemap_image_urls) == len(set(sitemap_image_urls)),
                "sitemap contains duplicate image URLs")
        expected_image_urls: set[str] = set()
        if isinstance(data, dict) and isinstance(data.get("items"), list):
            for item in data["items"]:
                if not isinstance(item, dict) or item.get("published") is not True or item.get("type") != "image":
                    continue
                source = item.get("src")
                media = safe_relative_file(source, IMAGE_RE, "uploads")
                if media is not None and media.is_file():
                    expected_image_urls.add(BASE_URL + source)
        require(set(sitemap_image_urls) == expected_image_urls,
                "sitemap image entries must match all and only published gallery images")

        for node in sitemap.findall(".//sm:lastmod", ns):
            try:
                date.fromisoformat((node.text or "").strip())
            except ValueError:
                ERRORS.append("sitemap lastmod values must be valid ISO calendar dates")
    except Exception as exc:
        ERRORS.append(f"sitemap.xml: invalid XML ({exc})")
else:
    ERRORS.append("missing sitemap.xml")

# This catches common accidental commits; GitHub secret scanning is still needed.
credential_patterns = [
    re.compile(r"\bgithub_pat_[A-Za-z0-9_]{25,}\b"),
    re.compile(r"\bgh[pousr]_[A-Za-z0-9]{25,}\b"),
    re.compile(r"\bAKIA[0-9A-Z]{16}\b"),
    re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b"),
    re.compile(r"\bxox[baprs]-[A-Za-z0-9-]{20,}\b"),
    re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
]
text_extensions = {".js", ".html", ".json", ".md", ".yml", ".yaml", ".toml", ".txt", ".xml"}
for path in ROOT.rglob("*"):
    if not path.is_file() or any(part in {".git", "uploads", "node_modules"} for part in path.parts):
        continue
    if path.suffix.lower() not in text_extensions:
        continue
    try:
        content = path.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        continue
    for pattern in credential_patterns:
        require(not pattern.search(content),
                f"possible credential material in {path.relative_to(ROOT)}")

if ERRORS:
    print("Site validation failed:")
    for error in ERRORS:
        print(" - " + error)
    sys.exit(1)

print("Site validation passed: data/schema, media signatures and sizes, HTML structure, "
      "JSON-LD, local assets, SEO, robots, sitemap and credential scan.")
