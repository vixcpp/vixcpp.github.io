## Dépannage {#troubleshooting}

Les opérations TLS retournent des valeurs Standard `Result` ou `Completion` avec des identités d’erreur `vix.tls` à l’exécution ou des identités Network sous-jacentes. Elles n’émettent pas automatiquement de diagnostic du Toolchain Vix. Vérifiez le statut avant de lire une valeur ou une erreur ; conservez l’identité et le contexte lors du signalement. Une opération échouée peut invalider le canal et des octets peuvent déjà avoir été transférés.

| Symptôme | Signification de sécurité et limite probable | Réponse |
| --- | --- | --- |
| La création de configuration échoue | Identité de référence vide ou mal formée, source de confiance absente, plage de versions invalide, échec de chargement du certificat ou de la clé, ou de préparation du fournisseur. | Corrigez l’entrée ou les éléments d’identification ; examinez [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/) ou [`backend_failure`](/docs/reference/tls/errors/backend_failure/). |
| Le fichier CA ne se charge pas | Le chemin, l’encodage PEM ou la configuration de confiance du fournisseur est incorrect. | Vérifiez localement le chemin et le contenu ; gardez la vérification active. La configuration échoue avant l’authentification d’un pair. |
| Le certificat est expiré ou pas encore valide | La vérification de la chaîne rejette le certificat selon l’horloge de l’hôte. | Vérifiez l’horloge et la période de validité ; faites renouveler le certificat par son émetteur. Ne modifiez pas l’horloge pour forcer son acceptation. |
| La clé privée du serveur ne correspond pas au certificat | Les éléments d’identification ne peuvent pas être utilisés ensemble. | Déployez la clé PEM et le certificat terminal correspondants dans une rotation contrôlée ; examinez [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/). |
| TCP se connecte, mais la négociation échoue | L’accessibilité Network n’a pas établi une session TLS authentifiée. | Examinez [`authentication_failed`](/docs/reference/tls/errors/authentication_failed/), [`peer_identity_mismatch`](/docs/reference/tls/errors/peer_identity_mismatch/), [`protocol_failure`](/docs/reference/tls/errors/protocol_failure/) ou l’erreur du transport. N’envoyez pas de données en clair. |
| La chaîne n’est pas fiable | La chaîne présentée ne peut être acceptée selon les racines choisies. | Vérifiez l’origine de l’autorité de certification et la construction de la chaîne ; chargez l’autorité voulue au lieu de désactiver la vérification. |
| Le nom attendu diffère | Le certificat n’identifie pas le pair voulu selon le mode DNS/IP configuré. | Corrigez l’identité de référence ou déployez un certificat correspondant ; le SNI seul n’est pas une vérification. |
| La négociation ou le flux ne progresse pas | Le pair, le fournisseur Network ou le protocole TLS attend une progression en lecture ou en écriture. | Faites progresser les fournisseurs coopératifs, fixez une échéance pertinente et examinez l’état du pair et du transport. |
| L’envoi est refusé | La limite du tampon de données en clair par appel, la phase du canal ou une opération concurrente peuvent être en cause. | Divisez les données au niveau applicatif ou coordonnez les opérations ; examinez [`resource_limit`](/docs/reference/tls/errors/resource_limit/) et [`operation_conflict`](/docs/reference/tls/errors/operation_conflict/). |
| Une lecture retourne moins d’octets que demandé | Le flux sécurisé fournit les données en clair disponibles, et non des messages applicatifs entiers. | Accumulez une trame bornée jusqu’à sa condition d’achèvement ; consultez la [délimitation des messages](/docs/domains/tls/#message-framing). |
| Une attente est annulée ou atteint son échéance | Le fournisseur signale une issue terminale ; des octets de transport ou d’application peuvent déjà avoir été transférés. | Observez l’issue, gardez les buffers empruntés jusqu’à celle-ci et appliquez la [politique d’interruption](/docs/domains/tls/#interruption-and-recovery). |
| La lecture signale `peer_closed` | Un `close_notify` TLS a été observé. | Terminez le protocole applicatif et demandez si nécessaire un arrêt local normal. |
| La lecture ou l’arrêt signale `peer_truncated` | TCP s’est terminé sans fermeture TLS authentifiée. | Traitez l’échange comme incomplet, sauf si une règle indépendante du protocole applicatif prouve le contraire. |
| L’arrêt ne se termine pas | Le pair n’a pas achevé son échange d’alertes. | Utilisez une échéance et choisissez une politique explicite d’abandon ; une fermeture TCP locale n’est pas un arrêt authentifié du pair. |
| L’arrêt du fournisseur signale `provider_in_use` | Des dépendances TLS ou Network sont encore en cours de libération. | Observez les opérations terminales, fermez les canaux et sockets d’écoute, puis appliquez une politique de nettoyage bornée. |

Ne réparez pas un échec d’authentification en acceptant un certificat inattendu ou en modifiant `expected_peer` pour correspondre à n’importe quel certificat présenté. Le [modèle de sécurité](/docs/domains/tls/#security-model) explique ce qu’établit une négociation réussie. L’[exemple de premiers pas](/docs/domains/tls/#getting-started) emploie une autorité de certification locale volontairement limitée et une identité DNS vérifiée.

### Diagnostiquer selon la phase {#troubleshooting--diagnose-by-phase}

Identifiez d’abord l’opération qui échoue. Un échec synchrone de [`TlsClientConfig::create()`](/docs/reference/tls/types/tlsclientconfig/#create) ou de [`TlsServerConfig::create()`](/docs/reference/tls/types/tlsserverconfig/#create) concerne les paramètres ou les certificats locaux. L’échec d’une connexion TCP relève de Network. Un échec de création du canal peut concerner la propriété du transport ou l’état du fournisseur. Un échec de négociation peut provenir de l’authentification, de l’identité, des paramètres du protocole, du transport ou de la progression de l’exécuteur. Examinez les échanges et l’arrêt seulement après une négociation réussie.

Consultez l’[`CompletionStatus`](/docs/reference/standard/enums/completionstatus/) réel et l’identité d’erreur de chaque étape, puis la [référence des erreurs TLS](/docs/reference/tls/errors/) ou [Network](/docs/reference/network/errors/) correspondante. Une issue `Cancelled` n’est pas automatiquement une Error TLS. Une échéance atteinte ne prouve pas que TLS a rejeté le certificat. Préservez l’erreur et son contexte lorsque vous franchissez des couches applicatives ; l’application doit masquer les données sensibles dans les journaux publics.

Pour reproduire un échec local d’identité, exécutez l’[exemple des premiers pas](/docs/domains/tls/#getting-started) avec sa bonne autorité, mais fournissez au client un autre nom DNS attendu. L’émetteur documenté affiche `handshake rejected: peer identity mismatch` et n’envoie aucune donnée applicative. Ne rétablissez l’identité voulue qu’après vérification du certificat et de la configuration de déploiement. Pour vérifier le rejet d’une chaîne non fiable, utilisez dans une copie isolée de cet exemple une autorité CA *générée séparément* comme seule valeur de `ca_file` du client ; la négociation doit être rejetée, mais le diagnostic exact du fournisseur peut varier. Ne remplacez pas un fichier de confiance de production pour effectuer ce test.

### Code source {#troubleshooting--source-code}

- [Errors.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/Errors.hpp)

### Documentation associée {#troubleshooting--related-documentation}

- [Errors](/docs/reference/tls/errors/)

### Spécifications et références externes {#troubleshooting--specifications-and-external-references}

- [RFC 9525](https://www.rfc-editor.org/info/rfc9525/)
