## Comparing and handling errors {#handling}

To choose a recovery path, inspect [`error.identity()`](/docs/reference/standard/types/error/#identity) and compare the **whole** [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/#operator-equal). Two components may both assign code `1`; comparing only [`code()`](/docs/reference/standard/types/erroridentity/#code) would treat unrelated failures alike.

**Excerpt — the identities are declared by the library:**

```cpp
if (error.identity() == config_errors::missing_value)
{
    // Supply a documented default, if the application policy permits it.
}
else if (error.identity() == config_errors::invalid_format)
{
    // Ask for corrected input.
}
else
{
    // Preserve or report the unrecognized error.
}
```

Recognition is only the first step. A caller can recover, add context, propagate unchanged, translate with a cause, or report a failure to a user. A missing optional resource can sometimes be created; permission denial usually needs a different response. The correct choice depends on the operation's contract, not the message wording. Comparing an outer error does not inspect causes automatically; use an explicit [`cause()`](/docs/reference/standard/types/error/#cause) traversal if the lower-level identity matters.

Vix's published domain identities, such as [Files errors](/docs/reference/files/errors/) and [Process errors](/docs/reference/process/errors/), illustrate separate namespaces. Do not assume codes have the same meaning across those domains.
