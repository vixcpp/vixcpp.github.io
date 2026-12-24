## Result: Success and failure {#success-and-failure}

A returned value is not a status flag. In particular, `false`, zero, an empty string or container, a null pointer, and an empty `std::optional` can all be valid *successful payloads*. Only the [`Result<T>` conversion to bool](/docs/reference/standard/types/result/#operator-bool) answers whether the operation succeeded.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <optional>
#include <string>
#include <vector>

constexpr auto unavailable = vix::ErrorIdentity::define<"example.result">(1);

int main()
{
    vix::Result<bool> flag = false;
    vix::Result<int> zero = 0;
    vix::Result<std::string> text = std::string{};
    vix::Result<std::vector<int>> items = std::vector<int>{};
    vix::Result<std::optional<int>> missing = std::optional<int>{};
    vix::Result<int *> pointer = static_cast<int *>(nullptr);
    vix::Result<int> failed = vix::Error(unavailable);
    if (!vix::print("flag: ", static_cast<bool>(flag), ", value: ", flag.value()) ||
        !vix::print("zero: ", static_cast<bool>(zero), ", value: ", zero.value()) ||
        !vix::print("empty payloads: ", static_cast<bool>(text) && static_cast<bool>(items) && static_cast<bool>(missing) && static_cast<bool>(pointer)) ||
        !vix::print("failure: ", static_cast<bool>(failed)))
    {
        return 1;
    }
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp
flag:  true , value:  false
zero:  true , value:  0
empty payloads:  true
failure:  false
```

The [direct source execution command](/docs/toolchain/commands/run/) runs this complete program.

The printed `flag` status is true while its value is false. The empty payloads are successful because their `Result` objects contain values, even though those values are empty or null. `failed` contains an [`Error`](/docs/reference/standard/types/error/) and therefore converts to false. Do not use the payload as a substitute for the result's status.

### Construct each alternative {#success-and-failure--construct-each-alternative}

A `T` constructs success by copy from an lvalue or by move from an rvalue. An `Error` constructs failure in the same way. These constructors are *implicit*, so a function returning `Result<int>` may write `return 12;` or `return vix::Error(identity);`. The exact failure identity is supplied by [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/); compare identities, not diagnostic message strings.

After a true status check, [`value()`](/docs/reference/standard/types/result/#value) borrows the value or [`take()`](/docs/reference/standard/types/result/#take) transfers it. After a false check, [`error()`](/docs/reference/standard/types/result/#error) accesses the error. Accessing the other alternative is a [contract violation](/docs/standard/results/#contract-violations), not another operational failure. For a function returning both alternatives, continue to [returning results](/docs/standard/results/#returning-results).
