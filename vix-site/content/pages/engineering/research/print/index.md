# Designing a predictable output interface for C++

Output looks simple until an interface has to answer what it prints, when it reports failure, and whether a successful call means anyone received the bytes. Vix Print addresses the common case of writing values to standard output while keeping those questions explicit. Its single public operation is a synchronous function template:

```cpp
// <vix/Print.hpp>
namespace vix
{
    template <typename... Values>
    bool print(const Values&... values) noexcept;
}
```

A call such as `vix::print("Position:", 42);` writes `Position: 42` followed by a newline. The separator belongs to the call, not to either argument. A call with no arguments writes just the newline. This choice avoids requiring callers to remember both a separator and a line terminator at every output site, while leaving more specialized formatting to other facilities.

## Values, not format strings

The first argument has no special interpretation. A string containing `%` or braces is printed as data; it does not control conversion of later arguments. The implementation dispatches by C++ type: booleans become `true` or `false`, character and string values are copied as bytes, supported integers use `std::to_chars`, and floating values use `std::to_chars` in general format. Numeric conversion therefore does not consult the process locale. Unsupported types fail at compile time.

```cpp
vix::print("count:", 3, "ready:", true);
// count: 3 ready: true
```

Supported finite standard containers have a distinct representation. Their elements appear inside brackets with comma separators; nested string elements are quoted and escaped. Container formatting is bounded to 16 nested levels. This is a formatting policy, not a general serialization format: it does not encode arbitrary objects, preserve type information, or promise that the result can be parsed back into the original value. The [Print reference](/docs/reference/standard/functions/print/) specifies the supported types.

## A result about local acceptance

The return type is `bool`, rather than a byte count or a [Result](/docs/reference/standard/types/result/). `true` means this call passed its bytes to the C `stdout` stream without detecting an error during the call. `false` means conversion or writing could not complete as requested. The function does not call `fflush` after every line. Consequently, `true` does not establish that an operating system device, pipe reader, terminal, or durable file has consumed the bytes. A later stream flush can still fail. On POSIX, the process's `SIGPIPE` disposition still applies to a broken pipe.

A failure can follow partial output. Formatting a large value may fill and flush the internal staging buffer before a later write or nesting check fails. A caller cannot treat `false` as an atomic rollback. This is why the operation is useful for ordinary reporting but is not a transaction or a reliable message transport.

The 1,024-byte staging buffer is local to each call. It batches formatting work before writes to `stdout` and avoids a heap allocation for that buffer. It does not imply one operating system write per call; the C stream may buffer further, and larger output is flushed in chunks. The design avoids retaining a large thread-local buffer between calls.

## Synchronization has a boundary

A mutex serializes complete `vix::print` calls with one another. Two threads that both use Print do not interleave their formatted calls at this layer. That mutex cannot coordinate a separate `printf`, `std::cout`, or direct descriptor write. The call holds its own output lock while formatting, so lengthy container traversal also occupies that lock. Applications mixing output facilities must coordinate them separately if ordering matters.

Print belongs to [Standard](/docs/standard/) because its interface can express common output without taking a dependency on Files or Process. That boundary is also a limitation: it exposes standard output, not an arbitrary sink, terminal styling system, or logging policy. Applications needing those properties should choose an interface with explicit ownership and delivery semantics.

The implementation and public declaration are in [public Print.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Print.hpp). The header currently rejects Android and WASI builds pending stdout and synchronization qualification; a general Standard interface should not be mistaken for universal target availability.
