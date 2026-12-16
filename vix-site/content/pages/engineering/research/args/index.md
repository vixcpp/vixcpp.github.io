# Borrowing process arguments without hiding their lifetime

C++ already passes process arguments to `main(int argc, char** argv)`. A platform interface need not copy or parse them merely to make iteration convenient. Vix [Arguments](/docs/reference/standard/types/arguments/) is a read-only view that separates the program name from user arguments. Inside `main`, the view can be used as follows:

```cpp
auto arguments =
    vix::args(argc, argv);

for (auto argument : arguments)
{
    if (!vix::print(argument))
    {
        return 1;
    }
}
```

`size()`, indexing, and iteration refer to the user arguments. `program()` refers to `argv[0]` when present. Construction stores the supplied count and pointer; it neither scans the strings nor copies their bytes. That makes creation independent of total argument length, but it also leaves storage ownership with the host process and caller.

A `std::span<char* const>` could expose the array with little machinery. It does not itself distinguish the program name, and its elements remain character pointers through which mutation is possible. `Arguments` expresses a narrower read-only view as `std::string_view` values. This is a semantic choice, not a claim that wrappers are inherently faster than a span or direct `argv` use.

## The cost is deferred

The view's construction does not calculate string lengths. Calling `program()`, indexing, or dereferencing an iterator forms a `string_view` from a null-terminated C string and therefore scans that selected string for its length. An owning `std::vector<std::string>` pays for copying and allocations at construction but caches lengths and can survive the original argument storage. The alternatives trade construction cost, traversal cost and lifetime independence.

A prototype comparison used 20 user arguments of 29 bytes each, Linux x86-64, GCC 13.3.0, C++20 `-O2`, and five repetitions. The values below are medians per collection construction or traversal of all 20 arguments:

| Representation | Create | Traverse |
| --- | ---: | ---: |
| `argv` | 8.00 ns | 43.26 ns |
| `std::span` | 11.83 ns | 48.38 ns |
| `Arguments` | 15.78 ns | 52.22 ns |
| `std::vector` | 470.66 ns | 21.42 ns |

The first three representations made no measured C++ allocations during construction; the copying `std::vector<std::string>` made 21 for these arguments. The owning vector pays at construction but traverses faster because its strings retain lengths. The CPU was not isolated, and the measurement includes a volatile escape. These are prototype observations rather than a repeat against the current release; single-digit nanosecond differences are directional. The useful conclusion is the shape of the trade-off, not a universal ranking.

## A borrowed value is not an owning value

The pointer array and pointed-to null-terminated strings must remain valid while the view and any returned `string_view` are used. Copying or moving the `Arguments` object does not extend that lifetime. Mutation of the underlying bytes can change later observations or invalidate existing views; concurrent mutation needs synchronization. Invalid count, null accessed entries, or out-of-range indexing violate the current contract and terminate in both Debug and Release builds rather than returning an error result.

`Arguments` does not interpret flags, options, paths, or application syntax. Keeping parsing out of the view lets command-line policy remain with the application. The [public header](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Args.hpp) shows the view and its contract checks; [program arguments](/docs/standard/arguments/) explains ordinary use.
