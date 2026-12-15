# Files example revision, 2026-12-15

The documented Files source is Vix commit `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6` (`3.0.0-dev`). The locally installed native CLI reports `vix 3.0.0-dev.127227c`; this run does not establish that its SDK is byte-for-byte identical to the documented source.

All 20 Files chapters were reviewed. Their executable examples now use short, general-purpose files and paths, with longer loops retained where partial transfers are the subject. The previous standalone benchmark program was removed from the memory and performance chapter because its measurements had no reproducible methodology for the documented revision. Chapter code no longer uses `<iostream>`, `std::cout`, `std::cerr`, `std::cin`, or manual argument traversal. Vix Print is used for stdout; C stdio is retained for stderr where appropriate. Direct source execution is shown as `vix main.cpp`. The 145 individual API reference pages retain their declaration snippets, source links and symbol routes.

The current chapter inventory contains 57 C++ blocks: 29 standalone programs, three compilable functions, 15 declaration snippets, six header snippets and four illustrative fragments. Each standalone program has an adjacent terminal transcript with the actual setup commands, direct Vix invocation and observed program stdout. The transcripts omit the CLI's compilation progress on stderr, which depends on cache state and elapsed time. The website's terminal copy button copies commands without shell prompts or program output. A headless Chrome check of a rendered console block copied `printf ABC > input.txt` and `vix main.cpp`, excluding `Bytes: 3`.

`content/validation/files-examples.json` records hashes, commands, exit codes, stdout, stderr and filesystem effects for the current examples. The prior 30-program evidence is preserved unchanged in `content/validation/files-examples-before-simplification.json`, which the earlier Files engineering report now references.

## Commands and observed results

Run these commands from `vix-site/`:

| Command | Observed result |
| --- | --- |
| `python3 scripts/validate-files-examples.py /tmp/vix-files-doc-audit/libvix_files.a --native` | Exit 0; 57 C++ blocks; 29/29 programs compiled and ran directly; 3/3 functions compiled; 29/29 programs ran through `vix 3.0.0-dev.127227c`. |
| `python3 scripts/generate-files-reference.py` | Exit 0; generated 166 inventory entries and 145 reference pages for `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. |
| `npm run build` | Exit 0; built 270 pages, including 20 Files chapters. |
| `npm run check` | Exit 0; internal links, download catalog, Toolchain and diagnostic coverage, Files reference, and documentation publication checks passed. The Files check accounted for 166 identities and 145 reference pages in search and sitemap. Publication reported 258 canonical pages, 258 search routes and no drafts. |
| `git diff --check` | Exit 0; no whitespace errors. |

The validator compiles against the static Files library built from the audited source and runs each program in a fresh temporary directory. It separately executes the same source with the installed `vix` CLI. The static library path above is a local validation artifact, not a prerequisite for readers using the native CLI. Direct and native execution passed on Linux x86-64. No new Windows, macOS, Android or WASI execution was performed.

The getting-started program was also run twice in one isolated directory. The first invocation exited 0, printed `Hello from Vix!` and created `hello.txt` containing `Hello from Vix!`. The second exited 1, printed `hello.txt already exists` to stderr and left the file contents intact. The CLI additionally printed `program exited with status 1` to stderr.
