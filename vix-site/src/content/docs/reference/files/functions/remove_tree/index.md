# vix::files::remove_tree

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> remove_tree(
    const Path &path,
    RemoveTreeOptions options);
```


Recursively removes a tree subject to the missing-root policy. Vix 3.0.1 POSIX traversal does not descend through symbolic links and rejects filesystem crossings. Removal is not atomic and an error can leave part of the tree removed.

On POSIX, traversal is relative to open directory descriptors. Links are removed as entries without following their targets; a different filesystem and excessive depth are rejected. Windows uses its native filesystem implementation and separately handles a final reparse point. This is not a general path sandbox.

## Parameters

- `path`: Root path to remove.
- `options`: Policy for handling a missing target.

## Return

Success when removal completes, or an Error if removal fails.

The call is synchronous and borrows `path` until it returns. `ignore_missing()` accepts an absent root, but does not suppress later failures. There is no rollback or portable guarantee against concurrent changes to names.

The POSIX provider uses descriptor-relative traversal. It clears the native error state before each directory read so stale `errno` cannot manufacture a failed enumeration.

## Example

Apply recursive removal only to an application-controlled path:

```cpp
auto removed = vix::files::remove_tree(
    path,
    vix::files::RemoveTreeOptions::require_existing());

if (!removed)
{
    // Inspect what remains before retrying or reporting completion.
}
```

## Behavior example

A symbolic link inside a disposable tree that points outside the tree is removed as a link on POSIX; its target is not traversed. A failed recursive removal may still leave some entries removed.

## Version history

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>
<div class="technical-table-scroll" role="region" aria-label="remove_tree version history" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Applies to</th><th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th><th scope="col">Observable behavior</th><th scope="col">Remaining limits</th></tr></thead><tbody><tr><td>3.0.0</td><td>POSIX</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>Recursive traversal could descend through symbolic links outside the selected tree. Stale errno could also produce a false enumeration failure.</td><td>An error could follow partial deletion.</td></tr><tr><td>3.0.1</td><td>POSIX</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Addressed</span></td><td>Descriptor-relative traversal removes link entries without descent, refuses filesystem crossings, and clears the enumeration error state.</td><td>Deletion is still partial on failure, has a depth limit, and is not a general filesystem sandbox.</td></tr></tbody></table></div>

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L613)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L516)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L505)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Removing](/docs/domains/files/removing/)
- [`Path`](/docs/reference/files/types/path/)
- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
