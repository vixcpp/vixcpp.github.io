# Process functions

The Domain has one public free function. Configure a [`ProcessSpec`](/docs/reference/process/types/processspec/) first; construction and configuration do not launch a child.

- [`vix::process::spawn()`](/docs/reference/process/functions/spawn/) attempts to start one configured child and returns a managed [`Process`](/docs/reference/process/types/process/) on success. It does not wait for child exit.

## Example

```cpp
auto started = vix::process::spawn(spec);
if (!started)
{
    // Inspect started.error() to classify the launch failure.
}
else
{
    auto child = started.take();
    // Observe the child's outcome with child.wait() when appropriate.
}
```

Here `spec` is a configured `vix::process::ProcessSpec`. If its stdout or stderr is piped, arrange to drain those streams before a blocking wait can depend on the child writing more output.

## Source code

- [Process.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Process.hpp#L839)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [WASI provider: unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Getting started](/docs/domains/process/getting-started/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
