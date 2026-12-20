# Dépannage

Les opérations TLS retournent des valeurs Standard `Result` ou `Completion` avec des identités d’erreur `vix.tls` à l’exécution ou des identités Network sous-jacentes. Elles n’émettent pas automatiquement de diagnostic du Toolchain Vix. Vérifiez le statut avant de lire une valeur ou une erreur ; conservez l’identité et le contexte lors du signalement. Une opération échouée peut invalider le canal et des octets peuvent déjà avoir été transférés.

| Symptôme | Signification de sécurité et limite probable | Réponse |
| --- | --- | --- |
| La création de configuration échoue | Identité de référence vide ou mal formée, source de confiance absente, plage de versions invalide, échec de chargement du certificat ou de la clé, ou de préparation du fournisseur. | Corrigez l’entrée ou les éléments d’identification ; examinez [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/) ou [`backend_failure`](/docs/reference/tls/errors/backend_failure/). |
| TCP se connecte, mais la négociation échoue | L’accessibilité Network n’a pas établi une session TLS authentifiée. | Examinez [`authentication_failed`](/docs/reference/tls/errors/authentication_failed/), [`peer_identity_mismatch`](/docs/reference/tls/errors/peer_identity_mismatch/), [`protocol_failure`](/docs/reference/tls/errors/protocol_failure/) ou l’erreur du transport. N’envoyez pas de données en clair. |
| La chaîne n’est pas fiable | La chaîne présentée ne peut être acceptée selon les racines choisies. | Vérifiez l’origine de l’autorité de certification et la construction de la chaîne ; chargez l’autorité voulue au lieu de désactiver la vérification. |
| Le nom attendu diffère | Le certificat n’identifie pas le pair voulu selon le mode DNS/IP configuré. | Corrigez l’identité de référence ou déployez un certificat correspondant ; le SNI seul n’est pas une vérification. |
| La négociation ou le flux ne progresse pas | Le pair, le fournisseur Network ou le protocole TLS attend une progression en lecture ou en écriture. | Faites progresser les fournisseurs coopératifs, fixez une échéance pertinente et examinez l’état du pair et du transport. |
| L’envoi est refusé | La limite du tampon de données en clair par appel, la phase du canal ou une opération concurrente peuvent être en cause. | Divisez les données au niveau applicatif ou coordonnez les opérations ; examinez [`resource_limit`](/docs/reference/tls/errors/resource_limit/) et [`operation_conflict`](/docs/reference/tls/errors/operation_conflict/). |
| La lecture signale `peer_closed` | Un `close_notify` TLS a été observé. | Terminez le protocole applicatif et demandez si nécessaire un arrêt local normal. |
| La lecture ou l’arrêt signale `peer_truncated` | TCP s’est terminé sans fermeture TLS authentifiée. | Traitez l’échange comme incomplet, sauf si une règle indépendante du protocole applicatif prouve le contraire. |
| L’arrêt ne se termine pas | Le pair n’a pas achevé son échange d’alertes. | Utilisez une échéance et choisissez une politique explicite d’abandon ; une fermeture TCP locale n’est pas un arrêt authentifié du pair. |
| L’arrêt du fournisseur signale `provider_in_use` | Des dépendances TLS ou Network sont encore en cours de libération. | Observez les opérations terminales, fermez les canaux et sockets d’écoute, puis appliquez une politique de nettoyage bornée. |

Ne réparez pas un échec d’authentification en acceptant un certificat inattendu ou en modifiant `expected_peer` pour correspondre à n’importe quel certificat présenté. Le [modèle de sécurité](/docs/domains/tls/security-model/) explique ce qu’établit une négociation réussie. L’[exemple de premiers pas](/docs/domains/tls/getting-started/) emploie une autorité de certification locale volontairement limitée et une identité DNS vérifiée.

## Code source

- [Déclarations de configuration TLS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp): options client et serveur et handles de contexte.
- [Déclarations du canal TLS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp): association au transport et opérations sur les flux sécurisés.
- [Implémentation de la configuration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp): validation, chargement de la confiance, limites de version et configuration du contexte OpenSSL.
- [Implémentation du canal](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp): orchestration de la négociation, des entrées et sorties, de l’annulation et de l’arrêt.
- [Pilote OpenSSL](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/OpenSslDriver.cpp): appels au fournisseur et classification des vérifications.

## Documentation associée

- [Présentation de TLS](/docs/domains/tls/)
- [Référence API de TLS](/docs/reference/tls/)
- [Domaine Network](/docs/domains/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
- [Diagnostics](/docs/diagnostics/)

## Spécifications et références externes

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/): spécification actuelle de TLS 1.3 ; elle remplace les RFC 8446 et 5246.
- [Identité du service dans TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/): concepts d’identité ; Vix expose une politique DNS/IP plus restreinte.
- [Documentation OpenSSL 3.5](https://docs.openssl.org/3.5/): comportement du fournisseur. Vix n’expose que la configuration décrite ici.
