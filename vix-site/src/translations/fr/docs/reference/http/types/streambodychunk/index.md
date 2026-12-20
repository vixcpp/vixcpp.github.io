# vix::http::StreamBodyChunk

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

Résultat d’une lecture du corps de requête en flux, comprenant l’indication de fin du corps et les éventuels en-têtes de fin terminaux.

## Déclaration et membres publics

```cpp
struct StreamBodyChunk
{
    std::size_t bytes{};
    bool end{};
    std::vector<HeaderField> trailers;
};
```

| Membre | Contrat |
| --- | --- |
| [`std::size_t bytes{};`](#bytes) | Nombre d’octets décodés écrits dans la plage de l’appelant pour cette opération. |
| [`bool end{};`](#end) | Vrai lorsque le corps de la requête et sa délimitation sont complets. |
| [`std::vector<HeaderField> trailers;`](#trailers) | En-têtes de fin terminaux possédés lorsque la délimitation par fragments se termine. |

### Octets

```cpp
std::size_t bytes{};
```

Nombre d’octets décodés écrits dans la plage de l’appelant pour cette opération.

### Fin

```cpp
bool end{};
```

Vrai lorsque le corps de la requête et sa délimitation sont complets.

### En-têtes de fin

```cpp
std::vector<HeaderField> trailers;
```

En-têtes de fin terminaux possédés lorsque la délimitation par fragments se termine.

## Propriété et validation

`StreamBodyChunk` possède son vecteur d’en-têtes de fin. `bytes` compte les octets placés dans le tampon de lecture fourni par l’appelant pour cette opération ; `end` marque la fin du corps de la requête. La copie duplique les en-têtes de fin ; le déplacement les transfère. Le tampon lui-même reste la propriété de l’appelant.

## Exemple

Après l’achèvement réussi de `read_request_body()`, utilisez le nombre retourné avec le même tampon d’entrée encore vivant :

```cpp
auto received = chunk.bytes;
if (chunk.end)
{
    auto trailers = std::move(chunk.trailers);
}
```

Ici, `chunk` est le `StreamBodyChunk` possédé issu de cet achèvement. `received` compte les octets décodés placés dans le tampon de l’appelant ; un résultat réussi peut contenir zéro octet à la fin du corps.

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L65): définition publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): traitement des requêtes en flux.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
