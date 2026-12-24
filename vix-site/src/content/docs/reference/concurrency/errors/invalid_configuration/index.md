# vix::concurrency::errors::invalid_configuration

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `invalid_configuration` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `1`.

## Declaration

```cpp
inline constexpr auto invalid_configuration = ErrorIdentity::define<"vix.concurrency">(1);
```

## Emission and handling

Reported when max_concurrency is zero, the total requested capacity overflows, or requested sizes exceed supported container limits.

**Observation:** `ExecutionResource::create()` returns a failed `Result` before a usable resource exists.

**Response:** Set `max_concurrency` to at least one and choose values whose sum and container sizes are supported. This is a configuration error; retrying unchanged values does not help.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

Validate resource creation before submitting work:

```cpp
vix::concurrency::ExecutionResource::Options options{};
options.max_concurrency = 0;

auto created = vix::concurrency::ExecutionResource::create(options);

if (!created && created.error().identity() ==
                    vix::concurrency::errors::invalid_configuration)
{
    // Choose a positive worker count before trying again.
}
```

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
