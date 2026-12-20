# Modèle de sécurité

Une connexion TCP établit une voie de transport ; elle n’identifie pas le programme distant et n’empêche pas l’observation des octets. TLS ajoute une négociation des paramètres du protocole et des clés. Lorsque le client a vérifié avec succès la chaîne de certificats **et** son identité de référence configurée, le canal peut protéger les données applicatives de cette connexion authentifiée. La confidentialité limite l’observation passive ; l’intégrité des enregistrements détecte les modifications. Aucune de ces propriétés n’autorise l’application du pair à effectuer une opération.

| Limite | Établi par une opération réussie | Reste à la charge de l’application |
| --- | --- | --- |
| Network `connect()` | Connexion TCP au point de terminaison numérique choisi. | Choisir le service voulu et traiter tout échec ultérieur du transport. |
| TLS client `handshake()` | OpenSSL accepte une chaîne selon les racines chargées et confirme l’identité DNS/IP configurée. | Fournir la bonne identité de référence et les bonnes racines ; définir la politique d’autorisation. |
| TLS serveur `handshake()` | Le certificat et la clé configurés participent à une session TLS négociée. | Décider qui peut se connecter. L’API serveur publique actuelle n’authentifie pas les clients. |
| `send()` | TLS a consommé les données en clair et Network a accepté les données chiffrées émises. | Définir la délimitation des messages et obtenir si nécessaire un accusé de traitement applicatif. |
| `shutdown()` | L’échange bidirectionnel de `close_notify` s’est achevé selon la politique d’arrêt publique. | Déterminer si l’échange du protocole applicatif est terminé. |

Par défaut, le client utilise les emplacements de confiance d’OpenSSL. Un fichier d’autorité de certification facultatif ajoute de la confiance. Avec `use_system_trust = false`, `ca_file` devient obligatoire ; cela permet une politique de confiance volontairement limitée, mais l’origine du matériel de l’autorité doit être authentifiée indépendamment. L’API n’expose aucun contournement dangereux de la vérification. Elle n’implémente pas non plus l’autorisation applicative, le cloisonnement, le chiffrement du stockage, l’effacement automatique des secrets, les transactions applicatives résistantes au rejeu ou la protection contre l’analyse du trafic.

La configuration serveur n’expose pas le TLS mutuel. Le SNI est une indication d’orientation envoyée pendant la négociation, **pas** la comparaison d’identité. La valeur `expected_peer` commande la vérification. Une connexion à une adresse IP numérique peut attendre une identité DNS si le certificat possède le nom DNS correspondant dans le champ de nom alternatif du sujet ; l’adresse IP utilisée pour l’acheminement TCP et l’identité DNS sont deux valeurs distinctes. [Vérifications des certificats et de l’identité](/docs/domains/tls/certificates-and-identity/) explique cette différence.

OpenSSL traite les algorithmes cryptographiques, la validation des chemins de certification et les enregistrements TLS. Vix choisit une politique publique limitée et exprime les résultats par les valeurs Standard `Result` et `Completion`. L’application doit maintenir OpenSSL et Vix à jour, protéger les clés privées et les données déchiffrées, valider les données en clair non fiables, borner l’utilisation des ressources et définir la signification d’un échange interrompu. Un test fonctionnel réussi ne constitue ni un audit cryptographique ni une certification de conformité.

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
