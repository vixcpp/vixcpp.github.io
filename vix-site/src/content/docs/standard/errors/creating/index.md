## Creating errors {#creating}

An [`Error`](/docs/reference/standard/types/error/) always starts with a valid identity. There is no default constructor and no success-valued `Error`. The four constructors represent four combinations: identity only; identity and message; identity and cause; or identity, message and cause.

**Excerpts — construction forms:**

```cpp
constexpr auto failed = vix::ErrorIdentity::define<"example.config">(1);
vix::Error bare(failed);
vix::Error explained(failed, "configuration rejected");
vix::Error translated(failed, bare);
vix::Error detailed(failed, "configuration rejected", bare);
```

The excerpt assumes `<vix/Error.hpp>`. A message is copied or moved into owned `std::string` storage. A cause is an `Error` value copied or moved into shared immutable ownership; it is not merely a borrowed pointer. The identity-only constructor is `explicit` and `noexcept`; do not infer the same exception guarantee for the other constructors. Constructing a cause may allocate. Argument construction before entering Vix follows ordinary C++ rules.

For an executable comparison of no message, empty text and nonempty text, continue to [error messages](/docs/standard/errors/#messages). For a cause example, see [context and causes](/docs/standard/errors/#context-and-causes). Building an `Error` does not automatically produce a failed [`Result`](/docs/reference/standard/types/result/), print to stderr or exit the process.
