## Error messages {#messages}

The identity lets code select a response; a message gives a human an explanation. [`message()`](/docs/reference/standard/types/error/#message) returns a borrowed `std::string_view`. [`has_message()`](/docs/reference/standard/types/error/#has-message) is true **only when the stored string is nonempty**. An error constructed with `""` is observably the same as one without a message for this predicate.

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

#include <string>

int main()
{
    constexpr auto rejected = vix::ErrorIdentity::define<"example.input">(1);
    const vix::Error bare(rejected);
    const vix::Error empty(rejected, "");
    const vix::Error detailed(rejected, "value is missing");
    const std::string summary = std::string("bare=") + (bare.has_message() ? "yes" : "no") +
                                " empty=" + (empty.has_message() ? "yes" : "no") +
                                " detailed=" + (detailed.has_message() ? "yes" : "no");
    if (!vix::print(summary)) return 1;
    return vix::print(detailed.message()) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
bare=no empty=no detailed=yes
value is missing
```

The three errors could all have the same identity. Do not branch on message text: a future release can improve wording without changing the failure meaning. No universal UTF-8 validation or localization is imposed on the stored string. The caller decides what is appropriate for its audience.

The error owns the message storage. A copied `std::string_view` still borrows that storage; it does not copy the characters. Destroying, assigning or moving the owning `Error` can invalidate a previously obtained view. Copy the characters into an independent `std::string` if the text must outlive the error. See [ownership and lifetime](/docs/standard/errors/#ownership-and-lifetime).
