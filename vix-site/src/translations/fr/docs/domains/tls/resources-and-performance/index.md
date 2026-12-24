## Ressources et performances de TLS {#resources-and-performance}

Chaque canal TLS possède un état de protocole, un état de session OpenSSL, des tampons de préparation bornés et un transport Network exclusif. La création d’une configuration charge les autorités ou les identifiants et crée un contexte OpenSSL ; la copie de son handle partage ce contexte. La négociation demande du travail cryptographique, une validation du certificat et des échanges réseau avant le premier octet applicatif. De nombreux canaux inactifs ou lents peuvent donc consommer des ressources sans traiter de données applicatives.

### Limites par couche {#resources-and-performance--limits-at-different-layers}

| Couche | Comportement actuel | Ce qu’il ne borne pas |
| --- | --- | --- |
| Un [`send()`](/docs/reference/tls/types/tlschannel/#send) non vide | Au-delà de 32 Kio de texte en clair, l’implémentation actuelle retourne [`resource_limit`](/docs/reference/tls/errors/resource_limit/). | La longueur totale du flux ou tous les tampons applicatifs. |
| Pilote TLS | Utilise une capacité de préparation interne bornée de 32 Kio. | Toutes les allocations OpenSSL ou toute la mémoire d’une session. |
| Configuration | Fixe à 64 Kio la limite de liste des certificats d’OpenSSL. | Toute l’analyse des chaînes ou la mémoire totale du processus. |
| Fournisseur Network | Possède les opérations de socket enfants et leur progression. | Le nombre de connexions, les files et le travail par client de l’application. |

Il s’agit de paramètres d’implémentation et du fournisseur lorsque c’est indiqué, et non d’une promesse de mémoire constante pour le processus entier. L’application doit budgétiser les listeners, canaux, messages en attente, tampons empruntés et négociations simultanées. Un envoi TLS peut attendre un pair qui ne lit plus ; une négociation peut attendre un pair qui ne la termine jamais. Fixez des échéances, bornez l’admission et retirez les connexions abandonnées. Une échéance ne constitue pas une limite globale de mémoire ou de CPU.

### Transfert sans accumulation illimitée {#resources-and-performance--streaming-without-unbounded-buffering}

Lisez un fichier par fragments bornés, puis passez chaque fragment comme `std::span<const std::byte>` emprunté à `send()`. Observez l’issue terminale avant de remplir à nouveau le tampon. À la réception, ne réutilisez un tampon modifiable de taille fixe qu’après l’achèvement terminal de la réception, et ne traitez que le nombre d’octets réellement retourné. Suivez un maximum total défini par l’application, l’état de délimitation et la condition finale d’intégrité. TLS protège le transfert ; il ne chiffre pas le fichier stocké. Un envoi échoué peut déjà avoir produit des effets distants ; ne reprenez qu’avec un protocole définissant explicitement décalages ou accusés de réception.

Aucune interface publique ne promet l’absence d’allocations, un débit fixe, l’équité, une exécution sans verrou ou une latence maximale de négociation. Mesurez avec le fournisseur, le SDK, l’hôte et la charge réels avant de fixer votre politique de ressources.

### Code source {#resources-and-performance--source-code}

- [Capacité des tampons du pilote TLS](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/OpenSslDriver.hpp).
- [Paramètres de configuration du fournisseur](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp).

### Documentation associée {#resources-and-performance--related-documentation}

- [Flux sécurisés](/docs/domains/tls/#secure-streams)
- [Délimitation des messages](/docs/domains/tls/#message-framing)
- [Considérations de production](/docs/domains/tls/#production-considerations)
- [Limites des ressources Network](/docs/domains/network/#resource-limits)

### Spécifications et références externes {#resources-and-performance--specifications-and-external-references}

- [Documentation OpenSSL 3.5](https://docs.openssl.org/3.5/)
