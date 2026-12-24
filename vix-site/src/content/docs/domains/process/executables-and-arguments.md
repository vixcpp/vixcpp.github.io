## Executables and arguments {#executables-and-arguments}

An executable file contains a program; a process is one running instance of it. [`Executable::path()`](/docs/reference/process/types/executable/#path) stores a nonempty `files::Path`. An absolute path identifies a location without `PATH` lookup. A relative path is interpreted against the child working directory when the provider launches it. Neither form proves the target exists at construction time. [`Executable::search_path()`](/docs/reference/process/types/executable/#search-path) stores a UTF-8 name without `/` or `\`; the effective child `PATH` is searched when `spawn()` runs.

| Provider | Name lookup and execution |
| --- | --- |
| Linux and Android | Vix scans the effective child `PATH`, including relative and empty components, checks candidates for execute access, then calls `execve`. A candidate can change between check and execution. `execve` reports launch failure to the parent. |
| macOS | The POSIX provider uses the same effective-environment search; current systems may use `posix_spawn` for the selected path. |
| Windows | Vix searches effective `PATH` and `PATHEXT`, defaulting to `.COM` and `.EXE` when `PATHEXT` is absent, then calls `CreateProcessW` with an explicit application path. Batch scripts are not automatically launched through a command interpreter. |

On the current POSIX provider, a **relative** child working directory combined with a **relative** `PATH` entry can reject a program that exists. Use an absolute working directory or select the executable with an absolute path for that configuration. This is a current implementation limitation, not an operating-system rule.

A [`ProcessSpec`](/docs/reference/process/types/processspec/) starts with no added arguments. Every `add_argument()` stores one UTF-8 value, including an empty string or one containing spaces, quotes or backslashes. Embedded NUL and invalid UTF-8 are rejected. The caller's string view can expire after the call. The configured executable is placed in the child's program-name position; added arguments follow it. Operating-system command-line size limits still apply; the Windows provider explicitly rejects a command line of 32767 UTF-16 code units or more.

When an executable name should be resolved through the effective child `PATH`, configure it as a name and add each argument separately. This fragment prepares a specification; `spawn()` performs the lookup and launch later:

```cpp
auto executable = vix::process::Executable::search_path("worker");
if (!executable)
{
    return;
}

vix::process::ProcessSpec spec(executable.take());
if (!spec.add_argument("--mode") || !spec.add_argument("two words"))
{
    return;
}
```

The second argument remains one value despite its space. `worker` is only an illustrative program name; the application must select a trusted executable and define the appropriate environment and working directory before launch.

Direct launch does not parse `|`, `>`, `&&`, `*`, `$NAME` or a shell built-in. Passing any of those strings as an argument gives the child that string. Shell interpretation requires explicitly selecting a trusted shell executable and supplying its own documented arguments. Structured arguments avoid accidental shell expansion, but they do not make an untrusted program or unsafe child-specific option harmless.

The [environment and directory example](/docs/domains/process/#environment-and-directory) passes `"two words"` and an empty argument to a child that prints both boundaries. Its result is produced by the child program, not by a shell parser. A Windows child with a custom command-line parser can interpret `CreateProcessW`'s command-line string differently from the Microsoft CRT convention used by Vix's quoting routine; argument boundaries are verified for a CRT-style receiver, not every possible Windows parser.

### Source code {#executables-and-arguments--source-code}

- [Process.hpp: process handle, waiting, termination and pipe transfer](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp: Linux, macOS and Android provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Related documentation {#executables-and-arguments--related-documentation}

- [Process overview](/docs/domains/process/)
- [Process API reference](/docs/reference/process/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
- [Platform support](/docs/domains/process/#platform-security)
