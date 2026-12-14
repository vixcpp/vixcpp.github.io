# `vix dev`

`vix dev [target] [options] [-- program-args...]` runs a native project executable and watches project files for changes. When an eligible change occurs, it rebuilds and restarts the selected application through the normal Toolchain operation path. It is a development loop, not a process supervisor for production deployment. Stop it with the terminal's normal cancellation action.

```sh
vix dev
vix dev app -- --port 8080
```

The command accepts `-d, --dir`, `-r, --release`, `--cwd`, and repeated `--env <K=V>` runtime overrides. `--verbose` shows more operation detail; `-q, --quiet` reduces Toolchain messages while preserving the application's streams and errors. Recommended diagnostics are enabled by default when Vix.cpp controls compilation; `--san`, `--asan`, `--ubsan`, `--tsan`, and `--diagnostics=off` select or suppress that mode.

Application arguments begin at `--` and are forwarded exactly. `-m, --cmake <args...>` is limited to the CMake compatibility route. An external CMake project currently runs once through `vix dev`; automatic watching is not available there. A noncooperative application cannot be safely forced to finish its own cleanup merely because a rebuild has started; ordinary signal and process ownership rules apply.
