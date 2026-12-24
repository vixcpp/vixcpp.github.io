# vix::tls::TlsChannel

**En-tête :** `<vix/tls/TlsChannel.hpp>` · **Espace de noms :** `vix::tls`

Propriétaire seulement déplaçable d’un transport TCP Network exclusif et de sa session TLS. La création du canal établit la propriété sans négociation. La négociation client doit réussir avant que les données applicatives puissent être considérées comme authentifiées.

## Interface et membres publics

Les déclarations publiques figurent ci-dessous. L’état interne de la session est omis.

```cpp
class TlsChannel final
{
public:
    static vix::Result<TlsChannel> create_client(
        vix::network::TcpConnection &&, const TlsClientConfig &);
    static vix::Result<TlsChannel> create_server(
        vix::network::TcpConnection &&, const TlsServerConfig &);

    TlsChannel(TlsChannel &&) noexcept = default;
    TlsChannel(const TlsChannel &) = delete;
    TlsChannel &operator=(TlsChannel &&) noexcept = default;
    TlsChannel &operator=(const TlsChannel &) = delete;
    ~TlsChannel() = default;

    vix::network::Operation<void> handshake(vix::network::OperationOptions = {});
    vix::network::Operation<std::size_t> receive(
        std::span<std::byte>, vix::network::OperationOptions = {});
    vix::network::Operation<void> send(
        std::span<const std::byte>, vix::network::OperationOptions = {});
    vix::network::Operation<void> shutdown(vix::network::OperationOptions = {});
    void close() noexcept;

private:
    // Session state is private.
};
```

