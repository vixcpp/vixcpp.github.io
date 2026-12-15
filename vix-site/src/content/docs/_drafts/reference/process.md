# Process API Reference

The public entry point `<vix/process/ProcessDomain.hpp>` includes the Process Domain types and operations. These interfaces describe native process creation, standard-stream configuration and lifetime observation, and return `Result<T>` or `Completion<T>` depending on the operation. The Domain does not transform an arbitrary command string into a shell invocation automatically, and cancellation of a wait is distinct from termination of the child. See the [Process chapter](/docs/domains/process) for full examples and the supported target boundaries.

## Executables and specifications

```cpp title="Public executable and specification API"
Executable::path(vix::files::Path) -> Result<Executable>
Executable::search_path(std::string_view) -> Result<Executable>
ProcessSpec(Executable)
ProcessSpec::add_argument(std::string_view) -> Result<void>
ProcessSpec::set_working_directory(vix::files::Path) -> Result<void>
ProcessSpec::set_environment(Environment) -> void
ProcessSpec::set_stdin(StandardInput) -> void
ProcessSpec::set_stdout(StandardOutput) -> void
ProcessSpec::set_stderr(StandardError) -> void
spawn(ProcessSpec) -> Result<Process>
```

The syntax above is a lookup summary, not compilable C++ declarations. `Executable` selection and `ProcessSpec` setup can succeed while `spawn()` later fails for a native reason; do not collapse these stages. Environment construction supports `Environment::inherit()`, `Environment::empty()`, `with(name,value)` and `without(name)`, with the last two returning `Result<Environment>`. Passing arguments individually preserves their intended boundaries rather than relying on shell tokenization.

## Standard streams and process observation

`StandardInput` supports `inherit`, `null`, `pipe` and `from_file`, while `StandardOutput` supports `inherit`, `null`, `pipe` and `to_file`. `StandardError` also supports `merge_with_stdout()`. `Process::id()` returns a typed process identifier, `wait()` returns `Result<ExitStatus>` and `wait(WaitOptions)` returns `Completion<ExitStatus>` with cancellation/deadline observation. A process can expose pipes through `take_stdin()`, `take_stdout()` and `take_stderr()`; the caller must drain output to avoid pipe-capacity deadlocks and treat a pipe transfer as an ownership event.

`ExitStatus::exit_code()` returns an optional integer, because abnormal termination does not necessarily have a conventional exit code. `succeeded()` checks for a normal exit code of zero rather than merely “no spawn error.” A nonzero child status is not the same as a failed `Result<Process>` from `spawn`. A cancelled wait does not establish that the child has been stopped.

## Published error identities

The names below are defined in `vix/process/Errors.hpp` under namespace `vix::process::errors`. Match identities rather than diagnostics, and consult the concrete operation contract to determine which failures it can return.

| Identity | Code |
| --- | ---: |
| `executable_not_found` | 1 |
| `not_executable` | 2 |
| `access_denied` | 3 |
| `invalid_argument` | 4 |
| `invalid_environment` | 5 |
| `invalid_working_directory` | 6 |
| `invalid_stdio` | 7 |
| `stdio_not_piped` | 8 |
| `pipe_already_transferred` | 9 |
| `broken_pipe` | 10 |
| `resource_exhausted` | 11 |
| `spawn_failed` | 12 |
| `wait_failed` | 13 |
| `observation_lost` | 14 |
| `wait_timed_out` | 15 |
| `termination_failed` | 16 |
| `already_exited` | 17 |
| `pipe_read_failed` | 18 |
| `close_failed` | 19 |
| `unsupported_capability` | 20 |


## Availability

The admitted WASI Preview 2 Process implementation reports unsupported native process capabilities. On native platforms, executable search and stream behavior still depend on host state and platform-specific process rules. Android support is a native component integration target with its own application restrictions, not a promise of a complete command-line environment. See [Portability](/docs/portability).
