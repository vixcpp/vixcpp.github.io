# vix::http::HeaderField

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

Un nom et une valeur de champ possédés. Le vecteur qui les contient peut conserver des noms répétés ; la validation protocolaire se produit à la préparation de l’opération ou à l’analyse.

## Déclaration et membres publics

```cpp
struct HeaderField
{
    std::string name;
    std::string value;
};
```

| Membre | Contrat |
| --- | --- |
| [`std::string name;`](#name) | Nom de champ possédé ; la syntaxe du jeton HTTP est vérifiée à la préparation ou à l’analyse du message. |
| [`std::string value;`](#value) | Valeur de champ possédée ; les sauts de ligne et caractères de contrôle interdits échouent à la validation. |

### Nom

```cpp
std::string name;
```

Nom de champ possédé ; la syntaxe du jeton HTTP est vérifiée à la préparation ou à l’analyse du message.

### Valeur

```cpp
std::string value;
```

Valeur de champ possédée ; les sauts de ligne et caractères de contrôle interdits échouent à la validation.

## Propriété et validation

`HeaderField` possède deux chaînes. La copie duplique les deux ; le déplacement transfère leur stockage. Construire un champ ne valide pas la syntaxe HTTP. La validation se produit lorsque le message qui le contient est préparé pour une opération ou lorsque l’entrée est analysée.

## Exemple

`HeaderField` peut être stocké dans le vecteur d’en-têtes d’une requête :

```cpp
vix::http::Request request;
request.headers.push_back({"Host", "peer.example"});
```

Le vecteur peut contenir des noms répétés. Leur signification dépend du champ ; consultez [En-têtes et messages](/docs/domains/http/messages-and-headers/).

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L26): définition publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation et comportement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
