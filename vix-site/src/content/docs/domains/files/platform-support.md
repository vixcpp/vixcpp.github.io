## Platform support {#platform-support}

Files exposes the same public C++ interface on its configured targets, but filesystem operations are performed by the native provider selected at build time. The provider determines how paths are interpreted, files are opened, directory entries are obtained and native errors are translated into Vix errors. A program that compiles on two targets may still encounter different filesystem behavior on each of them. This page describes Vix 3.0.2.

Files requires C++20 and links against Vix Standard. It does not require the Network, Process, Concurrency, HTTP or TLS domains.

### Target selection {#platform-support--target-selection}

The provider is selected by the domain's `CMakeLists.txt`. There is no runtime provider selection in the public interface.

| Target | Provider | Conditions imposed by the Files build configuration |
| --- | --- | --- |
| Linux | POSIX | `CMAKE_SYSTEM_NAME=Linux` |
| macOS | POSIX | `CMAKE_SYSTEM_NAME=Darwin` |
| Windows | Windows | `WIN32` |
| Android | POSIX | `arm64-v8a` or `x86_64`; API level 21 or later |
| WASI Preview 2 | POSIX through wasi-libc | `CMAKE_SYSTEM_NAME=WASI`; compiler target `wasm32-wasip2` |

The configuration rejects other systems rather than selecting a fallback provider. In particular, there is no configured provider for FreeBSD, iOS, bare-metal targets or an RTOS. The WASI branch does not accept `wasm32-wasip1`.

The Linux, macOS and Windows branches do not define their own architecture allowlists. This does not mean that every architecture, compiler or ABI has been tested, nor that an official SDK distribution exists for each combination. Consult the [platform documentation](/docs/platforms/) for the supported distribution targets of the Vix release being used.

In a Vix source build, the CMake alias is `vix::files`. The installed CMake package exports the target as `vix::vix_files`; these are different target names. Both carry the C++20 requirement, public include directories and the Standard dependency in their respective build contexts. The installed header set excludes the two `detail/` integration headers.

An external CMake project using an installed SDK can request Files explicitly:

```cmake
find_package(Vix CONFIG REQUIRED COMPONENTS Files)
add_executable(app main.cpp)
target_link_libraries(app PRIVATE vix::vix_files)
```

