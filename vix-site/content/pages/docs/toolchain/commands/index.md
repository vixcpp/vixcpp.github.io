# Commands

The CLI's help output is authoritative for available options in the installed version. `vix new path` creates a native project; `vix init` adopts the current directory. `vix build` produces project artifacts or an accessible executable for one source file. `vix run` builds if needed and executes. `vix dev` watches for development changes, `vix test` runs registered tests, and `vix fmt` formats supported sources or checks layout.

```sh
vix main.cpp
vix build main.cpp -r
./main
vix new app
cd app
vix run
```

`vix add`, `remove`, `install`, and `update` manage package requirements and locked selections. `vix publish` publishes an authorized Registry package. `vix plugin` manages explicitly installed executable plugins; `vix upgrade` updates the Toolchain under its distribution policy.

Global `--verbose` and `--quiet` apply to built-in commands. Use `--` to begin application arguments for Run or Dev; options after that boundary belong to the program. For a standalone source, `-c` forwards compiler arguments and `-l` forwards linker arguments. External CMake configuration forwarding is restricted to its compatibility route. See `vix help build` for exact grouping syntax.
