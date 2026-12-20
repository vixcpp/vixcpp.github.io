# vix::http::ServerOptions

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

Échéance, annulation et budget de message d’une admission serveur.

## Déclaration et membres publics

```cpp
struct ServerOptions
{
    vix::network::OperationOptions operation{};
    Limits limits{};
};
```

| Membre | Contrat |
| --- | --- |
| [`vix::network::OperationOptions operation{};`](#operation) | Annulation et échéance de l’admission ; les opérations de la session ponctuelle héritent de l’échéance effective. |
| [`Limits limits{};`](#limits) | Budgets de la requête reçue et de la réponse sortante. |

### Opération

```cpp
vix::network::OperationOptions operation{};
```

Annulation et échéance de l’admission ; les opérations de la session ponctuelle héritent de l’échéance effective.

### Limites

```cpp
Limits limits{};
```

Budgets de la requête reçue et de la réponse sortante.

## Utilisation

La valeur des options est copiée dans une opération ou une étape de configuration. Une échéance et un jeton d’annulation influencent la progression sans annuler les octets déjà envoyés.

## Exemple

Les options sont copiées pendant la préparation de l’admission :

```cpp
vix::http::ServerOptions options;
options.limits.request_body_bytes = 4096;
auto pending = vix::http::accept(provider, listener, options);
```

Ici, `provider` possède `listener`. Attendez l’opération retournée avant d’utiliser une session. Une session acceptée possède son transport.

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L93): définition publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation et comportement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
