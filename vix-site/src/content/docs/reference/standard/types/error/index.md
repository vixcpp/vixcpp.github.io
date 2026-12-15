# vix::Error

**Header:** `<vix/Error.hpp>` · **Namespace:** `vix`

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
    Error(const Error& other);
    Error(Error&&) noexcept = default;
    Error& operator=(const Error& other);
    Error& operator=(Error&&) noexcept = default;
    ~Error() = default;

    [[nodiscard]] constexpr const ErrorIdentity& identity() const noexcept;
    [[nodiscard]] std::string_view message() const noexcept;
    [[nodiscard]] bool has_message() const noexcept;
    [[nodiscard]] const Error* cause() const noexcept;
    [[nodiscard]] bool has_cause() const noexcept;
    [[nodiscard]] std::span<const Context> contexts() const noexcept;
    [[nodiscard]] Error with_context(Context context) const&;
    [[nodiscard]] Error with_context(Context context) &&;

private:
    // Representation and inline definitions omitted from this excerpt.
};
```

An owned diagnostic value for a recoverable operation failure.

An error always has an identity. Message and context strings are owned; returned views borrow the `Error`. A cause is owned through an immutable shared pointer and may be absent. Copying shares the cause and copies message/context. Vix-controlled diagnostic allocation exhaustion terminates. Concurrent const reads are safe; concurrent mutation or move of the same object requires synchronization.

## Contract

| Aspect | Behavior |
| --- | --- |
| Construction | Every error needs an `ErrorIdentity`; constructors optionally accept an owned message and nested cause. |
| Return and lifetime | `identity()` borrows the identity; `message()` and `contexts()` borrow storage in this object; `cause()` is nullable and non-owning. |
| Ownership | Messages and contexts are owned; copies share an immutable cause through shared ownership. |
| Failure and exceptions | Vix-controlled diagnostic allocation exhaustion terminates. Caller-side string construction follows ordinary C++ behavior. |
| Thread safety | Concurrent const reads of an immutable error are safe; moving or changing the same object requires synchronization. |
| Comparison | Inspect the identity for program logic. Message and context text are diagnostic details, not identity. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`construction`](#construction) | Construct with identity, optional message, and optional nested cause. |
| [`copy_move`](#copy-move) | Copy or move an error and its diagnostic data. |
| [`identity`](#identity) | `const ErrorIdentity& identity() const noexcept`: Stable domain and code. |
| [`message`](#message) | `std::string_view message() const noexcept`: Borrow the diagnostic message; it may be empty. |
| [`has_message`](#has-message) | `bool has_message() const noexcept`: Whether a nonempty message exists. |
| [`cause`](#cause) | `const Error* cause() const noexcept`: Pointer to immutable cause, or null. |
| [`has_cause`](#has-cause) | `bool has_cause() const noexcept`: Whether a nested cause exists. |
| [`contexts`](#contexts) | `std::span<const Context> contexts() const noexcept`: Borrow the ordered context records. |
| [`with_context`](#with-context) | Return an enriched error without changing its identity; the lvalue overload copies this error, the rvalue overload consumes it. |

## Member contracts

### Construction

```cpp
explicit Error(ErrorIdentity identity) noexcept;

Error(ErrorIdentity identity, std::string message);

Error(ErrorIdentity identity, Error cause);

Error(ErrorIdentity identity, std::string message, Error cause);
```

Construct with identity, optional message, and optional nested cause.

### Copy Move

```cpp
Error(const Error &other);

Error(Error &&) noexcept = default;

Error &operator=(const Error &other);

Error &operator=(Error &&) noexcept = default;
```

Copy or move an error and its diagnostic data.

### Identity

`const ErrorIdentity& identity() const noexcept`

Stable domain and code.

### Message

`std::string_view message() const noexcept`

Borrow the diagnostic message; it may be empty.

### Has Message

`bool has_message() const noexcept`

Whether a nonempty message exists.

### Cause

`const Error* cause() const noexcept`

Pointer to immutable cause, or null.

### Has Cause

`bool has_cause() const noexcept`

Whether a nested cause exists.

### Contexts

`std::span<const Context> contexts() const noexcept`

Borrow the ordered context records.

### With Context

```cpp
[[nodiscard]] Error with_context(Context context) const &;

[[nodiscard]] Error with_context(Context context) &&;
```

Return an enriched error without changing its identity.


## Special members

### Destructor

`~Error() = default;`

Destroy owned message and contexts and release shared cause ownership.

## Example

```cpp
constexpr auto unavailable =
    vix::ErrorIdentity::define<"example.operation">(1);

const vix::Error failure(unavailable, "operation unavailable");
const auto detailed = failure.with_context({"operation", "read"});

if (detailed.identity() == unavailable)
{
    // Handle the stable identity; display message and context as diagnostics.
}
```

For a complete program, see [results and errors](/docs/standard/results-errors/).

## Source code

- [Error.hpp: public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Error.hpp#L95)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/results-errors/)
