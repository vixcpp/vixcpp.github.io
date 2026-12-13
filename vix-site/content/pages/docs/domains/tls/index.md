# TLS

TLS is an integrated Vix Domain that composes with Network to provide authenticated secure channels. A channel has a distinct handshake, read/write, and shutdown lifecycle. Server credentials and client trust configuration are explicit; an unsuccessful handshake does not authorize a fallback to plaintext.

A transport EOF by itself does not prove authenticated TLS closure. The close-notify exchange matters when the selected operation requires it. Vix preserves the distinction between a complete framed HTTP response and a truncated or unauthenticated connection in the supported composition.

TLS depends on managed cryptographic runtime libraries in some distributions. Deploy an application with its required libraries and test discovery after relocation. HTTP-only applications should remain independent of those TLS libraries. This Domain's integration is official, while broader production and platform qualification remains specific to each capability.
