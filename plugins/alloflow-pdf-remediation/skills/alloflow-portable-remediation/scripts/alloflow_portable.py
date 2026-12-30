#!/usr/bin/env python3
"""AlloFlow's no-service remediation core.

The host model reads the attached PDF and writes a strict repair plan. This
script validates that plan, renders semantic HTML, performs deterministic
structural checks, and optionally invokes local tagged-PDF and veraPDF helpers.
It has no network client and never sends document bytes to AlloFlow.
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import html
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from typing import Any, Dict, Iterable, List, Optional, Tuple


VERSION = "0.2.10"
MAX_SOURCE_BYTES = 200 * 1024 * 1024
MAX_PLAN_BYTES = 8 * 1024 * 1024
MAX_HTML_BYTES = 8 * 1024 * 1024
MAX_IMAGE_BYTES = 3 * 1024 * 1024
MAX_EMBEDDED_IMAGE_CHARS = 4 * 1024 * 1024
MAX_IMAGE_BLOCKS = 100
MAX_TEXT_CHARS = 2_000_000
MAX_ZIP_ENTRIES = 2000
MAX_ZIP_ENTRY_BYTES = 50 * 1024 * 1024
MAX_ZIP_TOTAL_BYTES = 150 * 1024 * 1024
MAX_ZLIB_BYTES = 64 * 1024 * 1024
MAX_IMAGE_PIXELS = 80_000_000
BLOCKED_DOCUMENT_TYPES = {"form", "signed-record", "legal-record"}
ROOT_KEYS = {"schema_version", "document", "source_pages", "blocks", "review_notes"}
DOCUMENT_KEYS = {
    "title",
    "language",
    "source_page_count",
    "source_sha256",
    "document_type",
    "subject",
    "variant",
}
PLAN_VARIANTS = {"original", "translated", "simplified"}
OFFICE_SUFFIXES = {".docx", ".pptx"}
SAFE_IMAGE_TYPES = {
    ".gif": "image/gif",
    ".jpeg": "image/jpeg",
    ".jpg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
}


class PortableError(Exception):
    def __init__(self, message: str, code: int = 2):
        super().__init__(message)
        self.code = code


def utc_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def compact_error(value: Any, limit: int = 500) -> str:
    text = re.sub(r"\s+", " ", str(value or "")).strip()
    return text[:limit]


def emit_json(value: Any) -> None:
    # Write UTF-8 bytes directly: console encodings differ per host (Windows
    # cp1252 raised UnicodeEncodeError on emoji in extracted document text).
    payload = json.dumps(value, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
    sys.stdout.buffer.write(payload.encode("utf-8"))
    sys.stdout.buffer.flush()


def write_json_new(path: Path, value: Any) -> None:
    if path.is_symlink():
        raise PortableError("Refusing to write output through a symlink.")
    with path.open("x", encoding="utf-8", newline="\n") as handle:
        json.dump(value, handle, ensure_ascii=False, indent=2, sort_keys=True)
        handle.write("\n")


def write_text_new(path: Path, value: str) -> None:
    if path.is_symlink():
        raise PortableError("Refusing to write output through a symlink.")
    with path.open("x", encoding="utf-8", newline="\n") as handle:
        handle.write(value)


def safe_xml_fromstring(xml_data: bytes):
    import xml.etree.ElementTree as ET

    if re.search(rb"<!(?:DOCTYPE|ENTITY)\b", xml_data, re.IGNORECASE):
        raise PortableError("XML external entities or DTD declarations are not allowed.")
    return ET.fromstring(xml_data)


def safe_zlib_decompress(raw: bytes, max_bytes: int = MAX_ZLIB_BYTES) -> bytes:
    import zlib as _zlib

    decompressor = _zlib.decompressobj()
    out = decompressor.decompress(raw, max_bytes + 1)
    if len(out) > max_bytes or (decompressor.unconsumed_tail and not decompressor.eof):
        raise PortableError("Compressed stream exceeds the 64 MiB safety budget.")
    return out


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def safe_stem(name: str) -> str:
    stem = re.sub(r"[^A-Za-z0-9._-]+", "-", Path(name).stem).strip("._-")
    return stem[:80] or "document"


def path_is_within(child: Path, parent: Path) -> bool:
    try:
        return os.path.commonpath([str(child), str(parent)]) == str(parent)
    except ValueError:
        return False


def read_plan(path: Path) -> Dict[str, Any]:
    if not path.is_file():
        raise PortableError("Repair plan not found.")
    size = path.stat().st_size
    if size > MAX_PLAN_BYTES:
        raise PortableError("Repair plan exceeds the 8 MiB limit.")
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        raise PortableError("Repair plan is not valid UTF-8 JSON: " + compact_error(exc))
    if not isinstance(value, dict):
        raise PortableError("Repair plan root must be an object.")
    return value


RUN_STYLES = {"normal", "emphasis", "strong"}
MAX_RUNS = 200
MAX_LIST_DEPTH = 6
BCP47_RE = re.compile(r"[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*")
MATHML_NS = "http://www.w3.org/1998/Math/MathML"
ALLOWED_MATHML_TAGS = frozenset({
    "math", "mrow", "mi", "mn", "mo", "msup", "msub", "msubsup",
    "mfrac", "msqrt", "mroot", "mtext", "mspace", "mtable", "mtr", "mtd",
    "mover", "munder", "munderover", "mfenced", "mpadded", "mphantom",
    "mstyle", "menclose", "semantics",
})
ALLOWED_MATHML_ATTRS = frozenset({
    "display", "mathvariant", "stretchy", "fence", "separator",
    "lspace", "rspace", "linethickness", "columnalign", "rowalign",
    "columnspan", "rowspan", "open", "close", "separators", "notation",
    "dir", "lang",
})


def _strip_mathml_tag(raw_tag: str) -> Optional[str]:
    if raw_tag.startswith("{"):
        ns, _, local = raw_tag[1:].partition("}")
        if ns != MATHML_NS:
            return None
        return local
    return raw_tag


def sanitize_mathml(mathml_source: str, alt_text: str) -> Tuple[Optional[str], Optional[str]]:
    """Parse Presentation MathML strictly and re-serialize using an explicit allowlist."""
    if not isinstance(mathml_source, str) or not mathml_source.strip():
        return None, "mathml must be a non-empty string."
    if len(mathml_source) > 50_000:
        return None, "mathml exceeds the 50,000-character limit."
    try:
        root = safe_xml_fromstring(mathml_source.encode("utf-8"))
    except Exception as exc:
        return None, "mathml is not valid XML: " + compact_error(exc)
    if _strip_mathml_tag(root.tag) != "math":
        return None, "mathml root element must be <math>."

    def _serialize(node, depth: int = 0) -> Tuple[Optional[str], Optional[str]]:
        if depth > 40:
            return None, "mathml nesting depth exceeds 40."
        local = _strip_mathml_tag(node.tag)
        if not local or local not in ALLOWED_MATHML_TAGS:
            return None, f"mathml contains disallowed element <{node.tag}>."
        attrs_out: List[str] = []
        seen_attrs: set = set()
        if depth == 0:
            attrs_out.append(f'xmlns="{MATHML_NS}"')
            attrs_out.append(f'aria-label="{esc(alt_text)}"')
            attrs_out.append(f'alttext="{esc(alt_text)}"')
            seen_attrs.update({"xmlns", "aria-label", "alttext"})
        for attr_name, attr_val in node.attrib.items():
            # Allow xml:lang ({http://www.w3.org/XML/1998/namespace}lang)
            if attr_name == "{http://www.w3.org/XML/1998/namespace}lang":
                clean_name = "lang"
            elif attr_name.startswith("{"):
                return None, f"mathml contains disallowed namespaced attribute '{attr_name}'."
            else:
                clean_name = attr_name
            if clean_name in {"aria-label", "alttext"} and depth == 0:
                continue
            if clean_name not in ALLOWED_MATHML_ATTRS:
                return None, f"mathml contains disallowed attribute '{clean_name}'."
            if clean_name == "lang" and not BCP47_RE.fullmatch(str(attr_val or "").strip()):
                return None, f"mathml lang attribute '{attr_val}' is not a valid BCP 47 tag."
            if clean_name in seen_attrs:
                continue
            seen_attrs.add(clean_name)
            attrs_out.append(f'{clean_name}="{esc(attr_val)}"')
        inner: List[str] = []
        if node.text:
            inner.append(esc(node.text))
        for child in node:
            rendered_child, err = _serialize(child, depth + 1)
            if err:
                return None, err
            inner.append(rendered_child or "")
            if child.tail:
                inner.append(esc(child.tail))
        attr_str = (" " + " ".join(attrs_out)) if attrs_out else ""
        return f"<{local}{attr_str}>{''.join(inner)}</{local}>", None

    return _serialize(root, 0)


def validate_runs(
    value: Any, text: str, where: str, errors: List[str]
) -> Optional[List[Dict[str, str]]]:
    """Validate an inline-styling/language/links overlay for one text block.

    `runs` is STRICTLY ADDITIVE: `text` remains the authoritative content, and
    the concatenation of the runs must reproduce it exactly. That invariant is
    the point - styling, inline language tags, and links can never add, drop,
    or alter a character, so recall and verification keep measuring the same
    text whether or not runs are present. Rejects rather than silently ignoring
    a mismatch.
    """
    if not isinstance(value, list) or not value:
        errors.append(where + " must be a non-empty array of runs.")
        return None
    if len(value) > MAX_RUNS:
        errors.append(where + f" exceeds {MAX_RUNS} runs.")
        return None
    runs: List[Dict[str, str]] = []
    for index, entry in enumerate(value):
        at = f"{where}[{index}]"
        if not isinstance(entry, dict):
            errors.append(at + " must be an object.")
            return None
        expect_keys(entry, {"text", "style", "href", "lang"}, at, errors)
        run_text = entry.get("text")
        if not isinstance(run_text, str) or not run_text:
            errors.append(at + ".text must be a non-empty string.")
            return None
        style = entry.get("style", "normal")
        if style not in RUN_STYLES:
            errors.append(at + ".style must be one of: " + ", ".join(sorted(RUN_STYLES)) + ".")
            return None
        run: Dict[str, str] = {"text": run_text, "style": style}
        if "href" in entry:
            href = entry.get("href")
            # Same safe-scheme contract as the standalone link block.
            if not isinstance(href, str) or not (1 <= len(href.strip()) <= 4000) or not safe_link(href):
                errors.append(at + ".href must use a safe scheme (#, http(s):, mailto:, tel:).")
                return None
            run["href"] = href.strip()
        if "lang" in entry:
            run_lang = entry.get("lang")
            if not isinstance(run_lang, str) or not BCP47_RE.fullmatch(run_lang.strip()):
                errors.append(at + ".lang must be a BCP 47-style language tag.")
                return None
            run["lang"] = run_lang.strip()
        runs.append(run)
    if "".join(run["text"] for run in runs) != text:
        errors.append(
            where + " must reproduce the block's text exactly when concatenated; "
            "inline styling may not change content."
        )
        return None
    return runs


def expect_keys(obj: Dict[str, Any], allowed: Iterable[str], where: str, errors: List[str]) -> None:
    extras = sorted(set(obj) - set(allowed))
    if extras:
        errors.append(where + " contains unsupported fields: " + ", ".join(extras))


def expect_text(
    value: Any,
    where: str,
    errors: List[str],
    *,
    minimum: int = 1,
    maximum: int = 200_000,
) -> str:
    if not isinstance(value, str):
        errors.append(where + " must be a string.")
        return ""
    text = value.strip()
    if len(text) < minimum:
        errors.append(where + " must not be empty.")
    if len(text) > maximum:
        errors.append(where + " exceeds its length limit.")
    return text


def expect_int(
    value: Any,
    where: str,
    errors: List[str],
    minimum: int,
    maximum: int,
) -> Optional[int]:
    if isinstance(value, bool) or not isinstance(value, int):
        errors.append(where + " must be an integer.")
        return None
    if value < minimum or value > maximum:
        errors.append(where + f" must be between {minimum} and {maximum}.")
    return value


def safe_link(url: str) -> bool:
    value = url.strip()
    if value.startswith("#"):
        return True
    scheme = value.split(":", 1)[0].lower() if ":" in value else ""
    return scheme in {"http", "https", "mailto", "tel"}


def image_data_uri(relative_path: str, plan_dir: Path) -> Tuple[Optional[str], Optional[str]]:
    if not relative_path:
        return None, None
    candidate = Path(relative_path)
    if candidate.is_absolute():
        return None, "Image paths must be relative to the repair plan."
    resolved = (plan_dir / candidate).resolve()
    if not path_is_within(resolved, plan_dir):
        return None, "Image path escapes the repair plan directory."
    mime = SAFE_IMAGE_TYPES.get(resolved.suffix.lower())
    if not mime:
        return None, "Image type must be PNG, JPEG, GIF, or WebP."
    if not resolved.is_file():
        return None, "Referenced image file does not exist."
    if resolved.stat().st_size > MAX_IMAGE_BYTES:
        return None, "Referenced image exceeds the 3 MiB limit."
    raw_bytes = resolved.read_bytes()
    sniffed = _ooxml_sniff_raster(raw_bytes)
    if sniffed is None:
        return None, "Referenced image bytes do not match a valid PNG, JPEG, GIF, or WebP header."
    encoded = base64.b64encode(raw_bytes).decode("ascii")
    return f"data:{mime};base64,{encoded}", None


def _list_item_text(item: Any) -> str:
    if isinstance(item, dict):
        pieces = [str(item.get("text") or "")]
        children = item.get("children")
        if isinstance(children, dict):
            for child in children.get("items") or []:
                pieces.append(_list_item_text(child))
        return " ".join(p for p in pieces if p)
    return str(item or "")


def _list_items_recall_text(items: Any, ordered: bool) -> str:
    pieces: List[str] = []
    for position, item in enumerate(items or [], start=1):
        if isinstance(item, dict):
            own = str(item.get("text") or "")
            pieces.append(f"{position}. {own}" if ordered else own)
            children = item.get("children")
            if isinstance(children, dict):
                pieces.append(_list_items_recall_text(children.get("items"), bool(children.get("ordered"))))
        else:
            own = str(item or "")
            pieces.append(f"{position}. {own}" if ordered else own)
    return " ".join(p for p in pieces if p)


def _cell_text(cell: Any) -> str:
    if isinstance(cell, dict):
        return str(cell.get("text") or "")
    return str(cell or "")


def block_text(block: Dict[str, Any]) -> str:
    kind = block.get("type")
    if kind in {"heading", "paragraph", "blockquote", "link"}:
        return str(block.get("text") or "")
    if kind == "list":
        return " ".join(_list_item_text(item) for item in block.get("items") or [])
    if kind == "table":
        cells: List[str] = [str(block.get("caption") or "")]
        cells.extend(_cell_text(item) for item in block.get("columns") or [])
        for row in block.get("rows") or []:
            if isinstance(row, list):
                cells.extend(_cell_text(item) for item in row)
        return " ".join(cells)
    if kind == "image":
        return " ".join(str(block.get(key) or "") for key in ("alt", "caption"))
    if kind == "code":
        return " ".join(str(block.get(key) or "") for key in ("text", "caption") if block.get(key))
    if kind == "formula":
        return " ".join(
            str(block.get(key) or "")
            for key in ("alt_text", "expression", "caption")
            if block.get(key)
        )
    return ""


def plan_internal_token_recall(source_pages: Any, blocks: List[Dict[str, Any]]) -> Optional[float]:
    if not isinstance(source_pages, list) or not source_pages:
        return None
    from collections import Counter

    source = " ".join(str(page.get("text") or "") for page in source_pages if isinstance(page, dict))
    output_parts: List[str] = []
    for block in blocks:
        if block.get("type") == "list":
            output_parts.append(_list_items_recall_text(block.get("items"), bool(block.get("ordered"))))
        else:
            output_parts.append(block_text(block))
    output = " ".join(output_parts)
    pattern = re.compile(r"[^\W_]+", re.UNICODE)
    source_counts = Counter(token.lower() for token in pattern.findall(source) if len(token) > 1)
    output_counts = Counter(token.lower() for token in pattern.findall(output) if len(token) > 1)
    total = sum(source_counts.values())
    if not total:
        return None
    matched = sum(min(count, output_counts.get(token, 0)) for token, count in source_counts.items())
    return round(matched / total, 4)


def validate_plan(plan: Dict[str, Any], plan_dir: Path) -> Dict[str, Any]:
    errors: List[str] = []
    warnings: List[str] = []
    expect_keys(plan, ROOT_KEYS, "Plan", errors)
    if plan.get("schema_version") != "1.0":
        errors.append("schema_version must be exactly 1.0.")

    document = plan.get("document")
    if not isinstance(document, dict):
        errors.append("document must be an object.")
        document = {}
    expect_keys(document, DOCUMENT_KEYS, "document", errors)
    title = expect_text(document.get("title"), "document.title", errors, maximum=500)
    language = expect_text(document.get("language"), "document.language", errors, maximum=80)
    if language and not re.fullmatch(r"[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*", language):
        errors.append("document.language must be a BCP 47-style language tag.")
    page_count = expect_int(document.get("source_page_count"), "document.source_page_count", errors, 1, 1000)
    source_sha256 = expect_text(
        document.get("source_sha256"),
        "document.source_sha256",
        errors,
        minimum=64,
        maximum=64,
    ).lower()
    if source_sha256 and not re.fullmatch(r"[0-9a-f]{64}", source_sha256):
        errors.append("document.source_sha256 must be a 64-character SHA-256 digest.")
    doc_type = document.get("document_type")
    allowed_doc_types = {
        "handout", "report", "article", "booklet", "other",
        "form", "signed-record", "legal-record",
    }
    if doc_type not in allowed_doc_types:
        errors.append("document.document_type is not supported.")
    if doc_type in BLOCKED_DOCUMENT_TYPES:
        errors.append(
            "Automatic rebuild is blocked for forms, signed records, and legal records."
        )
    if "subject" in document:
        expect_text(document.get("subject"), "document.subject", errors, minimum=0, maximum=1000)
    if "variant" in document and document.get("variant") not in PLAN_VARIANTS:
        errors.append("document.variant must be one of: " + ", ".join(sorted(PLAN_VARIANTS)) + ".")

    source_pages = plan.get("source_pages")
    if source_pages is not None:
        if not isinstance(source_pages, list):
            errors.append("source_pages must be an array when present.")
        elif len(source_pages) > 1000:
            errors.append("source_pages exceeds 1000 entries.")
        else:
            seen_pages = set()
            for index, page in enumerate(source_pages):
                where = f"source_pages[{index}]"
                if not isinstance(page, dict):
                    errors.append(where + " must be an object.")
                    continue
                expect_keys(page, {"page", "text"}, where, errors)
                number = expect_int(page.get("page"), where + ".page", errors, 1, page_count or 1000)
                if number in seen_pages:
                    errors.append(where + ".page duplicates another source page.")
                seen_pages.add(number)
                expect_text(page.get("text"), where + ".text", errors, minimum=0, maximum=200_000)

    blocks = plan.get("blocks")
    if not isinstance(blocks, list) or not blocks:
        errors.append("blocks must be a non-empty array.")
        blocks = []
    if len(blocks) > 5000:
        errors.append("blocks exceeds 5000 entries.")

    normalized_blocks: List[Dict[str, Any]] = []
    total_chars = 0
    heading_levels: List[int] = []
    unresolved_images = 0
    image_blocks = 0
    embedded_image_chars = 0
    allowed_by_type = {
        "heading": {"type", "level", "text", "source_page", "id"},
        "paragraph": {"type", "text", "runs", "source_page", "id"},
        "blockquote": {"type", "text", "cite", "runs", "source_page", "id"},
        "list": {"type", "ordered", "items", "item_runs", "source_page", "id"},
        "table": {"type", "caption", "columns", "rows", "row_headers", "cell_runs", "source_page", "id"},
        "image": {"type", "alt", "decorative", "path", "caption", "source_page", "id"},
        "link": {"type", "text", "url", "source_page", "id"},
        "page_break": {"type", "page", "label"},
        "code": {"type", "text", "language", "caption", "source_page", "id"},
        "formula": {"type", "alt_text", "expression", "mathml", "caption", "source_page", "id"},
    }
    def _validate_list_items(raw_items: Any, at: str, depth: int = 1) -> List[Any]:
        if not isinstance(raw_items, list) or not raw_items:
            errors.append(at + " must be a non-empty array.")
            return []
        if len(raw_items) > 1000:
            errors.append(at + " exceeds 1000 entries.")
        out_items: List[Any] = []
        for idx, item in enumerate(raw_items):
            item_at = f"{at}[{idx}]"
            if isinstance(item, str):
                out_items.append(expect_text(item, item_at, errors, maximum=20_000))
            elif isinstance(item, dict):
                expect_keys(item, {"text", "runs", "children"}, item_at, errors)
                item_text = expect_text(item.get("text"), item_at + ".text", errors, maximum=20_000)
                norm_item: Dict[str, Any] = {"text": item_text}
                if "runs" in item:
                    norm_item["runs"] = validate_runs(item.get("runs"), item_text, item_at + ".runs", errors)
                if "children" in item:
                    if depth >= MAX_LIST_DEPTH:
                        errors.append(item_at + f".children exceeds maximum list nesting depth ({MAX_LIST_DEPTH}).")
                    else:
                        child_list = item.get("children")
                        if not isinstance(child_list, dict):
                            errors.append(item_at + ".children must be an object.")
                        else:
                            expect_keys(child_list, {"ordered", "items"}, item_at + ".children", errors)
                            if not isinstance(child_list.get("ordered"), bool):
                                errors.append(item_at + ".children.ordered must be boolean.")
                            norm_item["children"] = {
                                "ordered": bool(child_list.get("ordered")),
                                "items": _validate_list_items(child_list.get("items"), item_at + ".children.items", depth + 1),
                            }
                out_items.append(norm_item)
            else:
                errors.append(item_at + " must be a string or an object with 'text'.")
                out_items.append("")
        return out_items
    # Optional stable anchors (2026-08-10, ed-parent-guide run): a block may
    # declare an `id` so runs can carry working in-document `#id` links —
    # source PDFs routinely link footnote markers to their footnotes via GoTo
    # annotations, and without addressable targets a rebuild silently flattens
    # that navigation to plain text. Reserved names/prefixes are refused so a
    # plan id can never collide with the ids the renderer generates itself.
    declared_ids: set = set()
    internal_href_sites: List[Tuple[str, str]] = []

    for index, raw in enumerate(blocks):
        where = f"blocks[{index}]"
        if not isinstance(raw, dict):
            errors.append(where + " must be an object.")
            continue
        kind = raw.get("type")
        if kind not in allowed_by_type:
            errors.append(where + " has an unsupported block type.")
            continue
        expect_keys(raw, allowed_by_type[kind], where, errors)
        block = dict(raw)

        if kind != "page_break":
            expect_int(raw.get("source_page"), where + ".source_page", errors, 1, page_count or 1000)

        if "id" in raw and kind != "page_break":
            raw_id = raw.get("id")
            if not isinstance(raw_id, str) or not re.fullmatch(r"[a-z][a-z0-9-]{0,63}", raw_id):
                errors.append(where + ".id must match [a-z][a-z0-9-]{0,63} (lowercase, hyphenated).")
            elif raw_id == "main-content" or raw_id.startswith("alloflow-"):
                errors.append(where + ".id uses a reserved name (main-content / alloflow-*).")
            elif raw_id in declared_ids:
                errors.append(where + f".id '{raw_id}' is declared more than once.")
            else:
                declared_ids.add(raw_id)

        if kind == "heading":
            level = expect_int(raw.get("level"), where + ".level", errors, 1, 6)
            text = expect_text(raw.get("text"), where + ".text", errors, maximum=20_000)
            block["text"] = text
            if level is not None:
                heading_levels.append(level)
        elif kind in {"paragraph", "blockquote"}:
            block["text"] = expect_text(raw.get("text"), where + ".text", errors)
            if "cite" in raw:
                block["cite"] = expect_text(raw.get("cite"), where + ".cite", errors, minimum=0, maximum=2000)
            if "runs" in raw:
                block["runs"] = validate_runs(
                    raw.get("runs"), block["text"], where + ".runs", errors
                )
        elif kind == "list":
            if not isinstance(raw.get("ordered"), bool):
                errors.append(where + ".ordered must be boolean.")
            block["items"] = _validate_list_items(raw.get("items"), where + ".items", depth=1)
            if "item_runs" in raw:
                item_runs = raw.get("item_runs")
                if not isinstance(item_runs, list) or len(item_runs) != len(block["items"]):
                    errors.append(
                        where + ".item_runs must have exactly one entry per item."
                    )
                else:
                    validated_item_runs: List[Any] = []
                    for run_index, entry in enumerate(item_runs):
                        target_item = block["items"][run_index]
                        if entry is None:
                            validated_item_runs.append(None)
                        elif isinstance(target_item, dict) and target_item.get("runs") is not None:
                            errors.append(
                                f"{where}.item_runs[{run_index}] conflicts with inline runs on items[{run_index}]."
                            )
                            validated_item_runs.append(None)
                        else:
                            item_text = target_item["text"] if isinstance(target_item, dict) else target_item
                            validated_item_runs.append(
                                validate_runs(entry, item_text, f"{where}.item_runs[{run_index}]", errors)
                            )
                    block["item_runs"] = validated_item_runs
        elif kind == "table":
            block["caption"] = expect_text(raw.get("caption"), where + ".caption", errors, maximum=2000)
            columns = raw.get("columns")
            rows = raw.get("rows")
            if not isinstance(columns, list) or not columns:
                errors.append(where + ".columns must be a non-empty array.")
                columns = []
            if len(columns) > 100:
                errors.append(where + ".columns exceeds 100 entries.")
            normalized_columns: List[Any] = []
            total_cols = 0
            has_complex_table = False
            for column_index, value in enumerate(columns):
                col_at = f"{where}.columns[{column_index}]"
                if isinstance(value, str):
                    normalized_columns.append(expect_text(value, col_at, errors, maximum=2000))
                    total_cols += 1
                elif isinstance(value, dict):
                    expect_keys(value, {"text", "colspan"}, col_at, errors)
                    col_text = expect_text(value.get("text"), col_at + ".text", errors, maximum=2000)
                    col_span = expect_int(value.get("colspan", 1), col_at + ".colspan", errors, 1, 100) or 1
                    if col_span > 1:
                        has_complex_table = True
                    normalized_columns.append({"text": col_text, "colspan": col_span})
                    total_cols += col_span
                else:
                    errors.append(col_at + " must be a string or an object with 'text'.")
                    normalized_columns.append("")
                    total_cols += 1
            if total_cols > 100:
                errors.append(where + ".columns total span exceeds 100 columns.")
            block["columns"] = normalized_columns
            if not isinstance(rows, list) or not rows:
                errors.append(where + ".rows must be a non-empty array.")
                rows = []
            if len(rows) > 5000:
                errors.append(where + ".rows exceeds 5000 entries.")
            normalized_rows: List[List[Any]] = []
            occupied: Dict[Tuple[int, int], bool] = {}
            num_rows = len(rows)
            for row_index, row in enumerate(rows):
                if not isinstance(row, list):
                    errors.append(f"{where}.rows[{row_index}] must be an array.")
                    continue
                norm_row: List[Any] = []
                col_cursor = 0
                row_valid = True
                for cell_index, cell in enumerate(row):
                    cell_at = f"{where}.rows[{row_index}][{cell_index}]"
                    while col_cursor < total_cols and occupied.get((row_index, col_cursor)):
                        col_cursor += 1
                    if isinstance(cell, str):
                        cell_text = expect_text(cell, cell_at, errors, minimum=0, maximum=20_000)
                        cs, rs = 1, 1
                        norm_row.append(cell_text)
                    elif isinstance(cell, dict):
                        expect_keys(cell, {"text", "colspan", "rowspan", "header", "runs"}, cell_at, errors)
                        cell_text = expect_text(cell.get("text"), cell_at + ".text", errors, minimum=0, maximum=20_000)
                        cs = expect_int(cell.get("colspan", 1), cell_at + ".colspan", errors, 1, 100) or 1
                        rs = expect_int(cell.get("rowspan", 1), cell_at + ".rowspan", errors, 1, 100) or 1
                        hdr = cell.get("header")
                        if hdr is not None and not isinstance(hdr, bool):
                            errors.append(cell_at + ".header must be boolean.")
                            hdr = False
                        if cs > 1 or rs > 1 or hdr:
                            has_complex_table = True
                        norm_cell: Dict[str, Any] = {"text": cell_text}
                        if cs > 1:
                            norm_cell["colspan"] = cs
                        if rs > 1:
                            norm_cell["rowspan"] = rs
                        if hdr:
                            norm_cell["header"] = True
                        if "runs" in cell:
                            norm_cell["runs"] = validate_runs(cell.get("runs"), cell_text, cell_at + ".runs", errors)
                        norm_row.append(norm_cell)
                    else:
                        errors.append(cell_at + " must be a string or an object with 'text'.")
                        cs, rs = 1, 1
                        norm_row.append("")
                    if total_cols > 0:
                        if col_cursor + cs > total_cols:
                            errors.append(
                                f"{where}.rows[{row_index}] exceeds expected {total_cols} column(s) at cell {cell_index}."
                            )
                            row_valid = False
                        elif row_index + rs > num_rows:
                            errors.append(
                                f"{cell_at}.rowspan ({rs}) extends past the last row of the table."
                            )
                            row_valid = False
                        else:
                            for dr in range(rs):
                                for dc in range(cs):
                                    pos = (row_index + dr, col_cursor + dc)
                                    if occupied.get(pos):
                                        errors.append(
                                            f"{cell_at} overlaps an earlier spanning cell at row {pos[0]}, col {pos[1]}."
                                        )
                                        row_valid = False
                                    else:
                                        occupied[pos] = True
                    col_cursor += cs
                if row_valid and total_cols > 0:
                    missing_cols = [c for c in range(total_cols) if not occupied.get((row_index, c))]
                    if missing_cols:
                        errors.append(
                            f"{where}.rows[{row_index}] fills {total_cols - len(missing_cols)} column(s); expected {total_cols}."
                        )
                normalized_rows.append(norm_row)
            block["rows"] = normalized_rows
            block["_complex_table"] = has_complex_table
            block["_total_cols"] = total_cols
            if "row_headers" in raw and not isinstance(raw.get("row_headers"), bool):
                errors.append(where + ".row_headers must be boolean.")
            if "cell_runs" in raw:
                cell_runs = raw.get("cell_runs")
                if not isinstance(cell_runs, list) or len(cell_runs) != len(normalized_rows):
                    errors.append(where + ".cell_runs must have exactly one entry per row.")
                else:
                    validated_cell_runs = []
                    for row_index, row_entry in enumerate(cell_runs):
                        if row_entry is None:
                            validated_cell_runs.append(None)
                            continue
                        row_cells = normalized_rows[row_index] if row_index < len(normalized_rows) else []
                        if not isinstance(row_entry, list) or len(row_entry) != len(row_cells):
                            errors.append(
                                f"{where}.cell_runs[{row_index}] must be null or have one entry per cell."
                            )
                            validated_cell_runs.append(None)
                            continue
                        validated_row = []
                        for cell_index, cell_entry in enumerate(row_entry):
                            if cell_entry is None:
                                validated_row.append(None)
                            else:
                                target_cell = row_cells[cell_index]
                                if isinstance(target_cell, dict) and target_cell.get("runs") is not None:
                                    errors.append(
                                        f"{where}.cell_runs[{row_index}][{cell_index}] conflicts with inline runs on rows[{row_index}][{cell_index}]."
                                    )
                                    validated_row.append(None)
                                else:
                                    validated_row.append(validate_runs(
                                        cell_entry,
                                        _cell_text(target_cell),
                                        f"{where}.cell_runs[{row_index}][{cell_index}]",
                                        errors,
                                    ))
                        validated_cell_runs.append(validated_row)
                    block["cell_runs"] = validated_cell_runs
        elif kind == "image":
            image_blocks += 1
            if image_blocks > MAX_IMAGE_BLOCKS:
                errors.append(f"The plan exceeds the {MAX_IMAGE_BLOCKS} image-block limit.")
            if not isinstance(raw.get("decorative"), bool):
                errors.append(where + ".decorative must be boolean.")
            alt = expect_text(raw.get("alt"), where + ".alt", errors, minimum=0, maximum=4000)
            if raw.get("decorative") is False and not alt:
                errors.append(where + ".alt is required for a meaningful image.")
            block["alt"] = alt
            if "caption" in raw:
                block["caption"] = expect_text(raw.get("caption"), where + ".caption", errors, minimum=0, maximum=4000)
            data_uri, image_error = image_data_uri(str(raw.get("path") or ""), plan_dir)
            if image_error:
                errors.append(where + ".path: " + image_error)
            if data_uri:
                projected = embedded_image_chars + len(data_uri)
                if projected > MAX_EMBEDDED_IMAGE_CHARS:
                    errors.append(
                        "Embedded image data exceeds the combined 4 MiB HTML budget."
                    )
                else:
                    embedded_image_chars = projected
                    block["_data_uri"] = data_uri
            elif not raw.get("decorative"):
                unresolved_images += 1
                warnings.append(where + " has no image file; the rebuild will contain an accessible text fallback.")
        elif kind == "link":
            block["text"] = expect_text(raw.get("text"), where + ".text", errors, maximum=2000)
            url = expect_text(raw.get("url"), where + ".url", errors, maximum=4000)
            if url and not safe_link(url):
                errors.append(where + ".url uses an unsafe or unsupported scheme.")
            block["url"] = url
        elif kind == "page_break":
            page = expect_int(raw.get("page"), where + ".page", errors, 1, page_count or 1000)
            block["page"] = page
            if "label" in raw:
                block["label"] = expect_text(raw.get("label"), where + ".label", errors, minimum=0, maximum=200)
        elif kind == "code":
            # Preserve leading/trailing indentation inside code blocks while rejecting blank-only code.
            raw_code = raw.get("text")
            if not isinstance(raw_code, str) or not raw_code.strip():
                errors.append(where + ".text must be a non-empty string.")
                block["text"] = ""
            elif len(raw_code) > 200_000:
                errors.append(where + ".text exceeds its length limit.")
                block["text"] = raw_code[:200_000]
            else:
                block["text"] = raw_code
            if "language" in raw:
                block["language"] = expect_text(raw.get("language"), where + ".language", errors, minimum=0, maximum=64)
            if "caption" in raw:
                block["caption"] = expect_text(raw.get("caption"), where + ".caption", errors, minimum=0, maximum=2000)
        elif kind == "formula":
            alt_text = expect_text(raw.get("alt_text"), where + ".alt_text", errors, maximum=4000)
            block["alt_text"] = alt_text
            if "expression" in raw:
                block["expression"] = expect_text(raw.get("expression"), where + ".expression", errors, minimum=0, maximum=10_000)
            if "caption" in raw:
                block["caption"] = expect_text(raw.get("caption"), where + ".caption", errors, minimum=0, maximum=2000)
            if "mathml" in raw:
                clean_mathml, mathml_err = sanitize_mathml(raw.get("mathml"), alt_text)
                if mathml_err:
                    errors.append(where + ".mathml: " + mathml_err)
                elif clean_mathml:
                    block["_mathml_html"] = clean_mathml

        total_chars += len(block_text(block))
        normalized_blocks.append(block)

    if total_chars > MAX_TEXT_CHARS:
        errors.append(f"Combined plan text exceeds the {MAX_TEXT_CHARS:,} character limit.")
    if heading_levels.count(1) != 1:
        errors.append("The plan must contain exactly one level-1 heading.")
    if heading_levels and heading_levels[0] != 1:
        errors.append("The first heading must be level 1.")
    for previous, current in zip(heading_levels, heading_levels[1:]):
        if current > previous + 1:
            errors.append(f"Heading hierarchy skips from h{previous} to h{current}.")

    # Every internal `#target` link must resolve to a declared block id — a
    # dangling in-document link is worse than no link (it navigates nowhere and
    # screen readers announce it as actionable).
    def _collect_internal_hrefs(runs_value: Any, at: str) -> None:
        if not isinstance(runs_value, list):
            return
        for run in runs_value:
            if isinstance(run, dict):
                href = run.get("href")
                if isinstance(href, str) and href.startswith("#"):
                    internal_href_sites.append((at, href[1:]))

    def _collect_list_internal_hrefs(items_value: Any, at: str) -> None:
        for idx, item in enumerate(items_value or []):
            if isinstance(item, dict):
                _collect_internal_hrefs(item.get("runs"), f"{at}[{idx}].runs")
                children = item.get("children")
                if isinstance(children, dict):
                    _collect_list_internal_hrefs(children.get("items"), f"{at}[{idx}].children.items")

    for index, block in enumerate(normalized_blocks):
        at = f"blocks[{index}]"
        _collect_internal_hrefs(block.get("runs"), at + ".runs")
        if block.get("type") == "list":
            _collect_list_internal_hrefs(block.get("items"), at + ".items")
        for run_index, entry in enumerate(block.get("item_runs") or []):
            _collect_internal_hrefs(entry, f"{at}.item_runs[{run_index}]")
        if block.get("type") == "table":
            for row_index, row_cells in enumerate(block.get("rows") or []):
                for cell_index, cell in enumerate(row_cells or []):
                    if isinstance(cell, dict):
                        _collect_internal_hrefs(cell.get("runs"), f"{at}.rows[{row_index}][{cell_index}].runs")
        for row_index, row_entry in enumerate(block.get("cell_runs") or []):
            for cell_index, cell_entry in enumerate(row_entry or []):
                _collect_internal_hrefs(cell_entry, f"{at}.cell_runs[{row_index}][{cell_index}]")
        if block.get("type") == "link":
            url = str(block.get("url") or "")
            if url.startswith("#"):
                internal_href_sites.append((at + ".url", url[1:]))
    for at, target in internal_href_sites:
        if target not in declared_ids:
            errors.append(at + f" links to '#{target}' but no block declares id '{target}'.")

    review_notes = plan.get("review_notes")
    if not isinstance(review_notes, list):
        errors.append("review_notes must be an array.")
        review_notes = []
    if len(review_notes) > 1000:
        errors.append("review_notes exceeds 1000 entries.")
    normalized_notes = [
        expect_text(note, f"review_notes[{index}]", errors, maximum=10_000)
        for index, note in enumerate(review_notes)
    ]

    recall = plan_internal_token_recall(source_pages, normalized_blocks)
    if recall is not None and recall < 0.95:
        warnings.append(
            f"Plan-internal token recall is {recall:.1%}; compare the rebuild with the actual source for omissions."
        )

    return {
        "ok": not errors,
        "errors": errors,
        "warnings": warnings,
        "document": {
            "title": title,
            "language": language,
            "source_page_count": page_count,
            "source_sha256": source_sha256,
            "document_type": doc_type,
            "subject": str(document.get("subject") or "").strip(),
            **({"variant": document["variant"]} if "variant" in document and document.get("variant") in PLAN_VARIANTS else {}),
        },
        "blocks": normalized_blocks,
        "review_notes": normalized_notes,
        "metrics": {
            "block_count": len(normalized_blocks),
            "text_characters": total_chars,
            "plan_internal_token_recall": recall,
            "image_blocks": image_blocks,
            "embedded_image_characters": embedded_image_chars,
            "unresolved_images": unresolved_images,
        },
    }


def esc(value: Any) -> str:
    return html.escape(str(value or ""), quote=True)


def esc_lines(value: Any) -> str:
    """Escape text and honour intentional line breaks as <br>.

    Address blocks, signature blocks, and flattened table cells carry their
    shape in newlines. HTML collapses whitespace, so without this the lines
    silently ran together and a plan that claimed to preserve them was making
    a false claim (corpus round 4, caught by the independent verifier).
    """
    return "<br>".join(esc(line) for line in str(value or "").split("\n"))


_RUN_TAGS = {"emphasis": "em", "strong": "strong"}


def render_inline(text: str, runs: Optional[List[Dict[str, str]]]) -> str:
    """Render a text block, applying inline styling/language/links when supplied.

    Falls back to the plain escaped text when there are no runs, so a plan
    without runs renders byte-identically to before.
    """
    if not runs:
        return esc_lines(text)
    pieces: List[str] = []
    for run in runs:
        tag = _RUN_TAGS.get(run.get("style", "normal"))
        body = esc_lines(run["text"])
        if tag:
            body = f"<{tag}>{body}</{tag}>"
        run_lang = run.get("lang")
        if run_lang:
            rtl = ' dir="rtl"' if is_rtl_language(run_lang) else ""
            body = f'<span lang="{esc(run_lang)}"{rtl}>{body}</span>'
        href = run.get("href")
        if href:
            body = f'<a href="{esc(href)}">{body}</a>'
        pieces.append(body)
    return "".join(pieces)


def _render_list_items(items: List[Any], item_runs: Optional[List[Any]] = None) -> str:
    rendered: List[str] = []
    for idx, item in enumerate(items or []):
        if isinstance(item, dict):
            runs = item.get("runs")
            if runs is None and item_runs and idx < len(item_runs):
                runs = item_runs[idx]
            inner = render_inline(item["text"], runs)
            children = item.get("children")
            if isinstance(children, dict) and children.get("items"):
                sub_tag = "ol" if children.get("ordered") else "ul"
                inner += f"<{sub_tag}>{_render_list_items(children['items'])}</{sub_tag}>"
            rendered.append(f"<li>{inner}</li>")
        else:
            runs = item_runs[idx] if item_runs and idx < len(item_runs) else None
            rendered.append(f"<li>{render_inline(item, runs)}</li>")
    return "".join(rendered)


RTL_LANG_CODES = frozenset({
    "ar", "arc", "he", "iw", "fa", "prs", "ur", "ps",
    "ku", "ckb", "sd", "ug", "yi", "dv", "syr", "nqo",
})


def is_rtl_language(lang: Any) -> bool:
    primary = re.split(r"[-_]", str(lang or "").strip().lower(), maxsplit=1)[0]
    return primary in RTL_LANG_CODES


def render_html(validated: Dict[str, Any]) -> str:
    document = validated["document"]
    parts: List[str] = []
    image_caption_counter = [1]  # unique ids for aria-describedby targets
    table_counter = [0]
    for block in validated["blocks"]:
        kind = block["type"]
        page = block.get("source_page")
        source_attr = f' data-source-page="{int(page)}"' if page else ""
        # Plan-declared anchor ids (validated: unique, non-reserved) let runs
        # carry working in-document links — e.g. footnote markers → footnotes.
        if block.get("id"):
            source_attr = f' id="{esc(block["id"])}"' + source_attr
        if kind == "heading":
            level = int(block["level"])
            parts.append(f"<h{level}{source_attr}>{esc(block['text'])}</h{level}>")
        elif kind == "paragraph":
            parts.append(f"<p{source_attr}>{render_inline(block['text'], block.get('runs'))}</p>")
        elif kind == "blockquote":
            cite = f"<cite>{esc(block.get('cite'))}</cite>" if block.get("cite") else ""
            parts.append(
                f"<blockquote{source_attr}><p>"
                f"{render_inline(block['text'], block.get('runs'))}</p>{cite}</blockquote>"
            )
        elif kind == "list":
            tag = "ol" if block.get("ordered") else "ul"
            items = _render_list_items(block.get("items") or [], block.get("item_runs"))
            parts.append(f"<{tag}{source_attr}>{items}</{tag}>")
        elif kind == "table":
            is_complex = bool(block.get("_complex_table"))
            cell_runs = block.get("cell_runs") or []
            if not is_complex:
                headers = "".join(f'<th scope="col">{esc(_cell_text(value))}</th>' for value in block["columns"])
                rows = []
                for row_index, row in enumerate(block["rows"]):
                    row_runs = cell_runs[row_index] if row_index < len(cell_runs) else None
                    cells = []
                    for index, value in enumerate(row):
                        runs = value.get("runs") if isinstance(value, dict) and value.get("runs") is not None else (
                            row_runs[index] if row_runs and index < len(row_runs) else None
                        )
                        body = render_inline(_cell_text(value), runs)
                        if not body:
                            body = "&#160;"
                        if index == 0 and block.get("row_headers"):
                            cells.append(f'<th scope="row">{body}</th>')
                        else:
                            cells.append(f"<td>{body}</td>")
                    rows.append("<tr>" + "".join(cells) + "</tr>")
                parts.append(
                    f"<table{source_attr}><caption>{esc(block['caption'])}</caption>"
                    f"<thead><tr>{headers}</tr></thead><tbody>{''.join(rows)}</tbody></table>"
                )
            else:
                table_counter[0] += 1
                tid = f"alloflow-tbl-{table_counter[0]}"
                total_cols = int(block.get("_total_cols") or 0) or sum(
                    (c.get("colspan", 1) if isinstance(c, dict) else 1) for c in block["columns"]
                )
                col_header_by_col: Dict[int, str] = {}
                header_parts: List[str] = []
                col_pos = 0
                for col_idx, col in enumerate(block["columns"]):
                    cs = int(col.get("colspan", 1)) if isinstance(col, dict) else 1
                    col_id = f"{tid}-c{col_idx}"
                    scope = "colgroup" if cs > 1 else "col"
                    span_attr = f' colspan="{cs}"' if cs > 1 else ""
                    header_parts.append(f'<th id="{col_id}" scope="{scope}"{span_attr}>{esc(_cell_text(col))}</th>')
                    for dc in range(cs):
                        col_header_by_col[col_pos + dc] = col_id
                    col_pos += cs

                # Compute exact (r, c, cs, rs, is_th, th_id) placement for H43 headers wiring.
                occupied: Dict[Tuple[int, int], bool] = {}
                occupied_td: Dict[Tuple[int, int], bool] = {}
                occupied_th: Dict[Tuple[int, int], str] = {}
                placed_rows: List[List[Dict[str, Any]]] = []
                row_headers_by_row: Dict[int, List[Tuple[int, str]]] = {}
                subheader_rows: set = set()
                for row_index, row in enumerate(block["rows"]):
                    row_runs = cell_runs[row_index] if row_index < len(cell_runs) else None
                    placed_row: List[Dict[str, Any]] = []
                    col_cursor = 0
                    for cell_index, cell in enumerate(row):
                        while col_cursor < total_cols and occupied.get((row_index, col_cursor)):
                            col_cursor += 1
                        cs = int(cell.get("colspan", 1)) if isinstance(cell, dict) else 1
                        rs = int(cell.get("rowspan", 1)) if isinstance(cell, dict) else 1
                        explicit_hdr = bool(cell.get("header")) if isinstance(cell, dict) else False
                        is_th = explicit_hdr or (col_cursor == 0 and bool(block.get("row_headers")))
                        th_id = f"{tid}-r{row_index}-c{col_cursor}" if is_th else None
                        for dr in range(rs):
                            for dc in range(cs):
                                occupied[(row_index + dr, col_cursor + dc)] = True
                                if is_th and th_id:
                                    occupied_th[(row_index + dr, col_cursor + dc)] = th_id
                                else:
                                    occupied_td[(row_index + dr, col_cursor + dc)] = True
                        runs = cell.get("runs") if isinstance(cell, dict) and cell.get("runs") is not None else (
                            row_runs[cell_index] if row_runs and cell_index < len(row_runs) else None
                        )
                        placed_row.append({
                            "col": col_cursor, "cs": cs, "rs": rs, "is_th": is_th,
                            "th_id": th_id, "text": _cell_text(cell), "runs": runs,
                        })
                        col_cursor += cs
                    is_all_header_row = (
                        bool(placed_row)
                        and all(item["is_th"] for item in placed_row)
                        and not any(occupied_td.get((row_index, c)) for c in range(total_cols))
                    )
                    if is_all_header_row:
                        subheader_rows.add(row_index)
                    else:
                        for item in placed_row:
                            if item["is_th"] and item["th_id"]:
                                for dr in range(item["rs"]):
                                    row_headers_by_row.setdefault(row_index + dr, []).append(
                                        (item["col"], item["th_id"])
                                    )
                    placed_rows.append(placed_row)

                rows = []
                active_subheaders: Dict[int, List[str]] = {}
                active_rowgroup_header: Optional[str] = None
                for row_index, placed_row in enumerate(placed_rows):
                    is_subheader_row = row_index in subheader_rows
                    is_full_width_divider = (
                        is_subheader_row
                        and len(placed_row) == 1
                        and placed_row[0]["cs"] == total_cols
                        and total_cols > 1
                    )
                    if is_full_width_divider:
                        active_rowgroup_header = placed_row[0]["th_id"] or None
                    elif is_subheader_row:
                        # 2026-12-15: text in col 0 starts a new section and ends the divider's;
                        # an empty col 0 only adds sub-column headers, so the divider stays.
                        if any(item["col"] == 0 and str(item["text"] or "").strip() for item in placed_row):
                            active_rowgroup_header = None
                        new_subheaders: Dict[int, List[str]] = {}
                        for c in range(total_cols):
                            prior_th = occupied_th.get((row_index, c))
                            if prior_th:
                                new_subheaders.setdefault(c, []).append(prior_th)
                        for item in placed_row:
                            if item["th_id"]:
                                for dc in range(item["cs"]):
                                    col_list = new_subheaders.setdefault(item["col"] + dc, [])
                                    if item["th_id"] not in col_list:
                                        col_list.append(item["th_id"])
                        active_subheaders = new_subheaders
                    cells = []
                    for item in placed_row:
                        body = render_inline(item["text"], item["runs"]) or "&#160;"
                        cs, rs = item["cs"], item["rs"]
                        span_attrs = (f' colspan="{cs}"' if cs > 1 else "") + (f' rowspan="{rs}"' if rs > 1 else "")
                        if item["is_th"]:
                            if is_full_width_divider:
                                scope = "colgroup"
                            elif is_subheader_row:
                                scope = "colgroup" if cs > 1 else "col"
                            else:
                                scope = "colgroup" if cs == total_cols and total_cols > 1 else ("rowgroup" if rs > 1 else "row")
                            cells.append(f'<th id="{item["th_id"]}" scope="{scope}"{span_attrs}>{body}</th>')
                        else:
                            hdr_ids: List[str] = []
                            for dc in range(cs):
                                cid = col_header_by_col.get(item["col"] + dc)
                                if cid and cid not in hdr_ids:
                                    hdr_ids.append(cid)
                            for dc in range(cs):
                                for sid in active_subheaders.get(item["col"] + dc, []):
                                    if sid and sid not in hdr_ids:
                                        hdr_ids.append(sid)
                            if active_rowgroup_header and active_rowgroup_header not in hdr_ids:
                                hdr_ids.append(active_rowgroup_header)
                            for dr in range(rs):
                                for th_col, rid in row_headers_by_row.get(row_index + dr, []):
                                    if th_col < item["col"] and rid not in hdr_ids:
                                        hdr_ids.append(rid)
                            headers_attr = f' headers="{" ".join(hdr_ids)}"' if hdr_ids else ""
                            cells.append(f"<td{headers_attr}{span_attrs}>{body}</td>")
                    rows.append("<tr>" + "".join(cells) + "</tr>")
                parts.append(
                    f"<table{source_attr}><caption>{esc(block['caption'])}</caption>"
                    f"<thead><tr>{''.join(header_parts)}</tr></thead><tbody>{''.join(rows)}</tbody></table>"
                )
        elif kind == "image":
            # NOT <figure>/<figcaption>: Chromium's tagged-PDF export maps a
            # <figure> element to its own /Figure structure element, which
            # carries no /Alt (only the inner <img> does). That outer, altless
            # Figure fails PDF/UA-1 clause 7.3-1 (corpus round 4). A div
            # wrapper plus aria-describedby keeps the caption association in
            # HTML while leaving exactly one /Figure - the image's - in the PDF.
            data_uri = block.get("_data_uri")
            caption_id = f"alloflow-figcap-{image_caption_counter[0]}"
            has_caption = bool(block.get("caption"))
            if has_caption:
                image_caption_counter[0] += 1
            caption = (
                f'<p class="alloflow-figure-caption" id="{caption_id}">'
                f"{esc(block.get('caption'))}</p>"
                if has_caption
                else ""
            )
            describedby = f' aria-describedby="{caption_id}"' if has_caption else ""
            if data_uri:
                alt = "" if block.get("decorative") else block.get("alt", "")
                role = ' role="presentation"' if block.get("decorative") else ""
                parts.append(
                    f'<div{source_attr} class="alloflow-figure">'
                    f'<img src="{data_uri}" alt="{esc(alt)}"{role}{describedby}>'
                    f"{caption}</div>"
                )
            elif not block.get("decorative"):
                parts.append(
                    f'<div{source_attr} class="alloflow-figure alloflow-figure-fallback">'
                    f'<div role="img" aria-label="{esc(block.get("alt"))}"{describedby}>'
                    f'{esc(block.get("alt"))}</div>'
                    f"{caption}</div>"
                )
        elif kind == "link":
            link_text = esc(block["text"])
            parts.append(
                f'<p{source_attr}><a href="{esc(block["url"])}" title="{link_text}" '
                f'aria-label="{link_text}">{link_text}</a></p>'
            )
        elif kind == "page_break":
            label = block.get("label") or f"Page {block['page']}"
            parts.append(
                f'<span class="alloflow-page-break" role="doc-pagebreak" '
                f'aria-label="{esc(label)}" data-page="{int(block["page"])}"></span>'
            )
        elif kind == "code":
            lang_attr = f' data-language="{esc(block["language"])}"' if block.get("language") else ""
            has_caption = bool(block.get("caption"))
            if has_caption:
                cap_id = f"alloflow-codecap-{image_caption_counter[0]}"
                image_caption_counter[0] += 1
                parts.append(
                    f'<div{source_attr} class="alloflow-code-block">'
                    f'<p class="alloflow-code-caption" id="{cap_id}">{esc(block["caption"])}</p>'
                    f'<pre aria-describedby="{cap_id}"{lang_attr}><code>{esc(block["text"])}</code></pre>'
                    f"</div>"
                )
            else:
                parts.append(f'<pre{source_attr}{lang_attr}><code>{esc(block["text"])}</code></pre>')
        elif kind == "formula":
            has_caption = bool(block.get("caption"))
            describedby = ""
            caption_html = ""
            if has_caption:
                cap_id = f"alloflow-formulacap-{image_caption_counter[0]}"
                image_caption_counter[0] += 1
                describedby = f' aria-describedby="{cap_id}"'
                caption_html = f'<p class="alloflow-formula-caption" id="{cap_id}">{esc(block["caption"])}</p>'
            mathml_html = block.get("_mathml_html")
            if mathml_html:
                # When native <math> is present, do not wrap it in role="math" — otherwise Chromium
                # emits an outer /Formula around an inner /Formula (illegal under ISO/TS 32005 Table 5)
                # and screen readers announce the formula's /Alt twice.
                math_el = mathml_html
                if describedby and "aria-describedby=" not in math_el:
                    math_el = re.sub(r"^<math\b", f"<math{describedby}", math_el, count=1, flags=re.I)
                parts.append(
                    f'<div{source_attr} class="alloflow-formula-block">'
                    f'<div class="alloflow-formula">{math_el}</div>'
                    f'{caption_html}</div>'
                )
            else:
                display_text = block.get("expression") or block["alt_text"]
                inner = f'<span class="alloflow-formula-text">{esc(display_text)}</span>'
                parts.append(
                    f'<div{source_attr} class="alloflow-formula-block">'
                    f'<div class="alloflow-formula" role="math" '
                    f'aria-label="{esc(block["alt_text"])}"{describedby}>{inner}</div>'
                    f'{caption_html}</div>'
                )

    subject_meta = (
        f'<meta name="description" content="{esc(document["subject"])}">' if document.get("subject") else ""
    )
    # Review notes travel WITH the deliverable (2026-08-10, ed-parent-guide
    # verification round): they used to land only in the report JSON, so to any
    # reader of the HTML/PDF itself every disclosed transformation looked
    # undisclosed — the independent-verification loop failed its own disclosure
    # items on an honestly-authored plan. The appendix is explicitly marked as
    # remediation metadata, not source content, and page-breaks onto its own
    # page in the tagged PDF.
    notes = validated.get("review_notes") or []
    if notes:
        note_items = "".join(f"<li>{esc_lines(str(note))}</li>" for note in notes)
        notes_section = (
            '\n<section class="alloflow-review-notes" aria-labelledby="alloflow-review-notes-heading">'
            '\n<h2 id="alloflow-review-notes-heading">Remediation notes</h2>'
            '\n<p>The notes below were written during the accessible rebuild of this document. '
            "They are part of the remediation record, not of the source document: they disclose "
            "every transformation, uncertainty, and omission the rebuild made.</p>"
            f"\n<ol>{note_items}</ol>\n</section>"
        )
    else:
        notes_section = ""
    body = "\n".join(parts) + notes_section
    rtl_attr = ' dir="rtl"' if is_rtl_language(document["language"]) else ""
    return f"""<!doctype html>
