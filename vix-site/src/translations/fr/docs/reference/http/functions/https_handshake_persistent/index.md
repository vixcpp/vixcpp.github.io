# vix::http::https_handshake_persistent

**En-tête :** `<vix/http/Https.hpp>` · **Espace de noms :** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<PersistentServerSession>>
https_handshake_persistent(vix::network::Provider &,
                           vix::network::TcpConnection &&,
                           const vix::tls::TlsServerConfig &,
                           ServerOptions = {});
```

## Paramètres et résultat

`connection` doit être une connexion TCP acceptée et possédée par `provider`. La préparation vérifie l’identité du fournisseur et copie `tls` et `options`. Une erreur de préparation laisse la connexion à l’appelant ; la réussite la transfère à une opération différée. Attendre celle-ci effectue la négociation TLS côté serveur, puis produit une [`PersistentServerSession`](/docs/reference/http/types/persistentserversession/) HTTP/1.1 séquentielle en cas de réussite. L’échéance de la négociation est plafonnée à 30 secondes après la préparation ; les opérations suivantes de la session ont chacune leur propre valeur par défaut finie.

<!-- version-history:persistent-https:start -->
## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="historique des versions de HTTPS persistant" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Concerne</th><th scope="col"><a href="/docs/statuses/#behavior-status">Statut</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.0</td><td>HTTPS persistant ; fermeture authentifiée initiée par le client après des réponses avec maintien de la connexion</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Le client pouvait recevoir des réponses HTTP complètes, puis observer une fin de flux inattendue en attendant l’arrêt TLS réciproque, le serveur ayant libéré le transport en premier.</td><td>Le problème concernait la fermeture TLS après les réponses ; il n’implique pas la perte des messages HTTP complets.</td></tr><tr><td>3.0.1</td><td>Chemins de réception HTTPS persistante, dont les requêtes avec tampon et en flux</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Corrigé</span></td><td>La session reconnaît la fermeture authentifiée du pair avant de libérer le transport et tente la séquence bornée d’arrêt TLS réciproque tant que l’état de l’opération reste possédé.</td><td>Les en-têtes ou corps incomplets échouent toujours. Une simple fin de flux TCP n’est pas une fermeture authentifiée ; l’annulation et les échéances peuvent interrompre l’arrêt.</td></tr></tbody></table></div>

Source du comportement décrit ci-dessus : [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/http/src/PersistentSession.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/PersistentSession.cpp). Les exemples d’exécution ailleurs sur cette page conservent les versions indiquées.
<!-- version-history:persistent-https:end -->

## Propriété et durée de vie

L’opération possède la connexion transférée. Une session réussie possède le canal TLS et le transport, et conserve les entrées HTTP reçues en surplus pour les échanges séquentiels ultérieurs. Un échec de négociation, une annulation ou une échéance expirée met fin au transport transféré. Cette interface n’authentifie pas les clients. Ne détruisez pas l’objet d’attente d’une opération démarrée avant son achèvement.

## Exemple

Ici, `connection` a déjà été acceptée par `provider`. Le fragment nécessite `<utility>`. Vérifiez `pending` avant d’attendre son opération ou de considérer `connection` comme déplacée.

```cpp
auto pending = vix::http::https_handshake_persistent(
    provider, std::move(connection), server_config);
```

## Code source

Les liens ci-dessous désignent une version antérieure de l’inventaire de référence. L’historique ci-dessus renvoie à l’implémentation des sessions persistantes publiée avec Vix 3.0.1.

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp#L63): déclaration publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): préparation et achèvement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [HTTPS et sécurité](/docs/domains/http/https-and-security/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
