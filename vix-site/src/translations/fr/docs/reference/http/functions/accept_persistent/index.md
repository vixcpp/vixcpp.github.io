# vix::http::accept_persistent

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<PersistentServerSession>>
accept_persistent(vix::network::Provider &, vix::network::TcpListener &,
                  ServerOptions = {});
```

## Paramètres et résultat

`provider` doit posséder `listener`. La préparation crée une opération d’admission différée et copie `options.limits`. L’attendre accepte une connexion TCP et produit une [`PersistentServerSession`](/docs/reference/http/types/persistentserversession/) en cas de réussite. L’échéance d’admission est plafonnée à 30 secondes après la préparation. Chaque opération ultérieure sur la session possède sa propre valeur par défaut finie. La session conserve les octets reçus en surplus pour les échanges HTTP/1.1 séquentiels.

## Propriété et durée de vie

Conservez `listener` et le fournisseur disponibles pendant l’admission. La session achevée possède le transport accepté. Ses échanges sont séquentiels ; elle n’est pas un pool de connexions client et ne permet pas de requêtes simultanées. L’annulation ou l’échec de l’admission ne produit pas de session. Ne détruisez pas l’objet d’attente d’une opération démarrée avant son achèvement.

## Exemple

Ici, `provider` possède `listener`. La limite d’en-tête s’applique aux messages que la session réussie recevra ensuite.

```cpp
vix::http::ServerOptions options;
options.limits.header_fields = 32;
auto admission = vix::http::accept_persistent(provider, listener, options);
```

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L208): déclaration publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): préparation et achèvement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
