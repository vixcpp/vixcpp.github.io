# Security considerations

Files operates with the filesystem authority of the calling process. It does not grant additional permissions, restrict access to an application directory, or distinguish a path supplied by a trusted component from one supplied by an external user. These distinctions belong to the application and its execution environment.

The domain provides several mechanisms that are useful when implementing a security policy: validated path conversion, explicit opening and destination policies, bounded whole-file reads, owning resources, and structured errors. None of these mechanisms is a substitute for authorization or filesystem isolation.

## Path validation and authorization

`Path::from_utf8()` checks that its input is valid UTF-8 and contains no embedded NUL characters. A successful conversion means that the input satisfies the representation contract of `Path`. It does not establish that the name is permitted by the filesystem, that the object exists, or that the caller should be allowed to access it.

`joined()`, `parent()` and `lexically_normal()` operate on path representations. They do not resolve symbolic links or inspect the filesystem. In particular, a normalized relative path is not proof that a later filesystem operation will remain within a designated directory. Absolute-path detection and path comparison are likewise lexical operations, not authorization checks.

If an application accepts a resource identifier from an external caller, consider mapping that identifier to a path selected by the application instead of accepting an arbitrary filesystem path. The selected directory must itself be controlled by the deployment. A mapping alone cannot prevent another actor with filesystem access from changing the object associated with a name.

### Selecting an application-owned resource

The following program accepts one of two identifiers and reads the corresponding document from a fixed mapping. It does not interpret the argument as a filesystem path. The example assumes that its working directory and the two documents are controlled by the application and cannot be modified by untrusted actors. The operating environment must establish this assumption; the program does not verify it.

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <cstdio>
#include <string_view>