<html lang="{esc(document['language'])}"{rtl_attr}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(document['title'])}</title>
{subject_meta}
<style>
@page {{ size: Letter; margin: 0.75in; }}
:root {{ color-scheme: light; }}
* {{ box-sizing: border-box; }}
html {{ background: #ffffff; color: #111827; font: 12pt/1.6 Arial, Helvetica, sans-serif; }}
body {{ margin: 0 auto; max-width: 48rem; padding: 1rem; }}
.skip-link {{ position: absolute; left: -10000px; top: auto; }}
.skip-link:focus {{ left: 1rem; top: 1rem; padding: .5rem; background: #ffffff; color: #111827; z-index: 10; }}
h1, h2, h3, h4, h5, h6 {{ color: #111827; line-height: 1.25; break-after: avoid; }}
h1 {{ font-size: 2rem; border-bottom: .18rem solid #1d4ed8; padding-bottom: .3rem; }}
h2 {{ font-size: 1.55rem; margin-top: 1.6rem; }}
h3 {{ font-size: 1.3rem; }}
p, li {{ orphans: 3; widows: 3; }}
a {{ color: #0645ad; text-decoration: underline; text-underline-offset: .12em; }}
blockquote {{ border-inline-start: .3rem solid #475569; margin-inline-start: 0; padding-inline-start: 1rem; }}
table {{ border-collapse: collapse; width: 100%; margin: 1rem 0; break-inside: avoid; }}
caption {{ font-weight: 700; text-align: start; margin-bottom: .35rem; }}
/* A ROW must not straddle a page break: `break-inside: avoid` on the table
   cannot help a table taller than a page (the i1040 tax tables run to 180
   rows), so without this a tall row can split and its two halves carry
   different cell counts.
   HONEST SCOPE: this is good practice for tagged output, but it did NOT
   resolve the one remaining PDF/UA-1 clause 7.2 failure on the i1040 rebuild
   - that count was 1 both before and after. Kept because it is correct, not
   because it was shown to fix that case. */
tr, th, td {{ break-inside: avoid; }}
th, td {{ border: 1px solid #4b5563; padding: .45rem; text-align: start; vertical-align: top; }}
th {{ background: #e5e7eb; color: #111827; }}
img {{ display: block; height: auto; max-width: 100%; }}
figcaption, .alloflow-figure-caption {{ margin-top: .35rem; color: #374151; }}
.alloflow-figure-fallback {{ border: 2px solid #6b7280; padding: .75rem; }}
pre {{ background: #f3f4f6; border: 1px solid #d1d5db; padding: .75rem; overflow-x: auto; white-space: pre-wrap; word-break: break-word; font: 10pt/1.45 Consolas, "Courier New", monospace; }}
code {{ font-family: Consolas, "Courier New", monospace; }}
.alloflow-code-caption, .alloflow-formula-caption {{ margin: .35rem 0; color: #374151; font-weight: 600; }}
.alloflow-formula {{ margin: .75rem 0; padding: .5rem .75rem; background: #f8fafc; border-inline-start: .25rem solid #475569; }}
.alloflow-page-break {{ display: block; break-before: page; height: 0; }}
.alloflow-review-notes {{ break-before: page; margin-top: 2.5rem; border-top: .18rem solid #4b5563; padding-top: 1rem; font-size: .95rem; }}
.alloflow-review-notes h2 {{ font-size: 1.3rem; }}
@media print {{
  body {{ max-width: none; padding: 0; }}
  .skip-link {{ display: none; }}
  h1, blockquote, pre, .alloflow-figure-fallback, .alloflow-formula {{ border: 0; }}
  th, td {{ border: 1px solid #9ca3af; }}
  th, pre, .alloflow-formula {{ background: #ffffff; }}
}}
</style>
</head>
<body data-alloflow-portable-version="{VERSION}">
<a class="skip-link" href="#main-content" title="Skip to main content" aria-label="Skip to main content">Skip to main content</a>
<main id="main-content">
{body}
</main>
</body>
</html>
"""


class StructuralAudit(HTMLParser):
    ACTIVE_TAGS = {"script", "iframe", "object", "embed", "base", "meta-refresh"}

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.errors: List[str] = []
        self.warnings: List[str] = []
        self.headings: List[int] = []
        self.images = 0
        self.tables: List[Dict[str, int]] = []
        self._table_stack: List[Dict[str, int]] = []
        self.links = 0
        self.main_count = 0
        self.lang = ""
        self._in_title = False
        self.title_text = ""
        self.seen_ids: set = set()
        self.duplicate_ids: set = set()
        self.idref_targets: List[Tuple[str, str]] = []
        self._heading_depth = 0
        self._heading_text = ""

    def handle_starttag(self, tag: str, attrs: List[Tuple[str, Optional[str]]]) -> None:
        values = {key.lower(): (value or "") for key, value in attrs}
        tag = tag.lower()
        if tag in self.ACTIVE_TAGS or any(key.startswith("on") for key in values):
            self.errors.append("Active content or event handlers are not allowed.")
        if tag == "meta" and values.get("http-equiv", "").strip().lower() == "refresh":
            self.errors.append("Meta refresh navigation is not allowed.")
        elem_id = values.get("id", "").strip()
        if elem_id:
            if elem_id in self.seen_ids:
                self.duplicate_ids.add(elem_id)
            else:
                self.seen_ids.add(elem_id)
        for ref_attr in ("aria-describedby", "aria-labelledby"):
            raw_refs = values.get(ref_attr, "").strip()
            if raw_refs:
                for token in raw_refs.split():
                    self.idref_targets.append((ref_attr, token))
        if tag in {"td", "th"}:
            raw_headers = values.get("headers", "").strip()
            if raw_headers:
                for token in raw_headers.split():
                    self.idref_targets.append((f"{tag}[headers]", token))
        if tag == "html":
            self.lang = values.get("lang", "")
        elif tag == "title":
            self._in_title = True
        elif tag == "main":
            self.main_count += 1
        elif re.fullmatch(r"h[1-6]", tag):
            self.headings.append(int(tag[1]))
            self._heading_depth += 1
            self._heading_text = values.get("aria-label", "")
        elif tag == "img":
            self.images += 1
            if "alt" not in values:
                self.errors.append("An image is missing the alt attribute.")
            elif self._heading_depth > 0:
                self._heading_text += " " + values.get("alt", "")
        elif tag == "a":
            self.links += 1
            href = values.get("href", "")
            if not safe_link(href):
                self.errors.append("A link has an unsafe URL.")
            elif href.strip().startswith("#"):
                target = href.strip()[1:].strip()
                if target:
                    self.idref_targets.append(("a[href]", target))
        elif tag == "table":
            table = {"captions": 0, "headers": 0, "scoped_headers": 0}
            self._table_stack.append(table)
        elif tag == "caption" and self._table_stack:
            self._table_stack[-1]["captions"] += 1
        elif tag == "th" and self._table_stack:
            self._table_stack[-1]["headers"] += 1
            if values.get("scope") in {"col", "row", "colgroup", "rowgroup"}:
                self._table_stack[-1]["scoped_headers"] += 1

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag == "title":
            self._in_title = False
        elif re.fullmatch(r"h[1-6]", tag) and self._heading_depth > 0:
            self._heading_depth -= 1
            if self._heading_depth == 0 and not self._heading_text.strip():
                self.errors.append("A heading element is empty.")
        elif tag == "table" and self._table_stack:
            table = self._table_stack.pop()
            self.tables.append(table)
            if table["captions"] != 1:
                self.errors.append("Each table must have exactly one caption.")
            if table["headers"] < 1 or table["headers"] != table["scoped_headers"]:
                self.errors.append("Every table header must have a valid scope.")

    def handle_data(self, data: str) -> None:
        if self._in_title:
            self.title_text += data
        if self._heading_depth > 0:
            self._heading_text += data


def audit_html(content: str) -> Dict[str, Any]:
    parser = StructuralAudit()
    try:
        parser.feed(content)
        parser.close()
    except Exception as exc:
        parser.errors.append("HTML parser failed: " + compact_error(exc))
    lang = parser.lang.strip()
    if not lang:
        parser.errors.append("The html element is missing a language.")
    elif not BCP47_RE.fullmatch(lang):
        parser.errors.append("The html element lang attribute is not a valid BCP 47 tag.")
    if not parser.title_text.strip():
        parser.errors.append("The document is missing a title.")
    if parser.main_count != 1:
        parser.errors.append("The document must contain exactly one main landmark.")
    if parser.headings.count(1) != 1:
        parser.errors.append("The document must contain exactly one h1.")
    if parser.headings and parser.headings[0] != 1:
        parser.errors.append("The first heading must be h1.")
    for previous, current in zip(parser.headings, parser.headings[1:]):
        if current > previous + 1:
            parser.errors.append(f"Heading hierarchy skips from h{previous} to h{current}.")
    if parser.duplicate_ids:
        parser.errors.append("The document contains duplicate id attributes.")
    broken_refs = sorted({target for _, target in parser.idref_targets if target not in parser.seen_ids})
    if broken_refs:
        parser.errors.append("Broken internal ID references: " + ", ".join(broken_refs[:10]) + ".")
    return {
        "ok": not parser.errors,
        "errors": sorted(set(parser.errors)),
        "warnings": sorted(set(parser.warnings)),
        "counts": {
            "headings": len(parser.headings),
            "images": parser.images,
            "links": parser.links,
            "tables": len(parser.tables),
        },
    }


def renderer_helper() -> Path:
    return Path(__file__).resolve().with_name("render_tagged_pdf.cjs")


def renderer_capability() -> Dict[str, Any]:
    node = shutil.which("node")
    helper = renderer_helper()
    if not node or not helper.is_file():
        return {"available": False, "reason": "Node.js or the local renderer helper is unavailable."}
    try:
        result = subprocess.run(
            [node, str(helper), "--capabilities"],
            capture_output=True,
            encoding="utf-8",
            errors="replace",
            # The helper bounds Chromium launch itself to 10 seconds. Allow
            # additional time for Node startup and browser-profile cleanup on
            # slower local disks; discovery must still fail on a real timeout.
            timeout=40,
            check=False,
        )
        data = json.loads(result.stdout) if result.stdout.strip() else {}
        if result.returncode == 0 and data.get("available") is True:
            return data
        return {"available": False, "reason": compact_error(data.get("reason") or result.stderr or "Renderer unavailable.")}
    except (OSError, subprocess.SubprocessError, json.JSONDecodeError) as exc:
        return {"available": False, "reason": compact_error(exc)}


def find_verapdf_jar() -> Optional[Path]:
    configured = os.environ.get("ALLOFLOW_VERAPDF_JAR")
    candidates: List[Path] = []
    if configured:
        candidates.append(Path(configured))
    script_path = Path(__file__).resolve()
    candidates.append(script_path.parent.parent / "assets" / "verapdf-cli.jar")
    for parent in script_path.parents:
        candidates.append(parent / "verapdf" / "verapdf-cli.jar")
    for candidate in candidates:
        try:
            resolved = candidate.resolve()
        except OSError:
            continue
        if resolved.is_file():
            return resolved
    return None


def find_working_java() -> Tuple[Optional[str], Optional[str]]:
    """Locate a Java launcher that actually runs.

    macOS ships a stub at /usr/bin/java that exists on PATH but fails at
    runtime ("Unable to locate a Java Runtime.") when no JDK is installed,
    so `shutil.which` alone is not an honest capability probe.
    """
    java = shutil.which("java")
    if not java:
        return None, "Java is unavailable."
    try:
        probe = subprocess.run(
            [java, "-version"],
            capture_output=True,
            encoding="utf-8",
            errors="replace",
            timeout=20,
            check=False,
        )
    except (OSError, subprocess.SubprocessError) as exc:
        return None, "Java is not runnable: " + compact_error(exc)
    if probe.returncode != 0:
        detail = compact_error(probe.stderr or probe.stdout or "java -version failed.")
        return None, "Java is not runnable: " + detail
    return java, None


def verapdf_capability() -> Dict[str, Any]:
    java, java_reason = find_working_java()
    jar = find_verapdf_jar()
    if not java:
        return {"available": False, "reason": java_reason}
    if not jar:
        return {"available": False, "reason": "The local veraPDF CLI JAR is unavailable."}
    return {"available": True, "java": Path(java).name, "validator": "veraPDF CLI"}


def capabilities() -> Dict[str, Any]:
    renderer = renderer_capability()
    validator = verapdf_capability()
    return {
        "version": VERSION,
        "semanticHtml": True,
        "staticHtmlAudit": True,
        "sourceStructuralAudit": True,
        "sourceImageExtraction": True,
        "sourceTextExtraction": True,
        "independentVerification": True,
        "inlineStyling": sorted(RUN_STYLES),
        "inlineLinks": True,
        "inlineLanguage": True,
        "spannedTables": True,
        "nestedLists": True,
        "codeBlocks": True,
        "formulaBlocks": True,
        "officeTextExtraction": True,
        "officeInput": True,
        "batchRemediation": True,
        "planMerging": True,
        "planVariants": sorted(PLAN_VARIANTS),
        "taggedPdfGeneration": renderer.get("available") is True,
        "taggedPdfDetail": renderer,
        "pdfUaFinalization": renderer.get("available") is True,
        "pdfUaValidation": validator.get("available") is True,
        "pdfUaDetail": validator,
        "networkPolicy": "deny",
        "alloflowServiceUsed": False,
        "modelApiKeyRequired": False,
    }


def render_pdf(html_path: Path, pdf_path: Path, pdfua_id: str = "none", *, pdfua_target: Optional[int] = None) -> Dict[str, Any]:
    node = shutil.which("node")
    if not node:
        return {"status": "not_run", "reason": "Node.js is unavailable."}
    try:
        cmd = [
            node,
            str(renderer_helper()),
            "--html",
            str(html_path),
            "--pdf",
            str(pdf_path),
            "--pdfua-id",
            pdfua_id,
        ]
        if pdfua_target in (1, 2):
            cmd.extend(["--pdfua-target", str(pdfua_target)])
        result = subprocess.run(
            cmd,
            capture_output=True,
            encoding="utf-8",
            errors="replace",
            timeout=180,
            check=False,
        )
        data = json.loads(result.stdout) if result.stdout.strip() else {}
        if result.returncode != 0 or data.get("ok") is not True:
            return {
                "status": "failed",
                "reason": compact_error(data.get("error") or result.stderr or "Tagged-PDF renderer failed."),
            }
        finalization = data.get("pdfUaFinalization") or {}
        return {
            "status": "completed",
            "bytes": int(data.get("bytes") or 0),
            "structuralMarkers": data.get("structuralMarkers") or {},
            "pdfUaFinalization": finalization,
            "pdfUaIdentifierClaimed": finalization.get("pdfuaIdentifierClaimed") is True,
            "blockedNetworkRequests": int(data.get("blockedNetworkRequests") or 0),
        }
    except (OSError, subprocess.SubprocessError, json.JSONDecodeError) as exc:
        return {"status": "failed", "reason": compact_error(exc)}


def normalize_verapdf(parsed: Dict[str, Any], exit_code: Optional[int] = None, pdfua_part: int = 1) -> Dict[str, Any]:
    root = parsed.get("report") if isinstance(parsed.get("report"), dict) else parsed
    jobs = root.get("jobs") if isinstance(root, dict) else None
    if not isinstance(jobs, list) or len(jobs) != 1:
        raise PortableError("veraPDF must return exactly one validation job.", 5)
    job = jobs[0]
    validation = job.get("validationResult") if isinstance(job, dict) else None
    if isinstance(validation, list):
        if len(validation) != 1:
            raise PortableError("veraPDF must return exactly one validation result.", 5)
        validation = validation[0]
    if not isinstance(validation, dict):
        raise PortableError("veraPDF returned no validation result.", 5)
    job_end_status = validation.get("jobEndStatus")
    if job_end_status is not None and job_end_status != "normal":
        raise PortableError(
            f"veraPDF stopped before finishing (jobEndStatus: {compact_error(job_end_status)}).", 5
        )
    expected_part = 2 if pdfua_part == 2 else 1
    expected_profile = f"PDF/UA-{expected_part} validation profile"
    profile_name = validation.get("profileName")
    if profile_name is not None and profile_name != expected_profile:
        raise PortableError(f"veraPDF used a validation profile other than PDF/UA-{expected_part}.", 5)
    details = validation.get("details")
    if not isinstance(details, dict):
        raise PortableError("veraPDF returned no validation details.", 5)
    summaries = details.get("ruleSummaries")
    if summaries is not None and not isinstance(summaries, list):
        raise PortableError("veraPDF ruleSummaries is malformed.", 5)
    failed_rules = []
    for rule in (summaries or []):
        if not isinstance(rule, dict):
            continue
        status = str(rule.get("ruleStatus") or rule.get("status") or "").upper()
        if status != "FAILED":
            continue
        failed_rules.append({
            "clause": rule.get("clause"),
            "testNumber": rule.get("testNumber"),
            "description": compact_error(rule.get("description") or rule.get("specification")),
            "failedChecks": rule.get("failedChecks") or rule.get("failedChecksCount"),
        })
    compliant_value = validation.get("isCompliant")
    if compliant_value is None:
        compliant_value = validation.get("compliant")
    if isinstance(compliant_value, bool):
        compliant = compliant_value
    elif isinstance(compliant_value, str) and compliant_value.strip().lower() in {"true", "false"}:
        compliant = compliant_value.strip().lower() == "true"
    else:
        raise PortableError("veraPDF omitted an explicit compliance result.", 5)
    if exit_code is not None and exit_code != 0 and not (exit_code == 1 and not compliant):
        raise PortableError(
            f"veraPDF exited with code {exit_code}, which contradicts its compliance report.", 5
        )
    if compliant and failed_rules:
        raise PortableError("veraPDF returned inconsistent compliance and failed-rule results.", 5)

    def _require_count(key: str) -> int:
        val = details.get(key)
        if isinstance(val, bool) or not isinstance(val, int) or val < 0:
            raise PortableError(f"veraPDF omitted or returned an invalid {key} count.", 5)
        return val

    passed_rules = _require_count("passedRules")
    failed_rule_count = _require_count("failedRules")
    passed_checks = _require_count("passedChecks")
    failed_checks = _require_count("failedChecks")
    if (passed_rules + failed_rule_count) <= 0 or (passed_checks + failed_checks) <= 0:
        raise PortableError("veraPDF reported zero evaluated rules or checks.", 5)
    if (failed_rule_count == 0) != (failed_checks == 0):
        raise PortableError("veraPDF failedRules and failedChecks counts contradict each other.", 5)
    if compliant != (failed_rule_count == 0 and failed_checks == 0):
        raise PortableError("veraPDF compliance flag contradicts its rule/check counts.", 5)
    return {
        "status": "completed",
        "validator": "veraPDF",
        "standard": f"PDF/UA-{expected_part}",
        "profile": f"ua{expected_part}",
        "compliant": compliant,
        "passedRules": passed_rules,
        "failedRuleCount": failed_rule_count,
        "passedChecks": passed_checks,
        "failedChecks": failed_checks,
        "jobEndStatus": job_end_status or "normal",
        "failedRules": failed_rules,
    }


def _sanitized_java_env() -> Dict[str, str]:
    blocked_names = {"NODE_OPTIONS", "JAVA_TOOL_OPTIONS", "_JAVA_OPTIONS", "JDK_JAVA_OPTIONS"}
    secret_pattern = re.compile(r"(?:API_KEY|TOKEN|SECRET|PASSWORD|CREDENTIAL|PRIVATE_KEY)", re.I)
    return {
        k: v
        for k, v in os.environ.items()
        if k not in blocked_names and not secret_pattern.search(k)
    }


def validate_pdf_ua(pdf_path: Path, pdfua_part: int = 1) -> Dict[str, Any]:
    java, java_reason = find_working_java()
    jar = find_verapdf_jar()
    if not java or not jar:
        return {"status": "not_run", "reason": compact_error(java_reason) if java_reason else "Local Java and veraPDF are both required."}
    try:
        pdf_bytes = pdf_path.read_bytes()
    except OSError as exc:
        return {"status": "failed", "reason": compact_error(exc)}
    input_sha256 = hashlib.sha256(pdf_bytes).hexdigest()
    input_bytes = len(pdf_bytes)
    part = 2 if pdfua_part == 2 else 1
    flavour = "ua2" if part == 2 else "ua1"
    command = [
        java,
        "-Djava.awt.headless=true",
        "-jar",
        str(jar),
        "--format",
        "json",
        "--flavour",
        flavour,
        "--maxfailuresdisplayed",
        "100",
        str(pdf_path),
    ]
    try:
        result = subprocess.run(
            command,
            capture_output=True,
            encoding="utf-8",
            errors="replace",
            timeout=180,
            check=False,
            env=_sanitized_java_env(),
        )
    except subprocess.TimeoutExpired:
        return {"status": "failed", "reason": "veraPDF exceeded the 180 second timeout."}
    except OSError as exc:
        return {"status": "failed", "reason": compact_error(exc)}
    if not result.stdout.strip():
        return {"status": "failed", "reason": compact_error(result.stderr or "veraPDF returned no JSON.")}
    try:
        parsed = json.loads(result.stdout)
        normalized = normalize_verapdf(parsed, exit_code=result.returncode, pdfua_part=part)
        # Re-verify the validated file was not modified during validation.
        if hashlib.sha256(pdf_path.read_bytes()).hexdigest() != input_sha256:
            raise PortableError("PDF bytes changed during veraPDF validation.", 5)
        normalized["profile"] = flavour
        normalized["pdfuaPart"] = part
        normalized["processExitCode"] = result.returncode
        normalized["inputSha256"] = input_sha256
        normalized["inputBytes"] = input_bytes
        return normalized
    except (json.JSONDecodeError, PortableError, OSError) as exc:
        return {"status": "failed", "reason": compact_error(exc), "processExitCode": result.returncode}


def _has_interactive_fields(data: bytes) -> bool:
    """True when the PDF really carries fillable form fields.

    An /AcroForm dictionary alone is NOT enough: Word and Acrobat leave an
    empty one behind on ordinary prose documents (corpus round 4: a business
    letter carried /AcroForm with an empty /Fields array and was wrongly
    refused). Require a non-empty /Fields array or a real /Widget annotation.
    """
    if re.search(rb"/Subtype\s*/Widget\b", data):
        return True
    index: Dict[int, Tuple[bytes, Optional[bytes]]] = {}
    for number, dictionary, raw in _pdf_iter_stream_objects(data):
        index[number] = (dictionary, raw)

    def fields_non_empty(fields_blob: bytes) -> bool:
        inline = re.match(rb"\s*\[(.*?)\]", fields_blob, re.S)
        if inline:
            return bool(re.search(rb"\d+\s+0\s+R", inline.group(1)))
        ref = re.match(rb"\s*(\d+)\s+0\s+R", fields_blob)
        if ref:
            entry = index.get(int(ref.group(1)))
            if entry is None:
                return False
            body = entry[0]
            # An indirect /Fields resolves to an array object, which the
            # dictionary-only walk stores as its raw slice.
            array = re.search(rb"\[(.*?)\]", body, re.S)
            target = array.group(1) if array else body
            return bool(re.search(rb"\d+\s+0\s+R", target))
        return False

    for _number, (dictionary, _raw) in index.items():
        acro = re.search(rb"/AcroForm\s+(\d+)\s+0\s+R", dictionary)
        if acro:
            entry = index.get(int(acro.group(1)))
            if entry is None:
                continue
            fields = re.search(rb"/Fields(.{0,80})", entry[0], re.S)
            if fields and fields_non_empty(fields.group(1)):
                return True
    for match in re.finditer(rb"/AcroForm\s*<<(.{0,400})", data, re.S):
        fields = re.search(rb"/Fields(.{0,80})", match.group(1), re.S)
        if fields and fields_non_empty(fields.group(1)):
            return True
    return False


def ensure_source_document(path: Path) -> Dict[str, Any]:
    """Accept a local .pdf, .docx, or .pptx source and return its binding receipt."""
    if not path.is_file():
        raise PortableError("Source document not found.")
    size = path.stat().st_size
    if size < 5 or size > MAX_SOURCE_BYTES:
        raise PortableError("Source document is empty or exceeds the 200 MB limit.")
    with path.open("rb") as handle:
        signature = handle.read(5)
    if signature == b"%PDF-":
        kind = "pdf"
    elif signature[:4] == b"PK\x03\x04" and path.suffix.lower() in OFFICE_SUFFIXES:
        kind = path.suffix.lower().lstrip(".")
    else:
        raise PortableError("Source file must be a PDF, .docx, or .pptx (signature check failed).")
    return {"basename": path.name, "bytes": size, "kind": kind, "sha256": sha256_file(path)}


def ensure_source_pdf(path: Path) -> Dict[str, Any]:
    receipt = ensure_source_document(path)
    if receipt["kind"] != "pdf":
        raise PortableError("This command requires a PDF source.")
    return receipt


def publish_staged(pairs: List[Tuple[Path, Path]]) -> None:
    """Publish staged files without overwriting and roll back partial publication."""
    published: List[Path] = []
    try:
        for staged, destination in pairs:
            if not staged.is_file():
                raise PortableError("A staged artifact is missing: " + destination.name)
            with staged.open("rb") as source_handle:
                with destination.open("xb") as destination_handle:
                    shutil.copyfileobj(source_handle, destination_handle, length=1024 * 1024)
            published.append(destination)
    except Exception:
        for destination in published:
            try:
                destination.unlink()
            except OSError:
                pass
        raise


def remediate(args: argparse.Namespace) -> Dict[str, Any]:
    source = Path(args.source).resolve()
    plan_path = Path(args.plan).resolve()
    out_dir = Path(args.out_dir).resolve()
    if args.verapdf == "required" and args.pdf == "never":
        raise PortableError("--verapdf required cannot be combined with --pdf never.", 2)
    source_receipt = ensure_source_document(source)
    plan = read_plan(plan_path)
    validated = validate_plan(plan, plan_path.parent)
    if not validated["ok"]:
        raise PortableError(
            "Repair plan validation failed:\n- " + "\n- ".join(validated["errors"]),
            3,
        )
    if validated["document"]["source_sha256"] != source_receipt["sha256"]:
        raise PortableError(
            "Repair plan source mismatch: document.source_sha256 does not match the supplied PDF.",
            3,
        )

    source_bytes = source.read_bytes() if source_receipt["kind"] == "pdf" else b""
    source_is_encrypted = bool(
        source_bytes and re.search(rb"/Encrypt\s*(?:\d+\s+0\s+R|<<)", source_bytes)
    )
    if source_is_encrypted:
        validated["warnings"].append(
            "The source PDF contains an /Encrypt dictionary; deterministic text, annotation, "
            "and interactive-form inspection cannot read encrypted streams reliably."
        )

    # The blocked-type gate reads document_type, which the plan author supplies.
    # Cross-check it against the source itself so a mislabelled interactive form
    # cannot slip through: relabelling a fillable form as "report" bypassed the
    # gate entirely until this check existed (corpus round 4). This catches
    # digital forms only - a SCANNED form carries no machine-detectable fields,
    # so classifying those still depends on the reader.
    if source_receipt["kind"] == "pdf" and _has_interactive_fields(source_bytes):
        raise PortableError(
            "The source contains interactive form fields but the plan declares document_type '"
            + str(validated["document"]["document_type"])
            + "'. Rebuilding a form can change field behaviour and meaning. Declare it as "
            "'form' for an explicit refusal, or deliver an audit-only explanation and refer "
            "the document owner.",
            3,
        )

    # Annotation-aware link audit (2026-08-10): warning-only, can never fail a
    # plan. Catches a GoTo-linked footnote apparatus flattened to plain text
    # and a written-out URL rebuilt under a different scheme than the source
    # annotation actually carried.
    if source_receipt["kind"] == "pdf" and not source_is_encrypted:
        try:
            source_annotations = _pdf_extract_annotations(source_bytes)
            validated["warnings"].extend(
                _annotation_link_warnings(source_annotations, validated)
            )
        except Exception:
            pass

    out_dir.mkdir(parents=True, exist_ok=True)
    stem = safe_stem(source.name)
    names = {
        "html": f"{stem}-accessible.html",
        "pdf": f"{stem}-alloflow-accessible.pdf",
        "report": f"{stem}-accessibility-report.json",
        "receipt": f"{stem}-privacy-receipt.json",
    }
    final_paths = {key: out_dir / value for key, value in names.items()}
    planned_paths = [final_paths["html"], final_paths["report"], final_paths["receipt"]]
    if args.pdf != "never":
        planned_paths.append(final_paths["pdf"])
    existing = [path.name for path in planned_paths if path.exists()]
    if existing:
        raise PortableError("Refusing to overwrite existing output: " + ", ".join(existing))

    # Independent ground truth where the source allows it: extract the source
    # PDF's own text layer and measure how much of it the plan carries. This
    # does not trust the plan author. Scanned or out-of-scope encodings report
    # null with a reason rather than a flattering number.
    source_recall: Optional[float] = None
    source_recall_detail: Dict[str, Any] = {"status": "not_run"}
    if source_receipt["kind"] == "pdf":
        if source_is_encrypted:
            source_recall_detail = {
                "status": "not_measurable",
                "sourceTokens": 0,
                "reason": "The source PDF is encrypted; deterministic text extraction cannot verify recall.",
            }
        else:
            try:
                extraction = _pdf_extract_text(source_bytes)
                source_tokens = _tokens(extraction["text"])
                token_total = sum(source_tokens.values())
                if token_total >= MIN_RECALL_TOKENS:
                    plan_tokens = _tokens(_plan_text(validated))
                    source_recall = _token_recall(source_tokens, plan_tokens)
                    # Show WHAT is missing, so a reviewer can tell disclosed page
                    # furniture (running footers, repeated footnotes) from real
                    # content loss at a glance (corpus round 3: a 0.76 recall was
                    # entirely an every-page footnote consolidated by design).
                    missing = sorted(
                        ((token, count - plan_tokens.get(token, 0))
                         for token, count in source_tokens.items()
                         if count > plan_tokens.get(token, 0)),
                        key=lambda item: -item[1],
                    )
                    source_recall_detail = {
                        "status": "completed",
                        "sourceTokens": token_total,
                        "recall": source_recall,
                        "missingTokens": sum(count for _, count in missing),
                        "topMissingTokens": [
                            {"token": token, "count": count} for token, count in missing[:20]
                        ],
                    }
                else:
                    source_recall_detail = {
                        "status": "not_measurable",
                        "sourceTokens": token_total,
                        "reason": (
                            "The source has no usable extractable text layer (scanned pages or an "
                            "encoding outside deterministic scope); fidelity rests on the plan "
                            "author's reading plus independent verification."
                        ),
                    }
            except Exception as exc:  # extraction must never sink a remediation
                source_recall_detail = {"status": "failed", "reason": compact_error(exc)}

    rendered = render_html(validated)
    if len(rendered.encode("utf-8")) > MAX_HTML_BYTES:
        raise PortableError("Generated HTML exceeds the 8 MiB limit.", 3)
    html_audit = audit_html(rendered)
    if not html_audit["ok"]:
        raise PortableError(
            "Generated HTML failed its structural audit: " + "; ".join(html_audit["errors"]),
            3,
        )

    with tempfile.TemporaryDirectory(prefix=".alloflow-portable-", dir=out_dir) as staging_name:
        staging = Path(staging_name)
        # Private filenames need not repeat the source stem. Keeping them short
        # avoids exceeding Windows' path limit solely because staging inserts a
        # random directory, while every published artifact keeps its full name.
        staged_paths = {key: staging / value for key, value in {
            "html": "source.html", "pdf": "output.pdf",
            "report": "report.json", "receipt": "receipt.json",
        }.items()}
        write_text_new(staged_paths["html"], rendered)

        pdf_result: Dict[str, Any]
        if args.pdf == "never":
            pdf_result = {"status": "not_run", "reason": "Disabled by request."}
        else:
            # The actual render is the authoritative capability check. A separate
            # launch/close probe both duplicated startup work and could time out
            # before a render that would succeed. Still check lightweight
            # veraPDF availability before rendering so we don't render twice
            # through Chromium when veraPDF is absent and pdfuaid must be withheld.
            can_validate_pdfua = args.verapdf != "never" and verapdf_capability().get("available") is True
            pdfua_part = 2 if getattr(args, "pdfua_part", 1) == 2 else 1
            if pdfua_part == 2 and not can_validate_pdfua:
                pdf_result = render_pdf(staged_paths["html"], staged_paths["pdf"], pdfua_id="none", pdfua_target=2)
            else:
                pdf_result = render_pdf(staged_paths["html"], staged_paths["pdf"],
                                        pdfua_id=str(pdfua_part) if can_validate_pdfua else "none")
            if args.pdf == "required" and pdf_result.get("status") != "completed":
                raise PortableError(
                    "Tagged-PDF generation failed: " + compact_error(pdf_result.get("reason")),
                    4,
                )

        if pdf_result.get("status") == "completed":
            if args.verapdf == "never":
                pdf_ua = {"status": "not_run", "reason": "Disabled by request."}
            else:
                _ua_part = 2 if getattr(args, "pdfua_part", 1) == 2 else 1
                pdf_ua = validate_pdf_ua(staged_paths["pdf"], pdfua_part=2) if _ua_part == 2 else validate_pdf_ua(staged_paths["pdf"])
        else:
            pdf_ua = {"status": "not_run", "reason": "No generated PDF was available to validate."}

        # Identification is provisional until local validation completes and
        # passes. Disabled, unavailable and failed validation cannot leave that
        # machine-readable claim on a delivered PDF either.
        pdf_ua_identifier_withheld = (
            pdf_result.get("status") == "completed"
            and not (pdf_ua.get("status") == "completed" and pdf_ua.get("compliant") is True)
        )
        if (
            pdf_ua_identifier_withheld
            and pdf_result.get("pdfUaIdentifierClaimed") is True
        ):
            revalidate_final_bytes = pdf_ua.get("status") == "completed" and pdf_ua.get("compliant") is False
            staged_paths["pdf"].unlink()
            _ua_part_retry = 2 if getattr(args, "pdfua_part", 1) == 2 else 1
            retry = (
                render_pdf(staged_paths["html"], staged_paths["pdf"], pdfua_id="none", pdfua_target=2)
                if _ua_part_retry == 2
                else render_pdf(staged_paths["html"], staged_paths["pdf"], pdfua_id="none")
            )
            if retry.get("status") == "completed" and retry.get("pdfUaIdentifierClaimed") is not True:
                pdf_result = retry
                # Completed noncompliance must describe the final bytes. An
                # incomplete/disabled check stays unverified: do not manufacture
                # known issues by checking an intentionally withheld identifier.
                if revalidate_final_bytes:
                    _ua_part_reval = 2 if getattr(args, "pdfua_part", 1) == 2 else 1
                    pdf_ua = validate_pdf_ua(staged_paths["pdf"], pdfua_part=2) if _ua_part_reval == 2 else validate_pdf_ua(staged_paths["pdf"])
            else:
                pdf_result = {
                    "status": "failed",
                    "reason": "Rebuilding the PDF without the PDF/UA identifier failed: "
                    + compact_error(retry.get("reason") or "The renderer still claimed PDF/UA identification."),
                }
                pdf_ua = {"status": "not_run", "reason": "No generated PDF was available to validate."}

        # NOTE: the --verapdf required gate is enforced AFTER publish_staged,
        # not here. Raising inside the TemporaryDirectory context deletes the
        # staging dir, which left the output directory EMPTY on gate failure -
        # so the failure could never be diagnosed from the run that produced
        # it (every 2026-08 i1040 diagnosis had to re-run with --verapdf
        # auto). A failed gate now still leaves the artifacts and the report
        # behind, then exits nonzero.

        artifacts = {
            "accessibleHtml": names["html"],
            "accessibilityReport": names["report"],
            "privacyReceipt": names["receipt"],
            "taggedPdf": names["pdf"] if pdf_result.get("status") == "completed" else None,
        }
        manual_review = list(validated["review_notes"])
        manual_review.extend(validated["warnings"])
        manual_review.append(
            "Compare every page of the rebuild with the source; automated checks cannot verify meaning."
        )
        _ua_label_part = 2 if getattr(args, "pdfua_part", 1) == 2 else 1
        if pdf_ua.get("status") == "completed" and pdf_ua.get("compliant") is False:
            manual_review.append(f"veraPDF found unresolved PDF/UA-{_ua_label_part} rules; review the failedRules list.")
        elif pdf_ua.get("status") != "completed":
            manual_review.append("PDF/UA validation did not run to completion.")
        if pdf_ua_identifier_withheld:
            manual_review.append(
                "The PDF/UA identifier was deliberately withheld because local validation did not "
                "complete and pass. Any missing-identification failure reflects that withholding, "
                "not an additional defect."
            )

        # Output-side check, always computable when a PDF was generated: the
        # tagged PDF's own extractable text must carry the plan. This catches a
        # rendering path that silently drops content.
        output_recall_detail: Dict[str, Any] = {"status": "not_run"}
        if pdf_result.get("status") == "completed":
            try:
                pdf_extraction = _pdf_extract_text(staged_paths["pdf"].read_bytes())
                plan_tokens = _tokens(_plan_text(validated, include_alt=False))
                output_recall = _token_recall(plan_tokens, _tokens(pdf_extraction["text"]))
                output_recall_detail = {
                    "status": "completed",
                    "planTokens": sum(plan_tokens.values()),
                    "recall": output_recall,
                }
                if output_recall is not None and output_recall < 0.98:
                    manual_review.append(
                        "The tagged PDF's extractable text does not fully carry the plan "
                        f"(recall {output_recall}); compare the PDF against the HTML before "
                        "distributing the PDF."
                    )
            except Exception as exc:
                output_recall_detail = {"status": "failed", "reason": compact_error(exc)}
        if source_recall_detail.get("status") == "completed" and source_recall is not None:
            if source_recall < 0.9:
                manual_review.append(
                    "Deterministic source-text recall is "
                    f"{source_recall}: a measurable share of the source PDF's own text layer "
                    "is absent from the plan. Re-read the source before trusting this rebuild."
                )
        elif source_recall_detail.get("status") == "not_measurable":
            # A pure scan can sail through every OTHER check: the plan renders,
            # veraPDF passes, outputTextRecall is 1.0 - all true, and none of it
            # says whether the plan covers the pages. Corpus round 11 probed
            # this with the 1954 Form 1040 scan and a one-heading plan: every
            # automated signal read as success. The report must say in its OWN
            # voice - not only via the recall detail, and independent of any
            # disclosure the plan author chose to write - that content fidelity
            # is unverifiable here.
            manual_review.append(
                "The source has no usable extractable text layer, so NO automated check in "
                "this report could compare the rebuild's content against the source. "
                "outputTextRecall only proves the PDF carries the plan. Fidelity rests "
                "entirely on the plan author's reading plus independent verification."
            )

        if pdf_result.get("status") != "completed":
            verdict = "html_only_review_required"
        elif pdf_ua.get("status") != "completed":
            verdict = "pdf_generated_unverified_review_required"
        elif pdf_ua.get("compliant") is True:
            verdict = "pdf_generated_validation_passed_review_required"
        else:
            verdict = "pdf_generated_with_known_issues"

        report = {
            "schemaVersion": "1.0",
            "alloflowPortableVersion": VERSION,
            "createdAt": utc_now(),
            "verdict": verdict,
            "complianceClaim": False,
            "source": source_receipt,
            "artifacts": artifacts,
            "checks": {
                "repairPlan": {
                    "status": "completed",
                    "sourceBinding": {
                        "algorithm": "sha256",
                        "matched": True,
                    },
                    "warnings": validated["warnings"],
                    "metrics": validated["metrics"],
                },
                "sourceTextRecall": source_recall_detail,
                "outputTextRecall": output_recall_detail,
                "independentVerification": {
                    "status": "not_run",
                    "how": (
                        "Run verify-init to derive a worksheet, have a fresh-context reader "
                        "fill it, then verify-check to stamp the verification report."
                    ),
                },
                "semanticHtml": {"status": "completed"},
                "staticHtmlAudit": {
                    "status": "completed",
                    **html_audit,
                },
                "taggedPdfGeneration": pdf_result,
                "pdfUaValidation": {
                    **pdf_ua,
                    "identifierWithheld": pdf_ua_identifier_withheld,
                },
                "humanSourceComparison": {"status": "required"},
            },
            "manualReview": manual_review,
        }
        privacy_receipt = {
            "schemaVersion": "1.0",
            "createdAt": report["createdAt"],
            "source": source_receipt,
            "assuranceScope": (
                "AlloFlow packaged scripts only; excludes the host AI provider, operating system, "
                "filesystem synchronization, and resolved local executables."
            ),
            "documentNetworkPolicy": "deny",
            "documentRequestsBlockedByRenderer": int(pdf_result.get("blockedNetworkRequests") or 0),
            "systemWideNetworkUseVerified": False,
            "alloflowServiceInvokedByScripts": False,
            "remoteMcpInvokedByScripts": False,
            "modelApiCalledByScripts": False,
            "documentTextLoggedByScripts": False,
            "artifacts": artifacts,
        }
        write_json_new(staged_paths["report"], report)
        write_json_new(staged_paths["receipt"], privacy_receipt)
        staged_pairs = [
            (staged_paths["html"], final_paths["html"]),
            (staged_paths["report"], final_paths["report"]),
            (staged_paths["receipt"], final_paths["receipt"]),
        ]
        if pdf_result.get("status") == "completed":
            staged_pairs.insert(1, (staged_paths["pdf"], final_paths["pdf"]))
        publish_staged(staged_pairs)

    if args.pdf == "required" and pdf_result.get("status") != "completed":
        raise PortableError(
            "Tagged-PDF generation failed while withholding unverified identification. "
            "The report was kept for diagnosis; no tagged PDF was published.",
            4,
        )
    if args.verapdf == "required":
        if pdf_ua.get("status") != "completed":
            raise PortableError(
                "PDF/UA validation was required but did not complete. "
                "The generated artifacts and report were kept for diagnosis.",
                5,
            )
        if pdf_ua.get("compliant") is not True:
            raise PortableError(
                "PDF/UA validation was required to pass but found unresolved rules. "
                "The generated artifacts and report were kept; see failedRules in the "
                "accessibility report.",
                6,
            )

    return {
        "ok": True,
        "verdict": verdict,
        "outputDirectory": out_dir.name or "output",
        "outputPathRedacted": True,
        "artifacts": artifacts,
        "taggedPdfGeneration": pdf_result.get("status"),
        "pdfUaValidation": pdf_ua.get("status"),
        "pdfUaCompliant": pdf_ua.get("compliant") if pdf_ua.get("status") == "completed" else None,
        "humanReviewRequired": True,
    }


# ---------------------------------------------------------------------------
# Source-side commands (deterministic, stdlib-only, no network).
#
# These close the gap between "the host model reads the pages" and what the
# keyed pipeline extracts mechanically: raw image XObjects for figure reuse,
# structural before-facts for an honest baseline, and Office text so a .docx
# or .pptx can be planned without vision.
# ---------------------------------------------------------------------------

_PDF_OBJ_HEADER = re.compile(rb"(\d+)\s+0\s+obj\b")
_PDF_WHITESPACE = b" \t\r\n\f\x00"


def _pdf_iter_stream_objects(data: bytes):
    """Yield (object_number, dict_bytes, raw_stream_bytes_or_None).

    A byte-level scan rather than a full xref parse: it works identically on
    classic-xref and xref-stream files, and image/content streams can never
    hide inside object streams. Dictionaries are captured with balanced
    <<...>> scanning (a lazy regex truncates any dict containing a nested
    dict, silently losing keys like /Contents). Streams are sliced to
    `endstream`; when the dictionary carries a direct /Length that disagrees,
    /Length wins. Stream bodies are skipped over, never scanned for headers.
    """
    position = 0
    length = len(data)
    while True:
        header = _PDF_OBJ_HEADER.search(data, position)
        if not header:
            return
        number = int(header.group(1))
        i = header.end()
        while i < length and data[i:i + 1] in _PDF_WHITESPACE:
            i += 1
        if data[i:i + 2] != b"<<":
            position = header.end()
            continue
        dictionary = _balanced_dict(data, i)
        if dictionary is None:
            position = header.end()
            continue
        j = i + len(dictionary)
        while j < length and data[j:j + 1] in _PDF_WHITESPACE:
            j += 1
        if data[j:j + 6] != b"stream":
            yield number, dictionary, None
            position = j
            continue
        start = j + 6
        if data[start:start + 1] == b"\r":
            start += 1
        if data[start:start + 1] == b"\n":
            start += 1
        length_match = re.search(rb"/Length\s+(\d+)(?![\d\s]*0\s+R)", dictionary)
        raw: Optional[bytes] = None
        end = -1
        if length_match:
            declared = int(length_match.group(1))
            if 0 <= declared <= length - start:
                after_len = start + declared
                # Prefer direct /Length when endstream follows (survives literal
                # 'endstream' bytes inside compressed or JPEG stream payloads).
                probe_end = data.find(b"endstream", after_len, min(length, after_len + 64))
                if probe_end >= 0 and not data[after_len:probe_end].strip():
                    raw = data[start:after_len]
                    end = probe_end
        if raw is None:
            end = data.find(b"endstream", start)
            if end < 0:
                return
            raw = data[start:end]
            if length_match:
                declared = int(length_match.group(1))
                if 0 < declared <= len(raw):
                    raw = raw[:declared]
            else:
                raw = raw.rstrip(b"\r\n")
        yield number, dictionary, raw
        # PDF 1.5+ object streams: non-stream objects (page dicts, fonts,
        # the catalog) can live compressed inside /ObjStm containers, where a
        # raw byte walk never sees them (corpus round 1: a 77 MB NIST handbook
        # reported 0 pages). Expand each container and yield its embedded
        # dictionary objects. Embedded objects cannot themselves be streams.
        if re.search(rb"/Type\s*/ObjStm\b", dictionary):
            expanded = _decompress_stream(dictionary, raw)
            count_match = re.search(rb"/N\s+(\d+)", dictionary)
            first_match = re.search(rb"/First\s+(\d+)", dictionary)
            if expanded and count_match and first_match:
                count = int(count_match.group(1))
                first = int(first_match.group(1))
                header = expanded[:first].split()
                pairs = []
                for i in range(0, min(len(header) - 1, count * 2), 2):
                    try:
                        pairs.append((int(header[i]), int(header[i + 1])))
                    except ValueError:
                        break
                for idx, (embedded_num, offset) in enumerate(pairs):
                    body_start = first + offset
                    body_end = first + pairs[idx + 1][1] if idx + 1 < len(pairs) else len(expanded)
                    body = expanded[body_start:body_end].strip()
                    if body.startswith(b"<<"):
                        yield embedded_num, _balanced_dict(body, 0) or body, None
                    elif body.startswith(b"["):
                        # Array objects (colour spaces like [/ICCBased 675 0 R],
                        # /Contents arrays) also live inside ObjStm containers;
                        # dropping them made every ICCBased image unresolvable
                        # (corpus round 6: 10 Artemis figures).
                        yield embedded_num, body, None
        position = end


def _png_chunk(tag: bytes, payload: bytes) -> bytes:
    import struct
    import zlib as _zlib

    return (
        struct.pack(">I", len(payload))
        + tag
        + payload
        + struct.pack(">I", _zlib.crc32(tag + payload) & 0xFFFFFFFF)
    )


def _undo_png_predictor(data: bytes, colors: int, bits: int, columns: int) -> bytes:
    """Reverse PNG row filters (Predictor >= 10) applied before Flate encoding.

    Each row is prefixed by a filter-type byte. Without this, predictor-encoded
    images cannot be decoded at all and were skipped outright.
    """
    bpp = max(1, (colors * bits + 7) // 8)
    stride = (columns * colors * bits + 7) // 8
    out = bytearray()
    previous = bytearray(stride)
    position = 0
    while position + 1 + stride <= len(data):
        filter_type = data[position]
        row = bytearray(data[position + 1:position + 1 + stride])
        position += 1 + stride
        if filter_type == 1:  # Sub
            for i in range(bpp, stride):
                row[i] = (row[i] + row[i - bpp]) & 0xFF
        elif filter_type == 2:  # Up
            for i in range(stride):
                row[i] = (row[i] + previous[i]) & 0xFF
        elif filter_type == 3:  # Average
            for i in range(stride):
                left = row[i - bpp] if i >= bpp else 0
                row[i] = (row[i] + ((left + previous[i]) >> 1)) & 0xFF
        elif filter_type == 4:  # Paeth
            for i in range(stride):
                left = row[i - bpp] if i >= bpp else 0
                up = previous[i]
                upper_left = previous[i - bpp] if i >= bpp else 0
                estimate = left + up - upper_left
                da, db, dc = abs(estimate - left), abs(estimate - up), abs(estimate - upper_left)
                predictor = left if (da <= db and da <= dc) else (up if db <= dc else upper_left)
                row[i] = (row[i] + predictor) & 0xFF
        elif filter_type != 0:
            raise PortableError(f"Unsupported PNG row filter {filter_type}.")
        out.extend(row)
        previous = row
    return bytes(out)


def _decode_parms(dictionary: bytes) -> Dict[str, int]:
    """Read /DecodeParms. /Predictor defaults to 1 (no prediction) when absent -
    treating any DecodeParms as unsupported skipped perfectly plain images."""
    blob = re.search(rb"/DecodeParms\s*<<(.{0,300}?)>>", dictionary, re.S)
    body = blob.group(1) if blob else b""

    def value(key: str, default: int) -> int:
        found = re.search(rb"/" + key.encode("ascii") + rb"\s+(\d+)", body)
        return int(found.group(1)) if found else default

    return {
        "predictor": value("Predictor", 1),
        "colors": value("Colors", 1),
        "bits": value("BitsPerComponent", 8),
        "columns": value("Columns", 1),
    }


def _write_png(path: Path, width: int, height: int, color_type: int, raw: bytes,
               palette: Optional[bytes] = None) -> None:
    """Wrap already-decoded 8-bit scanlines (gray=0, rgb=2, indexed=3) as a PNG."""
    import struct
    import zlib as _zlib

    channels = 3 if color_type == 2 else 1
    stride = width * channels
    if len(raw) < stride * height:
        raise PortableError("Decoded image data is shorter than its declared dimensions.")
    rows = bytearray()
    for row in range(height):
        rows.append(0)
        rows.extend(raw[row * stride:(row + 1) * stride])
    header = struct.pack(">IIBBBBB", width, height, 8, color_type, 0, 0, 0)
    plte = _png_chunk(b"PLTE", palette) if (color_type == 3 and palette) else b""
    body = (
        b"\x89PNG\r\n\x1a\n"
        + _png_chunk(b"IHDR", header)
        + plte
        + _png_chunk(b"IDAT", _zlib.compress(bytes(rows), 9))
        + _png_chunk(b"IEND", b"")
    )
    with path.open("xb") as handle:
        handle.write(body)


def _resolve_color_space(
    dictionary: bytes, index: Dict[int, Tuple[bytes, Optional[bytes]]]
) -> Tuple[Optional[int], str, Optional[bytes], Optional[str]]:
    """Resolve /ColorSpace to (png_color_type, label, palette, transform).

    Direct names, indirect refs, and [/ICCBased N 0 R] arrays are handled - an
    ICC profile's /N gives the component count, and decoding its samples as
    Device colour is the standard close-enough treatment (the profile is almost
    always sRGB-like). Indexed bases behind indirect refs are resolved and the
    palette normalised to RGB. `transform` asks the caller for a post-predictor
    sample rewrite: "cmyk" (4-component naive conversion to RGB) or "invert"
    (single-ink DeviceN tint to gray). Spaces still outside deterministic
    scope (Lab, multi-ink DeviceN, Separation) return (None, label, ...) so
    the caller can skip with an honest reason instead of mis-decoding.
    """
    match = re.search(rb"/ColorSpace\s*(/\w+|\d+\s+0\s+R|\[[^\]]*\])", dictionary)
    if not match:
        return None, "no /ColorSpace", None, None
    blob = match.group(1)
    ref = re.match(rb"(\d+)\s+0\s+R", blob)
    if ref:
        entry = index.get(int(ref.group(1)))
        if entry is None:
            return None, f"unresolvable colour space ref {int(ref.group(1))}", None, None
        blob = entry[0]

    def base_components(base_blob: bytes) -> Tuple[Optional[int], str]:
        """Component count of a base colour space (for Indexed palettes)."""
        base_ref = re.match(rb"(\d+)\s+0\s+R", base_blob.strip())
        if base_ref:
            base_entry = index.get(int(base_ref.group(1)))
            if base_entry is None:
                return None, f"unresolvable base ref {int(base_ref.group(1))}"
            base_blob = base_entry[0]
        if b"/DeviceRGB" in base_blob:
            return 3, "DeviceRGB"
        if b"/DeviceGray" in base_blob:
            return 1, "DeviceGray"
        if b"/DeviceCMYK" in base_blob:
            return 4, "DeviceCMYK"
        base_icc = re.search(rb"/ICCBased\s+(\d+)\s+0\s+R", base_blob)
        if base_icc:
            icc_entry2 = index.get(int(base_icc.group(1)))
            if icc_entry2 is not None:
                n2 = re.search(rb"/N\s+(\d+)", icc_entry2[0])
                if n2:
                    return int(n2.group(1)), f"ICCBased N={int(n2.group(1))}"
            return None, "ICCBased base unresolvable"
        return None, "unsupported base " + base_blob[:30].decode("latin1", "replace")

    if re.search(rb"/DeviceRGB\b", blob) and b"/Indexed" not in blob:
        return 2, "DeviceRGB", None, None
    if re.search(rb"/DeviceGray\b", blob) and b"/Indexed" not in blob and b"/DeviceN" not in blob:
        return 0, "DeviceGray", None, None
    if re.search(rb"/DeviceCMYK\b", blob) and b"/Indexed" not in blob and b"/DeviceN" not in blob:
        # PNG has no CMYK: the caller converts the 4-component scanlines with
        # the naive formula (no ICC intent). Corpus round 11: NASA Artemis
        # obj 44 - the only CMYK raster in the corpus - is a chart whose
        # colours survive the approximation fine; exact colorimetry was never
        # this pathway's claim.
        return 2, "DeviceCMYK (converted to RGB, naive)", None, "cmyk"
    # A single-colorant /DeviceN (one ink over an alternate space) is a tint
    # ramp: sample 0 = no ink = white, 255 = full ink. Decoding as INVERTED
    # gray applies the identity tint transform instead of executing the
    # embedded Type-4 function - the standard close-enough treatment for one
    # ink (Artemis objs 327/367, [/DeviceN[/Black]/DeviceCMYK ...] figures).
    device_n = re.search(rb"/DeviceN\s*\[\s*(/\w+)\s*\]", blob)
    if device_n:
        return 0, (
            "DeviceN single ink "
            + device_n.group(1).decode("latin1", "replace")
            + " (decoded as inverted gray, naive tint)"
        ), None, "invert"
    indexed = re.search(
        rb"/Indexed\s*(/\w+|\[[^\]]*\]|\d+\s+0\s+R)\s+(\d+)\s+(\d+\s+0\s+R|\(|<[0-9A-Fa-f\s]*>)",
        blob,
    )
    if indexed:
        hival = int(indexed.group(2))
        lookup_blob = indexed.group(3)
        palette: Optional[bytes] = None
        lookup_ref = re.match(rb"(\d+)\s+0\s+R", lookup_blob)
        if lookup_ref:
            lookup_entry = index.get(int(lookup_ref.group(1)))
            if lookup_entry is not None and lookup_entry[1] is not None:
                palette = _decompress_stream(lookup_entry[0], lookup_entry[1])
        elif lookup_blob.startswith(b"<"):
            digits = re.sub(rb"[^0-9A-Fa-f]", b"", lookup_blob)
            palette = bytes.fromhex(digits.decode("ascii"))
        elif lookup_blob == b"(":
            # Parse balanced PDF literal string with escape sequences (\n, \r, \t,
            # \b, \f, \(, \), \\, line continuations, and 1-3 digit octal \ddd).
            out_bytes = bytearray()
            pos = indexed.end(3)
            depth = 1
            n_blob = len(blob)
            while pos < n_blob and depth > 0:
                ch = blob[pos]
                if ch == 0x5C:  # backslash escape
                    pos += 1
                    if pos >= n_blob:
                        break
                    esc_b = blob[pos]
                    if esc_b == ord("n"):
                        out_bytes.append(0x0A); pos += 1
                    elif esc_b == ord("r"):
                        out_bytes.append(0x0D); pos += 1
                    elif esc_b == ord("t"):
                        out_bytes.append(0x09); pos += 1
                    elif esc_b == ord("b"):
                        out_bytes.append(0x08); pos += 1
                    elif esc_b == ord("f"):
                        out_bytes.append(0x0C); pos += 1
                    elif esc_b in (0x0D, 0x0A):
                        pos += 2 if (esc_b == 0x0D and pos + 1 < n_blob and blob[pos + 1] == 0x0A) else 1
                    elif 0x30 <= esc_b <= 0x37:
                        oct_digits = bytes([esc_b])
                        pos += 1
                        for _ in range(2):
                            if pos < n_blob and 0x30 <= blob[pos] <= 0x37:
                                oct_digits += bytes([blob[pos]])
                                pos += 1
                            else:
                                break
                        out_bytes.append(int(oct_digits, 8) & 0xFF)
                    else:
                        out_bytes.append(esc_b); pos += 1
                elif ch == 0x28:  # '('
                    depth += 1
                    out_bytes.append(ch)
                    pos += 1
                elif ch == 0x29:  # ')'
                    depth -= 1
                    if depth > 0:
                        out_bytes.append(ch)
                    pos += 1
                else:
                    out_bytes.append(ch)
                    pos += 1
            if depth == 0:
                palette = bytes(out_bytes)
        # The base may be inline OR an indirect ref ([/Indexed 590 0 R 255
        # 305 0 R] - Artemis objs 309/376/409); resolve it and normalise the
        # palette to RGB triplets whatever the base's component count.
        comps, base_label = base_components(indexed.group(1))
        if palette is not None and comps and len(palette) >= comps * (hival + 1):
            entries = hival + 1
            if comps == 3:
                rgb = palette[: 3 * entries]
            elif comps == 1:
                rgb = bytes(b for value in palette[:entries] for b in (value, value, value))
            else:  # CMYK base: naive conversion per palette entry
                rgb_list = bytearray()
                for e in range(entries):
                    c, m, y, k = palette[4 * e : 4 * e + 4]
                    rgb_list.append((255 - c) * (255 - k) // 255)
                    rgb_list.append((255 - m) * (255 - k) // 255)
                    rgb_list.append((255 - y) * (255 - k) // 255)
                rgb = bytes(rgb_list)
            return 3, f"Indexed RGB ({entries} colours, base {base_label})", rgb, None
        return None, (
            f"Indexed with unresolvable base/lookup (hival={hival}, base {base_label})"
        ), None, None
    icc = re.search(rb"/ICCBased\s+(\d+)\s+0\s+R", blob)
    if icc:
        icc_entry = index.get(int(icc.group(1)))
        if icc_entry is not None:
            n = re.search(rb"/N\s+(\d+)", icc_entry[0])
            if n and n.group(1) == b"3":
                return 2, "ICCBased N=3 (decoded as RGB)", None, None
            if n and n.group(1) == b"1":
                return 0, "ICCBased N=1 (decoded as Gray)", None, None
            if n and n.group(1) == b"4":
                return 2, "ICCBased N=4 (converted to RGB, naive CMYK)", None, "cmyk"
            return None, f"ICCBased N={(n.group(1).decode() if n else '?')}", None, None
        return None, "ICCBased profile unresolvable", None, None
    return None, "unsupported colour space " + blob[:40].decode("latin1", "replace"), None, None


def extract_images_command(args: argparse.Namespace) -> Dict[str, Any]:
    import zlib as _zlib

    source = Path(args.source).resolve()
    receipt = ensure_source_pdf(source)
    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    min_pixels = max(0, int(args.min_pixels))
    data = source.read_bytes()
    object_index: Dict[int, Tuple[bytes, Optional[bytes]]] = {}
    for object_number, object_dict, object_raw in _pdf_iter_stream_objects(data):
        object_index[object_number] = (object_dict, object_raw)

    extracted: List[Dict[str, Any]] = []
    skipped: List[Dict[str, Any]] = []
    index = 0
    for number, dictionary, raw in _pdf_iter_stream_objects(data):
        if raw is None or b"/Subtype" not in dictionary or b"/Image" not in dictionary:
            continue
        if not re.search(rb"/Subtype\s*/Image\b", dictionary):
            continue
        width_match = re.search(rb"/Width\s+(\d+)", dictionary)
        height_match = re.search(rb"/Height\s+(\d+)", dictionary)
        if not width_match or not height_match:
            continue
        width = int(width_match.group(1))
        height = int(height_match.group(1))
        index += 1
        entry: Dict[str, Any] = {
            "object": number,
            "width": width,
            "height": height,
            "softMask": bool(re.search(rb"/SMask\s+\d+\s+0\s+R", dictionary)),
        }
        if re.search(rb"/ImageMask\s+true", dictionary):
            entry["reason"] = "Stencil image mask (no standalone pixel data)."
            skipped.append(entry)
            continue
        if width <= 0 or height <= 0 or width * height > MAX_IMAGE_PIXELS:
            entry["reason"] = "Image dimensions exceed the safety pixel cap."
            skipped.append(entry)
            continue
        if width * height < min_pixels:
            entry["reason"] = f"Below the {min_pixels}-pixel floor (likely decorative)."
            skipped.append(entry)
            continue
        filter_match = re.search(rb"/Filter\s*(/\w+|\[[^\]]*\])", dictionary)
        filter_chain = re.findall(rb"/([A-Za-z0-9]+)", filter_match.group(1)) if filter_match else []
        name = f"image-{index:03d}-obj{number}"
        try:
            if filter_chain == [b"DCTDecode"] or filter_chain == [b"FlateDecode", b"DCTDecode"]:
                jpeg_bytes = safe_zlib_decompress(raw) if filter_chain[0] == b"FlateDecode" else raw
                if _ooxml_sniff_raster(jpeg_bytes) != (".jpg", "jpeg"):
                    raise PortableError("DCTDecode image stream did not produce valid JPEG bytes.")
                target = out_dir / f"{name}.jpg"
                with target.open("xb") as handle:
                    handle.write(jpeg_bytes)
                entry.update({"file": target.name, "format": "jpeg"})
            elif filter_chain == [b"JPXDecode"] or filter_chain == [b"FlateDecode", b"JPXDecode"]:
                jpx_bytes = safe_zlib_decompress(raw) if filter_chain[0] == b"FlateDecode" else raw
                target = out_dir / f"{name}.jp2"
                with target.open("xb") as handle:
                    handle.write(jpx_bytes)
                entry.update({"file": target.name, "format": "jpeg2000"})
            elif filter_chain == [b"FlateDecode"]:
                bits_match = re.search(rb"/BitsPerComponent\s+(\d+)", dictionary)
                bits = int(bits_match.group(1)) if bits_match else 8
                if bits != 8:
                    raise PortableError(f"Unsupported bit depth {bits}.")
                color_type, cs_label, palette, transform = _resolve_color_space(dictionary, object_index)
                if color_type is None:
                    raise PortableError(f"Unsupported colour space for deterministic decode: {cs_label}.")
                entry["colorSpace"] = cs_label
                if width <= 0 or height <= 0 or width * height > MAX_IMAGE_PIXELS:
                    raise PortableError("Image dimensions exceed the safety pixel cap.")
                parms = _decode_parms(dictionary)
                pixels = safe_zlib_decompress(raw)
                source_colors = 4 if transform == "cmyk" else (3 if color_type == 2 else 1)
                if parms["predictor"] >= 10:
                    pixels = _undo_png_predictor(
                        pixels,
                        parms["colors"] or source_colors,
                        parms["bits"],
                        parms["columns"] or width,
                    )
                elif parms["predictor"] != 1:
                    raise PortableError(
                        f"Unsupported predictor {parms['predictor']} (TIFF prediction)."
                    )
                if transform == "cmyk":
                    expected = width * height * 4
                    if len(pixels) < expected:
                        raise PortableError(
                            f"CMYK sample data short: {len(pixels)} of {expected} bytes."
                        )
                    rgb_pixels = bytearray(width * height * 3)
                    for px in range(width * height):
                        c, m, y, k = pixels[4 * px : 4 * px + 4]
                        white = 255 - k
                        rgb_pixels[3 * px] = (255 - c) * white // 255
                        rgb_pixels[3 * px + 1] = (255 - m) * white // 255
                        rgb_pixels[3 * px + 2] = (255 - y) * white // 255
                    pixels = bytes(rgb_pixels)
                elif transform == "invert":
                    pixels = pixels.translate(bytes(255 - v for v in range(256)))
                target = out_dir / f"{name}.png"
                _write_png(target, width, height, color_type, pixels, palette)
                entry.update({"file": target.name, "format": "png"})
            else:
                raise PortableError(
                    "Unsupported filter chain: " + (filters.decode("latin1") or "none")
                )
        except (PortableError, _zlib.error, OSError) as exc:
            entry["reason"] = compact_error(exc)
            skipped.append(entry)
            continue
        extracted.append(entry)

    inventory = {
        "ok": True,
        "source": receipt,
        "extracted": extracted,
        "skipped": skipped,
        "note": (
            "Object numbers identify images; page mapping requires reading the document. "
            "JPEG 2000 (.jp2) files may need conversion before embedding. Reuse an image in "
            "a repair plan by copying it next to the plan and referencing its relative path."
        ),
    }
    inventory_path = out_dir / "image-inventory.json"
    if inventory_path.exists():
        raise PortableError("Refusing to overwrite an existing image inventory.")
    write_json_new(inventory_path, inventory)
    return {**inventory, "inventory": inventory_path.name, "outputDirectory": out_dir.name}


def audit_source_command(args: argparse.Namespace) -> Dict[str, Any]:
    import zlib as _zlib

    source = Path(args.source).resolve()
    receipt = ensure_source_pdf(source)
    data = source.read_bytes()

    # Count pages by walking real objects and deduplicating by object number:
    # a raw byte regex over-counts on incrementally-updated files, where a
    # revised page object appears twice (corpus round 1: an 8-page UDHR PDF
    # with two revised pages reported 10).
    page_numbers = set()
    for number, dictionary, _raw in _pdf_iter_stream_objects(data):
        if re.search(rb"/Type\s*/Page\b", dictionary) and not re.search(rb"/Type\s*/Pages\b", dictionary):
            page_numbers.add(number)
    page_count = len(page_numbers)
    image_count = len(re.findall(rb"/Subtype\s*/Image\b", data))
    font_count = len(re.findall(rb"/Type\s*/Font\b", data))
    tagged = b"/StructTreeRoot" in data and re.search(rb"/Marked\s+true", data) is not None
    has_lang = re.search(rb"/Lang\s*\(", data) is not None or re.search(rb"/Lang\s*<", data) is not None
    has_xmp = re.search(rb"/Type\s*/Metadata\b", data) is not None
    claims_pdfua = b"pdfuaid:part" in data or b"http://www.aiim.org/pdfua/ns/id/" in data
    encrypted = re.search(rb"/Encrypt\s+\d+\s+0\s+R", data) is not None
    # Same detector the remediate gate uses: an /AcroForm dictionary alone is
    # NOT a form - authoring tools leave an empty one behind on ordinary prose
    # documents (corpus round 12: a USGS teacher-guide booklet carried
    # /Fields[] and the audit wrongly announced interactive form fields while
    # the remediate gate, correctly, let the same file through).
    has_form_fields = _has_interactive_fields(data)
    has_outline = b"/Outlines" in data
    has_title = re.search(rb"/Title\s*[(<]", data) is not None or b"<dc:title>" in data

    # Text detection: inflate content streams (not image streams) and look for
    # ACTUAL text-showing operators - a string or array operand followed by
    # Tj/TJ/'/". Requiring the operand matters: a bare \bBT\b matched vector
    # line-work in a pure page scan (corpus round 1, 1913 Form 1040) and
    # reported searchable text on a document with none.
    has_text = False
    inflate_failures = 0
    text_pattern = re.compile(rb"[)>]\s*(?:Tj|'|\")|\]\s*TJ")
    for _, dictionary, raw in _pdf_iter_stream_objects(data):
        if has_text or raw is None or b"/Image" in dictionary:
            continue
        if b"/FlateDecode" in dictionary:
            try:
                if text_pattern.search(safe_zlib_decompress(raw)):
                    has_text = True
            except (_zlib.error, PortableError):
                inflate_failures += 1
        elif b"/Filter" not in dictionary:
            if text_pattern.search(raw):
                has_text = True
    is_scanned = not has_text and image_count >= max(1, page_count)

    issues: List[Dict[str, str]] = []

    def issue(identifier: str, severity: str, description: str) -> None:
        issues.append({"id": identifier, "severity": severity, "description": description})

    if encrypted:
        issue("encrypted", "serious", "The document is encrypted; assistive access and rebuild may be restricted.")
    if not has_text:
        issue(
            "no-text-layer",
            "critical",
            "No text-showing operators were found; screen readers have nothing to read.",
        )
    if not tagged:
        issue("untagged", "critical", "The document has no structure tree; it is not a tagged PDF.")
    if not has_lang:
        issue("no-language", "serious", "No document language is declared.")
    if not has_title:
        issue("no-title", "moderate", "No document title was found in Info or XMP metadata.")
    if not has_xmp:
        issue("no-xmp-metadata", "minor", "No XMP metadata stream is present.")
    if has_form_fields:
        issue(
            "form-fields",
            "review",
            "Interactive form fields are present; the portable rebuild deliberately blocks forms.",
        )

    return {
        "ok": True,
        "source": receipt,
        "structuralFindings": {
            "pageCount": page_count,
            "imageXObjects": image_count,
            "fontObjects": font_count,
            "hasSearchableText": has_text,
            "isScannedLikely": is_scanned,
            "tagged": tagged,
            "declaresLanguage": has_lang,
            "hasTitle": has_title,
            "hasXmpMetadata": has_xmp,
            "claimsPdfUa": claims_pdfua,
            "encrypted": encrypted,
            "hasFormFields": has_form_fields,
            "hasOutline": has_outline,
            "contentStreamInflateFailures": inflate_failures,
        },
        "issues": issues,
        "note": (
            "Deterministic byte-level facts only: no rendering, no OCR, no semantic judgement, "
            "and no score. Semantic quality (alt text, reading order, table structure) still "
            "requires the host model to read the document."
        ),
    }


MAX_OFFICE_MEDIA_FILES = 200
_OOXML_W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
_OOXML_A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main"
_OOXML_P_NS = "http://schemas.openxmlformats.org/presentationml/2006/main"
_OOXML_R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
_OOXML_REL_NS = "http://schemas.openxmlformats.org/package/2006/relationships"
_OOXML_WP_NS = "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
_OOXML_C_NS = "http://schemas.openxmlformats.org/drawingml/2006/chart"
_OOXML_ADEC_NS = "http://schemas.microsoft.com/office/drawing/2017/decorative"


def _ooxml_local_name(tag: str) -> str:
    if tag.startswith("{"):
        return tag.partition("}")[2]
    return tag


def _ooxml_safe_href(raw: Optional[str]) -> Optional[str]:
    if not raw or not isinstance(raw, str):
        return None
    cleaned = re.sub(r"[\x00-\x1f\x7f]+", "", raw).strip()
    if not cleaned or len(cleaned) > 2048:
        return None
    lower = cleaned.lower()
    if lower.startswith(("http://", "https://", "mailto:", "tel:")):
        return cleaned
    return None


def _ooxml_resolve_target(base_part: str, target: str) -> Optional[str]:
    import posixpath

    raw = (target or "").replace("\\", "/").strip()
    if not raw or raw.startswith("#"):
        return None
    if raw.startswith("/"):
        joined = raw.lstrip("/")
    else:
        base_dir = posixpath.dirname(base_part)
        joined = posixpath.join(base_dir, raw) if base_dir else raw
    norm = posixpath.normpath(joined)
    if norm in ("", ".") or norm.startswith("../") or norm == ".." or norm.startswith("/"):
        return None
    return norm


def _ooxml_parse_rels(
    archive,
    read_zip_entry,
    rels_path: str,
    base_part: str,
) -> Dict[str, Dict[str, Any]]:
    names = set(archive.namelist())
    if rels_path not in names:
        return {}
    rels: Dict[str, Dict[str, Any]] = {}
    try:
        root = safe_xml_fromstring(read_zip_entry(rels_path))
    except Exception:
        return {}
    for rel in root.iter():
        if _ooxml_local_name(rel.tag) != "Relationship":
            continue
        rid = rel.get("Id")
        target = rel.get("Target") or ""
        if not rid or not target:
            continue
        is_external = (rel.get("TargetMode") or "").strip().lower() == "external"
        rel_type = rel.get("Type") or ""
        rels[rid] = {
            "target": target if is_external else _ooxml_resolve_target(base_part, target),
            "external": is_external,
            "type": rel_type,
        }
    return rels


def _ooxml_sniff_raster(raw: bytes) -> Optional[Tuple[str, str]]:
    if len(raw) >= 8 and raw[:8] == b"\x89PNG\r\n\x1a\n":
        return (".png", "png")
    if len(raw) >= 3 and raw[:3] == b"\xff\xd8\xff":
        return (".jpg", "jpeg")
    if len(raw) >= 6 and raw[:6] in (b"GIF87a", b"GIF89a"):
        return (".gif", "gif")
    if len(raw) >= 12 and raw[:4] == b"RIFF" and raw[8:12] == b"WEBP":
        return (".webp", "webp")
    return None


def _ooxml_maybe_extract_media(
    archive,
    read_zip_entry,
    archive_path: Optional[str],
    out_dir: Optional[Path],
    media_cache: Dict[str, Dict[str, Any]],
    counter: List[int],
    extracted_list: List[Dict[str, Any]],
    skipped_list: List[Dict[str, Any]],
) -> Optional[Dict[str, Any]]:
    if not archive_path or archive_path not in set(archive.namelist()):
        return None
    if archive_path in media_cache:
        return media_cache[archive_path]
    try:
        raw = read_zip_entry(archive_path)
    except Exception as exc:
        info = {"archivePath": archive_path, "reason": compact_error(exc)}
        media_cache[archive_path] = info
        if out_dir is not None:
            skipped_list.append(info)
        return info
    sniffed = _ooxml_sniff_raster(raw)
    if not sniffed:
        ext = Path(archive_path).suffix.lower().lstrip(".") or "unknown"
        info = {
            "archivePath": archive_path,
            "format": ext,
            "bytes": len(raw),
            "reason": f"Unsupported raster format ({ext}); only PNG, JPEG, GIF, and WebP are extracted.",
        }
        media_cache[archive_path] = info
        if out_dir is not None:
            skipped_list.append(info)
        return info
    ext, fmt = sniffed
    info: Dict[str, Any] = {
        "archivePath": archive_path,
        "format": fmt,
        "bytes": len(raw),
    }
    if out_dir is not None:
        if counter[0] >= MAX_OFFICE_MEDIA_FILES:
            info["reason"] = f"Exceeded {MAX_OFFICE_MEDIA_FILES}-image extraction limit."
            skipped_list.append(info)
        else:
            counter[0] += 1
            base = safe_stem(Path(archive_path).name)
            filename = f"office-image-{counter[0]:03d}-{base}{ext}"
            target = (out_dir / filename).resolve()
            if not path_is_within(target, out_dir):
                raise PortableError("Office media extraction path escaped out-dir.")
            try:
                with target.open("xb") as handle:
                    handle.write(raw)
                info["file"] = target.name
                extracted_list.append({"file": target.name, "archivePath": archive_path, "format": fmt, "bytes": len(raw)})
            except OSError as exc:
                info["reason"] = compact_error(exc)
                skipped_list.append(info)
    media_cache[archive_path] = info
    return info


def _docx_extract_run_text(node) -> str:
    """Extract visible text from a Word node, skipping tracked deletions (<w:del>)."""
    parts: List[str] = []

    def walk(el) -> None:
        ln = _ooxml_local_name(el.tag)
        if ln in ("del", "delText", "instrText", "txbxContent", "fallback"):
            return
        if ln == "t":
            if el.text:
                parts.append(el.text)
            return
        if ln == "tab":
            parts.append(" ")
            return
        if ln in ("br", "cr"):
            parts.append("\n")
            return
        for child in el:
            walk(child)

    walk(node)
    return "".join(parts)


def _docx_extract_drawings_from(
    node,
    rels: Dict[str, Dict[str, Any]],
    archive,
    read_zip_entry,
    out_dir: Optional[Path],
    media_cache: Dict[str, Dict[str, Any]],
    media_counter: List[int],
    extracted_media: List[Dict[str, Any]],
    skipped_media: List[Dict[str, Any]],
) -> List[Dict[str, Any]]:
    images: List[Dict[str, Any]] = []
    for drawing in node.iter():
        if _ooxml_local_name(drawing.tag) != "drawing":
            continue
        doc_pr = None
        blip = None
        decorative = False
        for child in drawing.iter():
            ln = _ooxml_local_name(child.tag)
            if ln == "docPr" and doc_pr is None:
                doc_pr = child
            elif ln == "blip" and blip is None:
                blip = child
            elif ln == "decorative" and (child.get("val") or "") in ("1", "true", "True"):
                decorative = True
        if blip is None:
            continue
        rel_id = blip.get(f"{{{_OOXML_R_NS}}}embed") or blip.get(f"{{{_OOXML_R_NS}}}link")
        if not rel_id:
            continue
        rel = rels.get(rel_id) or {}
        archive_path = None if rel.get("external") else rel.get("target")
        name = (doc_pr.get("name") or "").strip() if doc_pr is not None else ""
        descr = (doc_pr.get("descr") or "").strip() if doc_pr is not None else ""
        title = (doc_pr.get("title") or "").strip() if doc_pr is not None else ""
        alt = descr or title
        entry: Dict[str, Any] = {
            "relId": rel_id,
            "name": name,
            "alt": alt,
            "decorative": decorative,
        }
        if archive_path:
            entry["archivePath"] = archive_path
            media_info = _ooxml_maybe_extract_media(
                archive, read_zip_entry, archive_path, out_dir,
                media_cache, media_counter, extracted_media, skipped_media,
            )
            if media_info:
                if media_info.get("format"):
                    entry["format"] = media_info["format"]
                if media_info.get("file"):
                    entry["file"] = media_info["file"]
                elif media_info.get("reason") and out_dir is not None:
                    entry["skippedReason"] = media_info["reason"]
        images.append(entry)
    return images


def _docx_extract_paragraph(
    paragraph,
    rels: Dict[str, Dict[str, Any]],
) -> Optional[Dict[str, Any]]:
    text = _docx_extract_run_text(paragraph)
    if not text.strip():
        return None
    style_node = paragraph.find(f"{{{_OOXML_W_NS}}}pPr/{{{_OOXML_W_NS}}}pStyle")
    style = style_node.get(f"{{{_OOXML_W_NS}}}val") if style_node is not None else None
    entry: Dict[str, Any] = {"text": text}
    if style:
        entry["style"] = style
    if paragraph.find(f"{{{_OOXML_W_NS}}}pPr/{{{_OOXML_W_NS}}}numPr") is not None:
        entry["listItem"] = True
    links: List[Dict[str, str]] = []
    for hl in paragraph.iter(f"{{{_OOXML_W_NS}}}hyperlink"):
        rid = hl.get(f"{{{_OOXML_R_NS}}}id")
        href = None
        if rid and rid in rels:
            href = _ooxml_safe_href(rels[rid].get("target"))
        anchor = hl.get(f"{{{_OOXML_W_NS}}}anchor")
        link_text = _docx_extract_run_text(hl).strip()
        if href and link_text:
            links.append({"text": link_text, "href": href})
        elif anchor and link_text:
            links.append({"text": link_text, "anchor": anchor})
    if links:
        entry["links"] = links
    return entry


def _docx_paragraphs(document_xml: bytes) -> List[Dict[str, Any]]:
    root = safe_xml_fromstring(document_xml)
    paragraphs: List[Dict[str, Any]] = []
    for paragraph in root.iter(f"{{{_OOXML_W_NS}}}p"):
        entry = _docx_extract_paragraph(paragraph, {})
        if entry is not None:
            paragraphs.append(entry)
    return paragraphs


def _docx_extract_table(
    tbl,
    rels: Dict[str, Dict[str, Any]],
    budget,
) -> Optional[Dict[str, Any]]:
    raw_rows: List[Tuple[bool, List[Dict[str, Any]]]] = []
    # Track active vertical merges by logical grid column index: col_idx -> cell_dict
    active_vmerge: Dict[int, Dict[str, Any]] = {}
    has_header_row = False

    for child in tbl:
        if _ooxml_local_name(child.tag) != "tr":
            continue
        tr_pr = child.find(f"{{{_OOXML_W_NS}}}trPr")
        is_header_row = tr_pr is not None and tr_pr.find(f"{{{_OOXML_W_NS}}}tblHeader") is not None
        if is_header_row:
            has_header_row = True
        row_cells: List[Dict[str, Any]] = []
        col_idx = 0
        next_vmerge: Dict[int, Dict[str, Any]] = {}
        for tc in child:
            if _ooxml_local_name(tc.tag) != "tc":
                continue
            tc_pr = tc.find(f"{{{_OOXML_W_NS}}}tcPr")
            colspan = 1
            vmerge_state = None
            if tc_pr is not None:
                gs = tc_pr.find(f"{{{_OOXML_W_NS}}}gridSpan")
                if gs is not None:
                    try:
                        colspan = max(1, int(gs.get(f"{{{_OOXML_W_NS}}}val") or "1"))
                    except ValueError:
                        colspan = 1
                vm = tc_pr.find(f"{{{_OOXML_W_NS}}}vMerge")
                if vm is not None:
                    vmerge_state = (vm.get(f"{{{_OOXML_W_NS}}}val") or "continue").strip().lower()
            cell_paras: List[str] = []
            cell_links: List[Dict[str, str]] = []
            for p in tc:
                if _ooxml_local_name(p.tag) != "p":
                    continue
                p_info = _docx_extract_paragraph(p, rels)
                if p_info:
                    cell_paras.append(p_info["text"].strip())
                    if p_info.get("links"):
                        cell_links.extend(p_info["links"])
            cell_text = "\n".join(part for part in cell_paras if part)
            if vmerge_state == "continue" and col_idx in active_vmerge:
                origin = active_vmerge[col_idx]
                origin["rowspan"] = origin.get("rowspan", 1) + 1
                if cell_text:
                    origin["text"] = (origin["text"] + "\n" + cell_text).strip() if origin["text"] else cell_text
                    budget(cell_text)
                for c in range(col_idx, col_idx + colspan):
                    next_vmerge[c] = origin
            else:
                if cell_text:
                    budget(cell_text)
                cell_obj: Dict[str, Any] = {"text": cell_text}
                if is_header_row:
                    cell_obj["isHeader"] = True
                if colspan > 1:
                    cell_obj["colspan"] = colspan
                if cell_links:
                    cell_obj["links"] = cell_links
                row_cells.append(cell_obj)
                if vmerge_state == "restart":
                    for c in range(col_idx, col_idx + colspan):
                        next_vmerge[c] = cell_obj
            col_idx += colspan
        active_vmerge = next_vmerge
        if row_cells:
            raw_rows.append((is_header_row, row_cells))

    if not raw_rows:
        return None
    return {
        "hasHeaderRow": has_header_row,
        "rowCount": len(raw_rows),
        "rows": [cells for _, cells in raw_rows],
    }


def _docx_extract_notes_part(
    archive,
    read_zip_entry,
    part_name: str,
    item_local: str,
    rels: Dict[str, Dict[str, Any]],
    budget,
) -> List[Dict[str, Any]]:
    if part_name not in set(archive.namelist()):
        return []
    notes: List[Dict[str, Any]] = []
    try:
        root = safe_xml_fromstring(read_zip_entry(part_name))
    except Exception:
        return []
    for item in root:
        if _ooxml_local_name(item.tag) != item_local:
            continue
        note_id = item.get(f"{{{_OOXML_W_NS}}}id") or ""
        note_type = (item.get(f"{{{_OOXML_W_NS}}}type") or "").strip().lower()
        if note_type in ("separator", "continuationseparator", "continuationnotice") or note_id in ("-1", "0"):
            continue
        paras = []
        for p in item.iter(f"{{{_OOXML_W_NS}}}p"):
            p_info = _docx_extract_paragraph(p, rels)
            if p_info and p_info["text"].strip():
                paras.append(p_info["text"].strip())
        text = "\n".join(paras).strip()
        if text:
            budget(text)
            notes.append({"id": note_id, "text": text})
    return notes


def _pptx_slide_order(archive, read_zip_entry) -> List[str]:
    names = archive.namelist()
    name_set = set(names)
    numeric = sorted(
        (n for n in names if re.fullmatch(r"ppt/slides/slide\d+\.xml", n)),
        key=lambda n: int(m.group()) if (m := re.search(r"\d+", n)) is not None else 0,
    )
    if "ppt/presentation.xml" not in name_set:
        return numeric
    rels = _ooxml_parse_rels(archive, read_zip_entry, "ppt/_rels/presentation.xml.rels", "ppt/presentation.xml")
    if not rels:
        return numeric
    try:
        pres_root = safe_xml_fromstring(read_zip_entry("ppt/presentation.xml"))
    except Exception:
        return numeric
    ordered: List[str] = []
    seen = set()
    for sld_id in pres_root.iter(f"{{{_OOXML_P_NS}}}sldId"):
        rid = sld_id.get(f"{{{_OOXML_R_NS}}}id")
        rel = rels.get(rid or "") if rid else None
        target = rel.get("target") if rel and not rel.get("external") else None
        if target and target in name_set and target not in seen:
            seen.add(target)
            ordered.append(target)
    if not ordered:
        return numeric
    for fallback in numeric:
        if fallback not in seen:
            ordered.append(fallback)
    return ordered


def _pptx_paragraph_text_and_links(paragraph, rels: Dict[str, Dict[str, Any]]) -> Tuple[str, List[Dict[str, str]]]:
    parts: List[str] = []
    links: List[Dict[str, str]] = []
    for child in paragraph:
        ln = _ooxml_local_name(child.tag)
        if ln == "br":
            parts.append("\n")
            continue
        if ln in ("r", "fld"):
            run_text = "".join(t.text or "" for t in child.iter(f"{{{_OOXML_A_NS}}}t"))
            if run_text:
                parts.append(run_text)
            r_pr = child.find(f"{{{_OOXML_A_NS}}}rPr")
            if r_pr is not None:
                hlink = r_pr.find(f"{{{_OOXML_A_NS}}}hlinkClick")
                if hlink is not None:
                    rid = hlink.get(f"{{{_OOXML_R_NS}}}id")
                    href = _ooxml_safe_href((rels.get(rid or "") or {}).get("target")) if rid else None
                    if href and run_text.strip():
                        links.append({"text": run_text.strip(), "href": href})
    return "".join(parts), links


def _pptx_extract_table(tbl, rels: Dict[str, Dict[str, Any]], budget) -> Optional[Dict[str, Any]]:
    tbl_pr = tbl.find(f"{{{_OOXML_A_NS}}}tblPr")
    first_row_hdr = tbl_pr is not None and (tbl_pr.get("firstRow") or "") in ("1", "true", "True")
    rows: List[List[Dict[str, Any]]] = []
    for r_idx, tr in enumerate(tbl.findall(f"{{{_OOXML_A_NS}}}tr")):
        is_hdr = first_row_hdr and r_idx == 0
        row_cells: List[Dict[str, Any]] = []
        for tc in tr.findall(f"{{{_OOXML_A_NS}}}tc"):
            if (tc.get("hMerge") or "") in ("1", "true", "True") or (tc.get("vMerge") or "") in ("1", "true", "True"):
                continue
            paras: List[str] = []
            cell_links: List[Dict[str, str]] = []
            for p in tc.iter(f"{{{_OOXML_A_NS}}}p"):
                ptxt, plinks = _pptx_paragraph_text_and_links(p, rels)
                if ptxt.strip():
                    paras.append(ptxt.strip())
                if plinks:
                    cell_links.extend(plinks)
            text = "\n".join(paras)
            if text:
                budget(text)
            cell_obj: Dict[str, Any] = {"text": text}
            if is_hdr:
                cell_obj["isHeader"] = True
            try:
                gs = int(tc.get("gridSpan") or "1")
                if gs > 1:
                    cell_obj["colspan"] = gs
            except ValueError:
                pass
            try:
                rs = int(tc.get("rowSpan") or "1")
                if rs > 1:
                    cell_obj["rowspan"] = rs
            except ValueError:
                pass
            if cell_links:
                cell_obj["links"] = cell_links
            row_cells.append(cell_obj)
        if row_cells:
            rows.append(row_cells)
    if not rows:
        return None
    return {"hasHeaderRow": first_row_hdr, "rowCount": len(rows), "rows": rows}


def _pptx_extract_notes(notes_xml: bytes, budget) -> str:
    try:
        root = safe_xml_fromstring(notes_xml)
    except Exception:
        return ""
    lines: List[str] = []
    for sp in root.iter(f"{{{_OOXML_P_NS}}}sp"):
        ph = sp.find(f"{{{_OOXML_P_NS}}}nvSpPr/{{{_OOXML_P_NS}}}nvPr/{{{_OOXML_P_NS}}}ph")
        if ph is not None and (ph.get("type") or "").strip().lower() in ("sldnum", "sldimg", "hdr", "ftr", "dt"):
            continue
        for p in sp.iter(f"{{{_OOXML_A_NS}}}p"):
            text = "".join(t.text or "" for t in p.iter(f"{{{_OOXML_A_NS}}}t")).strip()
            if text:
                lines.append(budget(text))
    return "\n".join(lines)


def _pptx_extract_chart(chart_xml: bytes, archive_path: str, budget) -> Optional[Dict[str, Any]]:
    try:
        root = safe_xml_fromstring(chart_xml)
    except Exception:
        return None
    title_parts: List[str] = []
    title_el = root.find(f".//{{{_OOXML_C_NS}}}title")
    if title_el is not None:
        for t in title_el.iter(f"{{{_OOXML_A_NS}}}t"):
            if t.text and t.text.strip():
                title_parts.append(t.text.strip())
        for v in title_el.iter(f"{{{_OOXML_C_NS}}}v"):
            if v.text and v.text.strip():
                title_parts.append(v.text.strip())
    title = " ".join(title_parts).strip()
    if title:
        budget(title)
    series_list: List[Dict[str, Any]] = []
    for ser in root.iter(f"{{{_OOXML_C_NS}}}ser"):
        name_vals = [v.text.strip() for v in ser.findall(f".//{{{_OOXML_C_NS}}}tx//{{{_OOXML_C_NS}}}v") if v.text and v.text.strip()]
        cats = [v.text.strip() for v in ser.findall(f".//{{{_OOXML_C_NS}}}cat//{{{_OOXML_C_NS}}}v") if v.text and v.text.strip()]
        vals = [v.text.strip() for v in ser.findall(f".//{{{_OOXML_C_NS}}}val//{{{_OOXML_C_NS}}}v") if v.text and v.text.strip()]
        if not vals:
            vals = [v.text.strip() for v in ser.findall(f".//{{{_OOXML_C_NS}}}yVal//{{{_OOXML_C_NS}}}v") if v.text and v.text.strip()]
        ser_name = " ".join(name_vals).strip()
        for piece in ([ser_name] if ser_name else []) + cats + vals:
            budget(piece)
        if ser_name or cats or vals:
            ser_obj: Dict[str, Any] = {}
            if ser_name:
                ser_obj["name"] = ser_name
            if cats:
                ser_obj["categories"] = cats
            if vals:
                ser_obj["values"] = vals
            series_list.append(ser_obj)
    if not title and not series_list:
        return None
    out: Dict[str, Any] = {"archivePath": archive_path}
    if title:
        out["title"] = title
    if series_list:
        out["series"] = series_list
    return out


def extract_office_command(args: argparse.Namespace) -> Dict[str, Any]:
    import zipfile

    source = Path(args.source).resolve()
    receipt = ensure_source_document(source)
    if receipt["kind"] not in {"docx", "pptx"}:
        raise PortableError("extract-office requires a .docx or .pptx source.")

    out_dir: Optional[Path] = None
    if getattr(args, "out_dir", None):
        out_dir = Path(args.out_dir).resolve()
        out_dir.mkdir(parents=True, exist_ok=True)

    total_chars = 0

    def budget(text: str) -> str:
        nonlocal total_chars
        total_chars += len(text)
        if total_chars > MAX_TEXT_CHARS:
            raise PortableError("Extracted text exceeds the 2,000,000 character budget.")
        return text

    try:
        with zipfile.ZipFile(source) as archive:
            infos = archive.infolist()
            if len(infos) > MAX_ZIP_ENTRIES:
                raise PortableError("The Office archive contains too many entries.")
            cumulative_zip_bytes = 0
            for info in infos:
                if "\\" in info.filename:
                    raise PortableError("The Office archive contains an unsafe entry path.")
                parts = info.filename.split("/")
                if info.filename.startswith("/") or ".." in parts:
                    raise PortableError("The Office archive contains an unsafe entry path.")
                if info.file_size > MAX_ZIP_ENTRY_BYTES:
                    raise PortableError("An Office archive entry exceeds the 50 MiB safety cap.")
                cumulative_zip_bytes += info.file_size
                if cumulative_zip_bytes > MAX_ZIP_TOTAL_BYTES:
                    raise PortableError("The Office archive exceeds the 150 MiB cumulative extraction cap.")

            actual_total_bytes = 0

            def read_zip_entry(entry_name: str) -> bytes:
                nonlocal actual_total_bytes
                info = archive.getinfo(entry_name)
                if info.file_size > MAX_ZIP_ENTRY_BYTES:
                    raise PortableError("An Office archive entry exceeds the 50 MiB safety cap.")
                with archive.open(info) as handle:
                    raw_entry = handle.read(MAX_ZIP_ENTRY_BYTES + 1)
                if len(raw_entry) > MAX_ZIP_ENTRY_BYTES:
                    raise PortableError("An Office archive entry exceeded the 50 MiB read cap.")
                actual_total_bytes += len(raw_entry)
                if actual_total_bytes > MAX_ZIP_TOTAL_BYTES:
                    raise PortableError("The Office archive exceeded the 150 MiB cumulative inflated byte cap.")
                return raw_entry

            media_cache: Dict[str, Dict[str, Any]] = {}
            media_counter = [0]
            extracted_media: List[Dict[str, Any]] = []
            skipped_media: List[Dict[str, Any]] = []

            if receipt["kind"] == "docx":
                doc_xml = read_zip_entry("word/document.xml")
                doc_rels = _ooxml_parse_rels(archive, read_zip_entry, "word/_rels/document.xml.rels", "word/document.xml")
                root = safe_xml_fromstring(doc_xml)
                body = root.find(f"{{{_OOXML_W_NS}}}body")
                container = body if body is not None else root

                paragraphs: List[Dict[str, Any]] = []
                tables: List[Dict[str, Any]] = []
                textboxes: List[Dict[str, Any]] = []
                images: List[Dict[str, Any]] = []
                blocks: List[Dict[str, Any]] = []
                seen_textbox_texts = set()

                def collect_body_children(parent) -> None:
                    for child in parent:
                        ln = _ooxml_local_name(child.tag)
                        if ln == "p":
                            p_entry = _docx_extract_paragraph(child, doc_rels)
                            if p_entry is not None:
                                budget(p_entry["text"])
                                paragraphs.append(p_entry)
                                blocks.append({"kind": "paragraph", **p_entry})
                            for img in _docx_extract_drawings_from(
                                child, doc_rels, archive, read_zip_entry, out_dir,
                                media_cache, media_counter, extracted_media, skipped_media,
                            ):
                                img["index"] = len(images)
                                images.append(img)
                                blocks.append({"kind": "image", **img})
                            for txbx in child.iter(f"{{{_OOXML_W_NS}}}txbxContent"):
                                tb_paras: List[str] = []
                                for tp in txbx.iter(f"{{{_OOXML_W_NS}}}p"):
                                    tp_info = _docx_extract_paragraph(tp, doc_rels)
                                    if tp_info and tp_info["text"].strip():
                                        tb_paras.append(tp_info["text"].strip())
                                tb_text = "\n".join(tb_paras).strip()
                                if tb_text and tb_text not in seen_textbox_texts:
                                    seen_textbox_texts.add(tb_text)
                                    budget(tb_text)
                                    tb_obj = {"text": tb_text, "paragraphs": tb_paras}
                                    textboxes.append(tb_obj)
                                    blocks.append({"kind": "textbox", **tb_obj})
                        elif ln == "tbl":
                            tbl_obj = _docx_extract_table(child, doc_rels, budget)
                            if tbl_obj is not None:
                                tbl_obj["index"] = len(tables)
                                tables.append(tbl_obj)
                                blocks.append({"kind": "table", **tbl_obj})
                            for img in _docx_extract_drawings_from(
                                child, doc_rels, archive, read_zip_entry, out_dir,
                                media_cache, media_counter, extracted_media, skipped_media,
                            ):
                                img["index"] = len(images)
                                images.append(img)
                        elif ln == "sdt":
                            sdt_content = child.find(f"{{{_OOXML_W_NS}}}sdtContent")
                            if sdt_content is not None:
                                collect_body_children(sdt_content)

                collect_body_children(container)

                footnote_rels = _ooxml_parse_rels(archive, read_zip_entry, "word/_rels/footnotes.xml.rels", "word/footnotes.xml")
                endnote_rels = _ooxml_parse_rels(archive, read_zip_entry, "word/_rels/endnotes.xml.rels", "word/endnotes.xml")
                footnotes = _docx_extract_notes_part(archive, read_zip_entry, "word/footnotes.xml", "footnote", footnote_rels, budget)
                endnotes = _docx_extract_notes_part(archive, read_zip_entry, "word/endnotes.xml", "endnote", endnote_rels, budget)

                header_footer_parts = sorted(
                    n for n in archive.namelist()
                    if re.fullmatch(r"word/(?:header|footer)\d+\.xml", n)
                )
                headers_footers: List[Dict[str, str]] = []
                for hf_part in header_footer_parts:
                    try:
                        hf_root = safe_xml_fromstring(read_zip_entry(hf_part))
                        hf_lines = []
                        for hp in hf_root.iter(f"{{{_OOXML_W_NS}}}p"):
                            ht = _docx_extract_run_text(hp).strip()
                            if ht:
                                hf_lines.append(ht)
                        hf_text = "\n".join(hf_lines).strip()
                        if hf_text:
                            budget(hf_text)
                            headers_footers.append({"part": hf_part, "text": hf_text})
                    except Exception:
                        continue

                result: Dict[str, Any] = {
                    "ok": True,
                    "source": receipt,
                    "kind": "docx",
                    "blocks": blocks,
                    "paragraphs": paragraphs,
                    "tables": tables,
                    "textboxes": textboxes,
                    "images": images,
                    "footnotes": footnotes,
                    "endnotes": endnotes,
                    "headersFooters": headers_footers,
                    "characters": total_chars,
                    "note": (
                        "Deterministic OOXML extraction includes ordered blocks, paragraphs (with styles, lists, "
                        "and links), tables (with header rows and spans), text boxes, embedded image metadata/alt text, "
                        "footnotes/endnotes, and headers/footers. Pass --out-dir to also extract raster media files. "
                        "Inspect visual layout, complex charts, or equations directly when present."
                    ),
                }
                if out_dir is not None:
                    result["extractedImages"] = extracted_media
                    result["skippedImages"] = skipped_media
                return result

            slide_names = _pptx_slide_order(archive, read_zip_entry)
            archive_names = set(archive.namelist())
            slides: List[Dict[str, Any]] = []
            for slide_number, name in enumerate(slide_names, start=1):
                root = safe_xml_fromstring(read_zip_entry(name))
                rels_path = "ppt/slides/_rels/" + Path(name).name + ".rels"
                slide_rels = _ooxml_parse_rels(archive, read_zip_entry, rels_path, name)

                slide_title = ""
                texts: List[str] = []
                tables: List[Dict[str, Any]] = []
                slide_images: List[Dict[str, Any]] = []
                slide_links: List[Dict[str, str]] = []
                slide_charts: List[Dict[str, Any]] = []

                # Extract tables from graphicFrame nodes and track them so table cells do not duplicate into texts.
                table_elements = list(root.iter(f"{{{_OOXML_A_NS}}}tbl"))
                table_paragraph_ids = set()
                for tbl in table_elements:
                    for p in tbl.iter(f"{{{_OOXML_A_NS}}}p"):
                        table_paragraph_ids.add(id(p))
                    tbl_obj = _pptx_extract_table(tbl, slide_rels, budget)
                    if tbl_obj is not None:
                        tbl_obj["index"] = len(tables)
                        tables.append(tbl_obj)

                # Detect slide title placeholder cleanly.
                for sp in root.iter(f"{{{_OOXML_P_NS}}}sp"):
                    ph = sp.find(f"{{{_OOXML_P_NS}}}nvSpPr/{{{_OOXML_P_NS}}}nvPr/{{{_OOXML_P_NS}}}ph")
                    ph_type = (ph.get("type") or "").strip().lower() if ph is not None else ""
                    if ph_type in ("title", "ctrtitle") and not slide_title:
                        t_lines = []
                        for p in sp.iter(f"{{{_OOXML_A_NS}}}p"):
                            ptxt, _ = _pptx_paragraph_text_and_links(p, slide_rels)
                            if ptxt.strip():
                                t_lines.append(ptxt.strip())
                        slide_title = " ".join(t_lines).strip()

                for paragraph in root.iter(f"{{{_OOXML_A_NS}}}p"):
                    if id(paragraph) in table_paragraph_ids:
                        continue
                    text, plinks = _pptx_paragraph_text_and_links(paragraph, slide_rels)
                    if text.strip():
                        texts.append(budget(text))
                    if plinks:
                        slide_links.extend(plinks)

                for pic in root.iter(f"{{{_OOXML_P_NS}}}pic"):
                    c_nv_pr = pic.find(f"{{{_OOXML_P_NS}}}nvPicPr/{{{_OOXML_P_NS}}}cNvPr")
                    blip = pic.find(f".//{{{_OOXML_A_NS}}}blip")
                    if blip is None:
                        continue
                    rel_id = blip.get(f"{{{_OOXML_R_NS}}}embed") or blip.get(f"{{{_OOXML_R_NS}}}link")
                    if not rel_id:
                        continue
                    rel = slide_rels.get(rel_id) or {}
                    archive_path = None if rel.get("external") else rel.get("target")
                    name_attr = (c_nv_pr.get("name") or "").strip() if c_nv_pr is not None else ""
                    descr_attr = (c_nv_pr.get("descr") or "").strip() if c_nv_pr is not None else ""
                    title_attr = (c_nv_pr.get("title") or "").strip() if c_nv_pr is not None else ""
                    decorative = any(
                        _ooxml_local_name(el.tag) == "decorative" and (el.get("val") or "") in ("1", "true", "True")
                        for el in pic.iter()
                    )
                    img_entry: Dict[str, Any] = {
                        "index": len(slide_images),
                        "relId": rel_id,
                        "name": name_attr,
                        "alt": descr_attr or title_attr,
                        "decorative": decorative,
                    }
                    if archive_path:
                        img_entry["archivePath"] = archive_path
                        media_info = _ooxml_maybe_extract_media(
                            archive, read_zip_entry, archive_path, out_dir,
                            media_cache, media_counter, extracted_media, skipped_media,
                        )
                        if media_info:
                            if media_info.get("format"):
                                img_entry["format"] = media_info["format"]
                            if media_info.get("file"):
                                img_entry["file"] = media_info["file"]
                            elif media_info.get("reason") and out_dir is not None:
                                img_entry["skippedReason"] = media_info["reason"]
                    slide_images.append(img_entry)

                # Resolve speaker notes authoritatively via slide relationships (fallback to slide number).
                notes_path = None
                chart_paths: List[str] = []
                for rel in slide_rels.values():
                    if rel.get("external") or not rel.get("target"):
                        continue
                    rtype = (rel.get("type") or "").lower()
                    tgt = rel["target"]
                    if rtype.endswith("/notesslide") or re.fullmatch(r"ppt/notesSlides/notesSlide\d+\.xml", tgt):
                        if tgt in archive_names and notes_path is None:
                            notes_path = tgt
                    elif rtype.endswith("/chart") or re.fullmatch(r"ppt/charts/chart\d+\.xml", tgt):
                        if tgt in archive_names and tgt not in chart_paths:
                            chart_paths.append(tgt)
                if notes_path is None:
                    m_num = re.search(r"slide(\d+)\.xml$", name)
                    if m_num:
                        guess = f"ppt/notesSlides/notesSlide{m_num.group(1)}.xml"
                        if guess in archive_names:
                            notes_path = guess
                notes_text = _pptx_extract_notes(read_zip_entry(notes_path), budget) if notes_path else ""

                for chart_path in chart_paths:
                    chart_obj = _pptx_extract_chart(read_zip_entry(chart_path), chart_path, budget)
                    if chart_obj is not None:
                        slide_charts.append(chart_obj)

                slide_entry: Dict[str, Any] = {
                    "slide": slide_number,
                    "texts": texts,
                    "tables": tables,
                    "images": slide_images,
                    "notes": notes_text,
                }
                if slide_title:
                    slide_entry["title"] = slide_title
                if slide_links:
                    slide_entry["links"] = slide_links
                if slide_charts:
                    slide_entry["charts"] = slide_charts
                slides.append(slide_entry)

            result = {
                "ok": True,
                "source": receipt,
                "kind": "pptx",
                "slides": slides,
                "characters": total_chars,
                "note": (
                    "Deterministic OOXML extraction includes presentation-ordered slides, titles, text boxes, "
                    "tables (with spans), speaker notes, embedded image metadata/alt text, hyperlinks, and chart data. "
                    "Pass --out-dir to also extract raster media files. Inspect visual layout or SmartArt directly when present."
                ),
            }
            if out_dir is not None:
                result["extractedImages"] = extracted_media
                result["skippedImages"] = skipped_media
            return result
    except (zipfile.BadZipFile, KeyError) as exc:
        raise PortableError("Could not read the Office archive: " + compact_error(exc)) from exc


MAX_BATCH_ITEMS = 60


def batch_remediate_command(args: argparse.Namespace) -> Dict[str, Any]:
    manifest_path = Path(args.manifest).resolve()
    if not manifest_path.is_file():
        raise PortableError("Batch manifest not found.")
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise PortableError("Could not parse the batch manifest: " + compact_error(exc)) from exc
    items = manifest.get("items") if isinstance(manifest, dict) else manifest
    if not isinstance(items, list) or not items:
        raise PortableError('The manifest must be {"items": [{"source": ..., "plan": ...}, ...]}.')
    if len(items) > MAX_BATCH_ITEMS:
        raise PortableError(f"The manifest exceeds the {MAX_BATCH_ITEMS}-document batch limit.")

    out_root = Path(args.out_dir).resolve()
    out_root.mkdir(parents=True, exist_ok=True)
    scoreboard: List[Dict[str, Any]] = []
    completed = 0
    for index, item in enumerate(items):
        if not isinstance(item, dict) or "source" not in item or "plan" not in item:
            scoreboard.append({"index": index, "ok": False, "error": "Item needs source and plan."})
            continue
        source_path = Path(str(item["source"])).resolve()
        entry: Dict[str, Any] = {"index": index, "source": source_path.name}
        item_out = out_root / f"{index + 1:02d}-{safe_stem(source_path.name)}"
        try:
            result = remediate(argparse.Namespace(
                source=str(source_path),
                plan=str(item["plan"]),
                out_dir=str(item_out),
                pdf=args.pdf,
                verapdf=args.verapdf,
                pdfua_part=getattr(args, "pdfua_part", 1),
            ))
            entry.update({
                "ok": True,
                "verdict": result["verdict"],
                "pdfUaCompliant": result.get("pdfUaCompliant"),
                "outputDirectory": item_out.name,
            })
            completed += 1
        except PortableError as exc:
            entry.update({"ok": False, "error": str(exc)})
        except Exception as exc:  # continue the batch; fail only this item
            entry.update({"ok": False, "error": "Unexpected failure: " + compact_error(exc)})
        scoreboard.append(entry)

    summary = {
        "ok": completed == len(items),
        "total": len(items),
        "completed": completed,
        "failed": len(items) - completed,
        "outputDirectory": out_root.name,
        "items": scoreboard,
    }
    summary_path = out_root / "batch-scoreboard.json"
    if not summary_path.exists():
        write_json_new(summary_path, summary)
    return summary


# ---------------------------------------------------------------------------
# Deterministic PDF text extraction (stdlib-only).
#
# Purpose: independent ground truth. When a source PDF has a text layer, the
# script itself can measure how much of that text a repair plan carries -
# without trusting the model that wrote the plan. Handles the two encodings
# that dominate born-digital PDFs: literal strings (PDFDoc/WinAnsi, read as
# latin-1) and hex strings decoded through each font's /ToUnicode CMap
# (Identity-H subset fonts, as produced by Word, Chrome, and LaTeX).
# Known limits, by design: no CID fonts without ToUnicode, no Type3 glyph
# programs, no encrypted files. Extraction that finds too little text reports
# that honestly instead of guessing.
# ---------------------------------------------------------------------------

_LITERAL_ESCAPES = {
    b"n": "\n", b"r": "\r", b"t": "\t", b"b": "\b", b"f": "\f",
    b"(": "(", b")": ")", b"\\": "\\",
}


def _decode_literal_string(body: bytes, font: Optional[Dict[str, Any]] = None) -> str:
    # Literal strings are byte codes in the CURRENT FONT's encoding, not
    # latin-1. Subset fonts remap them arbitrarily - corpus round 2: the
    # Spanish UDHR types every accented letter through a 6-glyph subset font
    # whose literal "(!)" means 'ó' via its ToUnicode CMap. Decode through the
    # font's single-byte CMap when it has one; latin-1 otherwise.
    codes: List[int] = []
    i = 0
    while i < len(body):
        char = body[i:i + 1]
        if char != b"\\":
            codes.append(body[i])
            i += 1
            continue
        nxt = body[i + 1:i + 2]
        octal = re.match(rb"[0-7]{1,3}", body[i + 1:i + 4] or b"")
        if octal:
            codes.append(int(octal.group(), 8) & 0xFF)
            i += 1 + len(octal.group())
        elif nxt in (b"\r", b"\n"):
            i += 2
            if nxt == b"\r" and body[i:i + 1] == b"\n":
                i += 1
        else:
            replacement = _LITERAL_ESCAPES.get(nxt)
            codes.append(ord(replacement) if replacement else (nxt[0] if nxt else 0))
            i += 2
    return _decode_font_bytes(bytes(code & 0xFF for code in codes), font)


# Ligature presentation forms expanded to their letter sequences: a ToUnicode
# that maps a glyph to U+FB01 is correct PDF, but the text layer this feeds is
# compared against pdf.js output, which expands them (corpus round 7: 'qualified'
# vs 'qualiﬁed' read as a recall miss).
_LIGATURE_EXPANSIONS = {
    "ﬀ": "ff", "ﬁ": "fi", "ﬂ": "fl",
    "ﬃ": "ffi", "ﬄ": "ffl", "ﬅ": "st", "ﬆ": "st",
}

# The Adobe Glyph List entries that actually occur in subset-font /Differences
# arrays, plus the algorithmic uniXXXX / uXXXXXX forms handled in
# _glyph_to_unicode. Deliberately small: an unknown name resolves to None and
# the byte falls through to the raw-char path, same as before.
_AGL_SUBSET = {
    "fi": "fi", "fl": "fl", "ff": "ff", "ffi": "ffi", "ffl": "ffl",
    "space": " ", "exclam": "!", "quotedbl": '"', "numbersign": "#",
    "dollar": "$", "percent": "%", "ampersand": "&", "quotesingle": "'",
    "parenleft": "(", "parenright": ")", "asterisk": "*", "plus": "+",
    "comma": ",", "hyphen": "-", "period": ".", "slash": "/",
    "zero": "0", "one": "1", "two": "2", "three": "3", "four": "4",
    "five": "5", "six": "6", "seven": "7", "eight": "8", "nine": "9",
    "colon": ":", "semicolon": ";", "less": "<", "equal": "=", "greater": ">",
    "question": "?", "at": "@", "bracketleft": "[", "backslash": "\\",
    "bracketright": "]", "asciicircum": "^", "underscore": "_",
    "grave": "`", "braceleft": "{", "bar": "|", "braceright": "}",
    "asciitilde": "~", "quoteleft": "‘", "quoteright": "’",
    "quotedblleft": "“", "quotedblright": "”",
    "endash": "–", "emdash": "—", "bullet": "•",
    "ellipsis": "…", "degree": "°", "cent": "¢",
    "section": "§", "paragraph": "¶", "dagger": "†",
    "daggerdbl": "‡", "trademark": "™", "registered": "®",
    "copyright": "©",
}


def _glyph_to_unicode(name: str) -> Optional[str]:
    """Resolve a glyph NAME to text (AGL subset + AGL algorithmic rules)."""
    if "." in name:  # variant suffix: 'fi.alt' names a variant OF 'fi'
        name = name.split(".", 1)[0]
        if not name:
            return None
    if name in _AGL_SUBSET:
        return _AGL_SUBSET[name]
    if len(name) == 1 and name.isalpha():
        return name
    m = re.fullmatch(r"uni((?:[0-9A-Fa-f]{4})+)", name)
    if m:
        hexes = m.group(1)
        cps = [int(hexes[i:i + 4], 16) for i in range(0, len(hexes), 4)]
        if any(0xD800 <= cp <= 0xDFFF for cp in cps):
            return None
        return "".join(chr(cp) for cp in cps)
    m = re.fullmatch(r"u([0-9A-Fa-f]{4,6})", name)
    if m:
        cp = int(m.group(1), 16)
        if cp > 0x10FFFF or (0xD800 <= cp <= 0xDFFF):
            return None
        return chr(cp)
    if "_" in name:  # AGL ligature convention: 'f_i' joins its components
        parts = [_glyph_to_unicode(part) for part in name.split("_")]
        if parts and all(parts):
            return "".join(parts)
    return None


def _expand_ligatures(text: str) -> str:
    if not any(ch in _LIGATURE_EXPANSIONS for ch in text):
        return text
    return "".join(_LIGATURE_EXPANSIONS.get(ch, ch) for ch in text)


# WinAnsi C1 fallback (corpus round 14): PDF single-byte text overwhelmingly
# uses WinAnsiEncoding, where 0x80-0x9F are smart quotes, dashes, and daggers —
# not the C1 control characters latin-1 says they are. Subset ToUnicode CMaps
# routinely omit these codes, so curly quotes decoded to invisible control
# chars in both extraction channels ('student’s' read as 'student' + C0092).
# The five codes cp1252 leaves undefined keep their raw identity.
_C1_CP1252: Dict[int, str] = {}
for _c1_code in range(0x80, 0xA0):
    try:
        _C1_CP1252[_c1_code] = bytes([_c1_code]).decode("cp1252")
    except UnicodeDecodeError:
        pass


def _byte_fallback_char(byte: int) -> str:
    return _C1_CP1252.get(byte, chr(byte))


def _decode_font_bytes(raw: bytes, font: Optional[Dict[str, Any]]) -> str:
    """Decode raw string bytes through the current font's ToUnicode CMap.

    Shared by literal "(...)" and hex "<...>" strings: both are byte codes in
    the font's encoding, and composite fonts use MULTI-BYTE codes. Handling
    only single-byte codes here turned a 2-byte Identity-H font's literal
    strings into raw glyph bytes (corpus round 4: an FDA/AstraZeneca letter
    extracted as pure binary and scored 0.39 recall).
    """
    mapping = font.get("map") if font else None
    if not mapping:
        return "".join(_byte_fallback_char(byte) for byte in raw)
    code_len = font.get("codeLen") or 1
    if code_len <= 1:
        return _expand_ligatures(
            "".join(mapping[byte] if byte in mapping else _byte_fallback_char(byte) for byte in raw)
        )
    out: List[str] = []
    for index in range(0, len(raw) - (len(raw) % code_len), code_len):
        code = int.from_bytes(raw[index:index + code_len], "big")
        out.append(mapping.get(code, ""))
    return _expand_ligatures("".join(out))


def _hex_to_utf16be(hex_bytes: bytes) -> str:
    digits = re.sub(rb"\s+", b"", hex_bytes).decode("ascii", "ignore")
    if not digits:
        return ""
    if len(digits) % 2:
        digits += "0"
    try:
        raw = bytes.fromhex(digits)
    except ValueError:
        return ""
    if len(raw) == 1:
        return chr(raw[0])
    text = raw.decode("utf-16-be", "ignore")
    return "".join(ch for ch in text if not (0xD800 <= ord(ch) <= 0xDFFF))


def _bfrange_target(dst_hex: bytes, offset: int) -> str:
    text = _hex_to_utf16be(dst_hex)
    if not text:
        return ""
    codepoint = ord(text[-1]) + offset
    if codepoint > 0x10FFFF or (0xD800 <= codepoint <= 0xDFFF):
        return ""
    return text[:-1] + chr(codepoint)


def _parse_tounicode(cmap_bytes: bytes) -> Dict[str, Any]:
    mapping: Dict[int, str] = {}
    code_len = 2
    space = re.search(rb"begincodespacerange\s*<([0-9A-Fa-f]+)>", cmap_bytes)
    if space:
        code_len = max(1, len(space.group(1)) // 2)
    for section in re.findall(rb"beginbfchar(.*?)endbfchar", cmap_bytes, re.S):
        for src, dst in re.findall(rb"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>", section):
            val = _hex_to_utf16be(dst)
            if val:
                mapping[int(src, 16)] = val
    for section in re.findall(rb"beginbfrange(.*?)endbfrange", cmap_bytes, re.S):
        def _consume_array_bfrange(match: re.Match) -> bytes:
            low_i = int(match.group(1), 16)
            for offset, dst in enumerate(re.findall(rb"<([0-9A-Fa-f]+)>", match.group(3))):
                val = _hex_to_utf16be(dst)
                if val:
                    mapping[low_i + offset] = val
            return b" "

        # Strip matched array entries before scalar matching so triples of hex
        # tokens inside `[<...> <...> <...>]` are never misread as scalar ranges.
        remainder = re.sub(
            rb"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*\[(.*?)\]",
            _consume_array_bfrange,
            section,
            flags=re.S,
        )
        for low, high, dst in re.findall(
            rb"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>", remainder
        ):
            low_i, high_i = int(low, 16), int(high, 16)
            if high_i < low_i:
                continue
            for offset in range(min(high_i - low_i, 0xFFFF) + 1):
                val = _bfrange_target(dst, offset)
                if val:
                    mapping[low_i + offset] = val
    return {"map": mapping, "codeLen": code_len}


def _balanced_dict(data: bytes, start: int) -> Optional[bytes]:
    depth = 0
    i = start
    length = len(data)
    while i < length:
        b = data[i]
        if b == 0x28:  # '(' literal string: skip balanced parens & backslash escapes
            paren_depth = 1
            i += 1
            while i < length and paren_depth > 0:
                ch = data[i]
                if ch == 0x5C:  # '\'
                    i += 2
                    continue
                if ch == 0x28:
                    paren_depth += 1
                elif ch == 0x29:
                    paren_depth -= 1
                i += 1
            continue
        if b == 0x25:  # '%' PDF comment until EOL
            i += 1
            while i < length and data[i] not in (0x0A, 0x0D):
                i += 1
            continue
        if b == 0x3C:  # '<'
            if i + 1 < length and data[i + 1] == 0x3C:
                depth += 1
                i += 2
            else:
                # Single-angle hex string <...>: advance past its closing '>'
                i += 1
                while i < length and data[i] != 0x3E:
                    i += 1
                if i < length:
                    i += 1
            continue
        if b == 0x3E and i + 1 < length and data[i + 1] == 0x3E:  # '>>'
            depth -= 1
            i += 2
            if depth == 0:
                return data[start:i]
            continue
        i += 1
    return None


def _dict_value(index: Dict[int, Tuple[bytes, Optional[bytes]]], container: Optional[bytes], key: str) -> Optional[bytes]:
    """Resolve /Key as an inline dictionary or a single indirect reference."""
    if not container:
        return None
    inline = re.search(rb"/" + key.encode("ascii") + rb"\s*<<", container)
    if inline:
        return _balanced_dict(container, inline.end() - 2)
    ref = re.search(rb"/" + key.encode("ascii") + rb"\s+(\d+)\s+0\s+R", container)
    if ref:
        entry = index.get(int(ref.group(1)))
        return entry[0] if entry else None
    return None


# The last alternative is `/Name Do`, a Form XObject invocation, captured HERE
# in stream order rather than by walking the page's /XObject resource dict: a
# dict walk visits each XObject once, so a badge stamped four times on a page
# contributed its text once and in the wrong place (corpus round 8 — the
# i1040's STOP badge is one XObject drawn at every flowchart dead end, and 2
# of 9 survived). The Tf alternative requires a number before Tf, so `/I1 Do`
# cannot be mistaken for a font selection.
_TEXT_OPS = re.compile(
    rb"/(\w+)\s+[\d.+-]+\s+Tf"
    rb"|\(((?:[^()\\]|\\.)*)\)\s*(Tj|'|\")"
    rb"|<([0-9A-Fa-f\s]+)>\s*Tj"
    rb"|\[((?:[^\]\\]|\\.)*)\]\s*TJ"
    rb"|\b(ET|T\*)\b"
    rb"|/([\w.]+)\s+Do\b",
    re.S,
)
_TJ_PIECES = re.compile(
    rb"\(((?:[^()\\]|\\.)*)\)|<([0-9A-Fa-f\s]+)>|(-?\d+(?:\.\d+)?)"
)
# A TJ kern this large (thousandths of an em) is a synthesized word gap.
_TJ_SPACE_THRESHOLD = 150


def _decode_hex_string(hex_bytes: bytes, font: Optional[Dict[str, Any]]) -> str:
    digits = re.sub(rb"\s+", b"", hex_bytes).decode("ascii")
    if len(digits) % 2:
        digits += "0"
    return _decode_font_bytes(bytes.fromhex(digits), font)


def _page_content_segments(
    content: bytes, fonts: Dict[str, Dict[str, Any]]
) -> List[Tuple[str, str]]:
    """One content stream in order as ("text", s) and ("xobject", name) parts.

    The caller resolves "xobject" parts, because resolution needs the resource
    dictionary the stream was invoked with.
    """
    # Consecutive show operators are glyph runs of the same visual line (word
    # gaps arrive as explicit space glyphs or large TJ kerns), so they join
    # without a separator; only true line operators (ET, T*, ', ") break.
    segments: List[Tuple[str, str]] = []
    pieces: List[str] = []
    current: Optional[Dict[str, Any]] = None

    def flush() -> None:
        if pieces:
            segments.append(("text", "".join(pieces)))
            pieces.clear()

    for match in _TEXT_OPS.finditer(content):
        font_name, literal, literal_op, hex_str, tj_array, line_op, xobject = match.groups()
        if font_name is not None:
            current = fonts.get(font_name.decode("latin1"))
        elif literal is not None:
            if literal_op in (b"'", b'"'):
                pieces.append("\n")
            pieces.append(_decode_literal_string(literal, current))
        elif hex_str is not None:
            pieces.append(_decode_hex_string(hex_str, current))
        elif tj_array is not None:
            for lit, hexs, number in _TJ_PIECES.findall(tj_array):
                if lit:
                    pieces.append(_decode_literal_string(lit, current))
                elif hexs:
                    pieces.append(_decode_hex_string(hexs, current))
                elif number and abs(float(number)) >= _TJ_SPACE_THRESHOLD:
                    pieces.append(" ")
        elif line_op is not None:
            pieces.append("\n")
        elif xobject is not None:
            flush()
            segments.append(("xobject", xobject.decode("latin1")))
    flush()
    return segments


def _page_content_text(content: bytes, fonts: Dict[str, Dict[str, Any]]) -> str:
    return "".join(body for kind, body in _page_content_segments(content, fonts) if kind == "text")


def _decompress_stream(dictionary: bytes, raw: bytes) -> Optional[bytes]:
    import zlib as _zlib

    if b"/FlateDecode" in dictionary:
        # decompressobj tolerates trailing bytes after the deflate stream,
        # which occur whenever /Length is an indirect reference and the slice
        # runs to `endstream` (corpus round 1: every content stream of the
        # 1913 Form 1040 failed strict zlib.decompress this way).
        try:
            out = safe_zlib_decompress(raw)
            return out if out else None
        except (_zlib.error, PortableError):
            return None
    if b"/Filter" not in dictionary:
        return raw
    return None


# ── CFF (Type1C) built-in encoding (corpus round 7, i1040) ───────────────────
# A subset CFF font with no /ToUnicode and no /Differences keeps its code→glyph
# assignment ONLY inside the font program: the i1040's HelveticaNeueLTStd
# subsets park fi at code 0x1F this way, and 25 words per document decoded with
# a raw control char in the middle. The CFF charset names every glyph by SID,
# so code→GID→SID→name is fully deterministic — same class of stdlib parsing as
# the ObjStm/CMap/predictor readers above. Any structural surprise returns {}
# and the caller keeps the existing raw-byte behaviour.

# Standard-strings SIDs 1..95 are the ASCII printables in order, with Adobe's
# two quote quirks; these are the non-ASCII entries above 95 that occur in
# text fonts. SIDs ≥ 391 come from the font's own String INDEX.
_CFF_SID_EXTRA = {
    96: "¡", 97: "¢", 98: "£", 100: "¥", 102: "§", 104: "'", 105: "“",
    106: "«", 109: "fi", 110: "fl", 111: "–", 112: "†", 113: "‡", 114: "·",
    115: "¶", 116: "•", 119: "”", 120: "»", 121: "…", 123: "¿", 124: "`",
    137: "—", 138: "Æ", 141: "ª", 145: "æ", 149: "ı", 152: "ø", 153: "œ",
    155: "º", 158: "Ø", 159: "Œ",
}


def _cff_sid_to_text(sid: int, strings: List[bytes]) -> Optional[str]:
    if sid <= 0:
        return None
    if sid <= 95:
        if sid == 8:
            return "’"  # quoteright sits where ASCII has the apostrophe
        if sid == 65:
            return "‘"  # quoteleft sits where ASCII has the grave accent
        return chr(0x20 + sid - 1)
    if sid in _CFF_SID_EXTRA:
        return _CFF_SID_EXTRA[sid]
    if sid >= 391 and sid - 391 < len(strings):
        return _glyph_to_unicode(strings[sid - 391].decode("latin1", "replace"))
    return None


def _cff_read_index(data: bytes, pos: int) -> Tuple[List[bytes], int]:
    count = int.from_bytes(data[pos:pos + 2], "big")
    pos += 2
    if count == 0:
        return [], pos
    off_size = data[pos]
    pos += 1
    if not 1 <= off_size <= 4:
        raise ValueError("bad offSize")
    offsets = []
    for _ in range(count + 1):
        offsets.append(int.from_bytes(data[pos:pos + off_size], "big"))
        pos += off_size
    base = pos - 1
    items = [data[base + offsets[i]:base + offsets[i + 1]] for i in range(count)]
    return items, base + offsets[-1]


def _cff_parse_dict(blob: bytes) -> Dict[int, List[int]]:
    out: Dict[int, List[int]] = {}
    operands: List[int] = []
    i = 0
    while i < len(blob):
        b0 = blob[i]
        if b0 <= 21:
            op = b0
            i += 1
            if b0 == 12:
                op = 1200 + blob[i]
                i += 1
            out[op] = operands
            operands = []
        elif b0 == 28:
            operands.append(int.from_bytes(blob[i + 1:i + 3], "big", signed=True))
            i += 3
        elif b0 == 29:
            operands.append(int.from_bytes(blob[i + 1:i + 5], "big", signed=True))
            i += 5
        elif b0 == 30:  # real number: nibble stream, 0xF nibble terminates
            i += 1
            while i < len(blob):
                v = blob[i]
                i += 1
                if (v & 0x0F) == 0x0F or (v >> 4) == 0x0F:
                    break
            operands.append(0)
        elif 32 <= b0 <= 246:
            operands.append(b0 - 139)
            i += 1
        elif 247 <= b0 <= 250:
            operands.append((b0 - 247) * 256 + blob[i + 1] + 108)
            i += 2
        elif 251 <= b0 <= 254:
            operands.append(-(b0 - 251) * 256 - blob[i + 1] - 108)
            i += 2
        else:
            i += 1
    return out


def _cff_code_map(cff: bytes) -> Dict[int, str]:
    """code → text from a CFF font program's own encoding + charset."""
    try:
        pos = cff[2]  # header size
        _, pos = _cff_read_index(cff, pos)  # Name INDEX
        top_dicts, pos = _cff_read_index(cff, pos)  # Top DICT INDEX
        strings, pos = _cff_read_index(cff, pos)  # String INDEX
        if not top_dicts:
            return {}
        top = _cff_parse_dict(top_dicts[0])
        charstrings_off = (top.get(17) or [0])[-1]
        if charstrings_off <= 0 or charstrings_off + 2 > len(cff):
            return {}
        n_glyphs = int.from_bytes(cff[charstrings_off:charstrings_off + 2], "big")
        if not n_glyphs:
            return {}
        # charset: GID → SID. 0 = ISOAdobe identity; 1/2 = expert (not text).
        charset_off = (top.get(15) or [0])[-1]
        if charset_off in (1, 2):
            return {}
        gid_to_sid = list(range(n_glyphs))
        if charset_off > 2:
            sids = [0]
            p = charset_off
            fmt = cff[p]
            p += 1
            if fmt == 0:
                for _ in range(n_glyphs - 1):
                    sids.append(int.from_bytes(cff[p:p + 2], "big"))
                    p += 2
            elif fmt in (1, 2):
                left_size = 1 if fmt == 1 else 2
                while len(sids) < n_glyphs:
                    first = int.from_bytes(cff[p:p + 2], "big")
                    p += 2
                    n_left = int.from_bytes(cff[p:p + left_size], "big")
                    p += left_size
                    for k in range(n_left + 1):
                        if len(sids) < n_glyphs:
                            sids.append(first + k)
            else:
                return {}
            gid_to_sid = sids
        # encoding: code → GID. 0/1 predefined (standard/expert): nothing to
        # repair — the raw-byte fallback already matches standard codes.
        enc_off = (top.get(16) or [0])[-1]
        if enc_off <= 1:
            return {}
        p = enc_off
        fmt = cff[p]
        p += 1
        code_to_gid: Dict[int, int] = {}
        supplements: List[Tuple[int, int]] = []
        base_fmt = fmt & 0x7F
        if base_fmt == 0:
            n_codes = cff[p]
            p += 1
            for gid in range(1, n_codes + 1):
                code_to_gid[cff[p]] = gid
                p += 1
        elif base_fmt == 1:
            n_ranges = cff[p]
            p += 1
            gid = 1
            for _ in range(n_ranges):
                first, n_left = cff[p], cff[p + 1]
                p += 2
                for k in range(n_left + 1):
                    code_to_gid[first + k] = gid
                    gid += 1
        else:
            return {}
        if fmt & 0x80:
            n_sups = cff[p]
            p += 1
            for _ in range(n_sups):
                supplements.append((cff[p], int.from_bytes(cff[p + 1:p + 3], "big")))
                p += 3
        out: Dict[int, str] = {}
        for code, gid in code_to_gid.items():
            if 0 <= gid < len(gid_to_sid):
                text = _cff_sid_to_text(gid_to_sid[gid], strings)
                if text:
                    out[code] = text
        for code, sid in supplements:
            text = _cff_sid_to_text(sid, strings)
            if text:
                out[code] = text
        return out
    except Exception:
        return {}


def _fonts_from_resources(
    index: Dict[int, Tuple[bytes, Optional[bytes]]], resources: Optional[bytes]
) -> Dict[str, Dict[str, Any]]:
    """Build {resource name -> font info} for one /Resources dictionary.

    Code length comes from the FONT SUBTYPE, not from the ToUnicode CMap's
    codespacerange: simple fonts (Type1/TrueType/Type3) always take 1-byte
    codes, and only Type0 composite fonts take multi-byte ones. Trusting the
    CMap's range instead silently broke every simple font whose generator
    wrote a <0000><FFFF> codespace (corpus round 4).
    """
    font_dict = _dict_value(index, resources, "Font")
    fonts: Dict[str, Dict[str, Any]] = {}
    if not font_dict:
        return fonts
    for name, ref in re.findall(rb"/(\w+)\s+(\d+)\s+0\s+R", font_dict):
        entry = index.get(int(ref))
        if not entry:
            continue
        parsed: Dict[str, Any] = {}
        unicode_ref = re.search(rb"/ToUnicode\s+(\d+)\s+0\s+R", entry[0])
        if unicode_ref:
            cmap_entry = index.get(int(unicode_ref.group(1)))
            if cmap_entry and cmap_entry[1] is not None:
                cmap_bytes = _decompress_stream(cmap_entry[0], cmap_entry[1])
                if cmap_bytes:
                    parsed = _parse_tounicode(cmap_bytes)
        composite = re.search(rb"/Subtype\s*/Type0\b", entry[0]) is not None
        parsed["codeLen"] = 2 if composite else 1
        # /Encoding /Differences supplement (corpus round 7, i1040): subset
        # fonts park ligature glyphs at otherwise-unmapped codes with no
        # ToUnicode entry — HelveticaNeueLTStd puts fi at 0x1F, so the decoder
        # emitted a raw control char and 'qualified' read as 'qualied'. The
        # Differences array NAMES the glyph, which is deterministic. ToUnicode
        # still wins wherever it speaks; simple fonts only (Type0 has none).
        if not composite:
            encoding = _dict_value(index, entry[0], "Encoding")
            differences = (
                re.search(rb"/Differences\s*\[(.*?)\]", encoding, re.S)
                if encoding
                else None
            )
            if differences:
                mapping = parsed.setdefault("map", {})
                code = 0
                for num, glyph in re.findall(
                    rb"(\d+)|/([^\s/\[\]<>()]+)", differences.group(1)
                ):
                    if num:
                        code = int(num)
                        continue
                    if code not in mapping:
                        uni = _glyph_to_unicode(glyph.decode("latin1"))
                        if uni:
                            mapping[code] = uni
                    code += 1
            # Last in precedence: the CFF program's own encoding, for codes
            # neither ToUnicode nor Differences spoke for (fill-only-missing
            # keeps the precedence order, so attempting it is always safe).
            descriptor = _dict_value(index, entry[0], "FontDescriptor")
            file_ref = (
                re.search(rb"/FontFile3\s+(\d+)\s+0\s+R", descriptor)
                if descriptor
                else None
            )
            file_entry = index.get(int(file_ref.group(1))) if file_ref else None
            if file_entry and file_entry[1] is not None and re.search(
                rb"/Subtype\s*/Type1C\b", file_entry[0]
            ):
                cff = _decompress_stream(file_entry[0], file_entry[1])
                if cff:
                    cff_map = _cff_code_map(cff)
                    if cff_map:
                        mapping = parsed.setdefault("map", {})
                        for code, text in cff_map.items():
                            if code not in mapping:
                                mapping[code] = text
        fonts[name.decode("latin1")] = parsed
    return fonts


def _pdf_ordered_page_objects(
    index: Dict[int, Tuple[bytes, Optional[bytes]]],
    data: Optional[bytes] = None,
) -> List[Tuple[int, bytes, Optional[bytes]]]:
    """Return /Page objects in true /Catalog -> /Pages -> /Kids reading order.

    Falls back to sorted object numbers if no valid page tree is reachable, and
    appends any orphan /Page objects not reached via /Kids so no text is lost.
    """
    ordered_nums: List[int] = []
    seen_nodes: set = set()
    seen_pages: set = set()

    def _kids_array_bytes(d: bytes) -> bytes:
        inline_arr = re.search(rb"/Kids\s*\[([^\]]*)\]", d)
        if inline_arr:
            return inline_arr.group(1)
        indirect_ref = re.search(rb"/Kids\s+(\d+)\s+0\s+R", d)
        if indirect_ref:
            ref_num = int(indirect_ref.group(1))
            entry = index.get(ref_num)
            if entry:
                return entry[0]
            if data:
                arr_obj = re.search(
                    rb"(?:^|[\r\n])" + str(ref_num).encode("ascii") + rb"\s+0\s+obj\s*\[([^\]]*)\]",
                    data,
                )
                if arr_obj:
                    return arr_obj.group(1)
        return b""

    def walk_node(obj_num: int, depth: int) -> None:
        if depth > 64 or obj_num in seen_nodes:
            return
        seen_nodes.add(obj_num)
        entry = index.get(obj_num)
        if not entry:
            return
        d = entry[0]
        if re.search(rb"/Type\s*/Pages\b", d):
            kids_blob = _kids_array_bytes(d)
            for ref in re.findall(rb"(\d+)\s+0\s+R", kids_blob):
                walk_node(int(ref), depth + 1)
        elif re.search(rb"/Type\s*/Page\b", d):
            if obj_num not in seen_pages:
                seen_pages.add(obj_num)
                ordered_nums.append(obj_num)

    # Find /Catalog -> /Pages root (if multiple catalogs from incremental updates, prefer highest obj num)
    catalog_nums = [
        num for num, (d, _) in sorted(index.items(), reverse=True)
        if re.search(rb"/Type\s*/Catalog\b", d)
    ]
    for cat_num in catalog_nums:
        pages_ref = re.search(rb"/Pages\s+(\d+)\s+0\s+R", index[cat_num][0])
        if pages_ref:
            walk_node(int(pages_ref.group(1)), 0)
            if ordered_nums:
                break

    # Append any remaining /Page objects not visited via /Kids (e.g. truncated/headless PDFs)
    for num, (d, _) in sorted(index.items(), key=lambda item: item[0]):
        if num in seen_pages:
            continue
        if re.search(rb"/Type\s*/Page\b", d) and not re.search(rb"/Type\s*/Pages\b", d):
            seen_pages.add(num)
            ordered_nums.append(num)

    return [(num, index[num][0], index[num][1]) for num in ordered_nums if num in index]


def _pdf_extract_text(data: bytes) -> Dict[str, Any]:
    index: Dict[int, Tuple[bytes, Optional[bytes]]] = {}
    for number, dictionary, raw in _pdf_iter_stream_objects(data):
        index[number] = (dictionary, raw)

    def page_fonts(page_dict: bytes) -> Dict[str, Dict[str, Any]]:
        resources = _dict_value(index, page_dict, "Resources")
        seen_parents = 0
        node = page_dict
        while resources is None and seen_parents < 8:
            parent = re.search(rb"/Parent\s+(\d+)\s+0\s+R", node)
            if not parent:
                break
            entry = index.get(int(parent.group(1)))
            if not entry:
                break
            node = entry[0]
            resources = _dict_value(index, node, "Resources")
            seen_parents += 1
        return _fonts_from_resources(index, resources)

    pages: List[str] = []
    for number, dictionary, raw in _pdf_ordered_page_objects(index, data):
        content_refs: List[int] = []
        direct = re.search(rb"/Contents\s+(\d+)\s+0\s+R", dictionary)
        if direct:
            ref = int(direct.group(1))
            if ref in index:
                content_refs.append(ref)
            else:
                # /Contents may reference an ARRAY OBJECT of stream refs
                # ("3 0 obj [139 0 R 5 0 R ...]"), which the dict-only object
                # walk never yields (corpus round 1: the 1913 Form 1040 keeps
                # every page's streams behind one). Resolve it from raw bytes.
                array_obj = re.search(
                    rb"(?:^|[\r\n])" + str(ref).encode("ascii") + rb"\s+0\s+obj\s*\[([^\]]*)\]",
                    data,
                )
                if array_obj:
                    content_refs.extend(
                        int(item) for item in re.findall(rb"(\d+)\s+0\s+R", array_obj.group(1))
                    )
        else:
            array = re.search(rb"/Contents\s*\[([^\]]*)\]", dictionary)
            if array:
                content_refs.extend(int(ref) for ref in re.findall(rb"(\d+)\s+0\s+R", array.group(1)))
        fonts = page_fonts(dictionary)
        page_text: List[str] = []

        draw_budget = [4000]

        def collect(
            content: bytes,
            own_fonts: Dict[str, Dict[str, Any]],
            resources: Optional[bytes],
            depth: int,
            stack: Tuple[int, ...],
        ) -> None:
            """Extract page content, splicing each Form XObject's text in at
            its `Do` — text layers routinely live inside Form XObjects, not the
            page's direct content stream (corpus round 1: the 1913 Form 1040's
            hidden print-production text layer), and a stamped XObject may be
            drawn many times (corpus round 8). `stack` guards reference cycles.

            The caller passes the page's /Contents CONCATENATED (round 14): the
            array is ONE logical stream splittable between any two lexical
            tokens, so fonts, text state, and even a single TJ array straddle
            stream boundaries — parsed separately, a whole line of the OSEP
            letter (8 streams per page) silently vanished and its quote glyphs
            decoded without their font.
            """
            if depth > 6 or not content:
                return
            xobjects = _dict_value(index, resources, "XObject")
            for kind, body in _page_content_segments(content, own_fonts):
                if kind == "text":
                    page_text.append(body)
                    continue
                if not xobjects or draw_budget[0] <= 0:
                    continue
                named = re.search(
                    rb"/" + re.escape(body.encode("latin1")) + rb"\s+(\d+)\s+0\s+R", xobjects
                )
                if not named:
                    continue
                xnum = int(named.group(1))
                if xnum in stack:
                    continue
                xentry = index.get(xnum)
                if not xentry or xentry[1] is None or not re.search(rb"/Subtype\s*/Form\b", xentry[0]):
                    continue
                xcontent = _decompress_stream(xentry[0], xentry[1])
                if not xcontent:
                    continue
                xresources = _dict_value(index, xentry[0], "Resources")
                xfonts = own_fonts
                if xresources is not None:
                    xfont_dict = _fonts_from_resources(index, xresources)
                    if xfont_dict:
                        xfonts = {**own_fonts, **xfont_dict}
                draw_budget[0] -= 1
                collect(
                    xcontent,
                    xfonts,
                    xresources if xresources is not None else resources,
                    depth + 1,
                    stack + (xnum,),
                )

        page_resources = _dict_value(index, dictionary, "Resources")
        stream_parts: List[bytes] = []
        for ref in content_refs:
            entry = index.get(ref)
            if not entry or entry[1] is None:
                continue
            part = _decompress_stream(entry[0], entry[1])
            if part:
                stream_parts.append(part)
        collect(b"\n".join(stream_parts), fonts, page_resources, 0, ())
        pages.append("".join(page_text))

    text = "\n".join(pages)
    # A document with no text layer yields only the per-page newline joins. Reporting
    # "3 characters extracted" for a pure scan overstates what was recovered, so collapse
    # a whitespace-only result to a true zero (cross-check against the MCP connector's
    # independent extractor, which reports 0 for the same file).
    if not text.strip():
        return {"pages": len(pages), "characters": 0, "text": ""}
    return {"pages": len(pages), "characters": len(text), "text": text[:MAX_TEXT_CHARS]}


# ── Reading-order extraction (2026-08-10, ed-parent-guide run) ───────────────
# The recall-bearing extractor above reports text in OBJECT order, which is
# routinely not reading order (that run's page 2 preceded page 1). This is a
# deliberately SEPARATE pass — the recall channels stay pinned to the original
# extractor so ordering work can never move a corpus scoreboard — that tracks
# the text-positioning operators (Tm/Td/TD/TL/T*) well enough to group lines
# and sort them top-down. Honest limits, disclosed in the output note: no CTM
# math (rotated pages and transformed Form XObjects keep their local
# coordinates) and single-column assumptions (multi-column pages interleave).

_TEXT_POS_OPS = re.compile(
    rb"/(?P<font>\w+)\s+[\d.+-]+\s+Tf"
    rb"|\((?P<lit>(?:[^()\\]|\\.)*)\)\s*(?P<litop>Tj|'|\")"
    rb"|<(?P<hex>[0-9A-Fa-f\s]+)>\s*Tj"
    rb"|\[(?P<tj>(?:[^\]\\]|\\.)*)\]\s*TJ"
    rb"|(?P<tm>(?:[\d.+-]+\s+){5}[\d.+-]+)\s+Tm"
    rb"|(?P<td>[\d.+-]+\s+[\d.+-]+)\s+(?P<tdop>Td|TD)"
    rb"|(?P<tl>[\d.+-]+)\s+TL"
    rb"|(?P<tstar>T\*)"
    rb"|(?P<bt>\bBT\b)"
    rb"|/(?P<xobj>\w+)\s+Do\b"
)


def _pdf_extract_text_ordered(data: bytes) -> Dict[str, Any]:
    index: Dict[int, Tuple[bytes, Optional[bytes]]] = {}
    for number, dictionary, raw in _pdf_iter_stream_objects(data):
        index[number] = (dictionary, raw)

    def page_fonts(page_dict: bytes) -> Dict[str, Dict[str, Any]]:
        resources = _dict_value(index, page_dict, "Resources")
        seen_parents = 0
        node = page_dict
        while resources is None and seen_parents < 8:
            parent = re.search(rb"/Parent\s+(\d+)\s+0\s+R", node)
            if not parent:
                break
            entry = index.get(int(parent.group(1)))
            if not entry:
                break
            node = entry[0]
            resources = _dict_value(index, node, "Resources")
            seen_parents += 1
        return _fonts_from_resources(index, resources)

    pages: List[List[str]] = []
    for number, dictionary, raw in _pdf_ordered_page_objects(index, data):
        content_refs: List[int] = []
        direct = re.search(rb"/Contents\s+(\d+)\s+0\s+R", dictionary)
        if direct:
            ref = int(direct.group(1))
            if ref in index:
                content_refs.append(ref)
            else:
                array_obj = re.search(
                    rb"(?:^|[\r\n])" + str(ref).encode("ascii") + rb"\s+0\s+obj\s*\[([^\]]*)\]",
                    data,
                )
                if array_obj:
                    content_refs.extend(
                        int(item) for item in re.findall(rb"(\d+)\s+0\s+R", array_obj.group(1))
                    )
        else:
            array = re.search(rb"/Contents\s*\[([^\]]*)\]", dictionary)
            if array:
                content_refs.extend(int(ref) for ref in re.findall(rb"(\d+)\s+0\s+R", array.group(1)))
        fonts = page_fonts(dictionary)
        runs: List[Tuple[float, float, int, str]] = []
        seq = [0]
        draw_budget = [4000]

        def collect(content: bytes, own_fonts: Dict[str, Dict[str, Any]], resources: Optional[bytes], depth: int, stack: Tuple[int, ...]) -> None:
            if depth > 6 or not content:
                return
            xobjects = _dict_value(index, resources, "XObject")
            next_stack = stack
            current: Optional[Dict[str, Any]] = None
            # Text LINE matrix [a b c d e f]. Td/TD/T*/TL operands are in
            # UNSCALED text space — a `-1.15 Td` line advance under an
            # `11.04 ... Tm` moves ~12.7pt on the page — so translations must
            # go through the matrix, not straight onto x/y (the first cut did
            # exactly that and split words across line bins).
            tm = [1.0, 0.0, 0.0, 1.0, 0.0, 0.0]
            leading = 0.0

            def translate(dx: float, dy: float) -> None:
                tm[4] += dx * tm[0] + dy * tm[2]
                tm[5] += dx * tm[1] + dy * tm[3]

            def emit(piece: str) -> None:
                if piece:
                    seq[0] += 1
                    runs.append((tm[5], tm[4], seq[0], piece))

            for match in _TEXT_POS_OPS.finditer(content):
                group = match.lastgroup
                if group == "font":
                    current = own_fonts.get(match.group("font").decode("latin1"))
                elif group == "litop":
                    if match.group("litop") in (b"'", b'"'):
                        translate(0.0, -leading)
                    emit(_decode_literal_string(match.group("lit"), current))
                elif group == "hex":
                    emit(_decode_hex_string(match.group("hex"), current))
                elif group == "tj":
                    pieces: List[str] = []
                    for lit, hexs, number_str in _TJ_PIECES.findall(match.group("tj")):
                        if lit:
                            pieces.append(_decode_literal_string(lit, current))
                        elif hexs:
                            pieces.append(_decode_hex_string(hexs, current))
                        elif number_str and abs(float(number_str)) >= _TJ_SPACE_THRESHOLD:
                            pieces.append(" ")
                    emit("".join(pieces))
                elif group == "tm":
                    values = [float(value) for value in match.group("tm").split()]
                    if len(values) == 6:
                        tm = values
                elif group == "tdop":
                    dx, dy = (float(value) for value in match.group("td").split())
                    if match.group("tdop") == b"TD":
                        leading = -dy
                    translate(dx, dy)
                elif group == "tl":
                    leading = float(match.group("tl"))
                elif group == "tstar":
                    translate(0.0, -leading)
                elif group == "bt":
                    tm = [1.0, 0.0, 0.0, 1.0, 0.0, 0.0]
                    leading = 0.0
                elif group == "xobj":
                    if not xobjects or draw_budget[0] <= 0:
                        continue
                    named = re.search(
                        rb"/" + re.escape(match.group("xobj")) + rb"\s+(\d+)\s+0\s+R", xobjects
                    )
                    if not named:
                        continue
                    xnum = int(named.group(1))
                    if xnum in stack:
                        continue
                    xentry = index.get(xnum)
                    if not xentry or xentry[1] is None or not re.search(rb"/Subtype\s*/Form\b", xentry[0]):
                        continue
                    xcontent = _decompress_stream(xentry[0], xentry[1])
                    if not xcontent:
                        continue
                    xresources = _dict_value(index, xentry[0], "Resources")
                    xfonts = own_fonts
                    if xresources is not None:
                        xfont_dict = _fonts_from_resources(index, xresources)
                        if xfont_dict:
                            xfonts = {**own_fonts, **xfont_dict}
                    draw_budget[0] -= 1
                    collect(
                        xcontent,
                        xfonts,
                        xresources if xresources is not None else resources,
                        depth + 1,
                        next_stack + (xnum,),
                    )

        # The /Contents array is ONE logical stream: PDF splits it anywhere
        # between lexical tokens, so fonts, text matrices, and even a single
        # TJ array routinely straddle stream boundaries (this corpus letter
        # splits each page into 8 streams — parsing them separately dropped a
        # whole line and every cross-boundary font binding). Concatenate
        # before parsing, as the spec instructs readers to.
        page_resources = _dict_value(index, dictionary, "Resources")
        stream_parts: List[bytes] = []
        for ref in content_refs:
            entry = index.get(ref)
            if not entry or entry[1] is None:
                continue
            part = _decompress_stream(entry[0], entry[1])
            if part:
                stream_parts.append(part)
        collect(b"\n".join(stream_parts), fonts, page_resources, 0, ())
        # Group runs into lines by y (2pt tolerance via rounding), order lines
        # top-down, and keep a stable x-then-sequence order within a line
        # (consecutive show ops share their positioning op's x; stability
        # preserves their emission order).
        lines: Dict[int, List[Tuple[float, int, str]]] = {}
        for y_value, x_value, sequence, piece in runs:
            key = int(round(y_value / 2.0))
            lines.setdefault(key, []).append((x_value, sequence, piece))
        ordered: List[str] = []
        for key in sorted(lines.keys(), reverse=True):
            entries = sorted(lines[key], key=lambda item: item[0])
            ordered.append("".join(piece for _, _, piece in entries))
        pages.append(ordered)

    page_texts = ["\n".join(lines) for lines in pages]
    text = "\n\n".join(page_texts)
    if not text.strip():
        return {"pages": len(pages), "characters": 0, "text": "", "pageTexts": []}
    return {
        "pages": len(pages),
        "characters": len(text),
        "text": text[:MAX_TEXT_CHARS],
        "pageTexts": [value[:MAX_TEXT_CHARS] for value in page_texts],
    }


# ── Link-annotation extraction (2026-08-10, ed-parent-guide run) ─────────────
# Source PDFs carry navigation the text layer never shows: URI annotations and
# internal GoTo links (footnote markers → footnotes). Both the plan author and
# the independent verifier had to hand-write pdfjs scripts to see them, and a
# rebuild that silently flattens them loses real function. Deterministic,
# stdlib-only, same byte-level machinery as the extractors above.

_ANNOT_STRING_ESCAPES = {
    b"n": "\n", b"r": "\r", b"t": "\t", b"b": "\b", b"f": "\f",
    b"(": "(", b")": ")", b"\\": "\\",
}


def _annot_string(value: bytes) -> str:
    out: List[str] = []
    i = 0
    while i < len(value):
        ch = value[i:i + 1]
        if ch == b"\\" and i + 1 < len(value):
            nxt = value[i + 1:i + 2]
            if nxt in _ANNOT_STRING_ESCAPES:
                out.append(_ANNOT_STRING_ESCAPES[nxt])
                i += 2
                continue
            if nxt.isdigit():
                octal = value[i + 1:i + 4]
                digits = octal[: len(octal) - len(octal.lstrip(b"01234567"))] or octal[:1]
                try:
                    out.append(chr(int(digits[:3], 8)))
                except ValueError:
                    pass
                i += 1 + len(digits[:3])
                continue
            i += 1
            continue
        out.append(ch.decode("latin1"))
        i += 1
    return "".join(out)


def _pdf_extract_annotations(data: bytes) -> Dict[str, Any]:
    index: Dict[int, Tuple[bytes, Optional[bytes]]] = {}
    for number, dictionary, raw in _pdf_iter_stream_objects(data):
        index[number] = (dictionary, raw)

    page_numbers: List[int] = []
    for number, (dictionary, raw) in sorted(index.items(), key=lambda item: item[0]):
        if re.search(rb"/Type\s*/Page\b", dictionary) and not re.search(rb"/Type\s*/Pages\b", dictionary):
            page_numbers.append(number)
    page_object_to_index = {value: position + 1 for position, value in enumerate(page_numbers)}

    def annot_refs_for_page(dictionary: bytes) -> List[int]:
        inline = re.search(rb"/Annots\s*\[([^\]]*)\]", dictionary)
        if inline:
            return [int(ref) for ref in re.findall(rb"(\d+)\s+0\s+R", inline.group(1))]
        ref = re.search(rb"/Annots\s+(\d+)\s+0\s+R", dictionary)
        if ref:
            # The array object may have been yielded into the index (incl. from
            # inside an /ObjStm container, where a raw-byte scan never sees it).
            entry = index.get(int(ref.group(1)))
            if entry and entry[0].lstrip().startswith(b"["):
                return [int(item) for item in re.findall(rb"(\d+)\s+0\s+R", entry[0])]
            array_obj = re.search(
                rb"(?:^|[\r\n])" + ref.group(1) + rb"\s+0\s+obj\s*\[([^\]]*)\]", data
            )
            if array_obj:
                return [int(item) for item in re.findall(rb"(\d+)\s+0\s+R", array_obj.group(1))]
        return []

    def resolve_action(dictionary: bytes) -> Optional[bytes]:
        action = _dict_value(index, dictionary, "A")
        return action

    pages_out: List[Dict[str, Any]] = []
    totals = {"uri": 0, "internal": 0, "other": 0}
    for page_number in page_numbers:
        dictionary = index[page_number][0]
        links: List[Dict[str, Any]] = []
        other: Dict[str, int] = {}
        for annot_ref in annot_refs_for_page(dictionary):
            entry = index.get(annot_ref)
            if not entry:
                continue
            annot = entry[0]
            subtype_match = re.search(rb"/Subtype\s*/(\w+)", annot)
            subtype = subtype_match.group(1).decode("latin1") if subtype_match else "Unknown"
            if subtype != "Link":
                totals["other"] += 1
                other[subtype] = other.get(subtype, 0) + 1
                continue
            action = resolve_action(annot)
            uri_match = None
            if action is not None and re.search(rb"/S\s*/URI\b", action):
                uri_match = (
                    re.search(rb"/URI\s*\(((?:[^()\\]|\\.)*)\)", action)
                    or re.search(rb"/URI\s*<([0-9A-Fa-f\s]+)>", action)
                )
            if uri_match:
                raw_uri = uri_match.group(1)
                if b"(" not in uri_match.group(0)[:6] and re.fullmatch(rb"[0-9A-Fa-f\s]+", raw_uri):
                    try:
                        uri_value = bytes.fromhex(raw_uri.replace(b" ", b"").decode("ascii")).decode("latin1")
                    except ValueError:
                        uri_value = ""
                else:
                    uri_value = _annot_string(raw_uri)
                totals["uri"] += 1
                links.append({"kind": "uri", "uri": uri_value})
                continue
            dest_page = None
            dest = re.search(rb"/(?:Dest|D)\s*\[\s*(\d+)\s+0\s+R", annot)
            if not dest and action is not None and re.search(rb"/S\s*/GoTo\b", action):
                dest = re.search(rb"/D\s*\[\s*(\d+)\s+0\s+R", action)
            if dest:
                dest_page = page_object_to_index.get(int(dest.group(1)))
                totals["internal"] += 1
                links.append({"kind": "internal", "targetPage": dest_page})
                continue
            named = re.search(rb"/(?:Dest|D)\s*(?:\(((?:[^()\\]|\\.)*)\)|/(\w+))", annot) or (
                re.search(rb"/D\s*(?:\(((?:[^()\\]|\\.)*)\)|/(\w+))", action) if action is not None else None
            )
            if named:
                totals["internal"] += 1
                name_bytes = named.group(1) or named.group(2) or b""
                links.append({"kind": "internal", "namedDestination": _annot_string(name_bytes)})
                continue
            totals["other"] += 1
            other["LinkUnresolved"] = other.get("LinkUnresolved", 0) + 1
        pages_out.append({"page": page_object_to_index[page_number], "links": links, "otherAnnotations": other})

    return {
        "pages": pages_out,
        "totals": totals,
        "note": (
            "Deterministic byte-level scan. Pages are numbered in object order (matching "
            "extract-text), which is usually but not always presentation order. Named "
            "destinations are reported unresolved."
        ),
    }


def _annotation_link_warnings(annotations: Dict[str, Any], validated: Dict[str, Any]) -> List[str]:
    """Warning-only cross-check of the plan's links against the source's link
    annotations. Never fails a plan — it names what may have been flattened."""

    warnings: List[str] = []
    plan_hrefs: List[str] = []
    def _collect_list_hrefs(items_value: Any) -> None:
        for item in items_value or []:
            if isinstance(item, dict):
                for run in item.get("runs") or []:
                    if isinstance(run, dict) and run.get("href"):
                        plan_hrefs.append(str(run["href"]))
                children = item.get("children")
                if isinstance(children, dict):
                    _collect_list_hrefs(children.get("items"))

    for block in validated["blocks"]:
        for runs_value in [block.get("runs")] + list(block.get("item_runs") or []):
            for run in runs_value or []:
                if isinstance(run, dict) and run.get("href"):
                    plan_hrefs.append(str(run["href"]))
        if block.get("type") == "list":
            _collect_list_hrefs(block.get("items"))
        if block.get("type") == "table":
            for row_cells in block.get("rows") or []:
                for cell in row_cells or []:
                    if isinstance(cell, dict):
                        for run in cell.get("runs") or []:
                            if isinstance(run, dict) and run.get("href"):
                                plan_hrefs.append(str(run["href"]))
        for row_entry in block.get("cell_runs") or []:
            for cell_entry in row_entry or []:
                for run in cell_entry or []:
                    if isinstance(run, dict) and run.get("href"):
                        plan_hrefs.append(str(run["href"]))
        if block.get("type") == "link" and block.get("url"):
            plan_hrefs.append(str(block["url"]))

    totals = annotations.get("totals") or {}
    internal_count = int(totals.get("internal") or 0)
    if internal_count and not any(href.startswith("#") for href in plan_hrefs):
        warnings.append(
            f"The source carries {internal_count} internal link annotation(s) (e.g. footnote "
            "markers linking to footnotes) but the plan declares no '#' anchors — in-document "
            "navigation may have been flattened to plain text. Declare block ids and '#id' "
            "runs to carry it."
        )

    def _schemeless(value: str) -> str:
        stripped = re.sub(r"^https?://", "", value.strip().lower())
        return stripped.rstrip("/")

    annotation_uris = [
        str(link.get("uri") or "")
        for page in annotations.get("pages") or []
        for link in page.get("links") or []
        if link.get("kind") == "uri"
    ]
    for href in plan_hrefs:
        if not href.lower().startswith(("http://", "https://")):
            continue
        for uri in annotation_uris:
            if not uri.lower().startswith(("http://", "https://")):
                continue
            if _schemeless(href) == _schemeless(uri) and href.split(":", 1)[0].lower() != uri.split(":", 1)[0].lower():
                warnings.append(
                    f"Link scheme differs from the source annotation: plan has '{href}' but the "
                    f"source annotation carries '{uri}'. Keep the source's scheme unless there is "
                    "a reason not to."
                )
                break
    return warnings


def _tokens(text: str) -> "Counter[str]":
    from collections import Counter

    return Counter(re.findall(r"[^\W_]+", text.lower(), re.UNICODE))


def _plan_text(validated: Dict[str, Any], include_alt: bool = True) -> str:
    """Concatenate the plan's text.

    include_alt=False drops image alt text, which is authored by the plan and
    lives in the tagged PDF's /Alt structure attribute rather than in visible
    page content. Counting it against the OUTPUT recall made a correctly
    rendered image look like content loss (corpus round 4).
    """
    # Ordered-list numbering is carried structurally by <ol>, but in a source
    # text layer the numerals are literal glyphs; emit them here so recall
    # compares semantics, not markup choices (corpus round 1: UDHR's clause
    # numbers were the entire 1.8% "missing" share).
    pieces: List[str] = []
    for block in validated["blocks"]:
        if block.get("type") == "list":
            pieces.append(_list_items_recall_text(block.get("items"), bool(block.get("ordered"))))
        elif block.get("type") == "image" and not include_alt:
            pieces.append(str(block.get("caption") or ""))
        else:
            pieces.append(block_text(block))
    return "\n".join(pieces)


def _token_recall(reference: "Counter[str]", candidate: "Counter[str]") -> Optional[float]:
    total = sum(reference.values())
    if not total:
        return None
    matched = sum(min(count, candidate.get(token, 0)) for token, count in reference.items())
    return round(matched / total, 4)


MIN_RECALL_TOKENS = 50


def merge_plans_command(args: argparse.Namespace) -> Dict[str, Any]:
    """Merge tranche plans authored across multiple sessions into one plan.

    Long documents (the corpus has a 126-page instruction book) cannot be read
    and authored in one sitting. The protocol: each session authors a TRANCHE -
    a complete plan file covering a contiguous page range - and this command
    concatenates them with the checks that make the split safe:
      - every tranche's document header must be IDENTICAL (same source binding,
        title, language), so tranches cannot silently describe different files;
      - tranche page ranges must be in order and non-overlapping across
        boundaries, so a mis-ordered or duplicated tranche is refused;
      - the merged result must pass FULL plan validation (single h1, heading
        ladder, budgets) before anything is written;
      - pages no tranche covered are reported, so partial coverage is visible
        rather than silent.
    """
    paths = [Path(p).resolve() for p in args.tranches]
    if len(paths) < 2:
        raise PortableError("merge-plans needs at least two tranche files.", 2)
    tranches = []
    for path in paths:
        if not path.is_file():
            raise PortableError(f"Tranche not found: {path.name}", 2)
        if path.stat().st_size > MAX_PLAN_BYTES:
            raise PortableError(f"Tranche exceeds the plan size limit: {path.name}", 2)
        try:
            tranches.append(json.loads(path.read_text(encoding="utf-8")))
        except (OSError, json.JSONDecodeError) as exc:
            raise PortableError(f"Could not parse tranche {path.name}: {compact_error(exc)}") from exc

    head = tranches[0].get("document")
    if not isinstance(head, dict):
        raise PortableError("Tranche 1 has no document header.", 3)
    for position, tranche in enumerate(tranches[1:], start=2):
        if tranche.get("document") != head:
            raise PortableError(
                f"Tranche {position} ({paths[position - 1].name}) has a different document "
                "header than tranche 1. All tranches must bind to the same source with the "
                "same title/language/type.",
                3,
            )

    merged_blocks: List[Any] = []
    previous_last = 0
    ranges = []
    for position, tranche in enumerate(tranches, start=1):
        blocks = tranche.get("blocks")
        if not isinstance(blocks, list) or not blocks:
            raise PortableError(f"Tranche {position} has no blocks.", 3)
        pages = [b.get("source_page") for b in blocks
                 if isinstance(b, dict) and isinstance(b.get("source_page"), int)]
        first, last = (min(pages), max(pages)) if pages else (None, None)
        if first is not None and first < previous_last:
            raise PortableError(
                f"Tranche {position} starts at page {first} but tranche {position - 1} "
                f"already covered up to page {previous_last}. Tranches must be supplied in "
                "reading order and may not overlap across their boundary.",
                3,
            )
        previous_last = last if last is not None else previous_last
        ranges.append({"tranche": paths[position - 1].name, "firstPage": first, "lastPage": last,
                       "blocks": len(blocks)})
        merged_blocks.extend(blocks)

    seen_notes = set()
    merged_notes: List[str] = []
    for tranche in tranches:
        for note in tranche.get("review_notes") or []:
            if isinstance(note, str) and note not in seen_notes:
                seen_notes.add(note)
                merged_notes.append(note)

    merged_source_pages: List[Any] = []
    seen_source_page_nums: set = set()
    for tranche in tranches:
        sp = tranche.get("source_pages")
        if isinstance(sp, list):
            for entry in sp:
                pnum = entry.get("page") if isinstance(entry, dict) else None
                if isinstance(pnum, int):
                    if pnum in seen_source_page_nums:
                        continue
                    seen_source_page_nums.add(pnum)
                merged_source_pages.append(entry)

    merged: Dict[str, Any] = {
        "schema_version": "1.0",
        "document": head,
        "blocks": merged_blocks,
        "review_notes": merged_notes,
    }
    if merged_source_pages:
        merged["source_pages"] = merged_source_pages

    out_path = Path(args.out).resolve()
    validate_dir = out_path.parent if out_path.parent.is_dir() else paths[0].parent
    validated = validate_plan(merged, validate_dir)
    if not validated["ok"] and validate_dir != paths[0].parent:
        # Fallback to tranche directory when images live beside the tranches and have not yet moved
        validated = validate_plan(merged, paths[0].parent)
    if not validated["ok"]:
        raise PortableError(
            "Merged plan failed validation:\n- " + "\n- ".join(validated["errors"]), 3
        )

    covered = {b.get("source_page") for b in merged_blocks
               if isinstance(b, dict) and isinstance(b.get("source_page"), int)}
    page_count = head.get("source_page_count") or 0
    uncovered = sorted(set(range(1, page_count + 1)) - covered)

    if out_path.exists():
        raise PortableError("Refusing to overwrite an existing merged plan.")
    write_json_new(out_path, merged)
    return {
        "ok": True,
        "out": out_path.name,
        "tranches": ranges,
        "blocks": len(merged_blocks),
        "reviewNotes": len(merged_notes),
        "pagesWithoutBlocks": uncovered,
        "note": (
            "Pages listed in pagesWithoutBlocks have no block assigned to them. Blank pages "
            "are fine; content pages there mean a tranche is missing. The merged plan passed "
            "full validation but has NOT been remediated or verified yet."
        ),
    }


def extract_text_command(args: argparse.Namespace) -> Dict[str, Any]:
    source = Path(args.source).resolve()
    receipt = ensure_source_pdf(source)
    data = source.read_bytes()
    ordered = bool(getattr(args, "ordered", False))
    extraction = _pdf_extract_text_ordered(data) if ordered else _pdf_extract_text(data)
    token_count = sum(_tokens(extraction["text"]).values())
    result = {
        "ok": True,
        "source": receipt,
        "pages": extraction["pages"],
        "characters": extraction["characters"],
        "tokens": token_count,
        "ordered": ordered,
        "note": (
            (
                "Reading-order extraction: lines grouped by text-positioning operators and "
                "sorted top-down per page. Honest limits: no CTM math (rotated pages and "
                "transformed Form XObjects keep local coordinates) and single-column "
                "assumptions (multi-column pages interleave). The unordered channel remains "
                "the recall reference."
            )
            if ordered
            else (
                "Deterministic extraction (literal strings + ToUnicode CMaps). Low counts on a "
                "document that visibly contains text mean the encoding is out of scope, not that "
                "the document is empty - fall back to reading it. Output is in OBJECT order, "
                "not reading order; pass --ordered for a best-effort reading-order view."
            )
        ),
    }
    if args.include_text:
        result["text"] = extraction["text"]
        if ordered:
            result["pageTexts"] = extraction.get("pageTexts") or []
    return result


def extract_annotations_command(args: argparse.Namespace) -> Dict[str, Any]:
    source = Path(args.source).resolve()
    receipt = ensure_source_pdf(source)
    annotations = _pdf_extract_annotations(source.read_bytes())
    return {
        "ok": True,
        "source": receipt,
        "pages": annotations["pages"],
        "totals": annotations["totals"],
        "note": annotations["note"],
    }


# ── Reviewer evidence summary (round 15) ─────────────────────────────────────
# The run artifacts are machine-honest JSON, which is exactly wrong for the
# person who has to sign off: an accessibility coordinator or administrator
# needs ONE page they can open, read, and file, without a JSON viewer or a
# git checkout. summary-report folds a run's evidence (accessibility report,
# optional before-validation, optional verification report, privacy receipt)
# into a single self-contained HTML page in plain language. It ADDS nothing:
# every number is read from the stamped artifacts, and the honesty language
# (review required, no compliance claim) is carried through verbatim.

_VERDICT_PLAIN = {
    "pdf_generated_validation_passed_review_required": (
        "A tagged PDF was generated and local veraPDF validation passed every PDF/UA-1 rule. "
        "A person must still compare meaning and fidelity with the source before distribution."
    ),
    "pdf_generated_with_known_issues": (
        "A tagged PDF was generated, but veraPDF found unresolved PDF/UA rules; see the failed-rule list."
    ),
    "pdf_generated_unverified_review_required": (
        "A tagged PDF was generated but local PDF/UA validation did not complete, so its conformance is unverified."
    ),
    "html_only_review_required": (
        "The semantic accessible HTML rebuild exists, but this machine could not generate a tagged PDF "
        "(that tier needs a local Chromium renderer). The HTML, report, and receipt are the deliverables."
    ),
    "blocked": "The document type or plan could not be processed safely; see the report.",
}


def _load_json_quiet(path: Optional[Path]) -> Optional[Dict[str, Any]]:
    if not path or not path.is_file():
        return None
    try:
        loaded = json.loads(path.read_text(encoding="utf-8"))
        return loaded if isinstance(loaded, dict) else None
    except (OSError, ValueError):
        return None


def _find_one(run_dir: Path, suffix: str) -> Optional[Path]:
    matches = sorted(run_dir.glob("*" + suffix))
    return matches[0] if matches else None


def _show(value: Any) -> str:
    """Reviewer-page formatter: zeros and booleans must PRINT (esc() folds
    falsy values to empty strings, which read as missing data on a page whose
    whole job is showing '0 discrepancies' and 'no')."""
    if value is None:
        return "not recorded"
    if isinstance(value, bool):
        return "yes" if value else "no"
    return esc(value) or "0"


def _newest_by_created(paths: List[Path]) -> Optional[Dict[str, Any]]:
    """Pick the record with the latest createdAt stamp (a run directory can
    hold several generations, e.g. a v1 and a v2 report)."""
    best: Optional[Dict[str, Any]] = None
    best_stamp = ""
    for path in paths:
        loaded = _load_json_quiet(path)
        if not loaded:
            continue
        stamp = str(loaded.get("createdAt") or "")
        if best is None or stamp > best_stamp:
            best, best_stamp = loaded, stamp
    return best


def batch_summary_command(args: argparse.Namespace) -> Dict[str, Any]:
    """One scoreboard page across many runs — the pilot deliverable. Adds
    nothing: every cell is read from each run's stamped artifacts."""
    runs_dir = Path(args.runs_dir).resolve()
    if not runs_dir.is_dir():
        raise PortableError("batch-summary needs an existing directory of run directories.", 2)
    rows: List[Dict[str, Any]] = []
    for child in sorted(runs_dir.iterdir()):
        if not child.is_dir():
            continue
        reports = list(child.glob("*-accessibility-report.json")) + list(child.glob("*/*-accessibility-report.json"))
        report = _newest_by_created(reports)
        if not report:
            continue
        checks = report.get("checks") or {}
        verification = _newest_by_created(
            list(child.glob("verification-report*.json")) + list(child.glob("*/verification-report*.json"))
        )
        before = _load_json_quiet(child / "before-verapdf.json")
        ua = checks.get("pdfUaValidation") or {}
        src = checks.get("sourceTextRecall") or {}
        counts = (verification or {}).get("counts") or {}
        rows.append({
            "run": child.name,
            "document": str((report.get("source") or {}).get("basename") or child.name),
            "verdict": str(report.get("verdict") or ""),
            "beforeFailedRules": before.get("failedRuleCount") if before else None,
            "uaStatus": ua.get("status"),
            "uaCompliant": ua.get("compliant"),
            "srcRecall": src.get("recall") if src.get("status") == "completed" else None,
            "srcStatus": src.get("status"),
            "verified": counts.get("verified"),
            "items": counts.get("items"),
            "discrepancies": counts.get("discrepancies"),
            "verificationResult": (verification or {}).get("result"),
        })
    if not rows:
        raise PortableError("No run directories with accessibility reports found.", 2)

    totals = {
        "documents": len(rows),
        "uaPasses": sum(1 for r in rows if r["uaCompliant"] is True),
        "uaRuns": sum(1 for r in rows if r["uaStatus"] == "completed"),
        "verifiedItems": sum(int(r["verified"] or 0) for r in rows),
        "worksheetItems": sum(int(r["items"] or 0) for r in rows),
        "discrepancies": sum(int(r["discrepancies"] or 0) for r in rows),
        "verificationRuns": sum(1 for r in rows if r["verificationResult"]),
        "blocked": sum(1 for r in rows if r["verdict"] == "blocked"),
    }

    def _cell_recall(r: Dict[str, Any]) -> str:
        if r["srcRecall"] is None:
            return "not measurable" if r["srcStatus"] != "completed" else "n/a"
        return f"{float(r['srcRecall']) * 100:.1f}%"

    def _cell_ua(r: Dict[str, Any]) -> str:
        if r["uaStatus"] != "completed":
            return "not run"
        return "PASS" if r["uaCompliant"] else "FAIL"

    body_rows = "".join(
        "<tr><th scope=\"row\">" + esc(r["document"]) + "<br><small>" + esc(r["run"]) + "</small></th>"
        + "<td>" + (_show(r["beforeFailedRules"]) + " failed rules" if r["beforeFailedRules"] is not None else "not recorded") + "</td>"
        + "<td>" + _cell_ua(r) + "</td>"
        + "<td>" + _cell_recall(r) + "</td>"
        + "<td>" + (_show(r["verified"]) + "/" + _show(r["items"]) + " (" + _show(r["discrepancies"]) + " discrepancies)" if r["items"] is not None else "not run") + "</td>"
        + "<td>" + esc(r["verdict"]) + "</td></tr>"
        for r in rows
    )
    page = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Remediation scoreboard: {esc(args.title or runs_dir.name)}</title>
<style>
:root {{ color-scheme: light; }}
html {{ background: #f5f6f8; color: #16202b; font: 15px/1.55 Arial, Helvetica, sans-serif; }}
body {{ margin: 0 auto; max-width: 62rem; padding: 1.2rem; }}
main {{ background: #ffffff; border: 1px solid #c9d1da; border-radius: 10px; padding: 1.4rem 1.7rem; }}
h1 {{ font-size: 1.4rem; border-bottom: 3px solid #1d4ed8; padding-bottom: .35rem; }}
table {{ border-collapse: collapse; width: 100%; margin: .9rem 0; font-size: .9rem; }}
th, td {{ border: 1px solid #64748b; padding: .45rem .55rem; text-align: left; vertical-align: top; }}
thead th {{ background: #e8edf3; }}
tbody th {{ font-weight: 600; }}
tfoot td, tfoot th {{ background: #eef3ff; font-weight: 700; }}
small {{ color: #475569; font-weight: 400; }}
.limits {{ border-top: 2px solid #64748b; margin-top: 1.6rem; padding-top: .8rem; font-size: .92rem; }}
</style>
</head>
<body>
<main>
<h1>Remediation scoreboard: {esc(args.title or runs_dir.name)}</h1>
<p>Assembled {esc(utc_now())} from the stamped evidence files of {totals['documents']} run(s); nothing is added or estimated.
Per-document detail lives in each run's own evidence summary.</p>
<div style="overflow-x:auto">
<table>
<thead><tr><th scope="col">Document (run)</th><th scope="col">Original PDF/UA-1</th><th scope="col">Rebuild PDF/UA-1</th><th scope="col">Source text carried</th><th scope="col">Independent verification</th><th scope="col">Outcome</th></tr></thead>
<tbody>{body_rows}</tbody>
<tfoot><tr><th scope="row">Totals</th><td>&#8212;</td><td>{totals['uaPasses']}/{totals['uaRuns']} validated runs passed</td><td>&#8212;</td><td>{totals['verifiedItems']}/{totals['worksheetItems']} items attested; {totals['discrepancies']} open discrepancies across {totals['verificationRuns']} verified runs</td><td>{totals['blocked']} refused</td></tr></tfoot>
</table>
</div>
<div class="limits">
<p>This scoreboard never determines legal compliance. "PASS" means the rebuilt file passed every machine-checkable
PDF/UA-1 rule in a local veraPDF run; meaning, fidelity, and distribution decisions belong to a person. Refused
documents (interactive forms, signed records, legal records) are counted, not hidden.</p>
</div>
</main>
</body>
</html>
"""
    out_path = Path(args.out).resolve() if getattr(args, "out", None) else runs_dir / "scoreboard.html"
    write_text_new(out_path, page)
    return {"ok": True, "scoreboard": out_path.name, "totals": totals, "rows": len(rows)}


def summary_report_command(args: argparse.Namespace) -> Dict[str, Any]:
    run_dir = Path(args.run_dir).resolve()
    if not run_dir.is_dir():
        raise PortableError("summary-report needs an existing run directory.", 2)
    report_path = Path(args.report).resolve() if getattr(args, "report", None) else _find_one(run_dir, "-accessibility-report.json")
    report = _load_json_quiet(report_path)
    if not report:
        raise PortableError("No *-accessibility-report.json found in the run directory.", 2)
    before = _load_json_quiet(Path(args.before_validation).resolve()) if getattr(args, "before_validation", None) else _load_json_quiet(run_dir / "before-verapdf.json")
    verification = _load_json_quiet(Path(args.verification).resolve()) if getattr(args, "verification", None) else (
        _load_json_quiet(_find_one(run_dir, "verification-report-v2.json"))
        or _load_json_quiet(_find_one(run_dir, "verification-report.json"))
    )
    receipt = _load_json_quiet(_find_one(run_dir, "-privacy-receipt.json"))

    checks = report.get("checks") or {}
    source = report.get("source") or {}
    ua = checks.get("pdfUaValidation") or {}
    src_recall = checks.get("sourceTextRecall") or {}
    out_recall = checks.get("outputTextRecall") or {}
    audit = checks.get("staticHtmlAudit") or {}
    verdict = str(report.get("verdict") or "")
    doc_name = str(source.get("basename") or "document")
    created = str(report.get("createdAt") or "")

    def _pct(value: Any) -> str:
        try:
            return f"{float(value) * 100:.1f}%"
        except (TypeError, ValueError):
            return "not measured"

    rows: List[str] = []

    def row(label: str, before_val: str, after_val: str) -> None:
        rows.append(
            f"<tr><th scope=\"row\">{esc(label)}</th><td>{esc(before_val)}</td><td>{esc(after_val)}</td></tr>"
        )

    ua_part_summary = 2 if (ua.get("pdfuaPart") == 2 or "2" in str(ua.get("standard") or "")) else 1
    ua_iso_summary = "ISO 14289-2" if ua_part_summary == 2 else "ISO 14289-1"
    if before:
        before_rules = before.get("failedRules") or []
        before_checks = sum(int(rule.get("failedChecks") or 0) for rule in before_rules if isinstance(rule, dict))
        row(
            f"PDF/UA-{ua_part_summary} validation (veraPDF, {ua_iso_summary})",
            ("FAILED: " + str(before.get("failedRuleCount")) + " rules, " + str(before_checks) + " checks")
            if before.get("compliant") is False else ("PASSED" if before.get("compliant") else "not run"),
            ("PASSED: 0 failed rules" if ua.get("compliant") else ("FAILED: " + str(ua.get("failedRuleCount")) + " rules")) if ua.get("status") == "completed" else "not run on this machine",
        )
    failed_before_list = ""
    if before and before.get("failedRules"):
        items = "".join(
            "<li><strong>" + esc(rule.get("clause")) + "</strong> (" + _show(rule.get("failedChecks")) + " occurrence(s)): "
            + esc(str(rule.get("description") or "")[:220]) + "</li>"
            for rule in before.get("failedRules") if isinstance(rule, dict)
        )
        failed_before_list = (
            "<details><summary>What the original file failed (rule by rule)</summary><ul>" + items + "</ul></details>"
        )

    recall_block = (
        "<tr><th scope=\"row\">Source text carried into the rebuild</th><td>reference</td><td>"
        + esc(_pct(src_recall.get("recall")) if src_recall.get("status") == "completed" else ("not measurable: " + str(src_recall.get("status") or "scanned source")))
        + (" (" + _show(src_recall.get("missingTokens")) + " of " + _show(src_recall.get("sourceTokens")) + " words missing)" if src_recall.get("status") == "completed" else "")
        + "</td></tr>"
        + "<tr><th scope=\"row\">Rebuild text carried into the tagged PDF</th><td>&#8212;</td><td>"
        + esc(_pct(out_recall.get("recall")) if out_recall.get("status") == "completed" else "no tagged PDF on this run")
        + "</td></tr>"
    )

    if verification:
        counts = verification.get("counts") or {}
        verifier = verification.get("verifier") or {}
        result = str(verification.get("result") or "")
        verification_html = (
            "<p><strong>Result: " + esc(result or "not run") + ".</strong> "
            + _show(counts.get("verified")) + " of " + _show(counts.get("items"))
            + " checks attested by an independent reader who did not build the rebuild ("
            + _show(counts.get("discrepancies")) + " discrepancies, "
            + _show(counts.get("unreadable")) + " unreadable).</p>"
            + ("<p>Reader attestation: " + esc(verifier.get("statement")) + "</p>" if verifier.get("statement") else "")
        )
        if verification.get("discrepancies"):
            verification_html += "<ul>" + "".join(
                "<li>" + esc((item or {}).get("note")) + "</li>" for item in verification["discrepancies"]
            ) + "</ul>"
    else:
        verification_html = (
            "<p><strong>Not run.</strong> The independent second-reader check was not performed for this run; "
            "the rebuild rests on its author's self-report plus the automated evidence above.</p>"
        )

    manual = report.get("manualReview") or []
    manual_html = "<ol>" + "".join("<li>" + esc_lines(str(note)) + "</li>" for note in manual) + "</ol>" if manual else "<p>None recorded.</p>"

    receipt_html = ""
    if receipt:
        receipt_html = (
            "<ul>"
            "<li>Network policy while processing the document: <strong>" + esc(receipt.get("documentNetworkPolicy")) + "</strong>; "
            "requests blocked by the renderer: " + _show(receipt.get("documentRequestsBlockedByRenderer")) + ".</li>"
            "<li>AlloFlow service called by the scripts: " + _show(receipt.get("alloflowServiceInvokedByScripts")) + "; "
            "model API called by the scripts: " + _show(receipt.get("modelApiCalledByScripts")) + "; "
            "document text logged by the scripts: " + _show(receipt.get("documentTextLoggedByScripts")) + ".</li>"
            "<li>Scope: " + esc(receipt.get("assuranceScope")) + "</li>"
            "</ul>"
        )

    artifacts = report.get("artifacts") or {}
    artifact_list = "".join(
        "<li>" + esc(key) + ": <code>" + esc(value) + "</code></li>" for key, value in artifacts.items() if value
    )

    page = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Accessibility remediation evidence: {esc(doc_name)}</title>
<style>
:root {{ color-scheme: light; }}
html {{ background: #f5f6f8; color: #16202b; font: 15px/1.55 Arial, Helvetica, sans-serif; }}
body {{ margin: 0 auto; max-width: 52rem; padding: 1.2rem; }}
main {{ background: #ffffff; border: 1px solid #c9d1da; border-radius: 10px; padding: 1.4rem 1.7rem 1.7rem; }}
h1 {{ font-size: 1.45rem; line-height: 1.25; border-bottom: 3px solid #1d4ed8; padding-bottom: .4rem; }}
h2 {{ font-size: 1.12rem; margin-top: 1.7rem; }}
table {{ border-collapse: collapse; width: 100%; margin: .8rem 0; }}
th, td {{ border: 1px solid #64748b; padding: .5rem .6rem; text-align: left; vertical-align: top; }}
thead th {{ background: #e8edf3; }}
tbody th {{ background: #f2f5f8; font-weight: 600; width: 40%; }}
.verdict {{ border: 2px solid #1d4ed8; border-radius: 8px; background: #eef3ff; padding: .8rem 1rem; margin: 1rem 0; }}
.limits {{ border-top: 2px solid #64748b; margin-top: 2rem; padding-top: .9rem; font-size: .92rem; }}
details {{ margin: .6rem 0; }}
code {{ background: #f2f5f8; padding: 0 .25rem; }}
footer {{ margin-top: 1rem; font-size: .85rem; color: #3d4b5c; }}
@media print {{ html {{ background: #ffffff; }} main {{ border: 0; padding: 0; }} }}
</style>
</head>
<body>
<main>
<h1>Accessibility remediation evidence<br>{esc(doc_name)}</h1>
<p>Prepared {esc(created)} by the AlloFlow portable remediation workflow, engine {esc(report.get('alloflowPortableVersion') or VERSION)}.
Every figure on this page is read from the run's stamped evidence files; nothing is added or estimated.</p>

<div class="verdict"><strong>Outcome:</strong> {esc(_VERDICT_PLAIN.get(verdict, verdict or 'see report'))}</div>

<h2>Before and after</h2>
<table>
<caption>Independent, deterministic measurements (no AI judgement involved)</caption>
<thead><tr><th scope="col">Measure</th><th scope="col">Original file</th><th scope="col">Accessible rebuild</th></tr></thead>
<tbody>
{''.join(rows)}
{recall_block}
<tr><th scope="row">Structural audit of the rebuilt HTML</th><td>&#8212;</td><td>{_show(len(audit.get('errors') or []))} errors, {_show(len(audit.get('warnings') or []))} warnings ({_show((audit.get('counts') or {}).get('headings'))} headings, {_show((audit.get('counts') or {}).get('links'))} links, {_show((audit.get('counts') or {}).get('tables'))} tables, {_show((audit.get('counts') or {}).get('images'))} images)</td></tr>
</tbody>
</table>
{failed_before_list}
<p>"Words missing" counts every word of the original file's own text layer that does not appear in the rebuild; a scanned
original has no text layer, so that measure is honestly reported as not measurable rather than invented.</p>

<h2>Independent verification (second reader)</h2>
{verification_html}

<h2>Disclosures and items needing human review</h2>
{manual_html}

<h2>Privacy</h2>
{receipt_html or '<p>No privacy receipt found in this run directory.</p>'}

<h2>Files in this evidence set</h2>
<ul>{artifact_list}</ul>

<div class="limits">
<h2>What this page is not</h2>
<p>This workflow never determines legal compliance. "Validation passed" means the generated PDF passed every
machine-checkable PDF/UA-{ua_part_summary} rule in a local veraPDF run; meaning, fidelity, and the final call about distribution
belong to a person. Interactive forms, signed records, and legal records are refused by design rather than rebuilt.</p>
</div>
<footer>Generated offline by alloflow_portable.py summary-report; the page is self-contained and safe to email or file.</footer>
</main>
</body>
</html>
"""
    out_path = Path(args.out).resolve() if getattr(args, "out", None) else run_dir / (safe_stem(doc_name) + "-evidence-summary.html")
    write_text_new(out_path, page)
    return {
        "ok": True,
        "summary": out_path.name,
        "verdict": verdict,
        "usedBeforeValidation": bool(before),
        "usedVerification": bool(verification),
        "note": "Plain-language reviewer page assembled from the run's stamped evidence files only.",
    }


# ---------------------------------------------------------------------------
# Independent verification (two-model rule).
#
# The model that wrote the repair plan graded its own fidelity; these commands
# make a SECOND, fresh-context reader grade it instead. verify-init derives a
# worksheet from the plan deterministically - one attestation per source page,
# heading, table, list, and image, plus global items. The verifier (a model or
# a person who did NOT author the plan) reads the source document and the
# rebuilt HTML directly and fills every item. verify-check then enforces
# completeness and bindings, and stamps a verification report. The script
# cannot prove the verifier's independence; it records the attestation and
# refuses to stamp without it.
# ---------------------------------------------------------------------------

VERIFY_STATUSES = {"verified", "discrepancy", "unreadable"}
MIN_DISCREPANCY_NOTE = 20
MIN_VERIFIER_STATEMENT = 40


def _worksheet_items(validated: Dict[str, Any]) -> List[Dict[str, Any]]:
    items: List[Dict[str, Any]] = []

    def add(identifier: str, kind: str, instruction: str, **extra: Any) -> None:
        items.append({
            "id": identifier,
            "kind": kind,
            "instruction": instruction,
            **extra,
            "status": None,
            "note": "",
        })

    for page in range(1, validated["document"]["source_page_count"] + 1):
        add(
            f"page-{page:03d}",
            "page",
            "Read source page "
            f"{page} in full and confirm every piece of its content is represented in the "
            "rebuild (or covered by a disclosed omission in the review notes).",
            source_page=page,
        )
    counters = {"heading": 0, "table": 0, "list": 0, "image": 0, "formula": 0, "emphasis": 0, "link": 0}

    def _collect_list_runs(items_value: Any) -> List[Any]:
        groups: List[Any] = []
        for item in items_value or []:
            if isinstance(item, dict):
                if item.get("runs"):
                    groups.append(item["runs"])
                children = item.get("children")
                if isinstance(children, dict):
                    groups.extend(_collect_list_runs(children.get("items")))
        return groups

    for block in validated["blocks"]:
        kind = block.get("type")
        run_groups: List[Any] = []
        if block.get("runs"):
            run_groups.append(block["runs"])
        if block.get("item_runs"):
            run_groups.extend(block["item_runs"])
        if kind == "list":
            run_groups.extend(_collect_list_runs(block.get("items")))
        if block.get("cell_runs"):
            run_groups.extend(cell for row in block["cell_runs"] for cell in (row or []))
        if kind == "table":
            for row in block.get("rows") or []:
                for cell in row or []:
                    if isinstance(cell, dict) and cell.get("runs"):
                        run_groups.append(cell["runs"])
        all_runs = [run for group in run_groups for run in (group or [])]
        linked = [run for run in all_runs if run.get("href")]
        if linked:
            counters["link"] += 1
            add(
                f"linkrun-{counters['link']:03d}",
                "inline_link",
                "For each linked span: does the source really carry a link here (annotation or "
                "written-out URL), does the destination match, and is the link text meaningful "
                "out of context?",
                links=[{"text": run["text"][:80], "href": run["href"][:200]} for run in linked[:10]],
                source_page=block.get("source_page"),
            )
        styled = any(run.get("style") in {"emphasis", "strong"} for run in all_runs) or bool(
            block.get("runs") or block.get("item_runs") or block.get("cell_runs")
        )
        if styled:
            counters["emphasis"] += 1
            emphasised = [
                run["text"] for run in all_runs if run.get("style") in {"emphasis", "strong"}
            ]
            add(
                f"emphasis-{counters['emphasis']:03d}",
                "inline_style",
                "Check the source's character formatting for this block: are exactly these "
                "spans emphasised (and none missed), and does the emphasis type match?",
                emphasised=emphasised[:20],
                source_page=block.get("source_page"),
            )
        if kind == "heading":
            counters["heading"] += 1
            add(
                f"heading-{counters['heading']:03d}",
                "heading",
                "Confirm this heading exists in the source with this meaning and that its "
                "level reflects the document's actual hierarchy.",
                level=block["level"],
                text=block["text"],
                source_page=block["source_page"],
            )
        elif kind == "table":
            counters["table"] += 1
            add(
                f"table-{counters['table']:03d}",
                "table",
                "Compare EVERY cell of this table against the source, including header "
                "assignment and row/column order.",
                caption=block["caption"],
                columns=int(block.get("_total_cols") or len(block["columns"])),
                rows=len(block["rows"]),
                source_page=block["source_page"],
            )
        elif kind == "list":
            counters["list"] += 1
            add(
                f"list-{counters['list']:03d}",
                "list",
                "Confirm the list has exactly these items in the source's order, none "
                "dropped, merged, or invented.",
                items=len(block["items"]),
                ordered=block["ordered"],
                source_page=block["source_page"],
            )
        elif kind == "image" and not block.get("decorative"):
            counters["image"] += 1
            add(
                f"image-{counters['image']:03d}",
                "image_alt",
                "Look at the source image and judge whether this alt text is accurate and "
                "sufficient (not merely plausible).",
                alt=block.get("alt", ""),
                source_page=block["source_page"],
            )
        elif kind == "formula":
            counters["formula"] += 1
            add(
                f"formula-{counters['formula']:03d}",
                "formula",
                "Compare this mathematical formula and its spoken alt_text against the source "
                "equation for mathematical accuracy and completeness.",
                alt_text=block.get("alt_text", ""),
                has_mathml=bool(block.get("_mathml_html")),
                source_page=block["source_page"],
            )
    add(
        "global-completeness",
        "global",
        "After reading all pages: is any source content absent from the rebuild without a "
        "disclosed review note?",
    )
    add(
        "global-no-invention",
        "global",
        "Is there any content in the rebuild that does not exist in the source?",
    )
    add(
        "global-reading-order",
        "global",
        "Does the rebuild's linear order preserve or improve the source's logical reading "
        "order, with any relocation disclosed?",
    )
    add(
        "global-review-notes",
        "global",
        "Does every transformation you observed (moved content, dropped furniture, rejoined "
        "sentences) appear in the review notes, and is every note accurate?",
    )
    return items


def _verify_bindings(plan_path: Path, source_path: Path, html_path: Path) -> Dict[str, str]:
    return {
        "source_sha256": sha256_file(source_path),
        "plan_sha256": sha256_file(plan_path),
        "html_sha256": sha256_file(html_path),
    }


def _load_validated_plan(plan_path: Path) -> Dict[str, Any]:
    plan = read_plan(plan_path)
    validated = validate_plan(plan, plan_path.parent)
    if not validated["ok"]:
        raise PortableError(
            "Repair plan validation failed:\n- " + "\n- ".join(validated["errors"]), 3
        )
    return validated


def verify_init_command(args: argparse.Namespace) -> Dict[str, Any]:
    plan_path = Path(args.plan).resolve()
    source_path = Path(args.source).resolve()
    html_path = Path(args.html).resolve()
    ensure_source_document(source_path)
    if not html_path.is_file():
        raise PortableError("Rebuilt HTML not found.")
    validated = _load_validated_plan(plan_path)
    worksheet = {
        "schemaVersion": "1.0",
        "createdAt": utc_now(),
        "binding": _verify_bindings(plan_path, source_path, html_path),
        "verifier": {
            "model": "",
            "context_isolation": "",
            "read_source_directly": None,
            "statement": "",
        },
        "instructions": (
            "You are the independent verifier. You must NOT be the model instance that "
            "authored the repair plan, and you must read the source document and the rebuilt "
            "HTML directly. Fill status for every item: 'verified', 'discrepancy', or "
            "'unreadable'. Every 'discrepancy' or 'unreadable' needs a specific note "
            f"(>= {MIN_DISCREPANCY_NOTE} characters) naming what and where. Then fill the "
            "verifier block: model, context_isolation='fresh-context', "
            "read_source_directly=true, and a statement (>= "
            f"{MIN_VERIFIER_STATEMENT} characters) of what you read and how."
        ),
        "items": _worksheet_items(validated),
    }
    out_path = Path(args.out).resolve()
    if out_path.exists():
        raise PortableError("Refusing to overwrite an existing worksheet.")
    write_json_new(out_path, worksheet)
    return {
        "ok": True,
        "worksheet": out_path.name,
        "items": len(worksheet["items"]),
        "nextStep": "Have a fresh-context reader fill the worksheet, then run verify-check.",
    }


def verify_check_command(args: argparse.Namespace) -> Dict[str, Any]:
    worksheet_path = Path(args.worksheet).resolve()
    if not worksheet_path.is_file():
        raise PortableError("Worksheet not found.")
    try:
        worksheet = json.loads(worksheet_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise PortableError("Could not parse the worksheet: " + compact_error(exc)) from exc

    plan_path = Path(args.plan).resolve()
    source_path = Path(args.source).resolve()
    html_path = Path(args.html).resolve()
    problems: List[str] = []

    expected_binding = _verify_bindings(plan_path, source_path, html_path)
    actual_binding = worksheet.get("binding") or {}
    for key, value in expected_binding.items():
        if actual_binding.get(key) != value:
            problems.append(f"binding.{key} does not match the supplied file.")

    validated = _load_validated_plan(plan_path)
    expected_ids = [item["id"] for item in _worksheet_items(validated)]
    actual_items = worksheet.get("items") or []
    actual_ids = [item.get("id") for item in actual_items if isinstance(item, dict)]
    if sorted(actual_ids) != sorted(expected_ids):
        problems.append(
            "Worksheet items do not match the plan (missing, duplicated, or invented ids)."
        )

    discrepancies: List[Dict[str, Any]] = []
    unreadable: List[Dict[str, Any]] = []
    for item in actual_items:
        if not isinstance(item, dict):
            problems.append("A worksheet item is not an object.")
            continue
        status = item.get("status")
        note = str(item.get("note") or "")
        if status not in VERIFY_STATUSES:
            problems.append(f"Item {item.get('id')} has no valid status.")
            continue
        if status in {"discrepancy", "unreadable"}:
            if len(note.strip()) < MIN_DISCREPANCY_NOTE:
                problems.append(
                    f"Item {item.get('id')} is '{status}' but its note is too short to act on."
                )
            record = {"id": item.get("id"), "kind": item.get("kind"), "note": note}
            (discrepancies if status == "discrepancy" else unreadable).append(record)

    verifier = worksheet.get("verifier") or {}
    if not str(verifier.get("model") or "").strip():
        problems.append("verifier.model is empty.")
    if verifier.get("context_isolation") != "fresh-context":
        problems.append("verifier.context_isolation must be exactly 'fresh-context'.")
    if verifier.get("read_source_directly") is not True:
        problems.append("verifier.read_source_directly must be true.")
    if len(str(verifier.get("statement") or "").strip()) < MIN_VERIFIER_STATEMENT:
        problems.append("verifier.statement is missing or too short.")

    if problems:
        raise PortableError(
            "Verification worksheet is incomplete or invalid:\n- " + "\n- ".join(problems), 3
        )

    result = "verified" if not discrepancies and not unreadable else "discrepancies-found"
    report = {
        "schemaVersion": "1.0",
        "createdAt": utc_now(),
        "result": result,
        "binding": expected_binding,
        "verifier": {
            "model": verifier.get("model"),
            "context_isolation": verifier.get("context_isolation"),
            "statement": verifier.get("statement"),
        },
        "counts": {
            "items": len(actual_items),
            "verified": len(actual_items) - len(discrepancies) - len(unreadable),
            "discrepancies": len(discrepancies),
            "unreadable": len(unreadable),
        },
        "discrepancies": discrepancies,
        "unreadable": unreadable,
        "meaning": (
            "'verified' means an independent reader attested every item against the source. "
            "It does not upgrade any compliance claim, and the script cannot prove the "
            "reader's independence - it records the attestation."
        ),
    }
    if args.out:
        out_path = Path(args.out).resolve()
        if out_path.exists():
            raise PortableError("Refusing to overwrite an existing verification report.")
        write_json_new(out_path, report)
        report["reportFile"] = out_path.name
    report["ok"] = True
    return report


def lint_command(args: argparse.Namespace) -> Dict[str, Any]:
    input_path = Path(args.html).resolve()
    if not input_path.is_file():
        raise PortableError("HTML file not found.")
    if input_path.stat().st_size > MAX_PLAN_BYTES:
        raise PortableError("HTML file exceeds the 8 MiB limit.")
    result = audit_html(input_path.read_text(encoding="utf-8"))
    if args.out:
        out_path = Path(args.out).resolve()
        if out_path.exists():
            raise PortableError("Refusing to overwrite existing lint output.")
        write_json_new(out_path, result)
    return result


def validate_pdf_command(args: argparse.Namespace) -> Dict[str, Any]:
    pdf_path = Path(args.pdf).resolve()
    ensure_source_pdf(pdf_path)
    result = validate_pdf_ua(pdf_path, pdfua_part=2 if getattr(args, "pdfua_part", 1) == 2 else 1)
    result["ok"] = result.get("status") == "completed" and result.get("compliant") is True
    if args.out:
        out_path = Path(args.out).resolve()
        if out_path.exists():
            raise PortableError("Refusing to overwrite existing validation output.")
        write_json_new(out_path, result)
    return result


def source_info_command(args: argparse.Namespace) -> Dict[str, Any]:
    return ensure_source_document(Path(args.source).resolve())


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="alloflow_portable.py")
    parser.add_argument("--version", action="version", version=VERSION)
    subparsers = parser.add_subparsers(dest="command", required=True)

    cap = subparsers.add_parser("capabilities", help="Report local, independent capabilities.")
    cap.add_argument("--json", action="store_true", help="Emit JSON.")

    source_info = subparsers.add_parser(
        "source-info",
        help="Return a redacted receipt used to bind a repair plan to one PDF.",
    )
    source_info.add_argument("--source", required=True)

    remediate_parser = subparsers.add_parser("remediate", help="Build artifacts from a validated repair plan.")
    remediate_parser.add_argument("--source", required=True)
    remediate_parser.add_argument("--plan", required=True)
    remediate_parser.add_argument("--out-dir", required=True)
    remediate_parser.add_argument("--pdf", choices=("auto", "never", "required"), default="auto")
    remediate_parser.add_argument("--verapdf", choices=("auto", "never", "required"), default="auto")
    remediate_parser.add_argument("--pdfua-part", type=int, choices=(1, 2), default=1, help="PDF/UA part (1 for ISO 14289-1, 2 for ISO 14289-2).")

    lint_parser = subparsers.add_parser("lint", help="Run the deterministic HTML structural audit.")
    lint_parser.add_argument("--html", required=True)
    lint_parser.add_argument("--out")

    pdf_parser = subparsers.add_parser("validate-pdf", help="Run local veraPDF PDF/UA-1 or PDF/UA-2 validation.")
    pdf_parser.add_argument("--pdf", required=True)
    pdf_parser.add_argument("--pdfua-part", type=int, choices=(1, 2), default=1, help="PDF/UA part (1 for ISO 14289-1, 2 for ISO 14289-2).")
    pdf_parser.add_argument("--out")

    audit_parser = subparsers.add_parser(
        "audit-source",
        help="Deterministic structural before-facts for a source PDF (no rendering, no score).",
    )
    audit_parser.add_argument("--source", required=True)

    images_parser = subparsers.add_parser(
        "extract-images",
        help="Extract image XObjects from a source PDF for reuse in a repair plan.",
    )
    images_parser.add_argument("--source", required=True)
    images_parser.add_argument("--out-dir", required=True)
    images_parser.add_argument("--min-pixels", type=int, default=4096)

    office_parser = subparsers.add_parser(
        "extract-office",
        help="Extract structured text, tables, notes, links, and media metadata/images from a .docx or .pptx.",
    )
    office_parser.add_argument("--source", required=True)
    office_parser.add_argument(
        "--out-dir",
        help="Optional directory to extract embedded raster images (PNG/JPEG/GIF/WebP) for reuse in a repair plan.",
    )

    batch_parser = subparsers.add_parser(
        "batch-remediate",
        help="Remediate up to 60 (source, plan) pairs from a manifest; emits a per-file scoreboard.",
    )
    batch_parser.add_argument("--manifest", required=True)
    batch_parser.add_argument("--out-dir", required=True)
    batch_parser.add_argument("--pdf", choices=("auto", "never", "required"), default="auto")
    batch_parser.add_argument("--verapdf", choices=("auto", "never", "required"), default="auto")
    batch_parser.add_argument("--pdfua-part", type=int, choices=(1, 2), default=1, help="PDF/UA part (1 for ISO 14289-1, 2 for ISO 14289-2).")

    merge_parser = subparsers.add_parser(
        "merge-plans",
        help="Merge tranche plans authored across sessions into one validated plan (long documents).",
    )
    merge_parser.add_argument("--tranches", nargs="+", required=True)
    merge_parser.add_argument("--out", required=True)

    text_parser = subparsers.add_parser(
        "extract-text",
        help="Deterministically extract a PDF's text layer (literal strings + ToUnicode CMaps).",
    )
    text_parser.add_argument("--source", required=True)
    text_parser.add_argument("--include-text", action="store_true")
    text_parser.add_argument(
        "--ordered",
        action="store_true",
        help="Best-effort reading order (positional line grouping) instead of object order.",
    )

    annotations_parser = subparsers.add_parser(
        "extract-annotations",
        help="Deterministically list a PDF's link annotations (URI + internal GoTo) per page.",
    )
    annotations_parser.add_argument("--source", required=True)

    summary_parser = subparsers.add_parser(
        "summary-report",
        help="Fold a run's evidence files into one plain-language reviewer HTML page.",
    )
    summary_parser.add_argument("--run-dir", required=True)
    summary_parser.add_argument("--out")
    summary_parser.add_argument("--report")
    summary_parser.add_argument("--before-validation")
    summary_parser.add_argument("--verification")

    batch_summary_parser = subparsers.add_parser(
        "batch-summary",
        help="One scoreboard HTML page across a directory of run directories.",
    )
    batch_summary_parser.add_argument("--runs-dir", required=True)
    batch_summary_parser.add_argument("--out")
    batch_summary_parser.add_argument("--title")

    verify_init = subparsers.add_parser(
        "verify-init",
        help="Derive an independent-verification worksheet from a repair plan.",
    )
    verify_init.add_argument("--plan", required=True)
    verify_init.add_argument("--source", required=True)
    verify_init.add_argument("--html", required=True)
    verify_init.add_argument("--out", required=True)

    verify_check = subparsers.add_parser(
        "verify-check",
        help="Validate a filled worksheet and stamp the verification report.",
    )
    verify_check.add_argument("--worksheet", required=True)
    verify_check.add_argument("--plan", required=True)
    verify_check.add_argument("--source", required=True)
    verify_check.add_argument("--html", required=True)
    verify_check.add_argument("--out")
    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    try:
        exit_code = 0
        if args.command == "capabilities":
            result = capabilities()
        elif args.command == "source-info":
            result = source_info_command(args)
        elif args.command == "remediate":
            result = remediate(args)
        elif args.command == "lint":
            result = lint_command(args)
            if result.get("ok") is not True:
                exit_code = 7
        elif args.command == "validate-pdf":
            result = validate_pdf_command(args)
            if result.get("status") != "completed":
                exit_code = 5
            elif result.get("compliant") is not True:
                exit_code = 6
        elif args.command == "audit-source":
            result = audit_source_command(args)
        elif args.command == "extract-images":
            result = extract_images_command(args)
        elif args.command == "extract-office":
            result = extract_office_command(args)
        elif args.command == "batch-remediate":
            result = batch_remediate_command(args)
            if result.get("ok") is not True:
                exit_code = 8
        elif args.command == "merge-plans":
            result = merge_plans_command(args)
        elif args.command == "extract-text":
            result = extract_text_command(args)
        elif args.command == "extract-annotations":
            result = extract_annotations_command(args)
        elif args.command == "summary-report":
            result = summary_report_command(args)
        elif args.command == "batch-summary":
            result = batch_summary_command(args)
        elif args.command == "verify-init":
            result = verify_init_command(args)
        elif args.command == "verify-check":
            result = verify_check_command(args)
            if result.get("result") == "discrepancies-found":
                exit_code = 9
        else:
            parser.error("Unknown command.")
            return 2
        emit_json(result)
        return exit_code
    except PortableError as exc:
        emit_json({"ok": False, "error": str(exc), "code": exc.code})
        return exc.code
    except Exception as exc:  # Fail closed without printing document content.
        detail = compact_error(exc) or "no message"
        emit_json({"ok": False, "error": f"Unexpected local failure ({type(exc).__name__}): {detail}", "code": 1})
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
