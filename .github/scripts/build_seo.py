#!/usr/bin/env python3
"""Build crawler-facing metadata and an image-aware sitemap from public site data."""
from __future__ import annotations

import html
import json
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
BASE_URL = "https://thedeverfankhajo-bot.github.io/Golshiftehlabafi/"
SITEMAP_NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
IMAGE_NS = "http://www.google.com/schemas/sitemap-image/1.1"
IMAGE_RE = re.compile(r"^uploads/[\w.-]+\.(?:jpg|jpeg|png|webp|gif|avif)$", re.I)
FALLBACK_DESCRIPTION = (
    "گلشیفته لبافی، آرایشگر و استایلیست مو؛ معرفی خدمات زیبایی، میکاپ، شینیون و "
    "نمونه‌کارها. مشاهده گالری و تماس مستقیم برای هماهنگی نوبت."
)


def clean_text(value: object, limit: int) -> str:
    if not isinstance(value, str):
        return ""
    return re.sub(r"\s+", " ", value).strip()[:limit]


def safe_https(value: object) -> bool:
    if not isinstance(value, str):
        return False
    try:
        parsed = urlparse(value.strip())
        return (
            parsed.scheme == "https"
            and bool(parsed.hostname)
            and not parsed.username
            and not parsed.password
        )
    except ValueError:
        return False


def replace_meta(document: str, attribute: str, key: str, value: str) -> str:
    selector = re.compile(
        rf"\b{re.escape(attribute)}\s*=\s*(['\"]){re.escape(key)}\1",
        re.I,
    )
    content_attribute = re.compile(
        r"(\bcontent\s*=\s*)([\"']).*?\2",
        re.I | re.S,
    )
    replacement = html.escape(value, quote=True)
    found = False

    def update_tag(match: re.Match[str]) -> str:
        nonlocal found
        tag = match.group(0)
        if not selector.search(tag):
            return tag
        updated, count = content_attribute.subn(
            lambda part: part.group(1) + '"' + replacement + '"',
            tag,
            count=1,
        )
        if count != 1:
            raise ValueError(f"Unable to update {attribute}={key} metadata")
        found = True
        return updated

    result = re.sub(r"<meta\b[^>]*>", update_tag, document, flags=re.I)
    if not found:
        raise ValueError(f"Required metadata is missing: {attribute}={key}")
    return result


def update_json_ld(document: str, profile: dict[str, object], title: str) -> str:
    pattern = re.compile(
        r'(<script\b(?=[^>]*\bid=["\']structuredData["\'])[^>]*>)'
        r"(.*?)"
        r"(</script\s*>)",
        re.I | re.S,
    )
    match = pattern.search(document)
    if not match:
        raise ValueError("The structuredData JSON-LD block is missing")

    graph = json.loads(match.group(2))
    if not isinstance(graph, dict) or not isinstance(graph.get("@graph"), list):
        raise ValueError("The structuredData JSON-LD graph is invalid")

    name = clean_text(profile.get("name"), 80) or "گلشیفته لبافی"
    tagline = clean_text(profile.get("tagline"), 120) or "آرایشگر و استایلیست مو"
    bio = clean_text(profile.get("bio"), 500)
    phone = clean_text(profile.get("phone"), 25)
    instagram = profile.get("instagram")
    services = profile.get("services")

    for node in graph["@graph"]:
        if not isinstance(node, dict):
            continue
        node_type = node.get("@type")
        if node_type == "Person":
            node["name"] = name
            node["jobTitle"] = tagline
            if bio:
                node["description"] = bio
            if phone:
                node["telephone"] = phone
            else:
                node.pop("telephone", None)
            node["sameAs"] = [instagram] if safe_https(instagram) else []
            if isinstance(services, list):
                known = [clean_text(item, 120) for item in services if clean_text(item, 120)]
                if known:
                    node["knowsAbout"] = known[:12]
        elif node_type in {"WebSite", "WebPage"}:
            node["name"] = title

    encoded = json.dumps(graph, ensure_ascii=False, separators=(",", ":"))
    # User-editable content must never be able to terminate a script element.
    encoded = encoded.replace("&", r"\u0026").replace("<", r"\u003c").replace(">", r"\u003e")
    return document[:match.start()] + match.group(1) + encoded + match.group(3) + document[match.end():]


def parse_date(value: object) -> str | None:
    if not isinstance(value, str) or not value.strip():
        return None
    try:
        parsed = datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
        return parsed.date().isoformat()
    except ValueError:
        return None


def git_lastmod(path: str) -> str | None:
    try:
        result = subprocess.run(
            ["git", "log", "-1", "--format=%cs", "--", path],
            cwd=ROOT,
            check=False,
            capture_output=True,
            text=True,
            timeout=5,
        )
        value = result.stdout.strip()
        return value if re.fullmatch(r"\d{4}-\d{2}-\d{2}", value) else None
    except (OSError, subprocess.SubprocessError):
        return None


