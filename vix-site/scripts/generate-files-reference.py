#!/usr/bin/env python3
"""Extract the pinned Files public declarations into navigable reference pages.

The descriptions come from the reviewed public-header documentation. This tool
never edits the implementation and is only run when updating the source snapshot.
"""

import json
import hashlib
import html
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
SOURCE = Path(os.environ.get("VIX_FILES_SOURCE_ROOT", SITE.parent.parent / "vix")).resolve()
HEADERS = SOURCE / "domains/files/include/vix/files"
OUTPUT = SITE / "src/content/docs/reference/files"
INVENTORY = SITE / "content/files-api-inventory.json"
REVISION = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=SOURCE, text=True).strip()
if (SOURCE / "domains/files/src/FilesPosix.cpp").exists() is False:
    raise SystemExit(f"Files source is unavailable: {SOURCE}")
HEADER_NAMES = ["Files", "Path", "File", "Options", "Errors", "FileInfo", "DirectoryIterator"]
ROUTE = "/docs/reference/files/"
CONCEPT = "/docs/domains/files/"
BASELINE = (SITE / "content/archive/files-api-reference-baseline.md").read_text(encoding="utf8")
OLD_FUNCTIONS = {}
for match in re.finditer(r"^#### `(\w+)\(\)`\s*$", BASELINE, re.M):
    end = re.search(r"^#{2,4} ", BASELINE[match.end():], re.M)
    chunk = BASELINE[match.end():match.end() + end.start() if end else len(BASELINE)]
    OLD_FUNCTIONS[match.group(1)] = re.sub(r"```cpp[\s\S]*?```", "", chunk).strip()
OLD_FUNCTIONS.update({
    "copy_file": "Copies regular-file contents using an operation-owned staging file. Vix 3.0.1 rejects source and destination aliases and preserves a pre-existing destination when transfer fails. It does not guarantee a stable source snapshot, general path containment or crash durability.",
    "remove_tree": "Recursively removes the selected tree. Vix 3.0.1 POSIX traversal does not descend through symbolic links or cross filesystem boundaries. An error can leave part of the tree removed.",
    "open": "Opens a regular file according to the requested policy and returns an owning File. On supported POSIX hosts, Vix 3.0.1 requests close-on-exec and nonblocking opening before checking the object type. Other native I/O may still block.",
})
TYPE_CONTEXT = {
    "Path": "paths", "File": "resource-ownership", "FileInfo": "metadata",
    "DirectoryEntry": "directories", "DirectoryIterator": "directories",
    "OpenOptions": "opening-files", "ReadLimit": "reading-files",
    "WriteOptions": "writing-files", "CopyOptions": "copying-and-renaming",
    "RenameOptions": "copying-and-renaming", "RemoveTreeOptions": "removing",
}
FUNCTION_CONTEXT = {
    "open": "opening-files", "read_all": "reading-files", "read_utf8": "reading-files",
    "write_all": "writing-files", "write_utf8": "writing-files", "info": "metadata",
    "exists": "metadata", "create_directory": "directories", "create_directories": "directories",
    "iterate": "directories", "copy_file": "copying-and-renaming",
    "rename_replace": "copying-and-renaming", "remove_file": "removing",
    "remove_directory": "removing", "remove_tree": "removing",
}
SPECIAL = {
    "copy_file": "Vix 3.0.1 compares source and destination file identity and rejects aliases before copying. It writes to a staging file in the destination directory and publishes the copy only after transfer and close succeed. A failed transfer leaves a pre-existing destination in place. Concurrent namespace changes, crash durability, source snapshots, and general filesystem transactions are not guaranteed.",
    "remove_tree": "On POSIX, Vix 3.0.1 traverses relative to open directory descriptors, does not descend through symbolic links, rejects filesystem crossings, and limits depth. An error can still leave part of a tree removed. This operation is not a general filesystem sandbox.",
    "read_utf8": "The implementation first accumulates bytes in a vector, then constructs a separate string before UTF-8 validation. Peak live storage can therefore exceed twice the file size, apart from vector capacity and other allocations.",
    "open": "Opening a write-capable file rejects a final symbolic link. Read-only opening may follow one. The opened object must be a regular file. Where supported, POSIX opens use close-on-exec and nonblocking flags so FIFO and device opens can be rejected after inspection without waiting for a peer. This does not provide a deadline for ordinary filesystem I/O.",
}
# The published 3.0.1 implementation supersedes a few header comments that
# still describe the 3.0.0 copy algorithm. Keep the inventory and regenerated
# reference prose aligned without changing the pinned public declarations.
DESCRIPTION_OVERRIDES = {
    "vix::files::copy_file": "Copies regular-file contents through an operation-owned staging file. Vix 3.0.1 rejects source aliases and preserves a pre-existing destination when transfer fails. Concurrent namespace changes and crash durability remain outside the contract.",
    "vix::files::CopyOptions": "Configures destination handling for copy_file(). This value does not perform filesystem work. In Vix 3.0.1, a failed staging transfer preserves a pre-existing destination; publication and concurrent namespace changes still require inspection.",
    "vix::files::CopyOptions::replace_existing": "Returns a policy requiring an existing destination. copy_file() stages replacement bytes before publishing them; a failed transfer preserves the existing destination. This policy does not guarantee crash durability or isolation from concurrent path changes.",
    "vix::files::errors::copy_failed": "A file copy failed. Vix 3.0.1 preserves a pre-existing destination on transfer failure, but publication and cleanup failures still require inspection. A more specific error identity may be returned instead.",
}
HISTORY_DATA = json.loads((SITE / "content/files-version-history.json").read_text(encoding="utf8"))
STATUS_DATA = json.loads((SITE / "content/statuses.json").read_text(encoding="utf8"))
if HISTORY_DATA.get("version") != 1 or STATUS_DATA.get("version") != 1:
    raise SystemExit("Unsupported version-history or status vocabulary format")
