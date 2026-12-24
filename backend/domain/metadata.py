"""Archive image URL validation, response parsing, and metadata enrichment."""

import json
import logging
import re
from collections.abc import Iterator
from functools import lru_cache
from typing import Any, Literal
from urllib.parse import urlsplit

from backend.domain.config import ARCHIVE_HOST, REPO_ROOT

logger = logging.getLogger(__name__)

IMAGE_URL = (
    r"""https?://[^\s<>"')\]|]+?\.jpg(?:[?#][^\s<>"')\]|]*)?(?=$|[\s<>"')\]|.,])"""
)
PHOTO_LINE = re.compile(
    rf"^\s*(?:[-*]\s+)?\[\[(DIRECT|RELATED)\s*\|\s*({IMAGE_URL})"
    r"(?:\s*\|\s*([^\]]+))?\s*\]\]\s*$",
    re.IGNORECASE,
)
LEGACY_IMAGE_LINK = re.compile(
    rf"!?\[[^\]\n]*\]\(({IMAGE_URL})\)|<({IMAGE_URL})>|({IMAGE_URL})",
    re.IGNORECASE,
)


def is_archive_image(url: str) -> bool:
    """Return True if url points to an image on the CEAAC R2 archive host."""
    try:
        image = urlsplit(url)
    except ValueError:
        return False
    return (
        image.scheme == "https"
        and image.netloc == ARCHIVE_HOST
        and image.path.startswith("/images/")
        and image.path.lower().endswith(".jpg")
    )


def archive_urls(content: str) -> Iterator[str]:
    """Yield valid archive image URLs found in markdown or raw text."""
    for link in LEGACY_IMAGE_LINK.finditer(content):
        url = next(group for group in link.groups() if group is not None)
        if is_archive_image(url):
            yield url


def parse_archive_response(
    content: str,
    verified_urls: set[str] | None = None,
) -> tuple[str, dict[str, tuple[Literal["direct", "related", "unverified"], str]]]:
    """Separate prose from verified photo tags and return ordered photo matches."""
    prose: list[str] = []
    photos: dict[str, tuple[Literal["direct", "related", "unverified"], str]] = {}

    for line in content.splitlines():
        photo = PHOTO_LINE.fullmatch(line)
        if photo:
            match_type, url, detail = photo.groups()
            if verified_urls is None:
                if is_archive_image(url):
                    photos.setdefault(url, ("unverified", "Correspondance à vérifier"))
                continue
            if url not in verified_urls:
                continue
            existing = photos.get(url)
            already_related = existing is not None and existing[0] == "related"
            if match_type.upper() == "RELATED":
                detail_text = (detail or "").strip()
                if detail_text or not already_related:
                    photos[url] = (
                        "related",
                        f"Image liée · {detail_text or 'détail à vérifier'}",
                    )
            elif not already_related:
                photos[url] = ("direct", "Correspondance proposée")
            continue

        for url in archive_urls(line):
            if verified_urls is None or url in verified_urls:
                photos.setdefault(url, ("unverified", "Correspondance à vérifier"))

        text = LEGACY_IMAGE_LINK.sub("", line)
        if text.strip() not in ("-", "*") and (text.strip() or not line.strip()):
            prose.append(text)

    return "\n".join(prose).strip(), photos


def metadata_text(item: dict[str, Any], field: str) -> str:
    """Return a clean metadata string, treating N/A and s.d. as empty."""
    value = str(item.get(field) or "").strip()
    return "" if value.lower() in {"n/a", "s.d.", "s. d.", "sans date"} else value


@lru_cache(maxsize=1)
def load_metadata() -> dict[str, dict[str, Any]]:
    """Load and index items_with_short_descriptions.json by cloud_link."""
    json_path = REPO_ROOT / "items_with_short_descriptions.json"
    if not json_path.is_file():
        return {}
    try:
        items_data = json.loads(json_path.read_text(encoding="utf-8"))
        return {
            item["cloud_link"]: item
            for item in items_data
            if isinstance(item, dict) and "cloud_link" in item
        }
    except Exception as error:
        logger.error("Error loading metadata file (%s)", type(error).__name__)
        return {}


def build_gallery_item(
    url: str,
    item: dict[str, Any],
    match_kind: Literal["direct", "related", "unverified"],
    match_label: str,
    index: int,
) -> dict[str, str]:
    """Serialize a verified archive photograph with its CEAAC metadata."""
    title = metadata_text(item, "content") or f"Photographie {index}"
    return {
        "url": url,
        "title": title,
        "year": metadata_text(item, "year") or "Date inconnue",
        "locality": metadata_text(item, "locality") or "Lieu inconnu",
        "reference": metadata_text(item, "ID"),
        "description": metadata_text(item, "description"),
        "match_label": match_label,
        "match_kind": match_kind,
    }


def build_gallery_items(
    photos: dict[str, tuple[Literal["direct", "related", "unverified"], str]],
) -> list[dict[str, str]]:
    """Build enriched gallery payloads for all verified photos in a response."""
    metadata = load_metadata()
    gallery: list[dict[str, str]] = []
    for index, (url, (match_kind, match_label)) in enumerate(photos.items(), start=1):
        base_url = re.split(r"[?#]", url, maxsplit=1)[0]
        item = metadata.get(url) or metadata.get(base_url) or {}
        gallery.append(build_gallery_item(url, item, match_kind, match_label, index))
    return gallery
