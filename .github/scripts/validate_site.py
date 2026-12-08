#!/usr/bin/env python3
"""Validate the static site before a GitHub Pages deployment."""
from __future__ import annotations
import json
import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
BASE_URL = "https://thedeverfankhajo-bot.github.io/Golshiftehlabafi/"
ERRORS = []

def require(condition, message):
    if not condition:
        ERRORS.append(message)

def load_json(path):
    try:
        return json.loads((ROOT / path).read_text(encoding="utf-8"))
    except Exception as exc:
        ERRORS.append(f"{path}: invalid JSON ({exc})")
        return None

data = load_json("data/site.json")
manifest = load_json("manifest.webmanifest")
require(isinstance(data, dict), "data/site.json must be an object")
if isinstance(data, dict):
    require(data.get("schemaVersion") == 1, "unsupported data schemaVersion")
    profile, items = data.get("profile"), data.get("items")
    require(isinstance(profile, dict), "profile must be an object")
    require(isinstance(items, list), "items must be an array")
    if isinstance(profile, dict):
        require(isinstance(profile.get("name"), str) and bool(profile["name"].strip()), "profile.name is required")
        services = profile.get("services", [])
        require(isinstance(services, list), "profile.services must be an array")
        if isinstance(services, list):
            require(len(services) <= 12 and all(isinstance(v, str) and v.strip() for v in services),
                    "profile.services must contain at most 12 non-empty strings")
    if isinstance(items, list):
        require(len(items) <= 500, "site gallery cannot exceed 500 items")
        ids = set()
        image_re = re.compile(r"^uploads/[\w.-]+\.(?:jpg|jpeg|png|webp|gif|avif)$", re.I)
        video_re = re.compile(r"^uploads/[\w.-]+\.(?:mp4|webm|mov)$", re.I)
        for number, item in enumerate(items, 1):
            label = f"gallery item {number}"
            require(isinstance(item, dict), f"{label} must be an object")
            if not isinstance(item, dict):
                continue
            item_id = item.get("id")
            require(isinstance(item_id, str) and bool(item_id.strip()), f"{label}: id is required")
            if isinstance(item_id, str):
                require(item_id not in ids, f"{label}: duplicate id {item_id}")
                ids.add(item_id)
            require(item.get("type") in {"image", "video", "link"}, f"{label}: invalid type")
            require(isinstance(item.get("title"), str) and len(item.get("title", "")) <= 200,
                    f"{label}: title must be text up to 200 characters")
            require(isinstance(item.get("published"), bool), f"{label}: published must be boolean")
            order = item.get("sortOrder", 0)
            require(isinstance(order, (int, float)) and not isinstance(order, bool) and order >= 0,
                    f"{label}: sortOrder must be non-negative")
            source = item.get("src")
            if item.get("type") == "image":
                require(isinstance(source, str) and bool(image_re.fullmatch(source)), f"{label}: invalid image path")
                if isinstance(source, str) and image_re.fullmatch(source):
                    require((ROOT / source).is_file(), f"{label}: missing image {source}")
            elif item.get("type") == "video":
                require(isinstance(source, str) and bool(video_re.fullmatch(source)), f"{label}: invalid video path")
                if isinstance(source, str) and video_re.fullmatch(source):
                    require((ROOT / source).is_file(), f"{label}: missing video {source}")
            elif item.get("type") == "link":
                parsed = urlparse(source if isinstance(source, str) else "")
                require(parsed.scheme == "https" and bool(parsed.hostname) and
                        not parsed.username and not parsed.password, f"{label}: link must be safe HTTPS")

if isinstance(manifest, dict):
    require(manifest.get("start_url") == "./", "manifest start_url must be relative")
    require(manifest.get("scope") == "./", "manifest scope must be relative")
    require(bool(manifest.get("name")) and bool(manifest.get("short_name")), "manifest names are required")

class HtmlAudit(HTMLParser):
    def __init__(self, filename):
        super().__init__(convert_charrefs=True)
        self.filename = filename
        self.ids = set()
        self.references = []
        self.meta = {}
        self.canonical = None
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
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
    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

