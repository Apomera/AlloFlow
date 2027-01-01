"""Validate the single tagged pilot kit rendered by build_pae_pilot_pdf.cjs."""
import io
import sys

from pypdf import PdfReader


doc = PdfReader(io.BytesIO(sys.stdin.buffer.read()))
root = doc.trailer["/Root"]
if len(doc.pages) != 3 or any(tuple(page.mediabox)[2:] != (612, 792) for page in doc.pages):
    raise ValueError("Pilot kit must contain three Letter pages.")
if not str(root.get("/Lang", "")).lower().startswith("en"):
    raise ValueError("Missing English document language.")
if "/StructTreeRoot" not in root or not root["/MarkInfo"].get("/Marked"):
    raise ValueError("Missing tagged document structure.")
if not doc.outline:
    raise ValueError("Missing navigation bookmarks.")

for page, heading in zip(doc.pages, (
    "Start learning while you wait", "Can I keep learning on my own?", "Listen and point"
)):
    text = " ".join(page.extract_text().split())
    if "\ufffd" in text or heading not in text or "/StructParents" not in page:
        raise ValueError("Check print layout and tags for " + heading)


def elements(item):
    """Walk child elements only. Parent references point back up the tree."""
    if hasattr(item, "get_object"):
        item = item.get_object()
    if isinstance(item, list):
        for child in item:
            yield from elements(child)
    elif isinstance(item, dict):
        yield item
        if "/K" in item:
            yield from elements(item["/K"])


tags = list(elements(root["/StructTreeRoot"]))
if sum(t.get("/S") == "/H1" for t in tags) != 3:
    raise ValueError("Each page needs a tagged heading.")
alts = [str(t.get("/Alt", "")).strip() for t in tags if t.get("/S") == "/Figure"]
if len(alts) != 7 or not all(alts):
    raise ValueError("Each of the seven illustrations needs a single labeled figure.")
for cue in ("phone offers", "Clock showing 3:00", "Clock showing 9:00",
            "Clock showing 10:00", "Bus number 2", "Bus number 5", "Bus number 10"):
    if not any(cue in alt for alt in alts):
        raise ValueError("Missing alternative text for " + cue)
