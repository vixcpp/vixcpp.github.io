# Input error identities

**Header:** `<vix/Input.hpp>` · **Namespace:** `vix::input_error` · **Domain:** `vix.input`

The six public identities classify failed calls to [`vix::input()`](/docs/reference/standard/functions/input/). Compare the complete [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), including its domain. These are runtime error values, not Toolchain diagnostic codes. Input failure does not produce a partial value through `Result`.

| Identity | Code | Meaning |
| --- | ---: | --- |
| [`end_of_input`](/docs/reference/standard/errors/end_of_input/) | 1 | Input ended before a line or token began. |
| [`invalid_syntax`](/docs/reference/standard/errors/invalid_syntax/) | 2 | A numeric token did not match the requested type. |
| [`numeric_range`](/docs/reference/standard/errors/numeric_range/) | 3 | A numeric token was outside the requested type's range. |
| [`read_failure`](/docs/reference/standard/errors/read_failure/) | 4 | The underlying input stream or pushback operation failed. |
| [`prompt_failure`](/docs/reference/standard/errors/prompt_failure/) | 5 | Writing or flushing an explicit prompt failed. |
| [`resource_limit`](/docs/reference/standard/errors/resource_limit/) | 6 | A line or string token exceeded 1 MiB, or a floating token exceeded 256 bytes. |

### End of input

See the [`end_of_input` reference](/docs/reference/standard/errors/end_of_input/) for EOF handling.

### Invalid syntax

See the [`invalid_syntax` reference](/docs/reference/standard/errors/invalid_syntax/) for numeric parsing behavior.

### Numeric range

See the [`numeric_range` reference](/docs/reference/standard/errors/numeric_range/) for out-of-range input.

### Read failure

See the [`read_failure` reference](/docs/reference/standard/errors/read_failure/) for stream failures.

### Prompt failure

See the [`prompt_failure` reference](/docs/reference/standard/errors/prompt_failure/) for explicit prompt failures.

### Resource limit

See the [`resource_limit` reference](/docs/reference/standard/errors/resource_limit/) for per-input limits.

## Example

```cpp
auto value = vix::input<int>();
if (!value)
{
    if (value.error().identity() == vix::input_error::end_of_input)
    {
        // No numeric token began before input ended.
    }
    else
    {
        // Handle another input failure without reading a value.
    }
}
```

The fragment reads the current process's standard input. The exact response to each error belongs to the application.

## Source code

- [Input.hpp: public identities, input overloads and emission paths](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Input.hpp#L25)

## Related documentation

- [Input and output](/docs/standard/input-output/)
- [`input()` API](/docs/reference/standard/functions/input/)
- [`ErrorIdentity` API](/docs/reference/standard/types/erroridentity/)
