## Understanding errors {#understanding}

A text message alone cannot identify a failure reliably. It can be translated, edited for clarity or augmented with a filename. Two unrelated failures can even say “unavailable.” Code that parses such text is coupled to wording rather than meaning.

Vix separates four questions:

| Question | Part of `Error` | Example |
| --- | --- | --- |
| What kind of failure? | [`identity()`](/docs/reference/standard/types/error/#identity) | `example.config`, code `1` |
| What happened in words? | [`message()`](/docs/reference/standard/types/error/#message) | `invalid configuration` |
| Under which circumstances? | [`contexts()`](/docs/reference/standard/types/error/#contexts) | `field=threads` |
| Which lower-level failure led here? | [`cause()`](/docs/reference/standard/types/error/#cause) | A file access error |

```text
Error
├── ErrorIdentity { domain, code } ← program decision
├── message                      ← human explanation
├── Context[]                    ← circumstances
└── cause? → Error               ← lower-level reason
```

The identity exists even without a message. Context does not change it. A new high-level error may instead use a new identity and retain the old error as its cause. This distinction allows a caller to handle the public failure while still examining the underlying reason when appropriate.

For a minimal construction, continue to [creating errors](/docs/standard/errors/#creating). For comparison rules, see [identities](/docs/standard/errors/#identities).
