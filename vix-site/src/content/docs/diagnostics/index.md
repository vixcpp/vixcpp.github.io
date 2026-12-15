# Diagnostics

The Vix CLI attaches a category and catalog identity to a reported finding when the available evidence supports that classification. The code does not replace the instance message, compiler notes, source location, underlying error, or process status. A generic identity preserves a finding when a narrower cause cannot be established.

These 38 assigned codes match the audited CLI catalog at source revision `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. The assignments remain provisional pending catalog owner review; their existing meanings must not be reused for unrelated conditions. Runtime `vix::ErrorIdentity` values from Standard and the Domains are separate from these Toolchain diagnostics.

## Reading a diagnostic

For example, [`C1001`](/docs/diagnostics/C1001/) identifies a compiler report that an included header could not be opened. Its message names the header; the code alone cannot tell whether the cause is a typo, include path, or missing dependency. [`C0000`](/docs/diagnostics/C0000/) retains a compiler finding whose evidence does not satisfy a narrower classifier. A process signal alone cannot establish a null-pointer access, and Registry transport failure does not establish that a package does not exist.

Read [classification and evidence](/docs/diagnostics/classification/) for how identities are selected and [presentation](/docs/diagnostics/presentation/) for normal and verbose output. Retain the complete message and notes when reporting an unfamiliar failure.

## Find a diagnostic

### Arguments

- [A0000: CLI argument diagnostic](/docs/diagnostics/A0000/)

### Build

- [B0000: Build diagnostic](/docs/diagnostics/B0000/)
- [B1001: Missing CMakeLists.txt](/docs/diagnostics/B1001/)

### Compiler

- [C0000: Compiler diagnostic](/docs/diagnostics/C0000/)
- [C1001: Header not found](/docs/diagnostics/C1001/)
- [C1002: Undeclared name](/docs/diagnostics/C1002/)
- [C2001: Compiler syntax error](/docs/diagnostics/C2001/)
- [C2002: Type mismatch](/docs/diagnostics/C2002/)
- [C3001: No matching overload](/docs/diagnostics/C3001/)
- [C4001: Template argument kind mismatch](/docs/diagnostics/C4001/)
- [C4002: Missing dependent typename](/docs/diagnostics/C4002/)
- [C4003: Template candidate rejected by substitution](/docs/diagnostics/C4003/)
- [C4004: Invalid instantiated dependent member type](/docs/diagnostics/C4004/)
- [C5001: Unused definition warning](/docs/diagnostics/C5001/)

### Acquisition and Registry

- [G0000: Acquisition diagnostic](/docs/diagnostics/G0000/)
- [G1001: Invalid Registry routing configuration](/docs/diagnostics/G1001/)

### Linker

- [L0000: Linker diagnostic](/docs/diagnostics/L0000/)
- [L1001: Unresolved symbol](/docs/diagnostics/L1001/)
- [L2001: Duplicate symbol](/docs/diagnostics/L2001/)

### Manifest

- [M0000: Manifest diagnostic](/docs/diagnostics/M0000/)
- [M1001: Malformed TOML syntax](/docs/diagnostics/M1001/)
- [M1002: Manifest missing](/docs/diagnostics/M1002/)

### Packages

- [P0000: Package diagnostic](/docs/diagnostics/P0000/)
- [P1001: Package lock missing](/docs/diagnostics/P1001/)
- [P1002: Offline package content unavailable](/docs/diagnostics/P1002/)

### Runtime and sanitizer

- [R0000: Runtime diagnostic](/docs/diagnostics/R0000/)
- [R1001: Null pointer access](/docs/diagnostics/R1001/)
- [R1002: Heap buffer overflow](/docs/diagnostics/R1002/)
- [R1004: Use of freed heap memory](/docs/diagnostics/R1004/)
- [R2001: Signed integer overflow](/docs/diagnostics/R2001/)
- [R2002: Division by zero](/docs/diagnostics/R2002/)
- [R3001: Data race](/docs/diagnostics/R3001/)
- [R3002: Mutex unlock without ownership](/docs/diagnostics/R3002/)
- [R3003: Lock-order inversion](/docs/diagnostics/R3003/)
- [R4001: Program aborted](/docs/diagnostics/R4001/)
- [R4002: Segmentation fault](/docs/diagnostics/R4002/)

### Toolchain

- [T0000: Toolchain diagnostic](/docs/diagnostics/T0000/)
- [T1001: Compiler unavailable](/docs/diagnostics/T1001/)

## Source code

- [Catalog.hpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp) declares the identities, categories, and evidence requirements.
- [IssueAdapters.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp) maps native manifest, package, and Registry issues to diagnostic findings.

## Related documentation

- [Diagnostic classification](/docs/diagnostics/classification/)
- [Diagnostic presentation](/docs/diagnostics/presentation/)
- [Toolchain overview](/docs/toolchain/)
