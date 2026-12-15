#!/usr/bin/env python3
"""Compile and run Files chapter programs in disposable directories.

Usage: python3 scripts/validate-files-examples.py /path/to/libvix_files.a
The library must have been built from the source revision being documented.
"""

import json
import hashlib
import re
import subprocess
import sys
import tempfile
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
SOURCE = SITE.parent.parent / "vix"
DOCS = SITE / "src/content/docs/domains/files"
OUTPUT = SITE / "content/validation/files-examples.json"
LIBRARY = Path(sys.argv[1]).resolve()
NATIVE = "--native" in sys.argv[2:]
REVISION = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=SOURCE, text=True).strip()
NATIVE_VERSION = subprocess.check_output(["vix", "--version"], text=True).strip() if NATIVE else None

# Inputs are created only under each case's temporary working directory.
FILES = {
    ("file-positioning", 3): {"input.txt": b"ABCDE"},
    ("metadata", 4): {"probe.txt": b"abc"},
    ("metadata", 5): {"probe.txt": b"abc", "other.txt": b"def"},
    ("reading-files", 3): {"input.bin": b"A\x00\xffB"},
    ("reading-files", 4): {"input.txt": b"ABC"},
    ("resource-ownership", 2): {"input.txt": b"ABC"},
    ("security", 1): {"overview.txt": b"Overview"},
    ("streaming-io", 3): {"input.txt": b"one\ntwo\n"},
    ("streaming-io", 5): {"input.bin": b"A\x00\xffB"},
    ("writing-files", 4): {"sample.txt": b"old"},
    ("paths", 4): {"entries/name.txt": b"sample"},
    ("directories", 4): {"entries/notes.txt": b"sample"},
}
DIRECTORIES = {
    ("resource-ownership", 3): ["entries"],
}
ARGS = {
    ("metadata", 4): ["probe.txt"],
    ("metadata", 5): ["probe.txt", "other.txt"],
    ("security", 1): ["overview"],
}
SETUP_COMMANDS = {
    ("file-positioning", 3): ["printf ABCDE > input.txt"],
    ("metadata", 4): ["printf abc > probe.txt"],
    ("metadata", 5): ["printf abc > probe.txt", "printf def > other.txt"],
    ("reading-files", 3): [r"printf '\101\000\377\102' > input.bin"],
    ("reading-files", 4): ["printf ABC > input.txt"],
    ("resource-ownership", 2): ["printf ABC > input.txt"],
    ("resource-ownership", 3): ["mkdir entries"],
    ("security", 1): ["printf Overview > overview.txt"],
    ("streaming-io", 3): [r"printf 'one\ntwo\n' > input.txt"],
    ("streaming-io", 5): [r"printf '\101\000\377\102' > input.bin"],
    ("writing-files", 4): ["printf old > sample.txt"],
    ("paths", 4): ["mkdir entries", "printf sample > entries/name.txt"],
    ("directories", 4): ["mkdir entries", "printf sample > entries/notes.txt"],
}
FUNCTION_EXAMPLES = {("error-handling", 3), ("resource-ownership", 1), ("streaming-io", 4)}

