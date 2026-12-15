# How diagnostics are classified

Vix.cpp distinguishes the **observation** from the **identity** assigned to it. The observation may come from a manifest parser, a package operation, an external compiler or linker, a child process, or a corroborated sanitizer report. A catalog identity names only the condition supported by that evidence. The audited CLI catalog contains 38 provisional identities; it does not allocate a new number for every possible external error.

The renderer receives a structured finding with an origin, a category, an instance message, optional source locations, notes, help, and evidence references. It looks up the identity in the catalog for that category. If the identity is unknown or its category does not match, it uses the category's generic identity. This fallback retains the actual finding and avoids claiming a narrower cause. [Presentation](/docs/diagnostics/presentation/) explains which parts become visible in normal and verbose output.

## Compiler and linker observations

The GCC/Clang parser retains primary findings, source positions, and related compiler notes. Template instantiation context can distinguish two warnings at the same primary source location; such findings remain separate. A known compiler phrase and its supporting context can select a specific `C` identity, such as [C1001](/docs/diagnostics/C1001/) for a reported missing header or [C5001](/docs/diagnostics/C5001/) for an unused definition warning. If the phrase is not supported, [C0000](/docs/diagnostics/C0000/) retains the compiler's message. These are recognition rules for compiler evidence, not a semantic proof of the programmer's intent.

Linker text is handled separately. An evidenced undefined reference can produce [L1001](/docs/diagnostics/L1001/); it does not prove which library the developer intended to link. Unrecognized linker output remains [L0000](/docs/diagnostics/L0000/). A compiler driver may report a final link failure after the useful linker lines, so the diagnostic preserves those earlier lines when available. External compiler and linker formats vary by version and platform; the current classifier's supported phrase set is narrower than all possible C++ diagnostics.

## Native project, package, and Registry observations

The native manifest adapter converts parser issues into `M` diagnostics. An actual TOML syntax error can select [M1001](/docs/diagnostics/M1001/); a field relationship error can remain [M0000](/docs/diagnostics/M0000/) with its field note. The package adapters carry the package identity, Registry, endpoint, underlying transport reason, and authenticated lifecycle reason where evidence supplies them. [P0000](/docs/diagnostics/P0000/) covers several distinct package failures, so read its message and notes before changing a requirement. A network failure cannot establish that a package is absent. Authenticated revocation cannot be cleared by cached content or an offline command.

The `G` category concerns acquisition and Registry routing, while `T` concerns Toolchain discovery. `B` can wrap a native build failure or a supported external CMake failure. In a native project, [B1001](/docs/diagnostics/B1001/) does not mean Vix requires `CMakeLists.txt`; that identity is for an external or compatibility CMake route. Argument validation uses `A` and runs before an operation when an option is invalid.

## Runtime observations

A process exit or signal is an observation, not a memory-safety diagnosis. A SIGSEGV without corroborated cause can select [R4002](/docs/diagnostics/R4002/), whereas [R1001](/docs/diagnostics/R1001/) requires a corroborated null-access report. Narrower AddressSanitizer, UndefinedBehaviorSanitizer, and ThreadSanitizer identities are assigned only when an owned invocation produced the appropriate report evidence and the recognized finding text supports the classification. Other reports remain [R0000](/docs/diagnostics/R0000/) or raw retained output.

Source coordinates in a sanitizer report are reported observations; Vix does not search source to invent a missing coordinate. Related allocation, deallocation, conflict, or lock-order locations are retained when present. TSan availability depends on the host. Combined instrumentation may deliver genuine raw UBSan output without the required report transport needed for a specific Vix identity. A child process with the same privileges can forge report artifacts; the trust boundary is not a hostile-process sandbox.

## Example

When `vix build` is run in an empty directory, the installed CLI reports [`R0000`](/docs/diagnostics/R0000/) with a message that no native or external CMake project was discovered. The code belongs to a runtime fallback category in this command path, but no user program ran. The message and command context establish the actual condition. This is why a category prefix alone is not a diagnosis.

## Using a code responsibly

Read the full message, source excerpt if present, notes, and the original external tool output before acting. `--verbose` can reveal origin and retained technical context. A generic code is often the correct result when evidence is incomplete. The provisional catalog identities must not be reused for unrelated meanings, but the numbering is not declared frozen by this documentation.

## Source code

- [Catalog.hpp: Diagnostic identities](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp)
- [IssueAdapters.cpp: Native issue adapters](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp)
- [SanitizerDiagnostic.cpp: Sanitizer classification](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp)

## Related documentation

- [Diagnostic presentation](/docs/diagnostics/presentation/)
- [Diagnostic index](/docs/diagnostics/)
- [`vix build`](/docs/toolchain/commands/build/)