def published_images(items: object) -> list[dict[str, str]]:
    if not isinstance(items, list):
        return []
    valid: list[dict[str, str]] = []
    for item in items:
        if not isinstance(item, dict) or item.get("published") is not True or item.get("type") != "image":
            continue
        source = item.get("src")
        if not isinstance(source, str) or not IMAGE_RE.fullmatch(source):
            continue
        media = (ROOT / source).resolve()
        try:
            media.relative_to((ROOT / "uploads").resolve())
        except ValueError:
            continue
        if not media.is_file():
            continue
        valid.append({
            "src": source,
            "title": clean_text(item.get("title"), 200) or "نمونه‌کار گلشیفته لبافی",
            "description": clean_text(item.get("description"), 500),
            "sort": str(item.get("sortOrder", 0)),
            "id": clean_text(item.get("id"), 100),
        })
    return sorted(valid, key=lambda item: (float(item["sort"]) if item["sort"].replace(".", "", 1).isdigit() else 0, item["id"]))


def build_page_metadata(profile: dict[str, object], images: list[dict[str, str]]) -> None:
    document_path = ROOT / "index.html"
    document = document_path.read_text(encoding="utf-8")

    name = clean_text(profile.get("name"), 80) or "گلشیفته لبافی"
    tagline = clean_text(profile.get("tagline"), 120) or "آرایشگر و استایلیست مو"
    title = clean_text(profile.get("seoTitle"), 70) or f"{name} | {tagline}"
    title = title[:70]
    description = (
        clean_text(profile.get("seoDescription"), 160)
        or clean_text(profile.get("bio"), 160)
        or FALLBACK_DESCRIPTION
    )
    if len(description) < 70:
        description = FALLBACK_DESCRIPTION
    description = description[:160]

    title_pattern = re.compile(r"(<title\b[^>]*>).*?(</title\s*>)", re.I | re.S)
    document, count = title_pattern.subn(
        lambda match: match.group(1) + html.escape(title, quote=False) + match.group(2),
        document,
        count=1,
    )
    if count != 1:
        raise ValueError("The page title element is missing")

    document = replace_meta(document, "name", "description", description)
    document = replace_meta(document, "property", "og:title", title)
    document = replace_meta(document, "property", "og:description", description)
    document = replace_meta(document, "name", "twitter:title", title)
    document = replace_meta(document, "name", "twitter:description", description)

    if images:
        image = images[0]
        image_url = BASE_URL + image["src"]
        extension = image["src"].rsplit(".", 1)[-1].lower()
        mime = {
            "jpg": "image/jpeg",
            "jpeg": "image/jpeg",
            "png": "image/png",
            "webp": "image/webp",
            "gif": "image/gif",
            "avif": "image/avif",
        }.get(extension, "image/jpeg")
        alt = image["title"]
        document = replace_meta(document, "property", "og:image", image_url)
        document = replace_meta(document, "property", "og:image:alt", alt)
        document = replace_meta(document, "property", "og:image:type", mime)
        document = replace_meta(document, "name", "twitter:image", image_url)
        document = replace_meta(document, "name", "twitter:image:alt", alt)

    document = update_json_ld(document, profile, title)
    document_path.write_text(document, encoding="utf-8")


def build_sitemap(data: dict[str, object], images: list[dict[str, str]]) -> None:
    today = datetime.now(timezone.utc).date().isoformat()
    root_lastmod = (
        parse_date(data.get("updatedAt"))
        or git_lastmod("data/site.json")
        or git_lastmod("index.html")
        or today
    )
    privacy_lastmod = git_lastmod("privacy.html") or today

    ET.register_namespace("", SITEMAP_NS)
    ET.register_namespace("image", IMAGE_NS)
    sitemap = ET.Element(f"{{{SITEMAP_NS}}}urlset")

    for url, lastmod in (
        (BASE_URL, root_lastmod),
        (BASE_URL + "privacy.html", privacy_lastmod),
    ):
        entry = ET.SubElement(sitemap, f"{{{SITEMAP_NS}}}url")
        ET.SubElement(entry, f"{{{SITEMAP_NS}}}loc").text = url
        ET.SubElement(entry, f"{{{SITEMAP_NS}}}lastmod").text = lastmod
        if url == BASE_URL:
            for image in images:
                image_entry = ET.SubElement(entry, f"{{{IMAGE_NS}}}image")
                ET.SubElement(image_entry, f"{{{IMAGE_NS}}}loc").text = BASE_URL + image["src"]
                ET.SubElement(image_entry, f"{{{IMAGE_NS}}}title").text = image["title"]
                if image["description"]:
                    ET.SubElement(image_entry, f"{{{IMAGE_NS}}}caption").text = image["description"]

    ET.indent(sitemap, space="  ")
    ET.ElementTree(sitemap).write(
        ROOT / "sitemap.xml",
        encoding="utf-8",
        xml_declaration=True,
    )


def main() -> int:
    try:
        data = json.loads((ROOT / "data/site.json").read_text(encoding="utf-8"))
        if not isinstance(data, dict) or not isinstance(data.get("profile"), dict):
            raise ValueError("data/site.json must contain a profile object")
        images = published_images(data.get("items"))
        build_page_metadata(data["profile"], images)
        build_sitemap(data, images)
        print(
            "SEO build passed: profile metadata, JSON-LD, Open Graph, "
            f"Twitter cards and sitemap ({len(images)} published image(s))."
        )
        return 0
    except (OSError, ValueError, TypeError, json.JSONDecodeError) as exc:
        print(f"SEO build failed: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
