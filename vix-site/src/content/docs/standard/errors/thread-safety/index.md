## Thread safety {#thread-safety}

An immutable `ErrorIdentity` can be read concurrently. Different copies of an `Error` can be observed independently. Concurrent const observation of one unchanged `Error`, including its immutable cause, is supported. This does not make an `Error` a synchronized mutable container.

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

#include <string>
#include <thread>

int main()
{
    constexpr auto failed = vix::ErrorIdentity::define<"example.task">(1);
    const vix::Error error(failed, "task failed");
    bool left = false;
    bool right = false;
    std::thread first([&] { left = error.identity() == failed && error.message() == "task failed"; });
    std::thread second([&] { right = error.identity() == failed && error.message() == "task failed"; });
    first.join();
    second.join();
    return vix::print(std::string("readers=") + (left && right ? "ok" : "failed")) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
readers=ok
```

The threads read the same immutable object. Each writes only its own `bool`; `join()` completes both writes before `main()` reads the flags. There is no concurrent mutation of the error or of a returned view.

| Operation | Rule |
| --- | --- |
| Read a published immutable identity | May be shared across threads. |
| Read the same unchanged `Error` | Concurrent const observation is safe. |
| Enrich independent copies | Each copy is independent at the outer layer; shared causes are immutable. |
| Assign, move or destroy an `Error` while another thread reads it | Synchronize externally; borrowed views otherwise risk invalidation and data races. |
| Change a `Context` record while another thread reads it | Synchronize externally. |

The shared ownership used for causes does not synchronize mutation of the outer error, its message or its context vector. A borrowed pointer or span does not acquire a lock. Establish a happens-before relationship before publishing an error and before retiring its owner. Do not test a data race as if it had a deterministic result.
