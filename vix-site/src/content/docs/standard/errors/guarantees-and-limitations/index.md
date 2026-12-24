## Error guarantees and limitations {#guarantees-and-limitations}

Use the full identity for program decisions; use messages, contexts and causes to explain a failure. The distinction makes errors stable enough to handle while allowing richer diagnostics. The following limits matter when designing a library contract.

| Established behavior | Limit or caller responsibility |
| --- | --- |
| Domain and nonzero code form an identity; equality compares both. | No global registry detects semantic collisions. Authors maintain published meanings. |
| Domain literal storage survives for the program lifetime. | No public factory creates arbitrary runtime domain strings. The API imposes no general domain grammar beyond nonempty literal. |
| Error owns message and context strings. | Returned reference, view, span and cause pointer borrow owner storage. No universal encoding or redaction policy. |
| One cause can be retained with immutable shared ownership. | No built-in aggregation of independent causes or automatic search through a chain. |
| Errors can be copied, moved and assigned. | Concurrent mutation of the same object requires synchronization. Moved-from diagnostic contents are not a basis for decisions. |
| Controlled `std::bad_alloc` during some diagnostic operations terminates. | Argument preparation and other exceptions follow their own rules; memory exhaustion is not a recoverable Error. |
| Error integrates with `Result`. | No automatic conversion of arbitrary C++ exceptions, native errors or `std::error_code`. |

There is no integrated formatter, logger, JSON serializer, stack trace, source location or global bound on diagnostic growth. These responsibilities may belong to an application or another library. `ErrorIdentity` does not prove origin or authenticity. Object layout and sizes on one build are implementation facts, not a general binary compatibility guarantee.

The [API reference](/docs/reference/standard/types/error/) specifies every public operation. Test methodology belongs in a separate engineering report rather than in this user-facing contract.
