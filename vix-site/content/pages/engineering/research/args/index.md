# Why Args is a borrowed view

Ordinary `main(int argc, char** argv)` already receives a usable argument array. The Args research therefore asked what a Vix interface could add without copying every argument or inventing a command-line parser. Its answer was a small read-only view that separates the program name from user arguments and makes iteration convenient. It does not interpret flags, validate application syntax or own the original storage.

## The ownership decision

The private evaluation compared direct `argv` access and `std::span<char *const>` with an `Arguments` wrapper. A span avoids copying but still exposes mutable character pointers and does not express `argv[0]` separately. The wrapper presents `std::string_view` values and excludes `argv[0]` from `size()` and iteration. Construction does not scan or duplicate the array.

This choice transfers a clear lifetime responsibility to the caller. The pointer array and null-terminated strings must remain valid while the `Arguments` object or a returned view is used. A moved or copied view does not extend that storage lifetime. External mutation requires synchronization and may invalidate observations. The current [`Arguments` reference](/docs/reference/standard/types/arguments/) and [`args()` reference](/docs/reference/standard/functions/args/) state the exact preconditions.

The cost model has a useful nuance. Building the view and asking for its size do not copy or scan the strings. Forming a `std::string_view` from a null-terminated argument must determine its length, so indexed access or dereferencing an iterator can scan that argument. A vector of owning strings pays copying and allocation at construction but retains lengths. The research compared these representations on one machine and workload; it did not establish that borrowing makes every later traversal faster.

## A view, not a parser

`vix::args(argc, argv)` is a borrowed adapter for the arguments supplied by the host process. It does not decide whether `-q` means quiet mode, whether two values form a pair, or whether an argument is a path. Those decisions belong to the program or a separate parser. Invalid metadata is a contract violation and terminates in the audited implementation; there is no `Result` from which to recover. The historical performance experiment supported the representation choice for its measured setup, not a universal speed or allocation claim for all programs.

## Historical and current status

`vix-args-research.md` was private research against `ff2f060668f0e5a817c44cc851dfa20ab868a430`. `vix-args-final-qualification.md` recorded public integration at `f68c59ac3d9eba4b6c16e617af1b5d11b988af44`. Consult [program arguments](/docs/standard/arguments/) and the [audited `Args.hpp`](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Args.hpp) for the current interface.
