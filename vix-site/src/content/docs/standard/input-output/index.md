# Input and output

A native process receives standard input, standard output and standard error from its environment. [`vix::input()`](/docs/reference/standard/functions/input/) reads stdin; [`vix::print()`](/docs/reference/standard/functions/print/) writes stdout. Vix Standard does not provide an stderr equivalent. Use an appropriate C++ or operating-system interface for diagnostics on stderr.

The shell arranges redirection and pipelines before the program runs. Vix Standard reads and writes the connected streams; it does not interpret `>` or `|`. [`vix run`](/docs/toolchain/commands/run/#standard-streams-and-shell-redirection) starts a project executable with stream handling described by the Toolchain.

## Choose an operation

- [Print](/docs/standard/input-output/#print) explains supported types, formatting, write failures and call synchronization.
- [Input](/docs/standard/input-output/#input) explains lines, typed tokens, prompts, limits and recovery from invalid input.
- [Result and Error](/docs/standard/results/) explain how to handle a failed input operation.

For a POSIX shell on Linux or macOS, `vix main.cpp < values.txt` reads a file, `vix main.cpp > output.txt` redirects stdout, and `producer | vix main.cpp` connects a pipeline. PowerShell does not use shell input redirection `<` in the same way. Use `Get-Content values.txt | vix main.cpp` to pipe file content and `vix main.cpp > output.txt` to redirect output. In every case, the shell supplies the stream connection; the program's input and print calls are unchanged.

`Print.hpp` and `Input.hpp` reject Android and WASI at compile time in Vix 3.0.2. The umbrella `<vix/standard.hpp>` omits them on those targets. The other Standard components remain separately includable subject to their C++20 and target SDK requirements. See [platform support](/docs/platforms/).
