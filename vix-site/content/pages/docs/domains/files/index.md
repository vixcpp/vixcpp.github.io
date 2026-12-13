# Files

The Files Domain provides paths, file metadata, and bounded file operations under the Standard's result and error contracts. A read limit makes the amount of application-controlled data explicit. A failed read reports the actual error rather than returning partial data as though it were a complete success.

Include `<vix/files/Files.hpp>` for the main Files interface. Path creation validates the selected encoding. Operations such as `read_utf8` accept an explicit `ReadLimit`, allowing the caller to choose a maximum for the expected content. File publication and overwrite behavior must be chosen deliberately for the application using the result.

This introductory chapter does not promise a process-wide memory bound: operating-system caches, compiler runtime allocations, and other application state are outside a single read limit. See the [reference](/docs/reference/) and package headers for the exact overloads available in a particular distribution.
