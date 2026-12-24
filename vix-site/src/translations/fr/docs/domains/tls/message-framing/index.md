## Délimitation des messages TLS {#message-framing}

TLS authentifie et protège un flux d’octets ; il ne conserve pas les frontières des messages applicatifs. Un appel à [`send()`](/docs/reference/tls/types/tlschannel/#send) peut produire plusieurs enregistrements TLS, et un appel à [`receive()`](/docs/reference/tls/types/tlschannel/#receive) peut rendre une partie seulement d’un message. Ni un paquet TCP ni un enregistrement TLS ne remplacent une trame applicative.

```text
send("HELLO"); send("WORLD");
receive: "HE" / "LLOWOR" / "LD"
stream:  "HELLOWORLD"
```

L’ordre des octets est préservé dans un flux réussi. Les découpages montrés sont illustratifs ; l’application doit accepter tout fragment positif et plusieurs messages dans une même lecture.

### Choisir une règle de complétude {#message-framing--choose-a-completion-rule}

| Stratégie | Complétude et données conservées | Limites et interruption |
| --- | --- | --- |
| Taille fixe | Lire jusqu’au nombre connu d’octets. Demander au plus les octets restants, comme dans l’[exemple en boucle locale](/docs/domains/tls/#getting-started). | Refuser une taille supérieure au maximum du protocole. Un échec ou une fermeture avant la taille attendue laisse un message incomplet. |
| Délimiteur | Parcourir les octets accumulés ; une lecture peut contenir plusieurs délimiteurs et le début du message suivant. Conserver le suffixe non consommé. | Borner le parcours et l’accumulation. Définir un échappement si la charge utile peut contenir le délimiteur. Un suffixe sans délimiteur est incomplet. |
| Préfixe de longueur | Lire tout l’en-tête de largeur fixe, décoder l’entier dans l’ordre d’octets défini par le protocole, valider la longueur, puis lire exactement ce nombre d’octets. Conserver les octets suivants pour la prochaine trame. | Fixer un maximum **avant** d’allouer selon une longueur non fiable. Rejeter dépassement, encodage invalide et fermeture en milieu de trame. |
| Fin du flux authentifiée | Lire jusqu’à ce que [`peer_closed`](/docs/reference/tls/errors/peer_closed/) indique la réception de l’alerte TLS `close_notify`. | Convient seulement si un message occupe le reste du flux. [`peer_truncated`](/docs/reference/tls/errors/peer_truncated/) n’est pas un terminateur authentifié. |

Par exemple, un protocole avec une longueur non signée de quatre octets en ordre gros-boutiste décode `00 00 01 00` en 256 octets. Le récepteur doit d’abord rassembler les quatre octets de l’en-tête, vérifier `length <= configured_maximum`, puis rassembler le corps. Si une lecture contient aussi l’en-tête suivant, il faut conserver ces octets. La longueur zéro doit avoir un sens défini par le protocole. N’allouez pas la longueur annoncée avant validation.

TLS protège les octets en transit ; il ne valide pas leur conformité au protocole applicatif. Définissez les conséquences d’une trame incomplète, d’une requête dupliquée, d’une version inconnue, d’une longueur mal formée et d’un échec d’authentification. Une écriture locale réussie ne prouve pas que le pair a analysé la trame. Lorsque cette distinction importe, ajoutez un accusé de réception applicatif et des règles de reprise adaptées.

### Transferts volumineux {#message-framing--large-transfers}

Découpez un message ou fichier volumineux en écritures bornées : l’implémentation actuelle refuse un `send()` non vide de plus de 32 Kio avec [`resource_limit`](/docs/reference/tls/errors/resource_limit/). Ne réutilisez un tampon borné qu’après l’achèvement terminal de son opération. Suivez le nombre total d’octets indépendamment des lectures individuelles et validez la taille finale ou une empreinte si le protocole l’exige. Un envoi échoué peut déjà avoir émis des données chiffrées ; ne renvoyez pas aveuglément un fragment sans règle de déduplication.

### Code source {#message-framing--source-code}

- [Interface du canal TLS](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsChannel.hpp).
- [Implémentation du flux TLS](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp).

### Documentation associée {#message-framing--related-documentation}

- [Premiers pas : lectures complètes de taille fixe](/docs/domains/tls/#getting-started)
- [Flux sécurisés](/docs/domains/tls/#secure-streams)
- [Flux et délimitation de Network](/docs/domains/network/#streams-and-framing)
- [Fermeture et troncature](/docs/domains/tls/#shutdown-and-truncation)

### Spécifications et références externes {#message-framing--specifications-and-external-references}

- [Données applicatives et fermeture TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
