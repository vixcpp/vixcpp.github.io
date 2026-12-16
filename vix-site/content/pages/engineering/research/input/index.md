# Designing Input around observable outcomes

Input research exposed a basic ambiguity: reading a line and reading a typed token are different operations. A returned empty string can be a successful blank line, while end of input is a distinct terminal condition. Invalid text, a number outside its range, stream failure and prompt-write failure also need different treatment. The early work compared a line-oriented call with typed extraction before settling on one function name with distinct overload forms.

## Lines and tokens

In the qualified design, `input()` reads a complete line and returns an owning `Result<std::string>`. `input<T>()` reads one ASCII-whitespace-delimited token and converts the entire token to one supported type. Explicit `input<std::string>()` is therefore a token operation, not a synonym for the non-template line operation. This distinction matters when a program alternates typed and line reads: the delimiter after a typed token can affect the next line read.

The line operation removes its line terminator but does not trim ordinary spaces. An empty line is a successful empty string. A typed operation must consume a complete token before conversion; accepting a numeric prefix and leaving trailing letters would make a malformed value look valid. The research compared these choices with familiar stream extraction behavior because a single ambiguous overload would make error handling unreliable.

The candidate evaluation checked malformed tokens, numeric overflow, end of input and buffer limits as separate outcomes. The public API now uses [Standard results and input error identities](/docs/reference/standard/errors/) rather than collapsing them into `std::optional`. A failed conversion does not produce a partially converted value. The [current `input()` reference](/docs/reference/standard/functions/input/) states the supported types and exact failure contract.

The implementation's input limit is a resource bound on a single line or token, not a guarantee about all process memory. Repeated calls can still allocate result strings. A caller processing untrusted or long-running input must choose its own session limits and response to each error. A returned `Result` distinguishes an ordinary blank line from end of input, which is why a nullable string would have lost relevant information.

## Prompt and stream ownership

An optional prompt is borrowed for the call, written literally to stdout and flushed before a blocking read. Prompt failure is observable independently of a read failure. Calls to `input()` coordinate through an input mutex, and prompt output coordinates with `vix::print`; other code writing to stdout or reading stdin is outside that synchronization boundary. The returned line owns its storage. A prompt view is not retained beyond the call.

The research measured local input paths, but those measurements did not define a latency guarantee. The final qualification also retained platform limits: the audited header rejects Android and WASI, and floating typed input requires a standard library supporting floating `std::from_chars`. A program must account for those conditions rather than assuming a general Standard interface is present on every target.

## Historical and current status

`vix-input-research.md` examined a private design from baseline `2b99fa9d058ffb7300e33da2f7387057e3634b67`. `vix-input-candidate-qualification.md` evaluated an uninstalled candidate at `e73a62122503aa35895ec5ce44aa355ab028ac18`. `vix-input-final-qualification.md` recorded public integration at `b603f12c0402962a059b86c428e5d34ac8f4d618`. The current programming contract is in [input and output](/docs/standard/input-output/) and the [audited public header](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Input.hpp).
