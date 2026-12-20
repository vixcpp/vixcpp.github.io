# Identités d’erreur TLS

`<vix/tls/Errors.hpp>` déclare les identités d’erreur à l’exécution utilisées par la configuration TLS, la création du canal et ses opérations. L’identité classe un échec ; le [`vix::Error`](/docs/reference/standard/types/error/) associé porte un message. L’annulation est un état distinct de [`Completion`](/docs/reference/standard/types/completion/). Une échéance peut aussi faire apparaître l’identité Network [`timed_out`](/docs/reference/network/errors/timed_out/).

| Identité | Condition signalée |
| --- | --- |
| [`authentication_failed`](/docs/reference/tls/errors/authentication_failed/) | Vérification du certificat échouée pour une raison autre qu’une discordance d’identité de référence classée. |
| [`peer_identity_mismatch`](/docs/reference/tls/errors/peer_identity_mismatch/) | Le certificat du pair ne correspond pas au nom DNS ou à l’adresse IP attendus. |
| [`protocol_failure`](/docs/reference/tls/errors/protocol_failure/) | Le fournisseur a classé une violation du protocole TLS. |
| [`peer_truncated`](/docs/reference/tls/errors/peer_truncated/) | Le transport sous-jacent s’est terminé pendant la négociation ou avant une notification de fermeture requise. |
| [`operation_conflict`](/docs/reference/tls/errors/operation_conflict/) | L’opération TLS demandée entre en conflit avec une opération active ou une phase du cycle de vie. |
| [`resource_limit`](/docs/reference/tls/errors/resource_limit/) | Une allocation TLS ou un tampon borné n’a pas pu satisfaire la demande. |
| [`channel_closed`](/docs/reference/tls/errors/channel_closed/) | Le canal ou son transport est indisponible pour l’opération demandée. |
| [`peer_closed`](/docs/reference/tls/errors/peer_closed/) | La notification de fermeture TLS du pair a été observée. |
| [`backend_failure`](/docs/reference/tls/errors/backend_failure/) | Le fournisseur ou l’intégration TLS a échoué sans catégorie plus précise. |
| [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/) | La configuration ou les éléments d’identification ont été refusés. |
| [`transport_failure`](/docs/reference/tls/errors/transport_failure/) | Un transport Network pris en charge n’a pas pu être associé à TLS. |

Vérifiez [`Completion::status()`](/docs/reference/standard/types/completion/) avant d’examiner son erreur ; accéder à `error()` hors de l’état `Failure` viole son contrat. Ne déduisez pas d’une erreur TLS que la connexion TCP sous-jacente est terminée ou que l’arrêt du protocole est achevé, sauf si le contrat de l’opération concernée l’établit.

## Code source

- [Errors.hpp, lignes 5–19](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/Errors.hpp#L5-L19) déclare les identités.
- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp) signale les échecs de configuration.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/OpenSslDriver.cpp) classe les résultats du fournisseur.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp) signale les échecs des opérations et du transport.

## Documentation associée

- [Échecs TLS et dépannage](/docs/domains/tls/troubleshooting/)
- [Référence API de TLS](/docs/reference/tls/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