for filename in ("index.html", "admin.html", "privacy.html", "offline.html", "404.html"):
    html_file = ROOT / filename
    require(html_file.is_file(), f"missing required page {filename}")
    if not html_file.is_file():
        continue
    audit = HtmlAudit(filename)
    try:
        audit.feed(html_file.read_text(encoding="utf-8"))
    except Exception as exc:
        ERRORS.append(f"{filename}: malformed HTML ({exc})")
        continue
    for reference in audit.references:
        if reference.startswith("../"):
            ERRORS.append(f"{filename}: parent-directory asset reference not allowed: {reference}")
            continue
        local = (ROOT / reference.lstrip("./")).resolve()
        try:
            local.relative_to(ROOT.resolve())
        except ValueError:
            ERRORS.append(f"{filename}: asset escapes repository: {reference}")
            continue
        require(local.exists(), f"{filename}: missing local asset {reference}")
    if filename == "index.html":
        require(audit.canonical == BASE_URL, "homepage canonical URL mismatch")
        require(len(audit.meta.get("description", "")) >= 70, "homepage meta description too short")
        require("index" in audit.meta.get("robots", "").lower(), "homepage must be indexable")
        content = html_file.read_text(encoding="utf-8")
        require("application/ld+json" in content, "homepage missing structured data")
        require('id="languageGate"' not in content, "homepage must not contain an access interstitial")
    if filename == "admin.html":
        require("noindex" in audit.meta.get("robots", "").lower(), "admin page must remain noindex")
    if filename == "404.html":
        require("noindex" in audit.meta.get("robots", "").lower(), "404 page must be noindex")

robots_file = ROOT / "robots.txt"
robots = robots_file.read_text(encoding="utf-8") if robots_file.exists() else ""
require("User-agent: *" in robots and "Allow: /" in robots, "robots.txt must allow public crawling")
require("Disallow: /admin.html" not in robots, "robots.txt must not block crawlers from reading admin noindex")
require(f"Sitemap: {BASE_URL}sitemap.xml" in robots, "robots sitemap URL mismatch")

sitemap_file = ROOT / "sitemap.xml"
if sitemap_file.exists():
    try:
        sitemap = ET.parse(sitemap_file).getroot()
        ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        urls = {node.text for node in sitemap.findall("sm:url/sm:loc", ns)}
        require(BASE_URL in urls, "sitemap missing homepage")
        require(BASE_URL + "privacy.html" in urls, "sitemap missing privacy page")
        require(all("/admin.html" not in (url or "") for url in urls), "sitemap must not list admin page")
        for node in sitemap.findall("sm:url/sm:loc", ns):
            require(bool(node.text and node.text.startswith(BASE_URL)), "unexpected sitemap host or path")
    except Exception as exc:
        ERRORS.append(f"sitemap.xml: invalid XML ({exc})")
else:
    ERRORS.append("missing sitemap.xml")

if isinstance(manifest, dict):
    for icon in manifest.get("icons", []):
        source = icon.get("src") if isinstance(icon, dict) else None
        require(isinstance(source, str) and (ROOT / source).is_file(), f"manifest icon missing: {source}")

patterns = [
    re.compile(r"\bgithub_pat_[A-Za-z0-9_]{25,}\b"),
    re.compile(r"\bghp_[A-Za-z0-9]{25,}\b"),
    re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
]
for path in ROOT.rglob("*"):
    if not path.is_file() or any(part in {".git", "uploads"} for part in path.parts):
        continue
    if path.suffix.lower() not in {".js", ".html", ".json", ".md", ".yml", ".yaml", ".toml", ".txt", ".xml"}:
        continue
    try:
        content = path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        continue
    for pattern in patterns:
        require(not pattern.search(content), f"possible credential material in {path.relative_to(ROOT)}")

if ERRORS:
    print("Site validation failed:")
    for error in ERRORS:
        print(" - " + error)
    sys.exit(1)
print("Site validation passed: schema, media, HTML IDs/assets, SEO, robots, sitemap and credential scan.")
