# Files documentation engineering report

Audit date: 2026-12-15. This report describes the local documentation revision; it is not a release qualification statement.

## Revisions and scope

- Audited implementation: `vixcpp/vix` commit `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6` (`git describe`: `v3.0.0-454-g1f9d541`). The source reports Vix `3.0.0-dev` through its CMake version fallback.
- Installed native CLI: `vix 3.0.0-dev.127227c`. This is a different development revision. Native CLI results below cannot establish execution against the audited source revision.
- Website starting revision: `7342b3684b14a0a50935484621ccd35d68ee9195`. The previous release inventory describes Vix 3.0.0 at source commit `53e3ca96b8f89355fa272e1c937568025de93f05` and CLI commit `076a8be52e91219d7ed5425770acf73f28750440`.
- The implementation repository was read and tested without edits. Existing unrelated untracked files in both repositories were left intact. No commit, push or deployment was performed.

## Documentation delivered

All 20 existing Files conceptual pages under `src/content/docs/domains/files/` were reviewed and modified. Their routes and educational order remain. The former monolithic API page is a reference entry point; a copy of its previous content is kept at `content/archive/files-api-reference-baseline.md` to preserve material while the symbol pages are reviewed.

The established `src/content/docs/` publication model now includes `src/content/docs/reference/files/` with 145 individual Markdown pages: the Files root, four category indexes, 15 function pages, 11 type pages, 78 member pages, seven enumeration pages and 29 error pages. Enumeration values have stable fragment links. The sidebar uses collapsible categories and type indexes; reference pages use contextual breadcrumbs, search, previous/next navigation, syntax highlighting, source links and the existing website styling. The 390-pixel mobile title wrapping was checked with headless Chrome after a small CSS correction.

The seven public headers are `Files.hpp`, `Path.hpp`, `File.hpp`, `Options.hpp`, `Errors.hpp`, `FileInfo.hpp` and `DirectoryIterator.hpp` under `vix/files/`. Two `detail/` integration headers were excluded from the application API. The audited public namespaces are `vix::files` and `vix::files::errors`; no public aliases or template declarations were found in those seven headers.

`content/files-api-inventory.json` accounts for 166 identities: 15 free functions, 11 types, 33 ordinary methods, 18 static factories, 13 operators, 11 constructor groups, three destructor groups, seven enumerations, 26 enumeration values and 29 error identities. Every identity has a canonical route or stable enumeration fragment, declaring header, exact declaration or value, pinned source location, documentation status and validation status. Sixty-six identities are associated with at least one chapter example; this is example coverage, not a claim that every API branch was exercised.

The public types are `Path`, `File`, `OpenOptions`, `ReadLimit`, `WriteOptions`, `CopyOptions`, `RenameOptions`, `RemoveTreeOptions`, `FileInfo`, `DirectoryEntry` and `DirectoryIterator`. The free functions are `open`, `read_all`, `read_utf8`, `write_all`, `write_utf8`, `info`, `exists`, `create_directory`, `create_directories`, `iterate`, `copy_file`, `rename_replace`, `remove_file`, `remove_directory` and `remove_tree`. The enumerations are `FileAccess`, `OpenDisposition`, `SeekOrigin`, `DestinationPolicy`, `MissingPathPolicy`, `FileType` and `DirectoryEntryTypeHint`. Their members, the 29 error identities and their numeric codes are listed individually in the machine-readable inventory and linked from the reference category indexes.

`scripts/generate-files-reference.py` extracts declarations from the audited headers and uses reviewed contract text to create the reference and inventory. `scripts/check-files-reference.mjs` checks header hashes and source lines when the source tree is available, declarations, duplicate identities and routes, enum fragments, orphaned pages, representative ambiguous symbol links, linked types in the rendered `open()` signature, and the presence of every page in search and sitemap output. The existing site link checker remains unchanged. The generated pages should be regenerated when the source revision changes.

Chapter examples were revised to use `vix::args(argc, argv)` rather than manual argument traversal, and to use `vix::print()` for appropriate stdout output while retaining stderr diagnostics. The reference to a nonexistent `vix::Args` type was removed. The introduction now uses `vix run main.cpp` and exclusive creation; its second run is expected to report that the destination already exists. The verified native project manifest uses format 1 with `[targets.sdk] private = ["Files"]`, then `vix build` and `vix run`. CMake is described as external SDK integration or as a way to build the implementation, not as the normal native application workflow.

## Example and build validation

The example inventory has 58 C++ blocks: 30 standalone programs, three compilable functions, 15 declaration snippets, six header snippets and four illustrative fragments. The 30 programs were compiled and executed in isolated temporary directories against a static Files library built from the audited source; all 30 compiled and exited successfully. All three function examples compiled. The same 30 programs ran successfully through the installed native CLI. `content/validation/files-examples-before-simplification.json` preserves the hashes, commands' revision context, exit codes, output and filesystem effects recorded for that revision of the documentation. The native CLI version difference is recorded alongside its results.

The source library and registered Files test passed on Linux x86-64 with GCC 13.3. The installed Linux SDK consumer using `find_package(Vix CONFIG REQUIRED COMPONENTS Files)` and `vix::vix_files` configured, built and ran. In a Vix source build the CMake alias is `vix::files`; the installed CMake package uses `vix::vix_files`. The native format-1 project built and ran once; its second run returned exit status 1 as expected for exclusive creation and preserved the first run's file.

An isolated source-revision probe sought to offset `5 * 1024 * 1024 * 1024`, wrote one byte and queried `info()`. Compilation and execution exited 0, and the resulting logical size was 5,368,709,121 bytes with eight allocated 512-byte blocks on the tested Linux filesystem. This is evidence for that environment only.

