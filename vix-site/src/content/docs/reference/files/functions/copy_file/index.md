# vix::files::copy_file

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> copy_file(
    const Path &source,
    const Path &destination,
    CopyOptions options);
```


Copies regular-file contents using an operation-owned staging file. Vix 3.0.1 rejects source and destination aliases and preserves a pre-existing destination when a transfer fails. It does not guarantee a stable source snapshot, general path containment or crash durability.

The POSIX and Windows providers compare file identity before transfer. Bytes are written to a staging file in the destination directory and published after transfer and close succeed. A failed transfer removes only that staging path where possible. Concurrent namespace changes can still race with path inspection.

## Parameters

- `source`: Source file path.
- `destination`: Destination file path.
- `options`: Destination creation or replacement policy.

## Return

Success when copying completes, or an Error if copying fails.

The operation is synchronous and borrows both paths until it returns. It copies bytes, not complete metadata. A successful result does not imply a power-loss-durable update or an immutable source snapshot.

For `create_new()`, publication requires an absent destination. Replacement policies stage the new content; they do not truncate the existing destination before transfer. A failed staging transfer leaves a pre-existing destination intact.

## Example

Use distinct, application-controlled paths and check the returned result:

```cpp
auto copied = vix::files::copy_file(
    source,
    destination,
    vix::files::CopyOptions::create_new());

if (!copied)
{
    // Keep the full Error, including any cleanup failure cause.
}
```

## Behavior example

For example, two disposable names `original.txt` and `alias.txt` can refer to the same inode through a hard link. In Vix 3.0.0 a replacement copy from one name to the other could truncate that inode. In Vix 3.0.1 `copy_file(original, alias, CopyOptions::replace_existing())` returns `errors::copy_failed` and preserves its contents.

## Version history

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>
<div class="technical-table-scroll" role="region" aria-label="copy_file version history" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Applies to</th><th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th><th scope="col">Observable behavior</th><th scope="col">Remaining limits</th></tr></thead><tbody><tr><td>3.0.0</td><td>POSIX and Windows; same-object copies</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>A replacement copy could truncate the source when both paths identified one file, including hard-link aliases.</td><td>The outcome depended on the destination policy and file identity.</td></tr><tr><td>3.0.0</td><td>POSIX; failed replacement transfer</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>Failure cleanup could remove a destination that existed before the copy.</td><td>This was a separate failure path from a same-object copy.</td></tr><tr><td>3.0.1</td><td>POSIX and Windows</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Addressed</span></td><td>File-identity checks reject source aliases. An operation-owned staging file protects a pre-existing destination when transfer fails.</td><td>Concurrent namespace changes, a changing source, and crash durability remain outside this guarantee.</td></tr></tbody></table></div>

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp#L667)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L553)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L523)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
- [`Path`](/docs/reference/files/types/path/)
- [`CopyOptions`](/docs/reference/files/types/copyoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
