## Modèle de sécurité {#security-model}

Une connexion TCP établit une voie de transport ; elle n’identifie pas le programme distant et n’empêche pas l’observation des octets. TLS ajoute une négociation des paramètres du protocole et des clés. Lorsque le client a vérifié avec succès la chaîne de certificats **et** son identité de référence configurée, le canal peut protéger les données applicatives de cette connexion authentifiée. La confidentialité limite l’observation passive ; l’intégrité des enregistrements détecte les modifications. Aucune de ces propriétés n’autorise l’application du pair à effectuer une opération.

| Limite | Établi par une opération réussie | Reste à la charge de l’application |
| --- | --- | --- |
| Network `connect()` | Connexion TCP au point de terminaison numérique choisi. | Choisir le service voulu et traiter tout échec ultérieur du transport. |
| TLS client `handshake()` | OpenSSL accepte une chaîne selon les racines chargées et confirme l’identité DNS/IP configurée. | Fournir la bonne identité de référence et les bonnes racines ; définir la politique d’autorisation. |
| TLS serveur `handshake()` | Le certificat et la clé configurés participent à une session TLS négociée. | Décider qui peut se connecter. L’API serveur publique actuelle n’authentifie pas les clients. |
| `send()` | TLS a consommé les données en clair et Network a accepté les données chiffrées émises. | Définir la délimitation des messages et obtenir si nécessaire un accusé de traitement applicatif. |
| `shutdown()` | L’échange bidirectionnel de `close_notify` s’est achevé selon la politique d’arrêt publique. | Déterminer si l’échange du protocole applicatif est terminé. |

Par défaut, le client utilise les emplacements de confiance d’OpenSSL. Un fichier d’autorité de certification facultatif ajoute de la confiance. Avec `use_system_trust = false`, `ca_file` devient obligatoire ; cela permet une politique de confiance volontairement limitée, mais l’origine du matériel de l’autorité doit être authentifiée indépendamment. L’API n’expose aucun contournement dangereux de la vérification. Elle n’implémente pas non plus l’autorisation applicative, le cloisonnement, le chiffrement du stockage, l’effacement automatique des secrets, les transactions applicatives résistantes au rejeu ou la protection contre l’analyse du trafic.

La configuration serveur n’expose pas le TLS mutuel. Le SNI est une indication d’orientation envoyée pendant la négociation, **pas** la comparaison d’identité. La valeur `expected_peer` commande la vérification. Une connexion à une adresse IP numérique peut attendre une identité DNS si le certificat possède le nom DNS correspondant dans le champ de nom alternatif du sujet ; l’adresse IP utilisée pour l’acheminement TCP et l’identité DNS sont deux valeurs distinctes. [Vérifications des certificats et de l’identité](/docs/domains/tls/#certificates-and-identity) explique cette différence.

OpenSSL traite les algorithmes cryptographiques, la validation des chemins de certification et les enregistrements TLS. Vix choisit une politique publique limitée et exprime les résultats par les valeurs Standard `Result` et `Completion`. L’application doit maintenir OpenSSL et Vix à jour, protéger les clés privées et les données déchiffrées, valider les données en clair non fiables, borner l’utilisation des ressources et définir la signification d’un échange interrompu. Un test fonctionnel réussi ne constitue ni un audit cryptographique ni une certification de conformité.

### Code source {#security-model--source-code}

- [TlsChannel.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsChannel.hpp)

### Documentation associée {#security-model--related-documentation}

- [Guarantees and limitations](/docs/domains/tls/#guarantees-and-limitations)

### Spécifications et références externes {#security-model--specifications-and-external-references}

- [RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