### Reproducible validation commands

From `vix-site/`:

```bash
cmake -S ../../vix/domains/files -B /tmp/vix-files-doc-audit -DCMAKE_BUILD_TYPE=Debug -DVIX_BUILD_TESTS=ON
cmake --build /tmp/vix-files-doc-audit -j2
ctest --test-dir /tmp/vix-files-doc-audit --output-on-failure
python3 scripts/validate-files-examples.py /tmp/vix-files-doc-audit/libvix_files.a --native
python3 scripts/generate-files-reference.py
npm run build
npm run check
git diff --check
```

Actual results: CMake configuration and build succeeded; the registered Files test passed 1/1; example validation passed 30/30 direct executions, 3/3 function compilations and 30/30 native CLI executions; the website built 270 pages including all 20 Files chapters and 145 Files reference pages; `npm run check` passed the existing link, download and Toolchain checks and the added Files reference check; `git diff --check` found no whitespace errors. The commands above assume the same source checkout, installed CLI and SDK as this audit. The historical example evidence is preserved in `content/validation/files-examples-before-simplification.json`.

For a native project, place the getting-started `main.cpp` beside this manifest and run `vix build` followed by `vix run`:

```toml
format = 1

[project]
name = "files-intro"
cxx-standard = "c++20"

[[targets]]
name = "files-intro"
kind = "executable"
sources = ["main.cpp"]

[targets.sdk]
private = ["Files"]
```

The SDK declaration, target fields and commands were checked against the installed CLI. Direct C++ execution and native CLI execution are separate evidence because the installed CLI has a different revision.

The installed SDK consumer was built in a fresh temporary directory with this `CMakeLists.txt` and source:

```cmake
cmake_minimum_required(VERSION 3.20)
project(files_consumer LANGUAGES CXX)
find_package(Vix CONFIG REQUIRED COMPONENTS Files)
add_executable(files_consumer main.cpp)
target_link_libraries(files_consumer PRIVATE vix::vix_files)
```

```cpp
#include <vix/files/Files.hpp>
int main() {
    auto path = vix::files::Path::from_utf8("file.txt");
    return path ? 0 : 1;
}
```

With `/usr/local` as the installed SDK prefix, `cmake -S . -B build -DCMAKE_PREFIX_PATH=/usr/local`, `cmake --build build --parallel 2` and `build/files_consumer` each exited 0. This test checks installed package discovery, compilation, linkage and execution on Linux; it does not exercise every Files operation.

## Revalidation of earlier findings

| Earlier concern | Current result |
| --- | --- |
| Copying onto the same filesystem object | Still present. A controlled Linux public-API probe returned success but left the six-byte source empty. |
| Hard-link identity during copying | Still present. Copying with a hard-link alias also returned success and emptied the shared object. |
| Cleanup after a failed copy | Still defective. A Linux probe with a constrained file-size limit and stale native error state returned failure and removed a preexisting destination. |
| Recursive removal behavior | Still defective. A trailing slash through a symbolic link removed target content before reporting failure in a controlled Linux probe. |
| Native error-state handling | Still defective. A stale `errno=EIO` caused removal of an empty tree to report failure without removing the directory. |
| POSIX descriptor inheritance | `O_CLOEXEC` is absent from the ordinary open path. Source inspection and a Linux descriptor check established the missing protection. |
| Unsupported special file types | The regular-file check follows native opening in relevant paths. A controlled Linux probe reproduced blocking before the check. |
| Timestamp conversion limits | The POSIX signed-nanosecond arithmetic edge remains in source; extreme timestamps were not executed. Windows conversion also needs native validation. |
| Windows directory iterator closure | The provider destroys its `std::filesystem` iterator without returning a corresponding native close error; static inspection only. |
| Resource use of recursive operations | Recursive removal has no public work or depth budget; the POSIX implementation recurses and acquires native enumeration resources. Static inspection only. |
| Allocation policy consistency | Some potentially allocating paths are outside the same allocation-failure protection used elsewhere. Static inspection only. |
| UTF-8 read memory duplication | `read_utf8()` constructs a string after accumulating bytes in a vector; both can be live together. Static inspection only. |
| Lexical path edge cases | Empty path normalization to `.` and the POSIX extension result for `..` remain; source inspection and chapter documentation cover them. |
| Platform-specific error translation | POSIX and Windows map different native error sets; static inspection only for Windows. |

No previously reported defect was established as corrected. The detailed user-visible consequences are documented in the relevant chapters and reference pages; this table remains an engineering audit record, not a supported contract.

## Platform and completeness limits

Native execution was performed on Linux x86-64 only. macOS, Windows, Android and WASI providers and fixtures were inspected but not executed on their native targets. Crash durability, extreme timestamp conversion and exhaustive concurrent behavior remain unverified. A configured provider does not establish a qualified platform distribution. The installed CLI uses a different development revision, so native CLI success does not prove native Toolchain execution of the exact audited source snapshot.

Individual Standard symbol reference routes are not yet published as part of this Files work. Files pages link to existing Standard concepts for `Result`, `Error`, `ErrorIdentity`, `Arguments`, Print and time rather than creating broken Standard symbol links. This remains a cross-reference integration gap when the Standard reference gains individual symbol pages.

The Files interface does not expose asynchronous I/O, cancellation, deadlines, portable locking, memory mapping, filesystem isolation, transactions, secure erasure or full metadata preservation. Those are absent capabilities rather than defects in a promised operation. The implementation defects above are separate from those intentional limits.