| Membre | Contrat observable |
| --- | --- |
| [`static vix::Result<TlsChannel> create_client(vix::network::TcpConnection &&, const TlsClientConfig &);`](#create-client) | Transfère une connexion TCP établie dans un canal client avec une `TlsClientConfig` valide. Retourne un `Result<TlsChannel>` ; un échec ne laisse aucun canal. La création n’authentifie pas le pair. |
| [`static vix::Result<TlsChannel> create_server(vix::network::TcpConnection &&, const TlsServerConfig &);`](#create-server) | Transfère une connexion TCP établie dans un canal serveur avec une `TlsServerConfig` valide. Retourne un `Result<TlsChannel>` ; un échec ne laisse aucun canal. La création ne négocie pas la session serveur. |
| [`TlsChannel(TlsChannel &&) noexcept = default;`](#move-constructor) | Transfère le handle public. Les opérations démarrées conservent leur état interne. La valeur déplacée ne permet que la destruction, l’affectation et `close()`. |
| [`TlsChannel(const TlsChannel &) = delete;`](#copy-constructor) | La copie est indisponible. |
| [`TlsChannel &operator=(TlsChannel &&) noexcept = default;`](#move-assignment) | Remplace le handle de canal possédé. Synchronisez l’affectation avec tous les accès au même handle ; les opérations encore actives sur l’ancien canal conservent leur état. |
| [`TlsChannel &operator=(const TlsChannel &) = delete;`](#copy-assignment) | L’affectation par copie est indisponible. |
| [`~TlsChannel() = default;`](#destructor) | Libère le handle. La destruction n’effectue aucun échange authentifié de `close_notify` et les opérations démarrées encore actives peuvent conserver l’état interne jusqu’à leur achèvement. |
| [`vix::network::Operation<void> handshake(vix::network::OperationOptions = {});`](#handshake) | Retourne une `Operation<void>` paresseuse. Elle commence lorsqu’elle est menée par le modèle d’exécution Network. Une négociation client réussie comprend la validation de la chaîne par le fournisseur et la vérification de l’identité DNS ou IP configurée ; une négociation serveur réussie n’authentifie pas le client. |
| [`vix::network::Operation<std::size_t> receive(std::span<std::byte>, vix::network::OperationOptions = {});`](#receive) | Retourne une `Operation<std::size_t>` paresseuse et emprunte la vue de sortie modifiable jusqu’à l’achèvement terminal. La réussite indique le nombre réel d’octets en clair, éventuellement inférieur à la taille de la vue. Une vue vide réussit avec zéro sans lecture. Un `close_notify` du pair est signalé par `peer_closed` ; une fermeture de transport sans alerte par `peer_truncated`. |
| [`vix::network::Operation<void> send(std::span<const std::byte>, vix::network::OperationOptions = {});`](#send) | Retourne une `Operation<void>` paresseuse et emprunte la vue d’entrée jusqu’à l’achèvement terminal. Une vue vide réussit sans transfert. L’implémentation actuelle refuse avec `resource_limit` une vue d’entrée dépassant 32 KiB. La réussite signifie que TLS a consommé les données en clair et que Network a accepté les données chiffrées émises, sans prouver que l’application du pair les a consommées. Un échec ou une annulation après l’entrée dans le protocole peut invalider le canal ; l’API ne signale aucun compte partiel de données en clair. |
| [`vix::network::Operation<void> shutdown(vix::network::OperationOptions = {});`](#shutdown) | Retourne une `Operation<void>` paresseuse pour l’échange bidirectionnel TLS de `close_notify`. La réussite exige l’envoi de l’alerte locale et l’observation de celle du pair. Réussite, échec ou annulation libèrent ce canal ; un arrêt interrompu n’établit pas une fermeture authentifiée. |
| [`void close() noexcept;`](#close) | Demande une fermeture avec abandon, annule les opérations actives et invalide le canal. Aucun `close_notify` TLS n’est échangé. Les opérations démarrées restent conservées jusqu’à l’achèvement terminal de leurs opérations Network enfants. |

### Création client

```cpp
static vix::Result<TlsChannel> create_client(vix::network::TcpConnection &&, const TlsClientConfig &);
```

Transfère une connexion TCP établie dans un canal client avec une `TlsClientConfig` valide. Retourne un `Result<TlsChannel>` ; un échec ne laisse aucun canal. La création n’authentifie pas le pair.

**Paramètres et propriété :** Le premier argument est une `TcpConnection` établie transférée par rvalue ; le second est une configuration cliente validée. La création prépare une session OpenSSL, puis revendique la propriété exclusive du transport. Les échecs avant et après cette acquisition ont des effets différents sur la connexion déplacée. L’échec d’acquisition peut conserver une erreur Network ; l’échec d’attachement peut produire [`transport_failure`](/docs/reference/tls/errors/transport_failure/). Ne supposez pas que l’argument déplacé reste utilisable après un échec.

### Création serveur

```cpp
static vix::Result<TlsChannel> create_server(vix::network::TcpConnection &&, const TlsServerConfig &);
```

Transfère une connexion TCP établie dans un canal serveur avec une `TlsServerConfig` valide. Retourne un `Result<TlsChannel>` ; un échec ne laisse aucun canal. La création ne négocie pas la session serveur.

**Paramètres et propriété :** La connexion est déplacée vers un transport TLS exclusif ; la configuration fournit les identifiants serveur déjà chargés. Une configuration invalide ou déplacée produit [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/). La préparation des ressources ou du fournisseur peut échouer avant l’acquisition ; un échec d’attachement après celle-ci ne rend pas une connexion TCP utilisable. Un canal serveur créé n’authentifie pas les clients.

### Constructeur de déplacement

```cpp
TlsChannel(TlsChannel &&) noexcept = default;
```

Transfère le handle public. Les opérations démarrées conservent leur état interne. La valeur déplacée ne permet que la destruction, l’affectation et `close()`.

### Constructeur de copie

```cpp
TlsChannel(const TlsChannel &) = delete;
```

La copie est indisponible.

### Affectation par déplacement

```cpp
TlsChannel &operator=(TlsChannel &&) noexcept = default;
```

Remplace le handle de canal possédé. Synchronisez l’affectation avec tous les accès au même handle ; les opérations encore actives sur l’ancien canal conservent leur état.

### Affectation par copie

```cpp
TlsChannel &operator=(const TlsChannel &) = delete;
```

L’affectation par copie est indisponible.

### Destructeur

```cpp
~TlsChannel() = default;
```

Libère le handle. La destruction n’effectue aucun échange authentifié de `close_notify` et les opérations démarrées encore actives peuvent conserver l’état interne jusqu’à leur achèvement.

### Négociation

```cpp
vix::network::Operation<void> handshake(vix::network::OperationOptions = {});
```

Retourne une `Operation<void>` paresseuse. Elle commence lorsqu’elle est menée par le modèle d’exécution Network. Une négociation client réussie comprend la validation de la chaîne par le fournisseur et la vérification de l’identité DNS ou IP configurée ; une négociation serveur réussie n’authentifie pas le client.

**Préconditions et résultat :** Le canal ne doit pas avoir été déplacé et la négociation ne doit pas avoir déjà démarré. `OperationOptions` permet de fournir une annulation ou une échéance. Un second démarrage produit [`operation_conflict`](/docs/reference/tls/errors/operation_conflict/) ; un transport indisponible produit [`channel_closed`](/docs/reference/tls/errors/channel_closed/). Un rejet de certificat peut produire [`authentication_failed`](/docs/reference/tls/errors/authentication_failed/) ou [`peer_identity_mismatch`](/docs/reference/tls/errors/peer_identity_mismatch/). Une expiration utilise [`timed_out`](/docs/reference/network/errors/timed_out/) de Network. Après progression du moteur TLS, un achèvement non réussi invalide le canal. Aucune donnée applicative ne doit être utilisée avant la réussite.

### Réception

```cpp
vix::network::Operation<std::size_t> receive(std::span<std::byte>, vix::network::OperationOptions = {});
```

Retourne une `Operation<std::size_t>` paresseuse et emprunte la vue de sortie modifiable jusqu’à l’achèvement terminal. La réussite indique le nombre réel d’octets en clair, éventuellement inférieur à la taille de la vue. Une vue vide réussit avec zéro sans lecture. Un `close_notify` du pair est signalé par `peer_closed` ; une fermeture de transport sans alerte par `peer_truncated`.

**Préconditions et résultat :** Une négociation réussie doit précéder toute lecture non vide. Une seule lecture logique peut être active ; une écriture logique peut coexister. Une deuxième lecture produit [`operation_conflict`](/docs/reference/tls/errors/operation_conflict/). Conservez le tampon de sortie vivant et sans accès applicatif concurrent jusqu’à l’achèvement terminal, même après une demande d’annulation. Un nombre positif ne délimite pas un message applicatif. [`peer_closed`](/docs/reference/tls/errors/peer_closed/) et [`peer_truncated`](/docs/reference/tls/errors/peer_truncated/) ont des significations de sécurité différentes. Une réception de longueur nulle rendant zéro ne prouve pas la fermeture du pair.

### Envoi

```cpp
vix::network::Operation<void> send(std::span<const std::byte>, vix::network::OperationOptions = {});
```

Retourne une `Operation<void>` paresseuse et emprunte la vue d’entrée jusqu’à l’achèvement terminal. Une vue vide réussit sans transfert. L’implémentation actuelle refuse avec `resource_limit` une vue d’entrée dépassant 32 KiB. La réussite signifie que TLS a consommé les données en clair et que Network a accepté les données chiffrées émises, sans prouver que l’application du pair les a consommées. Un échec ou une annulation après l’entrée dans le protocole peut invalider le canal ; l’API ne signale aucun compte partiel de données en clair.

**Préconditions et résultat :** Une négociation réussie doit précéder tout envoi non vide. Une seule écriture logique peut être active ; une lecture logique peut coexister. Gardez les octets d’entrée stables jusqu’à l’achèvement terminal. Un envoi non vide trop grand produit [`resource_limit`](/docs/reference/tls/errors/resource_limit/) avant l’entrée dans le moteur TLS. Un envoi interrompu après cette entrée peut avoir transmis des données chiffrées, invalide prudemment le canal et ne doit pas être rejoué aveuglément. Une écriture réussie ne garantit ni réception ni conservation par le pair.

### Arrêt

```cpp
vix::network::Operation<void> shutdown(vix::network::OperationOptions = {});
```

Retourne une `Operation<void>` paresseuse pour l’échange bidirectionnel TLS de `close_notify`. La réussite exige l’envoi de l’alerte locale et l’observation de celle du pair. Réussite, échec ou annulation libèrent ce canal ; un arrêt interrompu n’établit pas une fermeture authentifiée.

**Préconditions et résultat :** Une négociation réussie est nécessaire ; les lectures ou écritures actives entrent en conflit avec l’arrêt. Le pair peut tarder indéfiniment à envoyer son alerte : fournissez une échéance effective si l’application exige une attente bornée. Une expiration utilise [`timed_out`](/docs/reference/network/errors/timed_out/) de Network ; une fin TCP sans alerte est [`peer_truncated`](/docs/reference/tls/errors/peer_truncated/). L’alerte locale seule ne suffit pas à une fermeture bidirectionnelle réussie. Aucune nouvelle entrée ou sortie applicative n’est possible après l’issue terminale de l’arrêt.

### Fermeture

```cpp
void close() noexcept;
```

Demande une fermeture avec abandon, annule les opérations actives et invalide le canal. Aucun `close_notify` TLS n’est échangé. Les opérations démarrées restent conservées jusqu’à l’achèvement terminal de leurs opérations Network enfants.

**Propriété et sécurité des threads :** `close()` est permis sur un handle déplacé et peut être répété. Il n’attend pas synchroniquement la fin des opérations enfants. Coordonnez les accès au même handle avec son déplacement ou sa destruction, puis observez les achèvements terminaux avant de libérer les tampons empruntés ou d’arrêter le fournisseur Network. Il ne prouve ni fermeture authentifiée du pair ni traitement applicatif.

<!-- version-history:tls-http-integration:start -->
## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="historique des versions de l’intégration TLS et HTTP" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">S’applique à</th><th scope="col"><a href="/docs/statuses/#behavior-status">Statut</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.0</td><td>TlsChannel possédé par une session de serveur HTTPS persistante</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Après un close_notify authentifié du client, la libération du transport HTTP pouvait empêcher l’achèvement de l’alerte réciproque ; le client pouvait signaler une fin de flux inattendue.</td><td>Le contrat public de TlsChannel::shutdown() lui-même ne changeait pas.</td></tr><tr><td>3.0.1</td><td>Intégration HTTPS persistante avec TlsChannel</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Corrigé</span></td><td>La session HTTP traite le close_notify du pair avant de libérer son transport TLS et tente un arrêt réciproque.</td><td>TlsChannel::shutdown() exige toujours les deux notifications pour réussir. Une fermeture avec abandon, une fin de flux de transport, une annulation et des messages HTTP incomplets ne deviennent pas des achèvements normaux.</td></tr></tbody></table></div>

Source du comportement ci-dessus : [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/http/src/PersistentSession.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/PersistentSession.cpp). Les exemples d’exécution ailleurs sur cette page conservent les versions indiquées.
<!-- version-history:tls-http-integration:end -->

## Contrat

Le canal possède exclusivement le transport pris en charge. Après le déplacement d’une `TcpConnection` dans un canal créé avec succès, n’utilisez plus la connexion d’origine. Un canal déplacé ne permet que la destruction, l’affectation et `close()`. Les objets de configuration peuvent être libérés après la création, car la session conserve le contexte du fournisseur nécessaire.

Les opérations Network sont paresseuses. Une opération retournée doit être menée et son `Completion` terminal observé avant de libérer la mémoire d’entrée ou de sortie empruntée. Une demande d’annulation ou une échéance expirée ne rend pas immédiatement un tampon réutilisable. Une lecture et une écriture logiques peuvent se chevaucher ; une seconde opération dans la même direction crée un conflit. L’arrêt entre en conflit avec les opérations actives sur le flux. L’accès concurrent au même handle de canal, notamment son déplacement, sa destruction ou sa fermeture pendant d’autres accès, exige une coordination. Un fournisseur coopératif impose également une affinité avec son thread propriétaire.

Une négociation échouée après l’entrée dans le fournisseur et un envoi interrompu après l’entrée dans le protocole invalident le canal. L’arrêt le libère toujours. Aucune opération ne promet que l’application distante a traité les données envoyées. Utilisez le protocole applicatif pour déterminer la fin d’un message.

## Considérations de sécurité

Seule une négociation cliente réussie selon la politique de confiance et d’identité voulue authentifie le serveur. Le rôle serveur n’authentifie pas les clients. Un `send()` réussi ne prouve pas la réception par le pair ; une alerte locale `close_notify` sans alerte distante ne prouve pas une fermeture bidirectionnelle authentifiée. Retirez un canal en échec au lieu de revenir au texte en clair. Consultez [interruption et reprise](/docs/domains/tls/interruption-and-recovery/) pour les limites de réutilisation selon la phase.

## Propriété et durée de vie

Le canal possède exclusivement son transport TCP acquis. Son constructeur et son affectation par déplacement transfèrent le handle public ; la copie est supprimée. Sa destruction par défaut libère le handle, mais les opérations démarrées peuvent conserver l’état interne. Les vues d’entrée et de sortie empruntées restent valides jusqu’à l’achèvement terminal, y compris pendant l’annulation et le nettoyage Network enfant. Le fournisseur Network doit rester disponible jusqu’au retrait de ces dépendances.

## Sécurité des threads

Après une négociation réussie, le canal permet une lecture logique et une écriture logique actives ensemble. Deux lectures, deux écritures ou l’arrêt pendant une opération de flux active entrent en conflit. Les accès à la session OpenSSL sont sérialisés en interne, mais les accès au même handle déplaçable, sa destruction et les tampons applicatifs exigent une coordination externe. Les fournisseurs Network coopératifs imposent une affinité au thread propriétaire.

## Complexité et ressources

Le pilote actuel prépare les données dans des tampons de 32 Kio et refuse un envoi non vide plus grand. La configuration fixe à 64 Kio la limite de liste des certificats. Aucune de ces limites ne borne toutes les allocations OpenSSL ou applicatives. Négociation et fermeture peuvent attendre le pair ; aucun plafond fixe de CPU, mémoire, débit ou latence n’est promis.

## Disponibilité selon la plateforme

Le composant TLS natif est construit pour les fournisseurs Network Linux, macOS et Windows pris en charge avec une version compatible d’OpenSSL. Android et WASI sont exclus par la construction stable. Consultez le [support du fournisseur et des plateformes](/docs/domains/tls/provider-and-platform/) pour distinguer présence SDK et qualification à l’exécution.

## Exemple

Avec une `vix::network::TcpConnection connection` établie et une `TlsClientConfig config` valide, la prise de propriété du transport n’authentifie pas encore le pair :

```cpp
auto created = vix::tls::TlsChannel::create_client(
    std::move(connection), config);

if (created)
{
    vix::tls::TlsChannel channel = created.take();
    auto handshake = channel.handshake();
    // Drive the operation and inspect its Completion before application I/O.
    // Keep channel alive until handshake and any later operations complete.
}
```

La négociation exige une progression Network. Consultez l’[échange authentifié complet](/docs/domains/tls/getting-started/) pour l’achèvement de l’opération et le nettoyage.

## Code source

Les liens ci-dessous identifient une version antérieure de l’inventaire de référence. L’historique ci-dessus renvoie à l’intégration HTTP publiée avec Vix 3.0.1 ; il ne décrit aucune modification du contrat public du canal TLS.

- [TlsChannel.hpp, lignes 23–65](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/TlsChannel.hpp#L23-L65) déclare le canal et les exigences de durée de vie des tampons.
- [TlsChannel.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsChannel.cpp) crée les canaux et transmet les opérations publiques.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/PrivateChannel.cpp) implémente la progression des opérations, l’annulation, la fermeture et la propriété.

## Documentation associée

- [Concepts de TLS](/docs/domains/tls/handshake-and-lifecycle/)
- [Arrêt TLS et troncature](/docs/domains/tls/shutdown-and-truncation/)
- [Opérations Network](/docs/reference/network/types/operation/)
- [Achèvement de Standard](/docs/reference/standard/types/completion/)
- [Identités d’erreur TLS](/docs/reference/tls/errors/)
