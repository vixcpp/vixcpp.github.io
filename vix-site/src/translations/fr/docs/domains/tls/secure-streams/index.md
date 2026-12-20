# Flux chiffrés et limites des transferts

Après une négociation réussie, [`send()`](/docs/reference/tls/types/tlschannel/#send) accepte un `span<const byte>` emprunté et [`receive()`](/docs/reference/tls/types/tlschannel/#receive) accepte une vue modifiable empruntée. Maintenez chaque tampon alloué et inchangé dans la direction concernée jusqu’à l’achèvement terminal. Un envoi vide réussit sans transmettre d’octets applicatifs ; une réception vide réussit avec un compte de zéro et ne renseigne pas sur la fermeture par le pair.

Un `send()` non vide réussi signifie que le moteur TLS a consommé les données en clair fournies et que Network a accepté les données chiffrées émises pour cette opération. Il ne prouve ni leur réception ou déchiffrement par le pair, ni leur conservation, ni leur traitement applicatif. Un `receive()` réussi retourne le nombre réel d’octets en clair, qui peut être inférieur à la taille du tampon demandé. Les enregistrements TLS et les écritures TCP ne délimitent pas les messages applicatifs. Définissez leur délimitation et appliquez des limites de taille au niveau applicatif.

Le pilote actuel utilise un tampon borné de 32 KiB pour l’écriture en clair et une zone de préparation des données chiffrées par canal. Un `send()` non vide de plus de 32 KiB retourne [`resource_limit`](/docs/reference/tls/errors/resource_limit/) ; divisez les données plus volumineuses en opérations bornées tout en conservant votre propre délimitation. La limite de 64 KiB de la liste de certificats est distincte de celle des données applicatives. Ces tampons internes finis ne bornent ni le nombre global de canaux ni les données accumulées par l’application.

Une lecture TLS peut nécessiter une écriture TCP, et une écriture TLS peut nécessiter une lecture TCP pendant la progression du protocole négocié. Le pilote sérialise les appels OpenSSL ; Network possède la gestion de la disponibilité et les opérations de socket enfants. N’assimilez pas une écriture applicative à un enregistrement TLS ou à une écriture de socket. Un envoi échoué ou annulé peut avoir émis des données chiffrées et ne signale aucun compte partiel de données en clair. Un réessai aveugle peut dupliquer des effets applicatifs. Une réception interrompue avant un échec terminal du moteur peut conserver un état tamponné ; l’appelant doit néanmoins vérifier l’achèvement et garder toute mémoire empruntée en vie jusqu’à son état terminal.

```text
application plaintext -> TLS record processing -> Network ciphertext stream
application message   -> application-defined framing across any number of reads
```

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
