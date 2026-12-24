## Flux chiffrés et limites des transferts {#secure-streams}

Après une négociation réussie, [`send()`](/docs/reference/tls/types/tlschannel/#send) accepte un `span<const byte>` emprunté et [`receive()`](/docs/reference/tls/types/tlschannel/#receive) accepte une vue modifiable empruntée. Maintenez chaque tampon alloué et inchangé dans la direction concernée jusqu’à l’achèvement terminal. Un envoi vide réussit sans transmettre d’octets applicatifs ; une réception vide réussit avec un compte de zéro et ne renseigne pas sur la fermeture par le pair.

Un `send()` non vide réussi signifie que le moteur TLS a consommé les données en clair fournies et que Network a accepté les données chiffrées émises pour cette opération. Il ne prouve ni leur réception ou déchiffrement par le pair, ni leur conservation, ni leur traitement applicatif. Un `receive()` réussi retourne le nombre réel d’octets en clair, qui peut être inférieur à la taille du tampon demandé. Les enregistrements TLS et les écritures TCP ne délimitent pas les messages applicatifs. Définissez leur délimitation et appliquez des limites de taille au niveau applicatif.

Le pilote actuel utilise un tampon borné de 32 KiB pour l’écriture en clair et une zone de préparation des données chiffrées par canal. Un `send()` non vide de plus de 32 KiB retourne [`resource_limit`](/docs/reference/tls/errors/resource_limit/) ; divisez les données plus volumineuses en opérations bornées tout en conservant votre propre délimitation. La limite de 64 KiB de la liste de certificats est distincte de celle des données applicatives. Ces tampons internes finis ne bornent ni le nombre global de canaux ni les données accumulées par l’application.

Une lecture TLS peut nécessiter une écriture TCP, et une écriture TLS peut nécessiter une lecture TCP pendant la progression du protocole négocié. Le pilote sérialise les appels OpenSSL ; Network possède la gestion de la disponibilité et les opérations de socket enfants. N’assimilez pas une écriture applicative à un enregistrement TLS ou à une écriture de socket. Un envoi échoué ou annulé peut avoir émis des données chiffrées et ne signale aucun compte partiel de données en clair. Un réessai aveugle peut dupliquer des effets applicatifs. Une réception interrompue avant un échec terminal du moteur peut conserver un état tamponné ; l’appelant doit néanmoins vérifier l’achèvement et garder toute mémoire empruntée en vie jusqu’à son état terminal.

```text
application plaintext -> TLS record processing -> Network ciphertext stream
application message   -> application-defined framing across any number of reads
```

### Code source {#secure-streams--source-code}

- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp)

### Documentation associée {#secure-streams--related-documentation}

- [Message framing](/docs/domains/tls/#message-framing)

### Spécifications et références externes {#secure-streams--specifications-and-external-references}

- [RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
