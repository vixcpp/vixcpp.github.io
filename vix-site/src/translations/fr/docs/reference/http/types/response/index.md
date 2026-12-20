# vix::http::Response

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

Données de réponse possédées. Par défaut : HTTP/1.1, statut 200 et motif OK ; le statut est une métadonnée protocolaire, non le résultat d’une opération.

## Déclaration et membres publics

```cpp
struct Response
{
    std::string version{"HTTP/1.1"};
    unsigned status_code{200};
    std::string reason{"OK"};
    std::vector<HeaderField> headers;
    std::vector<std::byte> body;
    std::vector<HeaderField> trailers;
};
```

| Membre | Contrat |
| --- | --- |
| [`std::string version{"HTTP/1.1"};`](#version) | La sérialisation publique des réponses exige HTTP/1.1. |
| [`unsigned status_code{200};`](#status-code) | Statut HTTP, validé à la sérialisation comme valeur à trois chiffres de 100 à 599 ; il n’indique pas la réussite de l’opération Vix. |
| [`std::string reason{"OK"};`](#reason) | Motif possédé, validé avant la sérialisation. |
| [`std::vector<HeaderField> headers;`](#headers) | Champs possédés et ordonnés. La délimitation et `Connection` sortants sont générés, si bien que l’appelant ne peut pas fournir ces champs. |
| [`std::vector<std::byte> body;`](#body) | Corps possédé. Certains statuts interdisent les corps ; HEAD supprime la transmission de la représentation sélectionnée. |
| [`std::vector<HeaderField> trailers;`](#trailers) | Les en-têtes de fin de réponse analysés peuvent être retournés ; la sérialisation publique n’accepte pas d’en-têtes de fin sortants. |

### Version

```cpp
std::string version{"HTTP/1.1"};
```

La sérialisation publique des réponses exige HTTP/1.1.

### Code de statut

```cpp
unsigned status_code{200};
```

Statut HTTP, validé à la sérialisation comme valeur à trois chiffres de 100 à 599 ; il n’indique pas la réussite de l’opération Vix.

### Motif

```cpp
std::string reason{"OK"};
```

Motif possédé, validé avant la sérialisation.

### En-têtes

```cpp
std::vector<HeaderField> headers;
```

Champs possédés et ordonnés. La délimitation et `Connection` sortants sont générés, si bien que l’appelant ne peut pas fournir ces champs.

### Corps

```cpp
std::vector<std::byte> body;
```

Corps possédé. Certains statuts interdisent les corps ; HEAD supprime la transmission de la représentation sélectionnée.

### En-têtes de fin

```cpp
std::vector<HeaderField> trailers;
```

Les en-têtes de fin de réponse analysés peuvent être retournés ; la sérialisation publique n’accepte pas d’en-têtes de fin sortants.

## Propriété et validation

`Response` possède ses chaînes, en-têtes, octets du corps et en-têtes de fin. La copie duplique ces valeurs ; le déplacement les transfère. La construction et la mutation ne valident pas la syntaxe sur le réseau. Une opération sortante valide et copie la réponse avant de retourner ; l’original peut ensuite être modifié ou détruit. Les références et itérateurs vers ses vecteurs suivent les règles C++ ordinaires d’invalidation.

## Exemple

Pour une réponse réussie sans contenu :

```cpp
vix::http::Response response;
response.status_code = 204;
response.reason = "No Content";
```

Le corps reste vide. Une réponse 204 ne peut pas porter de corps de message ; consultez la [délimitation des messages](/docs/domains/http/framing-and-limits/).

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L45): définition publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation et comportement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
