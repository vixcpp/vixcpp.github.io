# TLS

Le domaine TLS ajoute une communication authentifiée et chiffrée à un flux TCP Vix [Network](/docs/domains/network/). Il s’agit d’un transport sécurisé généraliste, indépendant de tout protocole applicatif. Network établit la connexion en flux d’octets ; TLS authentifie et protège les données échangées sur cette connexion. L’autorisation applicative, la délimitation des messages, la validation des entrées et la protection des données déchiffrées restent à la charge de l’application.

Une [`TlsClientConfig`](/docs/reference/tls/types/tlsclientconfig/) exige une identité DNS ou IP attendue et une source de confiance. Une [`TlsServerConfig`](/docs/reference/tls/types/tlsserverconfig/) charge une chaîne de certificats et la clé privée correspondante. Un [`TlsChannel`](/docs/reference/tls/types/tlschannel/) prend la propriété exclusive d’une connexion TCP établie. Sa négociation asynchrone explicite `handshake()` doit réussir avant que `send()` ou `receive()` puisse exposer des données applicatives. Aucun réglage public ne permet de désactiver la vérification de la chaîne de certificats ou de l’identité attendue côté client.

La révision source examinée est [`1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls). Les exemples locaux complets ont été compilés avec `vix 3.0.0-dev.127227c` installé et le composant TLS OpenSSL 3.5.9 installé sous Linux x86-64. La disponibilité du code source sur une autre plateforme n’établit ni sa qualification à l’exécution ni sa qualification de sécurité.

## Communication et confiance

```text
application chooses expected identity and trusted roots
              |                          |
              v                          v
       Network TCP connection -> TlsChannel -> handshake
                                           |
                              chain and identity verified
                                           |
                              application plaintext I/O
                                           |
                           close_notify exchange or abort
```

Le client vérifie la chaîne de certificats au moyen d’OpenSSL et compare l’identité de référence séparément du SNI. Le serveur prouve la possession de sa clé privée configurée pendant la négociation. La configuration serveur publique actuelle ne demande ni ne vérifie les certificats client : une négociation réussie côté serveur n’authentifie donc pas le client applicatif. TLS 1.2 et 1.3 sont les limites de version exposées ; la négociation réelle dépend également du pair et du fournisseur.

## Parcours des contrats

- [Premiers pas](/docs/domains/tls/getting-started/) construit un échange en boucle locale entre deux processus avec une autorité de certification jetable.
- [Modèle de sécurité](/docs/domains/tls/security-model/) distingue confidentialité, intégrité, authentification et autorisation applicative.
- [Configuration et confiance](/docs/domains/tls/configuration-and-trust/) décrit les valeurs par défaut, le choix des racines, les versions du protocole et la politique du fournisseur.
- [Certificats et identité](/docs/domains/tls/certificates-and-identity/) explique les vérifications de la chaîne et de l’identité attendue.
- [Négociation et cycle de vie](/docs/domains/tls/handshake-and-lifecycle/) suit le passage de TCP aux données applicatives authentifiées.
- [Flux sécurisés](/docs/domains/tls/secure-streams/) couvre l’emprunt, les limites des transferts, les tampons et la progression partielle.
- [Annulation et échéances](/docs/domains/tls/cancellation-and-deadlines/) explique les opérations interrompues et la réutilisation de la session.
- [Arrêt et troncature](/docs/domains/tls/shutdown-and-truncation/) distingue `close_notify` de la fin du flux TCP.
- [Propriété et concurrence](/docs/domains/tls/ownership-and-concurrency/) décrit le transfert du transport, les opérations simultanées et le nettoyage.
- [Fournisseur et plateformes](/docs/domains/tls/provider-and-platform/) traite d’OpenSSL, de l’édition de liens du SDK et des limites de validation.
- [Considérations de production](/docs/domains/tls/production-considerations/) traite du cycle de vie de la confiance et de la politique de ressources.
- [Dépannage](/docs/domains/tls/troubleshooting/) associe les échecs à leur signification de sécurité.
- [Référence API](/docs/reference/tls/) indexe chaque déclaration publique explicite et identité d’erreur.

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
- [Analyse technique des limites entre transport, TLS et HTTP](/engineering/qualification/tls-http/)

## Spécifications et références externes

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/): spécification actuelle de TLS 1.3 ; elle remplace les RFC 8446 et 5246.
- [Identité du service dans TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/): concepts d’identité ; Vix expose une politique DNS/IP plus restreinte.
- [Documentation OpenSSL 3.5](https://docs.openssl.org/3.5/): comportement du fournisseur. Vix n’expose que la configuration décrite ici.
