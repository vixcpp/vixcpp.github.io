# vix::http::ExchangeOptions

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

Échéance, annulation et budget de message d’un échange client.

## Déclaration et membres publics

```cpp
struct ExchangeOptions
{
    vix::network::OperationOptions operation{};
    Limits limits{};
};
```

| Membre | Contrat |
| --- | --- |
| [`vix::network::OperationOptions operation{};`](#operation) | Annulation et échéance ; l’échéance effective de l’échange ponctuel est plafonnée à 30 secondes. |
| [`Limits limits{};`](#limits) | Budgets de la requête sortante et de la réponse entrante. |

### Opération

```cpp
vix::network::OperationOptions operation{};
```

Annulation et échéance ; l’échéance effective de l’échange ponctuel est plafonnée à 30 secondes.

### Limites

```cpp
Limits limits{};
```

Budgets de la requête sortante et de la réponse entrante.

## Utilisation

La valeur des options est copiée dans une opération ou une étape de configuration. Une échéance et un jeton d’annulation influencent la progression sans annuler les octets déjà envoyés.

## Exemple

Le budget suivant s’applique à la requête sortante et à la réponse entrante d’un échange préparé.

```cpp
vix::http::ExchangeOptions options;
options.limits.response_body_bytes = 4096;
auto pending = vix::http::exchange(provider, endpoint, request, options);
```

Ici, `provider`, `endpoint` et `request` sont des objets existants. Le résultat est une opération différée ; vérifiez-le avant de l’attendre.

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L87): définition publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation et comportement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