VERSION_HISTORY = HISTORY_DATA["operations"]
STATUSES = {entry["id"]: entry for entry in STATUS_DATA["statuses"]}
if len(STATUSES) != len(STATUS_DATA["statuses"]):
    raise SystemExit("Duplicate status identity")
for entry in STATUSES.values():
    if (not re.fullmatch(r"[a-z]+(?:-[a-z]+)*", entry["id"]) or
        entry["category"] not in {"behavior", "qualification", "capability"} or
        entry["tone"] not in {"positive", "caution", "info", "neutral", "unavailable"} or
        not re.fullmatch(r"[A-Za-z ]+", entry["label"])):
        raise SystemExit("Invalid status vocabulary entry")

def render_version_history(name):
    if not re.fullmatch(r"[a-z_]+", name):
        raise ValueError(f"Invalid version-history operation: {name}")
    rows = VERSION_HISTORY[name]
    if not rows:
        raise ValueError(f"Empty version history: {name}")
    cells = []
    previous = (0, 0, 0)
    has_severity = any("severity" in row for row in rows)
    for row in rows:
        required = {"release", "scope", "status", "behavior", "limitations"}
        if not required.issubset(row) or not set(row).issubset(required | {"severity"}):
            raise ValueError(f"Invalid version-history row: {name}")
        match = re.fullmatch(r"(\d+)\.(\d+)\.(\d+)", row["release"])
        if not match or tuple(map(int, match.groups())) < previous:
            raise ValueError(f"Unordered version history: {name}")
        previous = tuple(map(int, match.groups()))
        status = STATUSES.get(row["status"])
        if not status or status["category"] != "behavior":
            raise ValueError(f"Invalid behavior status: {name}")
        if any(not isinstance(row[key], str) or not row[key].strip() for key in required):
            raise ValueError(f"Empty version-history field: {name}")
        severity = row.get("severity")
        if severity is not None and (not isinstance(severity, dict) or set(severity) != {"label", "evidence"} or
                                     not isinstance(severity["label"], str) or not severity["label"].strip() or
                                     not isinstance(severity["evidence"], str) or
                                     not re.fullmatch(r"/(?:docs|engineering)/[a-z0-9/-]+/", severity["evidence"])):
            raise ValueError(f"Severity needs a published assessment: {name}")
        label = html.escape(status["label"])
        tone = status["tone"]
        badge = f'<span class="technical-status technical-status--{row["status"]} technical-status-tone-{tone}">{label}</span>'
        values = [
            html.escape(row["release"]), html.escape(row["scope"]), badge,
            html.escape(row["behavior"]), html.escape(row["limitations"])]
        if has_severity:
            values.append((html.escape(severity["label"]) +
                           f' <a href="{html.escape(severity["evidence"])}">Assessment</a>')
                          if severity else "Not assessed")
        cells.append("<tr>" + "".join(f"<td>{value}</td>" for value in values) + "</tr>")
    return ("## Version history\n\n"
            "<p class=\"technical-scroll-hint\">Scroll horizontally to see every column.</p>\n"
            f"<div class=\"technical-table-scroll\" role=\"region\" aria-label=\"{html.escape(name)} version history\" tabindex=\"0\">"
            "<table class=\"technical-table version-history-table\"><thead><tr>"
            "<th scope=\"col\">Version</th><th scope=\"col\">Applies to</th>"
            "<th scope=\"col\"><a href=\"/docs/statuses/#behavior-status\">Status</a></th>"
            "<th scope=\"col\">Observable behavior</th><th scope=\"col\">Remaining limits</th>" +
            ("<th scope=\"col\">Severity</th>" if has_severity else "") +
            "</tr></thead><tbody>" + "".join(cells) + "</tbody></table></div>")

if sys.argv[1:] == ["--history-only"]:
    inventory = json.loads(INVENTORY.read_text(encoding="utf8"))
    if REVISION != inventory["sourceRevision"]:
        raise SystemExit("History update requires the inventory's pinned source revision")
    updates = []
    for name in VERSION_HISTORY:
        path = OUTPUT / "functions" / name / "index.md"
        source = path.read_text(encoding="utf8")
        updated, count = re.subn(r"## Version history\n[\s\S]*?(?=\n## Source code)",
                                 lambda _: render_version_history(name) + "\n", source)
        if count != 1:
            raise SystemExit(f"Missing version-history section: {path}")
        updates.append((path, updated))
    for path, updated in updates:
        path.write_text(updated, encoding="utf8")
    print(f"Updated {len(VERSION_HISTORY)} Files version-history tables")
    sys.exit(0)
