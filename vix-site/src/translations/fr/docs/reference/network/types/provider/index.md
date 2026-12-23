# vix::network::Provider

**En-tête :** `<vix/network/Provider.hpp>` · **Espace de noms :** `vix::network`

Handle propriétaire du moteur Network. Les modes d’arrière-plan et coopératif ont des exigences différentes de progression et de threads.

## Déclaration publique et membres

```cpp
class Provider
{
public:
    static vix::Result<Provider> create();
    static vix::Result<Provider> create_cooperative();

    Provider(Provider&&) noexcept = default;
    Provider(const Provider&) = delete;
    Provider& operator=(Provider&&) = delete;
    Provider& operator=(const Provider&) = delete;
    ~Provider();

    vix::Result<void> shutdown();
    vix::Result<std::size_t> poll();
    Operation<TcpConnection> connect(const Endpoint&, OperationOptions = {});
    vix::Result<TcpListener> listen(const Endpoint&, ListenOptions = {});

private:
    // Engine ownership and implementation access omitted from this excerpt.
};
```

| Membre | Contrat observable |
| --- | --- |
| [`create()`](#create) | Crée une progression en arrière-plan avec un réacteur et des travailleurs de continuation ; indisponible sur WASI. |
| [`create_cooperative()`](#create-cooperative) | Crée un fournisseur lié à son thread, dont le propriétaire assure la progression par `poll()` ou un `run()` pris en charge. |
| [`Move constructor`](#move-constructor) | Transfère le handle du moteur, pas la propriété du thread coopératif. |
| [`Copy constructor`](#copy-constructor) | Le fournisseur n’est pas copiable. |
| [`Move assignment`](#move-assignment) | L’affectation par déplacement n’est pas disponible. |
| [`Copy assignment`](#copy-assignment) | L’affectation par copie n’est pas disponible. |
| [`Destructor`](#destructor) | Libère le handle. Des ressources dépendantes encore actives ou la destruction coopérative sur le mauvais thread déclenchent un chemin de faute de contrat. |
| [`shutdown()`](#shutdown) | Arrête le moteur uniquement en l’absence de ressources ou opérations actives ; retourne `provider_in_use` si des dépendances subsistent. Un nouvel arrêt après réussite réussit aussi. |
| [`poll()`](#poll) | Un tour non bloquant de progression coopérative sur le thread propriétaire ; le nombre porte sur des actions, pas sur des octets ou des achèvements. |
| [`connect()`](#connect) | Crée une connexion TCP sortante paresseuse ; le port distant zéro échoue au démarrage. |
| [`listen()`](#listen) | Associe l’adresse et démarre l’écoute de façon synchrone ; le port zéro demande une attribution par le système d’exploitation. |

### Création

```cpp
static vix::Result<Provider> create();
```

Crée une progression en arrière-plan avec un réacteur et des travailleurs de continuation ; indisponible sur WASI.

### Création coopérative

```cpp
static vix::Result<Provider> create_cooperative();
```

Crée un fournisseur lié à son thread, dont le propriétaire assure la progression par `poll()` ou un `run()` pris en charge.

### Constructeur de déplacement

```cpp
Provider(Provider &&) noexcept = default;
```

Transfère le handle du moteur, pas la propriété du thread coopératif.

### Constructeur de copie

```cpp
Provider(const Provider &) = delete;
```

Le fournisseur n’est pas copiable.

### Affectation par déplacement

```cpp
Provider &operator=(Provider &&) = delete;
```

L’affectation par déplacement n’est pas disponible.

### Affectation par copie

```cpp
Provider &operator=(const Provider &) = delete;
```

L’affectation par copie n’est pas disponible.

### Destructeur

```cpp
~Provider();
```

Libère le handle. Des ressources dépendantes encore actives ou la destruction coopérative sur le mauvais thread déclenchent un chemin de faute de contrat.

### Arrêt

```cpp
vix::Result<void> shutdown();
```

Arrête le moteur uniquement en l’absence de ressources ou opérations actives ; retourne `provider_in_use` si des dépendances subsistent. Un nouvel arrêt après réussite réussit aussi.

### Poll

```cpp
vix::Result<std::size_t> poll();
```

Un tour non bloquant de progression coopérative sur le thread propriétaire ; le nombre porte sur des actions, pas sur des octets ou des achèvements.

### Connexion

```cpp
Operation<TcpConnection> connect(const Endpoint &, OperationOptions = {});
```

Crée une connexion TCP sortante paresseuse ; le port distant zéro échoue au démarrage.

### Écoute

```cpp
vix::Result<TcpListener> listen(const Endpoint &, ListenOptions = {});
```

Associe l’adresse et démarre l’écoute de façon synchrone ; le port zéro demande une attribution par le système d’exploitation.

<!-- version-history:listener-restart:start -->
## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="Historique des versions du redémarrage du socket d’écoute" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">S’applique à</th><th scope="col"><a href="/docs/statuses/#behavior-status">État</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.0</td><td>Sockets d’écoute TCP POSIX après fermeture des connexions acceptées</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Une association immédiate au même point de terminaison pouvait échouer avec EADDRINUSE lorsque des connexions antérieures laissaient un état TCP.</td><td>L’échec exigeait un socket d’écoute fermé et un état pertinent des connexions précédentes ; il ne concernait pas toutes les associations.</td></tr><tr><td>3.0.1</td><td>Sockets d’écoute TCP POSIX pris en charge</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Corrigé</span></td><td>Provider::listen() configure la réutilisation de l’adresse avant bind, permettant le redémarrage après la fermeture du socket d’écoute précédent.</td><td>Un socket d’écoute actif en conflit reste refusé. Aucune écoute sur un port partagé n’est activée. Windows conserve sa politique de socket distincte.</td></tr></tbody></table></div>

Source du comportement ci-dessus : [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/network/src/PosixSocket.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/network/src/PosixSocket.cpp). Les exemples exécutés ailleurs sur cette page conservent les versions qui y sont indiquées.
<!-- version-history:listener-restart:end -->

## Contrat d’exécution et de cycle de vie

La progression en arrière-plan peut reprendre une coroutine sur un travailleur de continuation Network. La progression coopérative reste confinée au thread créateur ; `poll()` ne bloque pas et ne peut pas être appelé récursivement. `run()` est un point de passage bloquant et peut piloter les tours coopératifs. Le fournisseur doit survivre aux ressources et opérations actives. `shutdown()` retourne `provider_in_use` tant que des emprunts ou opérations subsistent ; son destructeur n’annule pas silencieusement ces dépendances. Détruire un fournisseur avec des dépendances actives, ou détruire un fournisseur coopératif depuis un autre thread, termine actuellement le programme. Sur un fournisseur déplacé, `shutdown()` et `poll()` rapportent `provider_stopped`. Sur WASI, la création en arrière-plan et `run()` bloquant ne sont pas pris en charge.


## Exemple

```cpp
auto created = vix::network::Provider::create_cooperative();

if (created)
{
    auto provider = created.take();
    auto progressed = provider.poll();

    if (!progressed)
    {
        // Handle a progression failure.
    }

    auto stopped = provider.shutdown();
    // Handle stopped.error() if dependent resources still exist.
}
```

Ce fragment n’a aucune ressource en cours ; une application réelle doit les retirer avant l’arrêt. L’[échange en boucle locale](/docs/domains/network/getting-started/) montre un fournisseur d’arrière-plan avec des connexions.

## Code source

Les liens ci-dessous identifient la version antérieure de l’inventaire de référence. L’historique ci-dessus renvoie à l’implémentation du socket d’écoute publiée avec Vix 3.0.1.

- [Provider.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Provider.hpp#L250)
- [Network.cpp : implémentation des opérations publiques](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp)
- [Engine.cpp : progression des opérations et arrêt](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/providers-and-progress/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
