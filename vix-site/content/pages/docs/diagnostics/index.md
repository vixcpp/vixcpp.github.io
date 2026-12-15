# Diagnostics

[Classification and evidence](/docs/diagnostics/classification/) explains how compiler, linker, runtime, manifest, package, and Registry observations select an identity.

The CLI assigns a category prefix and number when it can identify a supported condition from real evidence. Compilation (`C`), linking (`L`), runtime (`R`), build (`B`), manifest (`M`), packages (`P`), acquisition and Registry (`G`), Toolchain (`T`), and arguments (`A`) are distinct categories. A generic identity is appropriate when the evidence does not justify a more specific claim.

For example, `C5001` identifies an evidenced unused-definition warning, while `C0000` preserves an unclassified compiler finding. A segmentation signal alone does not establish a null-pointer dereference, and Registry transport failure does not establish that a package does not exist. Compiler notes, source locations, and authenticated package evidence remain attached when available. The [presentation guide](/docs/diagnostics/presentation/) explains normal and verbose output, source excerpts, colors, and evidence limits.

The 38 numeric assignments below match the released CLI catalog but remain **provisional pending owner review**. The pages document their current precise meaning and evidence requirement; publication here does not freeze them as a final numbering standard. Their meanings must not be reused for unrelated conditions. Historical drafts and classifier qualification are preserved in the [engineering archive](https://github.com/vixcpp/vixcpp.github.io/tree/main/vix-site/content/archive/vix-repository/diagnostics).

## Find a diagnostic

Use the documentation search or the category lists below to find a code. Each page distinguishes the condition from the evidence needed to classify it. For an unfamiliar failure, retain the complete diagnostic, compiler notes, tool output, and `--verbose` context when reporting it.