if sys.argv[1:] in (["--refresh-descriptions"], ["--check-descriptions"]):
    inventory = json.loads(INVENTORY.read_text(encoding="utf8"))
    if REVISION != inventory["sourceRevision"]:
        raise SystemExit("Description review requires the inventory's pinned source revision")
    found = set()
    for item in inventory["symbols"]:
        name = item["qualifiedName"]
        if name in DESCRIPTION_OVERRIDES:
            item["description"] = DESCRIPTION_OVERRIDES[name]
            found.add(name)
    if found != set(DESCRIPTION_OVERRIDES):
        raise SystemExit(f"Missing reviewed Files identities: {set(DESCRIPTION_OVERRIDES) - found}")
    rendered = json.dumps(inventory, indent=2, ensure_ascii=False) + "\n"
    if sys.argv[1:] == ["--check-descriptions"]:
        if INVENTORY.read_text(encoding="utf8") != rendered:
            raise SystemExit("Files inventory descriptions differ from reviewed source")
    else:
        INVENTORY.write_text(rendered, encoding="utf8")
    print("Checked reviewed Files descriptions" if sys.argv[1:] == ["--check-descriptions"] else "Updated reviewed Files descriptions")
    sys.exit(0)
if sys.argv[1:]:
    raise SystemExit("Usage: generate-files-reference.py [--history-only|--refresh-descriptions|--check-descriptions]")
if OUTPUT.exists():
    shutil.rmtree(OUTPUT)
OPEN_POLICY_DESCRIPTIONS = {
    "existing": "Returns a policy for opening an existing file with the requested `FileAccess`, without creating or truncating it. Applying the policy through `open()` fails when the file is missing.",
    "open_or_create": "Returns a policy for opening a file with the requested `FileAccess`, creating it if missing. Applying the policy through `open()` preserves the contents of an existing file.",
    "create_new": "Returns a policy for creating a file with the requested `FileAccess` only when its name is absent. Applying the policy through `open()` fails when the file already exists.",
    "truncate_existing": "Returns a write-only policy for opening and truncating an existing file. Applying the policy through `open()` fails when the file is missing; successful opening discards its previous contents.",
    "create_or_truncate": "Returns a write-only policy for creating a file or truncating an existing one. Applying the policy through `open()` discards the previous contents of an existing file.",
    "append_existing": "Returns a write-only policy for opening an existing file for appending. Applying the policy through `open()` fails when the file is missing; writes go to the end of the file.",
    "append_or_create": "Returns a write-only policy for opening a file for appending, creating it if missing. Applying the policy through `open()` preserves existing contents and directs writes to the end.",
}
ERROR_USE = {
    "not_found": "A path lookup or an existing-only policy may report this identity. Treat it as optional absence only when the calling operation permits that recovery.",
    "already_exists": "Exclusive creation can report this identity. Choose another name or handle the existing entry according to application policy; a preliminary existence check cannot reserve it.",
    "permission_denied": "Native opening, traversal, metadata and mutation may report this identity. Recheck the application's authority and the target's permissions rather than treating it as absence.",
    "invalid_path": "Path conversion or a provider may reject the supplied path. Validate the path and target rules before retrying.",
    "path_not_utf8": "Native path conversion or directory enumeration may report this identity when a name cannot be represented as UTF-8. Keep a native `Path` when possible; diagnostic `display()` text is not a round-trip form.",
    "symlink_not_allowed": "Opening for writing, directory iteration or copying to a final link can report this identity. Resolve the application's path policy before retrying; a preliminary check does not prevent namespace races.",
    "not_a_file": "Opening or copying a source that is not a regular file may report this identity. Select a regular file or a different operation.",
    "not_a_directory": "Directory traversal, directory creation or native path resolution may report this identity. Inspect the required path components before retrying.",
    "invalid_offset": "`File::seek()` can report this identity for a rejected position. Check offset arithmetic and native range; keep the old position assumption only after checking the result.",
    "size_limit_exceeded": "`read_all()` and `read_utf8()` report this identity after accepted content would exceed `ReadLimit`. Increase the application limit deliberately or process bytes progressively.",
    "invalid_utf8": "`read_utf8()` reports this for invalid file content; `write_utf8()` rejects invalid supplied text before opening the destination. Use byte I/O when text interpretation is inappropriate.",
    "read_failed": "A read may fail after earlier successful transfers. Retain application progress and decide whether retrying is appropriate.",
    "write_failed": "A write may fail after earlier bytes changed the destination. Inspect or discard the partial destination according to application policy.",
    "close_failed": "Explicit closure can report a native error after the wrapper has released ownership. The same `File` cannot retry closing the descriptor.",
    "flush_failed": "`File::flush()` can report failure of a native synchronization request. Durability is not established; the file remains open for the caller to close.",
    "create_failed": "A directory creation can fail after other parents were created. Inspect the hierarchy before retrying or cleaning up.",
    "remove_failed": "A removal can fail after other entries were removed. Inspect remaining entries; no rollback or secure erasure is provided.",
    "rename_failed": "A native rename can fail without a portable atomicity guarantee. Inspect both names before deciding whether to retry.",
    "copy_failed": "A copy can fail during source inspection, transfer, or publication. Vix 3.0.1 stages copied bytes before publication and preserves a pre-existing destination on transfer failure. Inspect publication and cleanup errors before recovery.",
    "cleanup_failed": "`copy_file()` can report this if removal of its staging file fails after a copy error. The earlier error is retained as the cause; inspect the staging directory before recovery.",
    "not_same_filesystem": "`rename_replace()` requires one filesystem. A copy followed by removal is a different, non-atomic workflow with distinct failure effects.",
    "resource_exhausted": "Native handle or descriptor exhaustion may prevent opening or traversal. Release owned resources and apply an application-defined concurrency limit.",
    "no_space": "A write or creation may have partial effects before storage exhaustion is reported. Free capacity and inspect the destination before retrying.",
    "read_only_filesystem": "A modification was refused by a read-only filesystem. Select writable storage or change the deployment configuration.",
    "name_too_long": "A path component or complete path exceeded a native limit. Choose a shorter name; limits depend on platform and filesystem.",
    "quota_exhausted": "A storage quota prevented completion. A partially written destination can remain; inspect it before retrying after quota changes.",
    "interrupted": "A native operation was interrupted. Files does not automatically retry POSIX reads or writes; decide at the individual operation boundary whether retrying is safe.",
    "device_failure": "A native device I/O error may leave partial effects or uncertain storage state. Treat the affected data and device as suspect.",
    "io_failure": "A native failure without a more specific mapping may use this identity. Keep a general failure path rather than assuming a single native cause.",
}


