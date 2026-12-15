# `vix update`

`vix update` resolves the complete package graph declared by the current project and records new exact selections in `vix.lock`. It can change a Registry version or a Git branch or tag's resolved commit where the declared requirement allows that change. The command reports changed selections and distinguishes dependencies that remain unchanged.

An update is a network and trust operation when fresh source metadata is needed. Registry metadata must authenticate under the configured trust policy; content is checked against its verified digest before admission. Git packages are resolved to actual commits. Mixed Git and Registry transitive graphs remain one graph, including shared dependencies and conflicts.

Run `vix update` deliberately, review the lockfile diff, build and test the resulting graph, and commit the lockfile when that graph should be reproduced by others. `vix install` is the operation for materializing existing locked choices without updating them.

<a id="source-at-the-documented-revision"></a>

## Source code

- [src/commands/UpdateCommand.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/UpdateCommand.cpp)

## Related documentation

- [Toolchain documentation](/docs/toolchain/)
