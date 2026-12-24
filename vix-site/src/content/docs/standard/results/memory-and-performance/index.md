## Result: Memory and performance {#memory-and-performance}

A `Result<T>` stores either `T` or `Error`, plus an indication that a successful payload was consumed. The current implementation uses `std::variant<T, Error>` and a boolean. `Result<void>` uses a success marker or `Error`. This explains why object size and alignment depend on both alternatives and their ABI; it is not a promise of a fixed layout or binary compatibility across toolchains.

### Inspect object size locally {#memory-and-performance--inspect-object-size-locally}

The following output was observed with Vix 3.0.2 on Linux x86-64 using GCC 13. The two numbers on each line are `sizeof` and `alignof` in bytes. Re-run the program for your target; these values are not portable ABI contracts.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <memory>
#include <string>

int main()
{
    return vix::print("int: ", sizeof(vix::Result<int>), alignof(vix::Result<int>)) &&
           vix::print("string: ", sizeof(vix::Result<std::string>), alignof(vix::Result<std::string>)) &&
           vix::print("unique_ptr: ", sizeof(vix::Result<std::unique_ptr<int>>), alignof(vix::Result<std::unique_ptr<int>>)) &&
           vix::print("void: ", sizeof(vix::Result<void>), alignof(vix::Result<void>)) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
int:  112 8
string:  112 8
unique_ptr:  112 8
void:  104 8
```

The [direct source execution command](/docs/toolchain/commands/run/) runs this complete program.

| Cost | Where it comes from |
| --- | --- |
| Result object storage | Space and alignment for the active alternative, variant bookkeeping and the consumption flag. |
| Copy construction | Copies the active `T` or `Error` and its associated data, if copying is available. |
| Move construction and `take()` | Follow `T` or `Error` move behavior and exception specification. |
| `std::string`, `std::vector`, custom resources | May allocate or manage storage independently of Result. |
| Error message, context and cause | Diagnostic data may allocate; Vix's allocation-failure policy applies to its controlled operations. |

Do not infer that Result is universally allocation-free, faster than exceptions, or constant-size for all payloads. Measure the full application path if performance matters. Avoid copying a very large `T` merely to inspect it; borrow with `value() const &` while the Result remains alive, or transfer with `take()` when ownership is needed. Do not publish a performance comparison without a reproducible workload and compiler configuration.

The current representation is useful for reasoning about costs, but application code should depend on the [public contract](/docs/reference/standard/types/result/), not on private member layout. See [guarantees and limitations](/docs/standard/results/#guarantees-and-limitations).
