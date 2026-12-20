# vix::http::StreamRequestHead

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

En-tête de requête analysé et possédé, retourné avant la consommation d’un corps en flux.

## Déclaration et membres publics

```cpp
struct StreamRequestHead
{
    std::string method;
    std::string target;
    std::string version;
    std::vector<HeaderField> headers;
    std::optional<std::uint64_t> content_length;
    bool chunked{};
};
```

| Membre | Contrat |
| --- | --- |
| [`std::string method;`](#method) | Méthode de la requête analysée. |
| [`std::string target;`](#target) | Cible de la requête analysée. |
| [`std::string version;`](#version) | Version HTTP analysée ; les sessions persistantes acceptent HTTP/1.1. |
| [`std::vector<HeaderField> headers;`](#headers) | Champs d’en-tête analysés et possédés. |
| [`std::optional<std::uint64_t> content_length;`](#content-length) | Longueur fixe déclarée si elle existe ; absente pour les fragments et les autres formes prises en charge. |
| [`bool chunked{};`](#chunked) | Vrai si `Transfer-Encoding` a choisi la délimitation par fragments pour la requête. |

### Méthode

```cpp
std::string method;
```

Méthode de la requête analysée.

### Cible

```cpp
std::string target;
```

Cible de la requête analysée.

### Version

```cpp
std::string version;
```

Version HTTP analysée ; les sessions persistantes acceptent HTTP/1.1.

### En-têtes

```cpp
std::vector<HeaderField> headers;
```

Champs d’en-tête analysés et possédés.

### Longueur du contenu

```cpp
std::optional<std::uint64_t> content_length;
```

Longueur fixe déclarée si elle existe ; absente pour les fragments et les autres formes prises en charge.

### Par fragments

```cpp
bool chunked{};
```

Vrai si `Transfer-Encoding` a choisi la délimitation par fragments pour la requête.

## Propriété et validation

`StreamRequestHead` possède ses chaînes et son vecteur d’en-têtes. Il est retourné après l’analyse de l’en-tête de la requête, avant que le corps ait nécessairement été lu. La copie duplique ses valeurs ; le déplacement les transfère. Les références et itérateurs vers `headers` suivent les règles C++ ordinaires d’invalidation.

## Exemple

Un en-tête analysé indique la délimitation choisie pour le corps :

```cpp
if (head.chunked)
{
    // Continue reading the body until StreamBodyChunk::end is true.
}
else if (head.content_length)
{
    auto declared_bytes = *head.content_length;
}
```

Ici, `head` est le `StreamRequestHead` possédé issu de `receive_request_head()`. Une longueur déclarée ne signifie pas que le corps est déjà arrivé.

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L55): définition publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): traitement des requêtes en flux.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