def clean_comment(raw):
    text = re.sub(r"^\s*\* ?", "", raw, flags=re.M)
    text = re.sub(r"@code\{\.cpp\}[\s\S]*?@endcode", "", text)
    text = re.sub(r"^@see.*$", "", text, flags=re.M)
    text = re.sub(r"^Code: \d+\.$", "", text, flags=re.M)
    text = re.sub(r"^@(brief|details|note|warning|pre|return)\s*", "", text, flags=re.M)
    text = re.sub(r"^@param (\w+)\s*", r"`\1`: ", text, flags=re.M)
    text = re.sub(r"^@par Example$", "", text, flags=re.M)
    text = re.sub(r"^@par (.*)$", r"**\1.**", text, flags=re.M)
    text = re.sub(r"^\s*-\s+", "\n- ", text, flags=re.M)
    blocks = [re.sub(r"\s+", " ", block).strip() for block in re.split(r"\n\s*\n", text)]
    return "\n\n".join(block for block in blocks if block).replace(". - ", ".\n\n- ")


def preceding_raw_comment(source, offset):
    prior = source[:offset].rstrip()
    if not prior.endswith("*/"):
        return ""
    start = prior.rfind("/**")
    if start < 0:
        return ""
    return prior[start + 3:-2]


def preceding_comment(source, offset):
    return clean_comment(preceding_raw_comment(source, offset))


def function_contract(raw):
    lines = [re.sub(r"^\s*\* ?", "", line).strip() for line in raw.splitlines()]
    parameters = []
    returns = ""
    for index, line in enumerate(lines):
        if line.startswith("@param "):
            match = re.match(r"@param (\w+)\s*(.*)", line)
            if match:
                detail = match.group(2)
                cursor = index + 1
                while cursor < len(lines) and lines[cursor] and not lines[cursor].startswith("@"):
                    detail += " " + lines[cursor]
                    cursor += 1
                parameters.append((match.group(1), detail.strip()))
        if line.startswith("@return "):
            returns = line[len("@return "):]
            cursor = index + 1
            while cursor < len(lines) and lines[cursor] and not lines[cursor].startswith("@"):
                returns += " " + lines[cursor]
                cursor += 1
    return parameters, returns.strip()


def source_link(header, line):
    return f"https://github.com/vixcpp/vix/blob/{REVISION}/domains/files/include/vix/files/{header}.hpp#L{line}"


PROVIDERS = {}
for provider in ("FilesCommon", "FilesPosix", "FilesWindows"):
    lines = (SOURCE / f"domains/files/src/{provider}.cpp").read_text(encoding="utf8").splitlines()
    PROVIDERS[provider] = lines


