# Connexions et sockets d’écoute

`Provider::listen(endpoint, ListenOptions)` crée, associe et démarre un socket d’écoute TCP de façon synchrone. `ListenOptions::backlog` vaut 128 par défaut et doit être non nul ; la plateforme native peut limiter la file effective. Le port zéro demande un port attribué par le système d’exploitation. L’association peut échouer si l’adresse est occupée, indisponible ou inaccessible. Le [`TcpListener`](/docs/reference/network/types/tcplistener/) retourné possède la ressource d’écoute. `local_endpoint()` est une copie du point de terminaison effectivement associé ; sa valeur reste utilisable après la fermeture du socket d’écoute.

### Redémarrage du socket d’écoute dans Vix 3.0.1

Sur les hôtes POSIX pris en charge, un socket d’écoute Vix 3.0.0 pouvait échouer à se réassocier immédiatement à son ancien point de terminaison avec `EADDRINUSE` après la fermeture d’une connexion acceptée. Par exemple, un serveur qui envoyait la première fermeture TCP puis arrêtait son socket d’écoute pouvait rendre le point de terminaison temporairement indisponible. Vix 3.0.1 configure la réutilisation de l’adresse sur les sockets d’écoute avant `bind()`, ce qui permet ce redémarrage lorsque l’ancien socket d’écoute est fermé. Un second socket d’écoute encore actif sur le même point de terminaison reste en conflit ; Vix n’active pas l’écoute sur un port partagé. Windows utilise une politique de socket distincte. Voir la [référence `TcpListener`](/docs/reference/network/types/tcplistener/) pour la propriété et la fermeture.

Pour un `provider` existant, associez un point de terminaison de boucle locale sur le port zéro et examinez le port attribué par le système d’exploitation. Ce fragment suppose que `requested` a été construit avec une adresse locale valide :

```cpp
auto opened = provider.listen(requested);
if (!opened)
{
    return;
}

auto listener = opened.take();
auto bound = listener.local_endpoint();
if (!bound)
{
    // The listener's destructor releases it on this failure path.
    return;
}

const auto port = bound.value().port();
// Use port while the listener remains open; close it when admission ends.
auto closed = listener.close();
if (!closed)
{
    return;
}
```

Le port retourné est une propriété du point de terminaison local, pas une preuve qu’un programme distant peut atteindre le socket d’écoute. Une application qui utilise ce port pour l’admission doit effectuer ses acceptations avant d’appeler `close()`.

`Provider::connect(endpoint, options)` retourne une [`Operation<TcpConnection>`](/docs/reference/network/types/operation/) paresseuse. Le port de destination doit être non nul. Au démarrage, le moteur crée un socket natif et tente la connexion. Un achèvement réussi transfère une [`TcpConnection`](/docs/reference/network/types/tcpconnection/) à l’appelant. Un refus, une erreur de route, une échéance, une annulation ou l’arrêt du fournisseur peuvent au contraire terminer l’opération. Un point de terminaison analysé ne garantit pas l’accessibilité du pair. Une connexion réussie confirme uniquement l’établissement du transport ; elle n’authentifie pas le programme distant et ne garantit pas le prochain transfert.

`listener.accept(options)` est également paresseux. Une réussite transfère une connexion indépendante tandis que le socket d’écoute reste ouvert pour de futures acceptations. Fermer le socket d’écoute ne ferme pas les connexions déjà acceptées. Une seule acceptation peut être active sur un socket d’écoute ; en démarrer une seconde viole le contrat et l’implémentation actuelle termine le programme. Fermer un socket d’écoute avec une acceptation active retourne [`operation_in_progress`](/docs/reference/network/errors/operation_in_progress/). Attendez l’issue terminale de l’opération, obtenue par l’arrivée d’un pair, l’annulation ou une échéance, avant de fermer.

L’ordre de l’[exemple en boucle locale](/docs/domains/network/getting-started/) fonctionne parce que `listen()` termine l’association avant le démarrage de `connect()`, et le système d’exploitation peut mettre une connexion en attente avant l’appel applicatif à `accept()`. Cela ne garantit pas l’ordonnancement relatif d’opérations réseau indépendantes. La fermeture du socket d’écoute libère son propre socket ; les connexions acceptées exigent leur propre politique de fermeture.

<!-- version-history:listener-restart:start -->
## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="Historique des versions du redémarrage du socket d’écoute" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">S’applique à</th><th scope="col"><a href="/docs/statuses/#behavior-status">État</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.0</td><td>Sockets d’écoute TCP POSIX après fermeture des connexions acceptées</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Une association immédiate au même point de terminaison pouvait échouer avec EADDRINUSE lorsque des connexions antérieures laissaient un état TCP.</td><td>L’échec exigeait un socket d’écoute fermé et un état pertinent des connexions précédentes ; il ne concernait pas toutes les associations.</td></tr><tr><td>3.0.1</td><td>Sockets d’écoute TCP POSIX pris en charge</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Corrigé</span></td><td>Provider::listen() configure la réutilisation de l’adresse avant bind, permettant le redémarrage après la fermeture du socket d’écoute précédent.</td><td>Un socket d’écoute actif en conflit reste refusé. Aucune écoute sur un port partagé n’est activée. Windows conserve sa politique de socket distincte.</td></tr></tbody></table></div>

Source du comportement ci-dessus : [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/network/src/PosixSocket.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/network/src/PosixSocket.cpp). Les exemples exécutés ailleurs sur cette page conservent les versions qui y sont indiquées.
<!-- version-history:listener-restart:end -->

## Code source

- [Déclarations publiques du fournisseur et des opérations](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/network/include/vix/network/Provider.hpp): lancement, progression et exécution synchrone.
- [Déclarations des connexions TCP](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/network/include/vix/network/TcpConnection.hpp): transfert des flux et fermeture.
- [Implémentation de Network](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/network/src/Network.cpp): comportement des connexions, sockets d’écoute et opérations.
- [Implémentation du moteur](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/network/src/Engine.cpp): disponibilité, échéances, continuations et arrêt.

## Documentation associée

- [Présentation de Network](/docs/domains/network/)
- [Référence API de Network](/docs/reference/network/)
- [Standard de Vix](/docs/standard/)
- [Domaine Concurrency](/docs/domains/concurrency/)
- [Plateformes prises en charge](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