int main(int argc, char *argv[])
{
    using namespace vix::files;
    const auto arguments = vix::args(argc, argv);

    if (arguments.size() != 1)
    {
        std::fputs("Usage: main <overview|help>\n", stderr);
        return 1;
    }

    const std::string_view id = arguments[0];
    std::string_view filename;

    if (id == "overview")
    {
        filename = "overview.txt";
    }
    else if (id == "help")
    {
        filename = "help.txt";
    }
    else
    {
        std::fputs("Unknown document\n", stderr);
        return 1;
    }

    auto path = Path::from_utf8(filename);
    if (!path)
    {
        std::fputs("Invalid configured document path\n", stderr);
        return 1;
    }

    auto content = read_utf8(path.value(), ReadLimit{4096});
    if (!content)
    {
        std::fputs("Cannot read document\n", stderr);
        return 1;
    }

    return vix::print(content.value()) ? 0 : 1;
}
```

```console
$ printf Overview > overview.txt
$ vix main.cpp -- overview
Overview
```

The mapping is an application policy, not a Files feature. The caller still needs appropriate authorization to access the selected document. A fixed set of identifiers does not establish the identity of the files stored on disk.

The example uses a generic failure message. An application that exposes filesystem operations to remote callers should decide separately which diagnostic information belongs in a restricted log and which information may be returned to the caller.

## Filesystem permissions

Access modes such as `FileAccess::read` and `FileAccess::write` describe the access requested for an open file. They do not modify the permissions of the underlying object. The operating system decides whether the request is permitted.

On POSIX, the provider requests mode `0666` when creating files and `0777` when creating directories. The process umask, inherited access controls and filesystem rules determine the effective permissions. The Windows provider relies on native security attributes and inheritance; it does not expose a public policy for configuring an access control list.

Files has no public interface for assigning an owner, setting a file's permission bits or managing ACLs. If newly created files contain confidential information, establish appropriate permissions before exposing their parent directory to other actors. Do not assume that `WriteOptions::create_new()` creates a private file. It expresses an exclusive creation policy, not an access control policy.

Run services with only the filesystem permissions they need. Where different components have different trust levels, an OS-enforced process boundary or restricted execution environment can limit the resources each component can access.

## Symbolic links and native path resolution

The public Files interface distinguishes operations that follow symbolic links from operations that are intended to act on the final directory entry itself. The following table describes the intended API contracts, not a guarantee of confinement.

| Operation | Intended treatment of symbolic links |
| --- | --- |
| Read-only `open()`, `read_all()`, `read_utf8()` | May follow links. |
| `info()`, `exists()` | Follow links to their targets. |
| Write-capable `open()`, `write_all()`, `write_utf8()` | Reject a final symbolic link. |
| `iterate()` | Requires a directory rather than a final symbolic link. |
| `copy_file()` | May follow a source link; rejects a final destination link. |
| `remove_file()` | Removes a final link as an entry rather than removing its target. |
| `remove_tree()` | Intended not to traverse the target of a final link; current implementation has known defects. |

The POSIX provider uses a native no-follow opening flag for write-capable opens. The Windows provider uses native reparse-point handling and checks the opened resource. These mechanisms do not establish that all components of a path remain within an authorized directory. Windows reparse points also encompass more than symbolic links, and their behavior must not be inferred from POSIX rules alone.

Several path-based operations inspect filesystem state separately from the operation that uses it. If another actor can modify the relevant directory entries, an earlier observation does not guarantee that a later operation affects the same object. The public API does not expose a directory-relative capability or a general identity-preserving resolution mechanism.

Do not use Files alone to enforce filesystem confinement for untrusted paths. Use an independently enforced filesystem boundary appropriate to the deployment. See [Concurrency and consistency](/docs/domains/files/concurrency-and-consistency/) for the distinction between an observation, a path and an open resource.

## Creation, replacement and removal

Prefer the narrowest destination policy that satisfies the application. `OpenOptions::create_new()` and `WriteOptions::create_new()` request exclusive creation instead of checking existence and then choosing a separate creation operation. They prevent ordinary replacement of an existing destination under their native creation semantics, but do not authorize the parent directory or establish confidentiality.

A replacement policy permits modification of an existing destination. A subsequent write failure may leave incomplete contents. Files does not provide a transaction or automatically restore previous data. An error is not evidence that a destructive operation had no effect.

The audited implementation contains known integrity defects in `copy_file()` and `remove_tree()`:

- A copy using a replacement policy can destroy the contents when source and destination refer to the same underlying file, including aliases.
- POSIX copy cleanup may incorrectly remove a pre-existing destination after a transfer failure.
- POSIX recursive removal does not reliably enforce its symbolic-link contract and may report failure after partial removal.

These defects must be corrected before relying on the affected operations in data-critical or security-sensitive workflows. Do not treat application-side lexical checks as a correction for defects in the underlying operations. See [Copying and renaming](/docs/domains/files/copying-and-renaming/) and [Removing files and directories](/docs/domains/files/removing/) for the operation contracts and restrictions.

Removal does not provide secure erasure. Storage devices, filesystem snapshots, backups and other references to an object may retain its contents after a directory entry has been removed.

## Resource limits and untrusted contents

`read_all()` and `read_utf8()` require a `ReadLimit`. Choose a limit from the application's expected input size, not from the maximum size representable by the type. A successful `info()` call does not replace that limit because a file can change after its size has been observed.

A read limit constrains the accepted content, not total allocation, native I/O volume, elapsed time or aggregate resource consumption across requests. In the current implementation, `read_utf8()` temporarily holds both the binary contents and the resulting string. Allocation failure under the Standard's allocation policy can terminate the process rather than produce a recoverable Files error.

For large files, incremental reading lets the application control its buffer size. The application must still establish any total input limit, concurrency limit or processing budget it requires. UTF-8 validation is not validation of a document format. A valid UTF-8 file may contain data that is invalid or inappropriate for the parser or application consuming it.

Files operations are synchronous and do not expose cancellation or deadlines. In the POSIX provider, validation that an opened resource is a regular file occurs after the native open call. An attempt to open certain special resources may block before that validation completes. Do not assume that the regular-file contract establishes a bounded opening time. For workloads that require hard resource or execution limits, use an appropriate external enforcement mechanism.

Directory traversal also consumes resources. An application walking a hierarchy must set its own work and depth limits where necessary. The current recursive removal API does not expose such limits.

## Resource ownership and child processes

`File` and `DirectoryIterator` manage native resource lifetime through RAII. They do not make the underlying objects exclusive to the application, and they do not themselves establish isolation between processes.

The audited POSIX provider does not set close-on-exec on ordinary file descriptors at creation. Consequently, descriptor inheritance across process execution is a concern in applications that launch child processes. The internal Process bridge uses a close-on-exec duplication mechanism, but this does not change the flags of the original descriptor. The Windows provider requests non-inheritable handles and CRT descriptors for ordinary file opening.

Do not assume that resources opened by Files are automatically excluded from every child process on every platform. Review the process-launch policy and restrict the authority and inherited resources of child processes. The POSIX descriptor-inheritance defect needs correction and integration validation with the [Process domain](/docs/domains/process/). No general cross-domain inheritance guarantee is established here.

## Diagnostics

Use the identities in `<vix/files/Errors.hpp>` to distinguish operational failures. For example, `errors::permission_denied` must not be treated as proof that a file does not exist. A failed `exists()` call is distinct from a successful result containing `false`.

Diagnostic text and path representations may disclose information about the deployment or the data being processed. `Path::display()` is a diagnostic representation, not an escaping function for every output format. Escape or encode data for the actual destination, such as a structured log or an HTML document, and avoid exposing sensitive filesystem details in public error responses.

Check results before accessing their values and respect the preconditions of owning objects. Contract violations can terminate the process; they are not handled by the ordinary `Result` error path. See [Error handling](/docs/domains/files/error-handling/) for recovery and propagation rules.

## Restricted execution environments

WASI Preview 2 filesystem access depends on the capabilities supplied by the host. The Files domain does not create additional filesystem authority beyond that environment.

The host's configuration determines what is accessible. Native application deployments likewise depend on their operating system's permissions and isolation mechanisms. Files does not make native execution equivalent to capability-restricted WASI execution.

The security observations on this page are based on the audited Files and Standard sources and Linux validation. Security-sensitive behavior on Windows and WASI remains unverified by native execution for this revision. See [Platform support](/docs/domains/files/platform-support/) and [Guarantees and limitations](/docs/domains/files/guarantees-and-limitations/) when evaluating a deployment target.

## Source code

- [Path.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Path.hpp) declares lexical path operations.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp) and [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp) implement opening and destructive operations.

## Related documentation

- [Process domain](/docs/domains/process/) covers child process resource ownership.
- [Guarantees and limitations](/docs/domains/files/guarantees-and-limitations/) records known integrity and containment defects.