records = []
for page in sorted(DOCS.glob("*.md")):
    for index, code in enumerate(re.findall(r"```cpp\n(.*?)\n```", page.read_text(), re.S), 1):
        key = (page.stem, index)
        if re.search(r"\bint main\s*\(", code):
            kind = "standalone-program"
        elif key in FUNCTION_EXAMPLES:
            kind = "compilable-function"
        elif all(line.startswith("#include") or not line.strip() for line in code.splitlines()):
            kind = "header-snippet"
        elif code.lstrip().startswith(("[[nodiscard]]", "static vix::Result")):
            kind = "declaration-only"
        else:
            kind = "illustrative-fragment"
        record = {"page": page.stem, "block": index, "sha256": hashlib.sha256(code.encode()).hexdigest(), "kind": kind}
        if kind not in ("standalone-program", "compilable-function"):
            records.append(record)
            continue
        with tempfile.TemporaryDirectory(prefix="vix-files-example-") as directory:
            root = Path(directory)
            work = root / "work"
            work.mkdir()
            source_file = root / "main.cpp"
            executable = root / "main"
            if kind == "compilable-function":
                source_file.write_text("#include <vix/files/Files.hpp>\n#include <vix/Error.hpp>\n#include <array>\n#include <span>\n#include <utility>\n" + code + "\nint main(){return 0;}\n")
            else:
                source_file.write_text(code)
            for name in DIRECTORIES.get(key, []):
                (work / name).mkdir(parents=True)
            for name, content in FILES.get(key, {}).items():
                target = work / name
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(content)
            compile_command = ["g++", "-std=c++20", "-pthread",
                               "-I" + str(SOURCE / "standard/include"),
                               "-I" + str(SOURCE / "domains/files/include"),
                               str(source_file), str(LIBRARY), "-o", str(executable)]
            built = subprocess.run(compile_command, capture_output=True, text=True, timeout=45)
            record["directCompileExit"] = built.returncode
            record["compilerDiagnostic"] = built.stderr[:2000]
            if built.returncode == 0 and kind == "standalone-program":
                run = subprocess.run([str(executable), *ARGS.get(key, [])], cwd=work,
                                     capture_output=True, text=True, timeout=20)
                record.update({"directRunExit": run.returncode,
                               "stdout": run.stdout[:2000], "stderr": run.stderr[:2000],
                               "filesAfterRun": sorted(str(path.relative_to(work)) for path in work.rglob("*") if path.is_file()),
                               "fileBytesHex": {str(path.relative_to(work)): path.read_bytes()[:80].hex() for path in work.rglob("*") if path.is_file()},
                               "directoriesAfterRun": sorted(str(path.relative_to(work)) for path in work.rglob("*") if path.is_dir())})
            if NATIVE and kind == "standalone-program":
                native_work = root / "native-work"
                native_work.mkdir()
                (native_work / "main.cpp").write_text(code)
                for command in SETUP_COMMANDS.get(key, []):
                    setup = subprocess.run(["bash", "-c", command], cwd=native_work,
                                           capture_output=True, text=True)
                    if setup.returncode:
                        raise RuntimeError(f"setup failed for {key}: {command}: {setup.stderr}")
                native_command = ["vix", "main.cpp"]
                if ARGS.get(key):
                    native_command += ["--", *ARGS[key]]
                record["nativeCommand"] = " ".join(native_command)
                record["setupCommands"] = SETUP_COMMANDS.get(key, [])
                native_run = subprocess.run(native_command, cwd=native_work,
                                            capture_output=True, text=True, timeout=90)
                record.update({"nativeRunExit": native_run.returncode,
                               "nativeStdout": native_run.stdout[:2000],
                               "nativeStderr": native_run.stderr[:2000],
                               "nativeFilesAfterRun": sorted(str(path.relative_to(native_work)) for path in native_work.rglob("*") if path.is_file())})
        records.append(record)

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
OUTPUT.write_text(json.dumps({"sourceRevision": REVISION, "compiler": "g++", "nativeCliVersion": NATIVE_VERSION, "records": records}, indent=2) + "\n")
programs = [record for record in records if record["kind"] == "standalone-program"]
functions = [record for record in records if record["kind"] == "compilable-function"]
compiled = sum(record["directCompileExit"] == 0 for record in programs)
ran = sum(record.get("directRunExit") == 0 for record in programs)
print(f"Files examples: {len(records)} C++ blocks, {len(programs)} programs; compiled {compiled}, ran successfully {ran}")
print(f"Compilable function examples: {sum(record['directCompileExit'] == 0 for record in functions)} of {len(functions)} compiled")
if NATIVE:
    print(f"Native Vix CLI ({NATIVE_VERSION}): {sum(record.get('nativeRunExit') == 0 for record in programs)} of {len(programs)} programs ran successfully")
for record in programs:
    if record["directCompileExit"] or record.get("directRunExit"):
        print(f"{record['page']} block {record['block']}: compile={record['directCompileExit']} run={record.get('directRunExit')} {record.get('compilerDiagnostic', '')} {record.get('stderr', '')}")
    if NATIVE and record.get("nativeRunExit"):
        print(f"{record['page']} block {record['block']}: native={record['nativeRunExit']} {record.get('nativeStderr', '')}")
if compiled != len(programs) or ran != len(programs):
    sys.exit(1)
if any(record["directCompileExit"] for record in functions):
    sys.exit(1)
if NATIVE and any(record.get("nativeRunExit") for record in programs):
    sys.exit(1)
