# Diagnostics

The CLI gives a diagnostic a category prefix and number when it can identify a supported condition. Compilation (`C`), linking (`L`), runtime (`R`), build (`B`), manifest (`M`), package (`P`), Git and acquisition (`G`), Toolchain (`T`), and arguments (`A`) are distinct categories. A generic identity remains appropriate when the available evidence does not justify a more specific claim.

For example, `C5001` identifies an evidenced unused-definition warning, while `C0000` remains a compiler fallback. A runtime segmentation signal alone cannot establish a null-pointer dereference, and a Registry transport failure cannot establish that a package does not exist. The CLI retains compiler notes, source locations, and authenticated package evidence when they are available.

The complete proposed identity catalog is still subject to owner review and has **not** been frozen as a final public numbering standard. Individual draft definitions are preserved in the website repository archive. Public code pages will be promoted as their meanings and evidence requirements are reviewed. Use `vix --verbose` for additional technical context and retain the original tool output when reporting an unknown condition.
