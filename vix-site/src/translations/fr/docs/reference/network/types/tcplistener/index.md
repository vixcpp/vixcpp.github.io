# vix::network::TcpListener

**En-tête :** `<vix/network/TcpListener.hpp>` · **Espace de noms :** `vix::network`

Propriétaire déplaçable mais non copiable d’un socket d’écoute TCP associé ; les connexions acceptées ont une propriété indépendante.

## Déclaration publique et membres

```cpp
class TcpListener
{
public:
    TcpListener(TcpListener&&) noexcept;
    TcpListener(const TcpListener&) = delete;
    TcpListener& operator=(TcpListener&&) = delete;
    TcpListener& operator=(const TcpListener&) = delete;
    ~TcpListener();

    Operation<TcpConnection> accept(OperationOptions = {});
    vix::Result<Endpoint> local_endpoint() const;
    vix::Result<void> close();

private:
    // Owning listener state and implementation access omitted from this excerpt.
};
```

| Membre | Contrat observable |
| --- | --- |
| [`Move constructor`](#move-constructor) | Transfère l’état du socket d’écoute ; la source ne peut plus accepter. |
| [`Copy constructor`](#copy-constructor) | La copie n’est pas disponible. |
| [`Move assignment`](#move-assignment) | L’affectation par déplacement n’est pas disponible. |
| [`Copy assignment`](#copy-assignment) | L’affectation par copie n’est pas disponible. |
| [`Destructor`](#destructor) | Libère l’état possédé ; une fermeture explicite rapporte les erreurs. |
| [`accept()`](#accept) | Crée une acceptation paresseuse ; une seule acceptation active est permise. Une réussite transfère une connexion indépendante. |
| [`local_endpoint()`](#local-endpoint) | Retourne l’adresse effectivement associée et le port attribué par le système d’exploitation, ou `peer_closed` pour un socket d’écoute fermé ou déplacé. |
| [`close()`](#close) | Arrête les nouvelles acceptations et libère le socket. Une acceptation active produit `operation_in_progress` ; les connexions acceptées auparavant restent utilisables. |

### Constructeur de déplacement

```cpp
TcpListener(TcpListener &&) noexcept;
```

Transfère l’état du socket d’écoute ; la source ne peut plus accepter.

### Constructeur de copie

```cpp
TcpListener(const TcpListener &) = delete;
```

La copie n’est pas disponible.

### Affectation par déplacement

```cpp
TcpListener &operator=(TcpListener &&) = delete;
```

L’affectation par déplacement n’est pas disponible.

### Affectation par copie

```cpp
TcpListener &operator=(const TcpListener &) = delete;
```

L’affectation par copie n’est pas disponible.

### Destructeur

```cpp
~TcpListener();
```

Libère l’état possédé ; une fermeture explicite rapporte les erreurs.

### Acceptation

```cpp
Operation<TcpConnection> accept(OperationOptions = {});
```

Crée une acceptation paresseuse ; une seule acceptation active est permise. Une réussite transfère une connexion indépendante.

### Point de terminaison local

```cpp
vix::Result<Endpoint> local_endpoint() const;
```

Retourne l’adresse effectivement associée et le port attribué par le système d’exploitation, ou `peer_closed` pour un socket d’écoute fermé ou déplacé.

### Fermeture

```cpp
vix::Result<void> close();
```

Arrête les nouvelles acceptations et libère le socket. Une acceptation active produit `operation_in_progress` ; les connexions acceptées auparavant restent utilisables.

<!-- version-history:listener-restart:start -->
## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="Historique des versions du redémarrage du socket d’écoute" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">S’applique à</th><th scope="col"><a href="/docs/statuses/#behavior-status">État</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.0</td><td>Sockets d’écoute TCP POSIX après fermeture des connexions acceptées</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Une association immédiate au même point de terminaison pouvait échouer avec EADDRINUSE lorsque des connexions antérieures laissaient un état TCP.</td><td>L’échec exigeait un socket d’écoute fermé et un état pertinent des connexions précédentes ; il ne concernait pas toutes les associations.</td></tr><tr><td>3.0.1</td><td>Sockets d’écoute TCP POSIX pris en charge</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Corrigé</span></td><td>Provider::listen() configure la réutilisation de l’adresse avant bind, permettant le redémarrage après la fermeture du socket d’écoute précédent.</td><td>Un socket d’écoute actif en conflit reste refusé. Aucune écoute sur un port partagé n’est activée. Windows conserve sa politique de socket distincte.</td></tr></tbody></table></div>

Source du comportement ci-dessus : [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/network/src/PosixSocket.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/network/src/PosixSocket.cpp). Les exemples exécutés ailleurs sur cette page conservent les versions qui y sont indiquées.
<!-- version-history:listener-restart:end -->

## Contrat d’acceptation et de fermeture

Un socket d’écoute dispose d’un seul emplacement d’acceptation active. Une seconde acceptation active viole le contrat ; `close()` retourne plutôt `operation_in_progress` tant que cet emplacement est occupé. Terminez ou annulez l’acceptation, puis observez son résultat terminal avant la fermeture. Chaque connexion acceptée est indépendante et peut survivre au socket d’écoute. Sur un fournisseur coopératif, les opérations publiques et la destruction restent sur le thread créateur. Après construction par déplacement, `local_endpoint()` rapporte `peer_closed` et `close()` réussit sur la source, mais y appeler `accept()` viole le contrat et termine actuellement le programme.


## Exemple

Pour un socket d’écoute associé, examinez son point de terminaison réel avant de communiquer au pair le port attribué :

```cpp
auto bound = listener.local_endpoint();

if (bound)
{
    const auto assigned_port = bound.value().port();
    // A listener bound with port zero now has an OS-assigned port.
}
```

L’[échange en boucle locale](/docs/domains/network/getting-started/) associe, utilise pour accepter et ferme un socket d’écoute.

## Code source

Les liens ci-dessous identifient la version antérieure de l’inventaire de référence. L’historique ci-dessus renvoie à l’implémentation du socket d’écoute publiée avec Vix 3.0.1.

- [TcpListener.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpListener.hpp#L255)
- [Network.cpp : implémentation des opérations publiques](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp : progression des opérations et arrêt](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/connections-and-listeners/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
