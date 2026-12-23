# Owning and consuming a result

A [`Result<T>`](/docs/reference/standard/types/result/) owns its active `T` or [`Error`](/docs/reference/standard/types/error/). This makes it suitable for returning a resource with RAII ownership. It does not require `T` to be copyable: a move-only file handle or `std::unique_ptr` can be a payload.

## Borrow or transfer

On an lvalue result, `value() &` returns `T&` and `value() const &` returns `const T&`. A reference obtained this way must not outlive the result or a later move of its contents. The rvalue `value() &&` returns `T&&` and marks the payload consumed. For ordinary transfer, use `take()`: it marks the payload consumed before moving it out. If `T`'s move throws, that transfer cannot be retried.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <memory>

vix::Result<std::unique_ptr<int>> make_number()
{
    return std::make_unique<int>(42);
}

int main()
{
    auto result = make_number();
    if (!result)
    {
        return 1;
    }
    auto number = result.take();
    return vix::print(*number) ? 0 : 1;
}
```

```console
$ vix main.cpp
42
```

Here the result owns the pointer until `take()` transfers it. The pointer's RAII destructor remains responsible for releasing its resource. A successful result still converts to `true` after consumption. Do not call `value()` or `take()` again on it.

## Copy and move constraints

Copy construction copies the active outcome and consumption state when `T` supports copying. Move construction follows the contained type's move behavior. Copy and move assignment are deleted. Default construction is deleted because a result must already contain an outcome. `Result<T>` rejects references, cv-qualified types, arrays, `void` and `Error` as `T`; use [`Result<void>`](/docs/reference/standard/types/result-void/) for a success with no value.

A result cannot store a borrowed C++ reference directly. You can store a pointer or another explicit view, but then *your* interface must define the pointee's lifetime and synchronization. See [error propagation](/docs/standard/results/error-propagation/) for preserving ownership across layers.
