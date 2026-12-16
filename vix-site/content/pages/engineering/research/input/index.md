# Input is a sequence of outcomes, not just text

An empty line, end of input, malformed number, range overflow, and a failed read are different events. A text input interface that collapses them into an empty string or a default value makes the caller guess what happened. Vix Input uses [Result](/docs/reference/standard/types/result/) values and distinct error identities so the program can choose how to respond.

The two principal operations have different boundaries. `vix::input()` reads a line, removes its line ending, and returns an owning string. `vix::input<T>()` skips leading ASCII whitespace, reads one token, and converts that whole token to a supported type. Explicit `input<std::string>()` reads one token; it is not a spelling for line input. This difference matters whenever line and token reads are combined.

```cpp
// <vix/Input.hpp>
auto line = vix::input();          // complete line, including ordinary spaces
auto count = vix::input<int>();    // one whitespace-delimited token
```

A blank line is successful input with an empty string. End of input before any line bytes is `vix::input_error::end_of_input`. End of input after some line bytes returns that final line. Typed conversion rejects a valid numeric prefix followed by other characters; `12x` is not silently accepted as 12. Invalid syntax and a value outside the destination type's range are reported separately. These distinctions let a caller decide whether to request new data, terminate input, or report a specific error without relying on a sentinel value.

## The delimiter is part of the model

A typed read consumes its token but leaves the first following delimiter for the next operation. If a number ends at a newline, the next line read can therefore return an empty line. Discarding that delimiter automatically would make mixed token and line input lose information. The behavior is useful when parsing a structured stream, but applications that change parsing modes must account for it explicitly. The [Input reference](/docs/reference/standard/functions/input/) defines the exact supported conversions and error identities.

The reader processes an open input stream incrementally. A line becomes available when its newline arrives; it need not wait for the producer to close the stream. A large block read that waited to fill its entire buffer would have reduced call overhead for some bulk workloads but could delay an interactive line indefinitely. That latency and progress trade-off shaped the character-oriented implementation.

A single line or string token is limited to 1 MiB. A floating token is limited to 256 bytes. When a line exceeds its limit, the implementation drains the rest of that line before reporting `resource_limit`, so the next line begins at a defined boundary if draining succeeds. A failure while draining is a read failure. These are per-operation limits, not bounds on a process's total allocations or time spent waiting for a producer.

## Prompts and ownership

An optional prompt is borrowed for the duration of a call. It is written literally to stdout and flushed before the read begins. Prompt failure has its own error identity because a caller may care whether the user saw the question. Input calls serialize access to their own stdin path. Prompt output coordinates with `vix::print`, but Input does not own stdin or prevent other libraries from buffering it independently. Mixing `std::cin`, `scanf`, direct descriptor reads, and Vix Input against the same stream requires an application-level ownership rule.

The returned string owns its bytes; the prompt is not retained. Floating conversion depends on floating `std::from_chars` availability in the selected C++ library. The public header rejects Android and WASI, and some tested Apple libc++ configurations do not provide the floating conversion overload. The [public implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Input.hpp) makes these limits visible at compile time. Other failures remain runtime outcomes, not compiler diagnostics.