Configure that external project with the intended SDK prefix in `CMAKE_PREFIX_PATH`. Native Vix applications use [`vix.toml`](/docs/toolchain/manifests/vix-toml/) and [`vix build`](/docs/toolchain/commands/build/) or [`vix run`](/docs/toolchain/commands/run/) as shown in [Getting started](/docs/domains/files/#getting-started).

### Native providers {#platform-support--native-providers}

Linux, macOS and Android use `FilesPosix.cpp`. On WASI, the same source is compiled against the filesystem facilities exposed by wasi-libc. Windows uses `FilesWindows.cpp`, which combines Win32 APIs, the C runtime and `std::filesystem`. Whole-file reads, writes and UTF-8 validation are implemented in the common source, `FilesCommon.cpp`.

The following table describes the current implementation rather than imposing additional requirements on future providers.

| Operation | POSIX provider | Windows provider |
| --- | --- | --- |
| Open a file | `open()` and `fstat()` | `CreateFileW()`, handle inspection and `_open_osfhandle()` |
| Transfer bytes | `read()`, `write()` | `_read()`, `_write()` |
| Position a file | `lseek()` | `_lseeki64()` |
| Synchronize writes | `fsync()` | `_commit()` |
| Close a file | `close()` | `_close()` |
| Inspect metadata | `stat()` | `std::filesystem` status, size and modification time |
| Enumerate a directory | `opendir()`, `readdir()` | `std::filesystem::directory_iterator` |
| Rename an entry | `rename()` | `MoveFileExW()` |

These mappings explain some observable differences. On POSIX, for example, the directory iterator can report an error from an explicit `closedir()` call. The Windows implementation releases its `std::filesystem::directory_iterator` without exposing an equivalent native close result. The public ownership model is shared, but the current providers do not offer identical close-time diagnostics.

The Windows provider opens files in binary mode. Files does not perform text-mode newline translation or convert file contents to a platform-specific text encoding. `read_utf8()` and `write_utf8()` validate UTF-8 independently of the native path representation.

### Paths and filenames {#platform-support--paths-and-filenames}

On POSIX, a path is stored as a sequence of native bytes. The public `Path::from_utf8()` constructor accepts valid UTF-8 without embedded NUL characters. Directory traversal may nevertheless discover a native filename that cannot be represented as UTF-8. Such an entry can be retained as a `Path` and used in subsequent filesystem operations; calling `to_utf8()` on it fails with `errors::path_not_utf8`.

Windows converts public UTF-8 paths to wide-character paths for native access. Directory iteration converts native names back to UTF-8 and reports an error if that conversion cannot be performed without loss. Applications should handle conversion failures instead of substituting a diagnostic representation for a path.

Path classification also differs between providers.

| Path text | POSIX classification | Windows classification in Files |
| --- | --- | --- |
| `data/file.txt` | Relative | Relative |
| `/data/file.txt` | Absolute | Absolute |
| `C:/data/file.txt` | Relative | Absolute |
| `C:data.txt` | Relative | Relative |
| `data\file.txt` | Relative; backslash is a literal byte | Relative; backslash is a separator |
| `//server/share/file.txt` | Absolute | Absolute |

On Windows, a leading separator alone does not necessarily identify a fully qualified path independent of the current drive. The `is_absolute()` classification is lexical and must not be interpreted as proof that resolution is independent of process state.

For paths assembled by an application, prefer `Path::joined()` over manual concatenation of separators. The right-hand argument must satisfy the relative-path precondition. Joining and normalizing paths do not check filesystem permissions, establish containment or resolve symbolic links.

Filename restrictions, maximum path lengths, reserved names, case sensitivity and Unicode normalization are properties of the target environment. A valid UTF-8 path may be rejected by the operating system. Likewise, two different path representations may refer to the same native object. See [Paths](/docs/domains/files/#paths) for the lexical operations and their current edge cases.

### Permissions and opening files {#platform-support--permissions-and-opening-files}

On POSIX, the provider requests mode `0666` when creating a file and mode `0777` when creating a directory. The resulting permissions are subject to the process umask, inherited permissions and filesystem rules. The public options do not provide an explicit mode or ACL parameter.

On Windows, the provider uses the default security attributes for creation and requests `FILE_SHARE_READ`, `FILE_SHARE_WRITE` and `FILE_SHARE_DELETE` when opening a file. Other open handles, ACLs and native sharing restrictions can still prevent access or replacement. Ownership of a `File` is not an exclusive lock on the underlying filesystem object.

The POSIX provider uses `O_APPEND` for append dispositions. The Windows provider passes `_O_APPEND` to the C runtime. Applications should not infer a portable guarantee that a record written through several calls will be indivisible when multiple writers are active.

Writable opens request final-component link protection using `O_NOFOLLOW` on POSIX and `FILE_FLAG_OPEN_REPARSE_POINT` on Windows, followed by native type checks. These mechanisms do not establish a security boundary for an entire path. Some checks occur after opening the resource, and concurrent namespace changes remain outside the Files guarantee. See [Security considerations](/docs/domains/files/#security) before using paths that are influenced by external input.

### Android {#platform-support--android}

Android uses the POSIX provider through the NDK and Bionic. The build configuration accepts `arm64-v8a` and `x86_64`, and rejects an API level below 21. It also rejects configurations in which the API level cannot be determined from the active toolchain.

The domain operates on filesystem paths available to the process. It does not request Android runtime permissions, grant access to shared storage, or implement the Storage Access Framework. A content URI is not a native filesystem path that can be passed directly to `Path::from_utf8()` and opened through Files. Applications that receive resources through Android-specific interfaces must handle that integration separately.

Choose an application storage location using the facilities of the Android application environment. A path accessible to a native executable launched during development may not be accessible to an installed application with different permissions. A successful build for an Android ABI is not evidence that the application has the storage access it needs.

Target compilation does not establish access to a deployed application's storage locations. Test those locations with the application's actual Android permissions and runtime environment.

### WASI Preview 2 {#platform-support--wasi-preview-2}

WASI is a capability-based execution environment. The POSIX-looking filesystem calls used by Files are mapped by wasi-libc to the resources made available by the host. A guest path that begins with `/` does not imply access to the host's root filesystem.

The Files build requires the `wasm32-wasip2` compiler target. The host must grant access to the paths an application needs; a preopened directory is one way a WASI host can provide such access.

A path constructed successfully inside a guest program may still fail to open because the host has not granted the necessary capability. The POSIX error translation maps `ENOTCAPABLE` to `errors::permission_denied` when that native error constant is available, and also translates `EACCES` and `EPERM` to the same identity.

The availability of a WASI SDK does not establish that every Files operation succeeds under every host configuration. Test the granted paths and filesystem operations in the intended host.

Host grants and runtime behavior determine which filesystem operations can succeed. Files does not create those grants or provide a second isolation mechanism of its own.

### Metadata and file positioning {#platform-support--metadata-and-file-positioning}

The POSIX provider obtains the modification timestamp from `st_mtimespec` on macOS and `st_mtim` on its other targets. Windows uses `std::filesystem::last_write_time()` and converts the filesystem clock to the system clock. This conversion currently uses observations of both clocks and should not be treated as an exact cross-platform timestamp conversion.

`FileInfo::last_modified()` is optional. Its `WallInstant` representation uses signed 64-bit nanoseconds since the Unix epoch, but the native timestamp precision and range may differ. The POSIX conversion has an outstanding arithmetic edge case near the limits of that representation. The Windows conversion also requires further validation at extreme values. See [Metadata](/docs/domains/files/#metadata).

`File::seek()` accepts a signed 64-bit offset and returns an unsigned 64-bit position on success. The POSIX provider converts the offset to native `off_t`; Windows passes it to `_lseeki64()`. Support for every possible public offset is not guaranteed. The native offset type, filesystem maximum size and operating-system restrictions can impose narrower bounds.

Large-file and sparse-file positioning were exercised on Linux x86-64. Large-file behavior remains unverified on the other configured targets. Files exposes logical file size, not physical disk allocation or a portable sparse-file management interface.

### Errors and native behavior {#platform-support--errors-and-native-behavior}

The public error identities are shared across providers. The current implementations translate native failures using different sets of error codes: POSIX uses `errno`, while Windows uses Win32 errors, C runtime errors and `std::error_code` values depending on the operation.

For example, the POSIX translation contains explicit mappings for interrupted operations, device I/O failures, read-only filesystems and quota exhaustion when available. Not all of those conditions have equivalent mappings in the Windows implementation. Unrecognized native failures can retain the operation-specific fallback identity.

Handle an error identity when the application has a defined recovery policy for that condition, and retain a fallback for other failures. Diagnostic messages are not a portable error-classification interface. See [Error handling](/docs/domains/files/#error-handling).

The POSIX provider uses `rename()`; the Windows provider uses `MoveFileExW()` with replacement and write-through flags, without enabling a copy fallback. Files does not implement cross-filesystem moves as a copy followed by removal. The Windows flags do not establish a portable crash-durability guarantee for a rename.

### Filesystem capabilities {#platform-support--filesystem-capabilities}

A supported operating system can mount filesystems with very different semantics. File-size limits, directory-entry types, timestamp precision, link support, caching and the behavior of concurrent operations can depend on the mounted filesystem, not just the operating system.

Do not infer support for symbolic links, sparse allocation, atomic replacement or a specific durability property from the platform name alone. In particular, a successful `flush()` requests native synchronization; it is not a complete crash-recovery protocol. Network-backed filesystems, removable storage and host-provided WASI resources may have different operational properties from a local disk.

Files is synchronous on every configured provider. None of these targets adds a Files cancellation interface, deadline, portable file locking mechanism or hard real-time latency guarantee.

### Choosing a deployment target {#platform-support--choosing-a-deployment-target}

The [Vix 3.0.2 release record](/releases/v3.0.2/) identifies the published host and target distributions. A successful cross-build establishes that the program compiles for its target; storage access and operation behavior also depend on the deployed runtime, permissions and filesystem. The Files examples in these guides were executed on Linux x86-64 with Vix 3.0.2. They do not establish equivalent runtime behavior on macOS, Windows, Android or WASI.

Vix 3.0.1 corrected the source-copy, destination-preservation and POSIX recursive-removal defects from Vix 3.0.0; those corrections remain in 3.0.2. Files still has provider-specific limits involving resource handling, concurrent path changes, partial deletion and durability. Consult [Guarantees and limitations](/docs/domains/files/#guarantees-and-limitations) and the [version histories](/docs/reference/files/) before deploying destructive operations.

### Source code {#platform-support--source-code}

- [Files CMake configuration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/CMakeLists.txt) selects providers and target requirements.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) and [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implement the Vix 3.0.2 native operations.

### Related documentation {#platform-support--related-documentation}

- [Platform overview](/docs/platforms/) describes release distribution targets.
- [Guarantees and limitations](/docs/domains/files/#guarantees-and-limitations) records current restrictions and the distinction from corrected historical behavior.
