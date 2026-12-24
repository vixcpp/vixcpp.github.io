## Result: Inspecting results {#inspecting-results}

Always decide which alternative is active before accessing it. The conversion is explicit: `if (result)`, `if (!result)` and `static_cast<bool>(result)` all inspect the outcome. It does **not** inspect a boolean payload and does **not** say whether a successful value has already been consumed.

```cpp
// Fragment: assume result is a vix::Result<int>.
if (result)
{
    const int &number = result.value();
    // Use number only while the result and its stored value remain valid.
}
else
{
    const vix::Error &failure = result.error();
    // Compare failure.identity() to a known ErrorIdentity.
}
```

The `value()` lvalue overload returns `T&`; on a const lvalue it returns `const T&`. Neither consumes. [`take()`](/docs/reference/standard/types/result/#take) moves the value out and records consumption. [`error()`](/docs/reference/standard/types/result/#error) has mutable, const and rvalue overloads. An rvalue `value()` also records consumption; an rvalue `error()` does not have a corresponding consumed flag.

A `true` result may be consumed. There is no public `has_value_available()` probe. Keep your program's ownership flow explicit: after calling `take()` or rvalue `value()`, stop accessing that payload. [`Result<void>`](/docs/standard/results/#result-void) has no value accessor. Wrong-alternative access terminates; see [contract violations](/docs/standard/results/#contract-violations).
