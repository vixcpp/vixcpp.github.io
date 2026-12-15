# `vix remove`

`vix remove <publisher>/<package> [--registry <id>]` removes a declared Registry root requirement. `vix remove <git-url>` removes a declared Git root. The command removes that root's target usage and prunes lock nodes no longer reachable from any remaining root.

Removal is not an implicit update of unrelated packages. Valid locked versions, Git commits, and content digests of remaining dependencies are retained. If the verified lock graph is sufficient, removal does not need to fetch an unrelated Git dependency merely because its upstream is temporarily unavailable. Shared transitive dependencies remain locked when another root still reaches them.

The manifest and lockfile change as one transaction. If Vix.cpp cannot establish a safe resulting graph from existing verified information, it reports the missing evidence and leaves the previous files intact. A package remaining in another target or as a transitive requirement is not deleted merely because one root alias was removed.

<a id="source-at-the-documented-revision"></a>

## Source code

- [src/commands/RemoveCommand.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/RemoveCommand.cpp)

## Related documentation

- [Toolchain documentation](/docs/toolchain/)
