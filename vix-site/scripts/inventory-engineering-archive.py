"""Inventory historical Markdown without copying its private body into the website.

Usage: python3 scripts/inventory-engineering-archive.py /path/to/docs
"""

from collections import Counter
from hashlib import sha256
from pathlib import Path
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv[1]).expanduser().resolve()
OUTPUT = ROOT / "content/validation/2026-12-16-engineering-archive-inventory.json"

if not SOURCE.is_dir():
    raise SystemExit(f"Archive does not exist: {SOURCE}")


def classify(relative, title, body):
    name = relative.name.lower()
    section = relative.parts[0] if len(relative.parts) > 1 else "root"
    leading = body[:2400].lower()
    if section == "diagnostics":
        if re.fullmatch(r"[a-z]\d{4}\.md", name):
            return "diagnostic catalog candidate", "retain; compare with current diagnostic reference", "historical proposal"
        return "diagnostic architecture or catalog research", "synthesize selectively; retain original", "historical research"
    if section == "standard":
        if "evolution" in relative.parts:
            return "Standard evolution process design", "synthesize VEP process; retain original", "proposal, governance unresolved"
        if name in ("print.md", "input.md", "args.md"):
            return "Standard interface draft", "synthesize with qualified interface history", "historical draft"
        if "conformance" in relative.parts:
            return "semantic conformance research", "synthesize selectively; retain original", "historical proposal"
        return "Standard semantic architecture research", "synthesize selectively; retain original", "historical proposal"
    if section == "architecture":
        return "platform architecture research", "synthesize selectively; retain original", "historical architecture"
    if section == "distribution":
        return "distribution and artifact verification research", "synthesize selectively; retain original", "historical qualification or proposal"
    if section == "registry":
        if "protocol" in name:
            return "implementation-derived Registry protocol reconstruction", "synthesize high-level design; retain protocol draft", "unfrozen protocol"
        return "Registry and package architecture audit", "synthesize high-level design; retain audit", "historical audit"
    if section == "root":
        if "CONTRACT.md" in relative.name:
            return "historical frozen Toolchain contract", "publish contextual decision analysis; retain original", "historically frozen, current applicability must be checked"
        return "Toolchain and diagnostic contract research", "synthesize selectively; retain original", "historical research"
    if "final-qualification" in name or "phase6-platform-qualification" in name:
        return "bounded implementation qualification", "publish bounded synthesis; retain private evidence", "historical qualification"
    if "research" in name or "investigation" in name:
        return "engineering research", "synthesize selectively; retain original", "historical research"
    if "report" in name or "audit" in name or "record" in name:
        return "implementation or qualification record", "synthesize selectively; retain private evidence", "historical report"
    if "roadmap" in name:
        return "internal milestone record", "retain internally; extract only coherent decisions", "historical internal plan"
    return "implementation decision record", "synthesize selectively; retain original", "historical engineering record"


def related_publication(path):
    name = path.name.lower()
    if "evolution" in path.parts:
        return "/engineering/evolution/vep-process/"
    if name in ("print.md", "vix-print-research.md", "vix-print-candidate-contract.md", "vix-print-final-qualification.md"):
        return "/engineering/research/print/"
    if name in ("input.md", "vix-input-research.md", "vix-input-candidate-qualification.md", "vix-input-final-qualification.md"):
        return "/engineering/research/input/"
    if name in ("args.md", "vix-args-research.md", "vix-args-final-qualification.md"):
        return "/engineering/research/args/"
    if name.startswith("vix_cli_contract"):
        return "/engineering/decisions/cli-language/"
    if name.startswith("vix_build_state"):
        return "/engineering/decisions/build-state/"
    if name == "vix_performance_contract_research.md":
        return "/engineering/research/development-latency/"
    if path.parts[0] == "distribution":
        return "/engineering/decisions/distribution/"
    if path.parts[0] == "registry":
        return "/engineering/research/registry-identity-and-trust/"
    if path.parts[0] == "standard":
        return "/engineering/research/standard-model/"
    if path.parts[0] == "architecture":
        return "/engineering/research/standard-model/"
    if path.parts[0] == "diagnostics" or "diagnostic" in name:
        return "/engineering/research/diagnostics/"
    if name.startswith("http-tls-") or "http" in name or "tls" in name:
        return "/engineering/qualification/tls-http/"
    if "native" in name or "engine" in name or "toolchain" in name:
        return "/engineering/evolution/native-build-engine/"
    return None


records = []
for path in sorted(SOURCE.rglob("*.md")):
    body = path.read_text(encoding="utf-8", errors="replace")
    relative = path.relative_to(SOURCE)
    title = next((line[2:].strip() for line in body.splitlines() if line.startswith("# ")), path.stem)
    purpose, disposition, status = classify(relative, title, body)
    related_route = related_publication(relative)
    headings = [line[3:].strip() for line in body.splitlines() if line.startswith("## ")]
    opening = body[:4000]
    explicit_date = re.search(r"(?im)^(?:\*\*)?(?:audit date|date|published|baseline date)(?:\*\*)?\s*:\s*(20\d\d-\d\d-\d\d)", opening)
    filename_date = re.search(r"20\d\d-\d\d-\d\d", relative.name)
    revision = re.search(r"\b[0-9a-f]{40}\b", opening)
    marker = re.search(r"(?im)^(?:\*\*)?status(?:\*\*)?\s*:\s*([^\n]+)", opening)
    records.append({
        "archive_path": relative.as_posix(),
        "sha256": sha256(body.encode("utf-8")).hexdigest(),
        "bytes": path.stat().st_size,
        "title": title,
        "original_purpose": purpose,
        "source_date": explicit_date.group(1) if explicit_date else filename_date.group(0) if filename_date else None,
        "date_basis": "explicit field" if explicit_date else "filename" if filename_date else "not established",
        "first_mentioned_revision": revision.group(0) if revision else None,
        "status_line": marker.group(1).strip(" *") if marker else None,
        "historical_status": status,
        "current_applicability": "Requires verification against the audited current source and installed CLI before any public guarantee.",
        "publication_disposition": disposition,
        "published_route": None,
        "editorial_destination": related_route or "Retained outside the public website; no substantive publication assigned",
        "destination_role": "Related public synthesis; original remains private" if related_route else "Internal historical evidence only",
        "current_diagnostic_reference": f"/docs/diagnostics/{relative.stem}/" if relative.parts[0] == "diagnostics" and re.fullmatch(r"[A-Z]\d{4}", relative.stem) else None,
        "relationship_group": relative.stem.split("-")[0] if relative.parts[0] == "engineering" else relative.parts[0],
        "headings_reviewed": headings[:12],
        "section_count": len(headings),
        "private_or_test_material": bool(re.search(r"/home/|\.vix/|private|credential|token|localhost|127\.0\.0\.1|internal", body, re.I)),
        "review_basis": "Full file scanned for structure, status, revisions, and sensitive markers; subject-specific editorial decisions require source comparison.",
    })

counts = dict(Counter(item["archive_path"].split("/")[0] if "/" in item["archive_path"] else "root" for item in records))
expected = {"root": 6, "architecture": 8, "diagnostics": 41, "distribution": 4, "engineering": 47, "registry": 2, "standard": 27}
if counts != expected or len(records) != 135:
    raise SystemExit(f"Unexpected archive inventory: {counts} ({len(records)} files)")
OUTPUT.write_text(json.dumps({"version": 1, "source": "historical Markdown archive", "counts": counts,
                              "documents": records}, indent=2, ensure_ascii=False) + "\n")
print(f"Inventoried {len(records)} historical documents: {counts}")
