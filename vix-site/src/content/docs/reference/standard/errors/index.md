# Input error identities

All six identities have domain `vix.input` and are defined in `<vix/Input.hpp>`. Compare the full identity, including domain and code. They are returned in a failed `Result`; they are not Toolchain diagnostic identifiers.

## End Of Input

`vix::input_error::end_of_input` (code `1`). No byte was available before a line or token began.

## Invalid Syntax

`vix::input_error::invalid_syntax` (code `2`). The entire token did not match the requested numeric type.

## Numeric Range

`vix::input_error::numeric_range` (code `3`). A numeric token exceeded the representable range.

## Read Failure

`vix::input_error::read_failure` (code `4`). The underlying input stream reported an error, including a failed pushback.

## Prompt Failure

`vix::input_error::prompt_failure` (code `5`). Writing or flushing an explicit prompt failed.

## Resource Limit

`vix::input_error::resource_limit` (code `6`). A line or string token exceeded 1 MiB, or a floating token exceeded 256 bytes.

## Source code

- [Input.hpp — public identities and emission paths](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Input.hpp)

## Related documentation

- [Input and output](/docs/standard/input-output/)
- [`input()` API](/docs/reference/standard/functions/input/)
- [`ErrorIdentity` API](/docs/reference/standard/types/erroridentity/)