def implementation_links(item):
    name = item["qualifiedName"]
    if item["kind"] not in ("function", "method", "constructor", "destructor"):
        return ""
    symbol = name.split("::")[-1]
    parent = item["parent"].split("::")[-1]
    match_text = f"{parent}::{symbol}(" if item["kind"] != "function" else f"{symbol}("
    links = []
    for provider, lines in PROVIDERS.items():
        for number, raw in enumerate(lines, 1):
            is_definition = (re.search(rf"^\s*[^/]*\b{re.escape(match_text)}", raw) if item["kind"] in ("constructor", "destructor")
                             else re.search(rf"^\s*(?:Result<.*>|bool|std::\w+|Path|File|DirectoryIterator|void|[A-Za-z]+)\s+{re.escape(match_text)}", raw))
            if is_definition:
                url = f"https://github.com/vixcpp/vix/blob/{REVISION}/domains/files/src/{provider}.cpp#L{number}"
                links.append(f"[{provider.replace('Files', '')} implementation]({url})")
                break
    return " · ".join(links)


def write_page(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    if "\nDeclared in `" in content:
        content = reference_footer(content)
    path.write_text(content.rstrip() + "\n", encoding="utf8")


def reference_footer(content):
    """Keep generated source and related links at the end of a symbol page."""
    source = []
    related = []
    lines = []
    for line in content.splitlines():
        if line.startswith("Declared in `<"):
            declaration, *links = line.split(" · ")
            lines.append(declaration)
            for index, link in enumerate(links):
                match = re.fullmatch(r"\[([^]]+)\]\((https://[^)]+)\)", link)
                if not match:
                    raise ValueError(f"Invalid generated source link: {link}")
                label, url = match.groups()
                filename = url.split("#", 1)[0].rsplit("/", 1)[-1]
                source.append(f"- [{filename}: {'Declaration' if index == 0 else label}]({url})")
        elif line.startswith("See [") and line.endswith(" for usage and failure behavior."):
            related.append("- " + line[4:].removesuffix(" for usage and failure behavior."))
        elif line.startswith("Related types: "):
            related.extend("- " + link for link in re.findall(r"\[[^]]+\]\([^)]+\)", line))
        elif line.startswith("Native mapping in this revision: "):
            for label, url in re.findall(r"\[([^]]+)\]\((https://[^)]+)\)", line):
                filename = url.split("#", 1)[0].rsplit("/", 1)[-1]
                source.append(f"- [{filename}: {label}]({url})")
            lines.append("Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.")
        else:
            lines.append(line)
    related.insert(0, "- [Files API reference](/docs/reference/files/)")
    return "\n".join(lines).rstrip() + "\n\n## Source code\n\n" + "\n".join(source) + "\n\n## Related documentation\n\n" + "\n".join(related)


def record(kind, name, header, declaration, line, route, description, parent=None, code=None):
    description = DESCRIPTION_OVERRIDES.get(name, description)
    return {
        "qualifiedName": name, "kind": kind, "header": f"vix/files/{header}.hpp",
        "declaration": declaration, "parent": parent or "vix::files",
        "route": route, "sourceRevision": REVISION,
        "sourceLocation": f"domains/files/include/vix/files/{header}.hpp:{line}",
        "description": description, "documentationStatus": "documented",
        "exampleCoverage": [], "validationStatus": "source-inspected",
    } | ({"code": code} if code is not None else {})


def page(item, context=None, extra=""):
    name = item["qualifiedName"]
    title = name.split("::")[-1]
    parent = item["parent"]
    line = int(item["sourceLocation"].rsplit(":", 1)[1])
    header = item["header"].split("/")[-1][:-4]
    crumbs = ["[API Reference](/docs/reference/)", "[Files](/docs/reference/files/)"]
    if item["kind"] == "function":
        crumbs.append(f"[Functions]({ROUTE}functions/)")
    elif item["kind"] == "error":
        crumbs.append(f"[Errors]({ROUTE}errors/)")
    elif item["kind"] == "enum":
        crumbs.append(f"[Enumerations]({ROUTE}enums/)")
    if item["route"].startswith(f"{ROUTE}types/"):
        slug = item["route"].split("/")[5]
        p = next((value for value in TYPE_CONTEXT if value.lower() == slug), slug)
        crumbs.append(f"[{p}]({ROUTE}types/{p.lower()}/)")
    implementation = implementation_links(item)
    source_nav = f"Declared in `<{item['header']}>` · [Source]({source_link(header, line)})"
    if implementation:
        source_nav += f" · {implementation}"
    description = OLD_FUNCTIONS.get(title, item["description"]) if item["kind"] == "function" else item["description"]
    body = [f"# {name}", "", " / ".join(crumbs), "", source_nav, "", "```cpp", item["declaration"], "```", "", description or f"The header declares `{name}` with the signature shown above."]
    if extra:
        body += ["", extra]
    if item["kind"] == "function" and title in VERSION_HISTORY:
        body += ["", render_version_history(title)]
    if item["kind"] == "function" and item.get("parameters"):
        body += ["", "## Parameters", "", *[f"- `{parameter}`: {meaning}" for parameter, meaning in item["parameters"]]]
    if item["kind"] == "function" and item.get("returns"):
        body += ["", "## Return", "", item["returns"]]
    if context:
        body += ["", f"See [{context.replace('-', ' ').capitalize()}]({CONCEPT}{context}/) for usage and failure behavior."]
    if item["kind"] == "error":
        body += ["", f"Domain: `vix.files`. Code: `{item['code']}`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation."]
        identity = title
        body += ["", ERROR_USE[identity]]
        mappings = []
        for provider in ("FilesPosix", "FilesWindows"):
            for number, raw in enumerate(PROVIDERS[provider][:110], 1):
                if f"identity = errors::{identity};" in raw:
                    url = f"https://github.com/vixcpp/vix/blob/{REVISION}/domains/files/src/{provider}.cpp#L{number}"
                    mappings.append(f"[{provider.replace('Files', '')} translation]({url})")
        if mappings:
            body += ["", "Native mapping in this revision: " + ", ".join(mappings) + ". Other native failures can use an operation-specific fallback identity."]
    if item["kind"] == "factory" and not parent.endswith("ReadLimit") and not parent.endswith("Path"):
        target = "open" if parent.endswith("OpenOptions") else "copy_file" if parent.endswith("CopyOptions") else "remove_tree" if parent.endswith("RemoveTreeOptions") else "rename_replace" if parent.endswith("RenameOptions") else "write_all"
        body += ["", f"This function constructs a policy. It does not access the filesystem. The policy is applied by [`{target}()`]({ROUTE}functions/{target}/)."]
    related = []
    for type_name in TYPE_CONTEXT:
        if re.search(rf"\b{type_name}\b", item["declaration"]) and f"vix::files::{type_name}" != name:
            related.append(f"[`{type_name}`]({ROUTE}types/{type_name.lower()}/)")
    for enum_name in ("FileAccess", "OpenDisposition", "SeekOrigin", "DestinationPolicy", "MissingPathPolicy", "FileType", "DirectoryEntryTypeHint"):
        if re.search(rf"\b{enum_name}\b", item["declaration"]) and f"vix::files::{enum_name}" != name:
            related.append(f"[`{enum_name}`]({ROUTE}enums/{enum_name.lower()}/)")
    if "vix::Result" in item["declaration"]:
        related.append("[`vix::Result`](/docs/standard/results-errors/)")
    if "vix::WallInstant" in item["declaration"]:
        related.append("[`vix::WallInstant`](/docs/standard/time/)")
    if related:
        body += ["", "Related types: " + ", ".join(related) + "."]
    return "\n".join(body)


items = []
for header in HEADER_NAMES:
    source = (HEADERS / f"{header}.hpp").read_text(encoding="utf8")
    lines = source.splitlines()
    type_ranges = []
    for match in re.finditer(r"^  class (\w+)\s*$", source, re.M):
        name = match.group(1)
        if name not in TYPE_CONTEXT:
            continue
        line = source.count("\n", 0, match.start()) + 1
        start = source.find("{", match.end())
        depth = 1
        end = start + 1
        while depth and end < len(source):
            depth += (source[end] == "{") - (source[end] == "}")
            end += 1
        end_line = source.count("\n", 0, end) + 1
        type_ranges.append((name, line, end_line))
        description = preceding_comment(source, match.start())
        item = record("type", f"vix::files::{name}", header, f"class {name};", line, f"{ROUTE}types/{name.lower()}/", description)
        items.append(item)

    for match in re.finditer(r"^  enum class (\w+)\s*\{([\s\S]*?)^  \};", source, re.M):
        name = match.group(1)
        line = source.count("\n", 0, match.start()) + 1
        values = []
        for offset, raw in enumerate(match.group(2).splitlines(), 1):
            value = re.match(r"\s*(\w+)\s*[,}]?\s*(?:///<\s*(.*))?", raw)
            if value and not raw.strip().startswith("//"):
                values.append((value.group(1), value.group(2) or "", line + offset))
        declaration = source[match.start():match.end()].strip()
        desc = preceding_comment(source, match.start())
        route = f"{ROUTE}enums/{name.lower()}/"
        item = record("enum", f"vix::files::{name}", header, declaration, line, route, desc)
        items.append(item)
        value_lines = [f"- <a id=\"{v}\"></a>`{name}::{v}`: {d or 'See the enum contract above.'} [Source]({source_link(header, value_line)})" for v, d, value_line in values]
        write_page(OUTPUT / "enums" / name.lower() / "index.md", page(item) + "\n\n## Values\n\n" + "\n".join(value_lines))
        for value, value_desc, value_line in values:
            items.append(record("enumerator", f"vix::files::{name}::{value}", header, value, value_line, route + f"#{value}", value_desc, f"vix::files::{name}"))

    for lineno, raw in enumerate(lines, 1):
        if raw.startswith("  inline constexpr auto ") and header == "Errors":
            match = re.match(r"  inline constexpr auto (\w+) = ErrorIdentity::define<\"vix.files\">\((\d+)\);", raw)
            if not match:
                continue
            name, code = match.group(1), int(match.group(2))
            offset = sum(len(x) + 1 for x in lines[:lineno - 1])
            desc = preceding_comment(source, offset)
            item = record("error", f"vix::files::errors::{name}", header, raw.strip(), lineno, f"{ROUTE}errors/{name}/", desc, "vix::files::errors", code)
            items.append(item)
            write_page(OUTPUT / "errors" / name / "index.md", page(item))

    if header == "Files":
        for match in re.finditer(r"^  \[\[nodiscard\]\] vix::Result<[\s\S]*?\)\s*(?:;|\{)", source, re.M):
            decl = match.group().strip()
            if not decl.endswith(";"):
                continue
            name_match = re.search(r"\b(\w+)\s*\(", decl)
            if not name_match or name_match.group(1) not in FUNCTION_CONTEXT:
                continue
            name = name_match.group(1)
            line = source.count("\n", 0, match.start()) + 1
            desc = preceding_comment(source, match.start())
            item = record("function", f"vix::files::{name}", header, decl, line, f"{ROUTE}functions/{name}/", desc)
            item["parameters"], item["returns"] = function_contract(preceding_raw_comment(source, match.start()))
            items.append(item)
            write_page(OUTPUT / "functions" / name / "index.md", page(item, FUNCTION_CONTEXT[name], SPECIAL.get(name, "")))

    for type_name, first, last in type_ranges:
        public = False
        member_items = []
        lineno = first + 1
        while lineno < last:
            raw = lines[lineno - 1]
            if raw.strip() == "public:":
                public = True
            elif raw.strip() == "private:":
                public = False
            if not public or not raw.startswith("    ") or raw.startswith("      ") or raw.lstrip().startswith("*"):
                lineno += 1
                continue
            if "(" not in raw or raw.lstrip().startswith("//"):
                lineno += 1
                continue
            start_line = lineno
            declaration_lines = [raw.strip()]
            while not (";" in declaration_lines[-1] or "{" in declaration_lines[-1]):
                lineno += 1
                if lineno >= last:
                    break
                declaration_lines.append(lines[lineno - 1].strip())
            if "{" in declaration_lines[-1] and not declaration_lines[-1].rstrip().endswith("}"):
                depth = sum(x.count("{") - x.count("}") for x in declaration_lines)
                while depth and lineno + 1 < last:
                    lineno += 1
                    continuation = lines[lineno - 1].strip()
                    declaration_lines.append(continuation)
                    depth += continuation.count("{") - continuation.count("}")
            decl = "\n".join(declaration_lines)
            if decl.startswith("friend "):
                pass
            name_match = re.search(r"(~?\w+|operator[=!]+|operator=)\s*\(", decl)
            if not name_match:
                lineno += 1
                continue
            member_name = name_match.group(1)
            if member_name == type_name or member_name == "~" + type_name:
                slug = "constructor" if member_name == type_name else "destructor"
                kind = "constructor" if member_name == type_name else "destructor"
            elif member_name.startswith("operator"):
                slug = {"operator=": "assignment", "operator==": "equality", "operator!=": "inequality"}.get(member_name, member_name)
                kind = "operator"
            else:
                slug = member_name
                kind = "factory" if "static " in decl else "method"
            offset = sum(len(x) + 1 for x in lines[:start_line - 1])
            desc = preceding_comment(source, offset)
            if type_name == "OpenOptions" and kind == "factory":
                desc = OPEN_POLICY_DESCRIPTIONS[member_name]
            qualified = f"vix::files::{member_name}" if decl.startswith("friend ") else f"vix::files::{type_name}::{member_name}"
            route = f"{ROUTE}types/{type_name.lower()}/{slug}/"
            existing = next((x for x in member_items if x["route"] == route), None)
            if existing:
                existing["declaration"] += "\n" + decl
                lineno += 1
                continue
            item = record(kind, qualified, header, decl, start_line, route, desc,
                          "vix::files" if decl.startswith("friend ") else f"vix::files::{type_name}")
            member_items.append(item)
            items.append(item)
            lineno += 1
        for item in member_items:
            if not item["description"] and item["kind"] == "constructor":
                if type_name == "ReadLimit":
                    item["description"] = "Default construction is deleted. Construct a limit explicitly from a `std::uint64_t` byte count; copy and move construction preserve that count. The limit is inclusive when passed to a whole-file read."
                else:
                    item["description"] = f"Default construction is deleted. Copy and move construction are defaulted and preserve the `{type_name}` policy value; constructing or copying an option does not access the filesystem."
            if not item["description"] and item["kind"] == "operator":
                item["description"] = f"Copy and move assignment are defaulted. Assigning a `{type_name}` copies or transfers the selected policy without accessing the filesystem."
            write_page(OUTPUT / "types" / type_name.lower() / item["route"].rstrip("/").split("/")[-1] / "index.md", page(item, TYPE_CONTEXT[type_name]))
        type_item = next(x for x in items if x["kind"] == "type" and x["qualifiedName"] == f"vix::files::{type_name}")
        methods = "\n".join(f"- [`{x['qualifiedName'].split('::')[-1]}`]({x['route']}): {x['description'].split('.')[0].strip() or 'See declaration'}." for x in member_items)
        write_page(OUTPUT / "types" / type_name.lower() / "index.md", page(type_item, TYPE_CONTEXT[type_name]) + "\n\n## Public members\n\n" + methods)

index = ["# Files API reference", "", f"Declarations are pinned to [Vix source commit `{REVISION}`](https://github.com/vixcpp/vix/tree/{REVISION}/domains/files/include/vix/files). The installed SDK or CLI may have a different revision. Public headers are `Files.hpp`, `Path.hpp`, `File.hpp`, `Options.hpp`, `Errors.hpp`, `FileInfo.hpp` and `DirectoryIterator.hpp` under `vix/files/`. Headers under `detail/` are integration interfaces, not supported application APIs.", "", "## Functions", ""]
for item in items:
    if item["kind"] == "function":
        index.append(f"- [`{item['qualifiedName']}`]({item['route']}): {item['description'].split('.')[0].strip()}.")
index += ["", "## Types", ""]
for item in items:
    if item["kind"] == "type":
        index.append(f"- [`{item['qualifiedName']}`]({item['route']})")
index += ["", "## Enumerations", ""]
for item in items:
    if item["kind"] == "enum":
        index.append(f"- [`{item['qualifiedName']}`]({item['route']})")
index += ["", "## Error identities", ""]
for item in items:
    if item["kind"] == "error":
        index.append(f"- [`{item['qualifiedName']}`]({item['route']}): `{item['code']}`")
write_page(OUTPUT / "index.md", "\n".join(index))
for kind, heading in (("function", "Functions"), ("type", "Types"), ("enum", "Enumerations"), ("error", "Error identities")):
    folder = {"function": "functions", "type": "types", "enum": "enums", "error": "errors"}[kind]
    lines = [f"# Files {heading.lower()}", "", "[Files API reference](/docs/reference/files/)", ""]
    lines += [f"- [`{item['qualifiedName']}`]({item['route']}): {item['description'].split('.')[0].strip()}." for item in items if item["kind"] == kind]
    write_page(OUTPUT / folder / "index.md", "\n".join(lines))
hashes = {f"vix/files/{name}.hpp": hashlib.sha256((HEADERS / f"{name}.hpp").read_bytes()).hexdigest() for name in HEADER_NAMES}
validated_examples = SITE / "content/validation/files-examples.json"
if validated_examples.exists():
    evidence = json.loads(validated_examples.read_text(encoding="utf8"))
    if re.fullmatch(r"[0-9a-f]{40}", evidence.get("sourceRevision", "")):
        for entry in evidence["records"]:
            if entry["kind"] != "standalone-program" or entry.get("directRunExit") != 0:
                continue
            chapter = SITE / f"src/content/docs/domains/files/{entry['page']}.md"
            blocks = re.findall(r"```cpp\n(.*?)\n```", chapter.read_text(encoding="utf8"), re.S)
            code = blocks[entry["block"] - 1]
            if hashlib.sha256(code.encode()).hexdigest() != entry.get("sha256"):
                continue
            for item in items:
                tail = item["qualifiedName"].split("::")[-1]
                parent = item["parent"].split("::")[-1]
                if item["kind"] == "function":
                    matched = bool(re.search(rf"\b{re.escape(tail)}\s*\(", code))
                elif item["kind"] == "factory":
                    matched = bool(re.search(rf"\b{re.escape(parent)}::{re.escape(tail)}\s*\(", code))
                elif item["kind"] in ("type", "enum"):
                    matched = bool(re.search(rf"\b{re.escape(tail)}\b", code))
                elif item["kind"] == "enumerator":
                    matched = f"{parent}::{tail}" in code
                elif item["kind"] == "error":
                    matched = f"errors::{tail}" in code
                elif item["kind"] == "method" and tail in {"to_utf8", "display", "is_absolute", "is_relative", "lexically_normal", "joined", "parent", "filename", "extension", "read_some", "write_some", "seek", "tell", "flush", "next", "last_modified", "type_hint"}:
                    matched = bool(re.search(rf"\.\s*{re.escape(tail)}\s*\(", code))
                else:
                    matched = False
                if matched:
                    item["exampleCoverage"].append({"route": f"{CONCEPT}{entry['page']}/", "block": entry["block"],
                                                   "sourceRevision": evidence["sourceRevision"],
                                                   "directLinux": True, "nativeLinux": entry.get("nativeRunExit") == 0})
namespaces = [
    {"qualifiedName": "vix::files", "header": "vix/files/Files.hpp", "declaration": "namespace vix::files", "route": ROUTE,
     "sourceLocation": "domains/files/include/vix/files/Files.hpp:105"},
    {"qualifiedName": "vix::files::errors", "header": "vix/files/Errors.hpp", "declaration": "namespace vix::files::errors", "route": f"{ROUTE}errors/",
     "sourceLocation": "domains/files/include/vix/files/Errors.hpp:61"},
]
INVENTORY.write_text(json.dumps({"sourceRevision": REVISION, "version": "3.0.1", "headerSha256": hashes,
                                 "namespaces": namespaces, "publicAliases": [], "symbols": items}, indent=2) + "\n", encoding="utf8")
print(f"Generated {len(items)} inventory entries and {len(list(OUTPUT.rglob('*.md')))} reference pages for {REVISION}")
