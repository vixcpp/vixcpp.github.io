## Interoperability with C++ {#interoperability}

`vix::Error` is a value with a Vix [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/). It is not a `std::exception`, `std::error_code`, `std::error_condition` or `std::error_category`. `std::system_error` carries a `std::error_code` through C++ exceptions; a Vix `Error` does not inherit from it. A system call's `errno` is likewise a separate, transient facility.

When adapting an external failure, define an identity owned by the Vix-facing abstraction and copy the relevant external detail into a message or context. Do this at a boundary where the application understands the meaning. Do not assume Vix automatically converts every exception or operating-system code.

**Excerpt — external code already captured by the caller:**

```cpp
constexpr auto read_failed = vix::ErrorIdentity::define<"example.files">(1);
vix::Error failure(read_failed, "read failed");
failure = std::move(failure).with_context({"native_code", std::to_string(native_code)});
```

This excerpt assumes `native_code` is a valid captured integer and includes `<vix/Error.hpp>`, `<string>` and `<utility>`. A numeric native code is diagnostic context here, not automatically a stable Vix identity. Preserve platform information if the caller needs to interpret it.

[`Result<T>`](/docs/reference/standard/types/result/) carries `Error` as its failure alternative in C++20. `std::expected<T, E>` is a separate C++23 facility; adapting between it and Vix requires explicit code and a policy for `E`. An exception-catching boundary can also construct an `Error`, but only if that translation preserves the needed information and does not mislabel an unknown exception. See [Result interoperability](/docs/standard/results/#interoperability) for outcome-level differences.
