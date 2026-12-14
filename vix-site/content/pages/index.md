# Vix.cpp

A C++ programming platform for software that works directly with files, processes, networks, and concurrent operations.

Vix.cpp combines a shared Standard, six system Domains, and a native Toolchain. Write ordinary C++20, begin with one source file, and add a project manifest when the program needs more structure. The public documentation describes each capability together with its ownership and platform limits.

[Get started](/learn/) · [Read the documentation](/docs/) · [Explore downloads](/downloads/)

<!-- home-split -->

## One programming model

The [Standard](/docs/standard/) defines results, errors, completion, cancellation, and time. The [Domains](/docs/domains/) apply those contracts to Files, Process, Network, Concurrency, TLS, and HTTP. The [Toolchain](/docs/toolchain/) creates, builds, runs, tests, and manages native projects and packages.

## Begin with a source file

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("Hello, world!");
}
```

Save this as `main.cpp` and run `vix main.cpp`. When you need several targets or package dependencies, create a project with `vix new app`.

## Learn and verify

Use [Learn](/learn/) for a guided first program, [Documentation](/docs/) for supported contracts, and [Engineering](/engineering/) for specifications, decisions, and technical records. The [Downloads](/downloads/) page is the entry point for official distributions and their verification requirements.
