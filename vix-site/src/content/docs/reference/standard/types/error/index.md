# vix::Error

**Header:** `<vix/Error.hpp>` · **Namespace:** `vix` · **Category:** public value type

An owned description of an operational failure. Every instance has an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/); optional message, contexts and one direct cause add explanation without defining identity.

## Declaration

```cpp
class Error
{
public:
    struct Context
    {
        std::string key;
        std::string value;
    };

    Error() = delete;
    explicit Error(ErrorIdentity identity) noexcept;
    Error(ErrorIdentity identity, std::string message);
    Error(ErrorIdentity identity, Error cause);
    Error(ErrorIdentity identity, std::string message, Error cause);
    Error(const Error &other);
    Error(Error &&) noexcept = default;
    Error &operator=(const Error &other);
    Error &operator=(Error &&) noexcept = default;
    ~Error() = default;

    [[nodiscard]] constexpr const ErrorIdentity &identity() const noexcept;
    [[nodiscard]] std::string_view message() const noexcept;
    [[nodiscard]] bool has_message() const noexcept;
    [[nodiscard]] const Error *cause() const noexcept;
    [[nodiscard]] bool has_cause() const noexcept;
    [[nodiscard]] std::span<const Context> contexts() const noexcept;
    [[nodiscard]] Error with_context(Context context) const &;
    [[nodiscard]] Error with_context(Context context) &&;
};
```

The declaration omits private representation. [`Context`](/docs/reference/standard/types/error-context/) is a public nested struct, not an error domain.

## Contract

| Property | Behavior |
| --- | --- |
| Ownership | Message and context strings are owned. Copies duplicate them; an immutable cause is shared. |
| Borrowing | `identity()`, `message()`, `contexts()` and `cause()` return borrowed access. Keep the owner alive and unchanged during use. |
| Thread safety | Concurrent const observation of an unchanged error is safe. Concurrent assignment, movement, destruction or mutation requires synchronization. |
| Allocation failure | Certain Vix-controlled `std::bad_alloc` cases during diagnostic operations terminate; they do not return another `Error`. Caller argument construction is outside this guarantee. |

## Public interface

| Member | Role |
| --- | --- |
| [`construction`](#construction) | Four forms with identity, message and/or cause. |
| [`copy_move`](#copy-move) | Copy, move and assign an error. |
| [`identity`](#identity) | Borrow the stable identity. |
| [`message`](#message), [`has_message`](#has-message) | Inspect diagnostic text. |
| [`cause`](#cause), [`has_cause`](#has-cause) | Inspect the optional direct cause. |
| [`contexts`](#contexts), [`with_context`](#with-context) | Read or append diagnostic context. |

## Member contracts

### Construction

```cpp
Error() = delete;
explicit Error(ErrorIdentity identity) noexcept;
Error(ErrorIdentity identity, std::string message);
Error(ErrorIdentity identity, Error cause);
Error(ErrorIdentity identity, std::string message, Error cause);
```

Every form requires a valid identity. The identity-only form creates no message, context or cause and is the only constructor here declared `noexcept`. The message form owns the passed string. A cause form retains a copy or moved `Error` through immutable shared ownership and can allocate. The four forms do not automatically produce an exception, diagnostic or process exit status. `Error()` is deleted.

### Copy Move

```cpp
Error(const Error &other);
Error(Error &&) noexcept = default;
Error &operator=(const Error &other);
Error &operator=(Error &&) noexcept = default;
```

Copy construction/assignment preserve identity and copy message and context entries; the immutable cause is shared. Copy assignment uses a temporary copy before replacement, so allocation failure in its controlled copy path terminates rather than leaving a partially copied error. Move operations transfer resources and are `noexcept`. The moved-from object remains assignable and destructible; its diagnostic contents should not be relied on. Previously borrowed views may be invalid after assignment or movement. These operations do not make concurrent mutation safe.

### Identity

```cpp
[[nodiscard]] constexpr const ErrorIdentity &identity() const noexcept;
```

Returns a const reference to the identity member of this error. It remains unchanged by `with_context()`. Do not retain the reference beyond owner lifetime; copy the identity value if needed. A cause has its own identity, which is not returned by this accessor.

### Message

```cpp
[[nodiscard]] std::string_view message() const noexcept;
```

Returns a borrowed view of this error's owned message. It may be empty. The view does not extend the owner's lifetime and may be invalidated by movement, assignment or destruction. Message bytes have no universal encoding guarantee and do not participate in identity comparison.

### Has Message

```cpp
[[nodiscard]] bool has_message() const noexcept;
```

Returns true exactly when the stored message string is nonempty. An explicitly supplied empty message returns false.

### Cause

```cpp
[[nodiscard]] const Error *cause() const noexcept;
```

Returns a pointer to the immutable direct cause or `nullptr`. The pointer is borrowed from this owning error; do not use it after the owner is destroyed, assigned or moved. A copied error may share cause storage, but that does not lengthen the documented lifetime of a pointer obtained from a different owner. Follow `cause()` repeatedly for a chain; no automatic search or aggregation is performed.

### Has Cause

```cpp
[[nodiscard]] bool has_cause() const noexcept;
```

Returns true when a direct cause is retained. It does not indicate how deep the chain is.

### Contexts

```cpp
[[nodiscard]] std::span<const Context> contexts() const noexcept;
```

Returns an ordered borrowed span of this error's context entries. Empty for a newly constructed error. Duplicate keys and empty values are retained; this is not a map. Copy the records if they must outlive the error. Appending to a movable error, assigning, moving or destroying it may invalidate a previously returned span.

### With Context

```cpp
[[nodiscard]] Error with_context(Context context) const &;
[[nodiscard]] Error with_context(Context context) &&;
```

The `const &` overload returns an enriched **copy** and leaves the lvalue unchanged. The `&&` overload appends to the movable error and returns it by move. Both retain identity and cause and append exactly one context entry in insertion order. Context strings are owned by the returned error. Neither overload promises no allocation or validates the key/value. Vix-controlled `std::bad_alloc` in the body terminates; construction of the by-value `context` argument happens before entry and follows normal C++ rules. Do not use stale views into a moved or assigned object.

## Special members

### Destructor

```cpp
~Error() = default;
```

Destroys this error's message and contexts and releases its shared ownership of the cause. Borrowed observations from this owner are no longer valid.

## Example

```cpp
constexpr auto invalid = vix::ErrorIdentity::define<"example.config">(1);
const vix::Error original(invalid, "invalid configuration");
const auto detailed = original.with_context({"field", "limit"});
```

This excerpt assumes `<vix/Error.hpp>`. The [complete context program](/docs/standard/errors/context-and-causes/) shows the resulting entries.

## Source code

- [Public declaration and inline implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Error.hpp#L95)
- [Controlled allocation failure helper](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/detail/AllocationFailure.hpp)

## See also

- [ErrorIdentity](/docs/reference/standard/types/erroridentity/)
- [Error::Context](/docs/reference/standard/types/error-context/)
- [Ownership and lifetime](/docs/standard/errors/ownership-and-lifetime/)
