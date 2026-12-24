## Ownership and lifetime {#ownership-and-lifetime}

`Error` owns its identity value, its message string and its context records. It retains a cause through shared ownership of an immutable `Error`. The accessors deliberately expose **borrowed** observations, so an accessor result is not a lifetime extension.

```text
outer Error ──owns──► message string
          ├─owns──► Context[] ──owns──► key/value strings
          └─shares─► immutable cause Error
message() ──borrows──► message characters
contexts() ─borrows──► Context[]
cause() ───borrows──► cause Error
```

| Accessor | Exact returned type | Storage and safe retention |
| --- | --- | --- |
| [`identity()`](/docs/reference/standard/types/error/#identity) | `const ErrorIdentity&` | Member of this `Error`; copy the small identity value to retain it. Its *domain view* refers to static storage. |
| [`message()`](/docs/reference/standard/types/error/#message) | `std::string_view` | Characters owned by this `Error`; copy into `std::string` for independent text. |
| [`contexts()`](/docs/reference/standard/types/error/#contexts) | `std::span<const Context>` | Records owned by this `Error`; copy the records for independent storage. |
| [`cause()`](/docs/reference/standard/types/error/#cause) | `const Error*` or `nullptr` | Retain an owning `Error` rather than the pointer alone. |

Destruction, assignment and movement of the owner can invalidate its outstanding references, views or pointers. Appending context to an rvalue may reallocate its vector. A copied `Error` has its own message and contexts, but may share the same cause object. **Do not infer** that a pointer obtained from one copy remains valid after that copy is destroyed merely because another copy might share the cause. Use the documented owner lifetime rule.

```cpp
std::string independent_text = std::string(error.message()); // Copies characters.
auto borrowed_text = error.message();                         // Does not copy characters.
```

These are excerpts assuming `error` remains alive. The second view must not escape that lifetime. No dangling-view example is executed; reading one would have undefined C++ behavior. See [copying and moving](/docs/standard/errors/#copying-and-moving) for ownership transfer.
