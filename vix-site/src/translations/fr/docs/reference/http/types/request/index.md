# vix::http::Request

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

Données de requête possédées. Par défaut : méthode GET, cible / et HTTP/1.1 ; construire cette valeur ne la valide pas et ne l’envoie pas.

## Déclaration et membres publics

```cpp
struct Request
{
    std::string method{"GET"};
    std::string target{"/"};
    std::string version{"HTTP/1.1"};
    std::vector<HeaderField> headers;
    std::vector<std::byte> body;
    std::vector<HeaderField> trailers;
};
```

| Membre | Contrat |
| --- | --- |
| [`std::string method{"GET"};`](#method) | Jeton de méthode. La couche HTTP le transporte ; la sémantique applicative relève du destinataire. |
| [`std::string target{"/"};`](#target) | Cible de la requête. La forme origin, absolute, authority ou asterisk valide est vérifiée avant la transmission. |
| [`std::string version{"HTTP/1.1"};`](#version) | La sérialisation publique des requêtes exige HTTP/1.1. |
| [`std::vector<HeaderField> headers;`](#headers) | Champs possédés et ordonnés. Les requêtes HTTP/1.1 sortantes nécessitent exactement un `Host` valide ; les champs explicites de délimitation ou `Connection` sont rejetés. |
| [`std::vector<std::byte> body;`](#body) | Corps complet possédé, borné par `Limits` et le plafond ponctuel de 64 Kio. |
| [`std::vector<HeaderField> trailers;`](#trailers) | Les en-têtes de fin reçus avec des fragments peuvent être retournés. Les en-têtes de fin sortants ponctuels ne sont pas pris en charge. |

### Méthode

```cpp
std::string method{"GET"};
```

Jeton de méthode. La couche HTTP le transporte ; la sémantique applicative relève du destinataire.

### Cible

```cpp
std::string target{"/"};
```

Cible de la requête. La forme origin, absolute, authority ou asterisk valide est vérifiée avant la transmission.

### Version

```cpp
std::string version{"HTTP/1.1"};
```

La sérialisation publique des requêtes exige HTTP/1.1.

### En-têtes

```cpp
std::vector<HeaderField> headers;
```

Champs possédés et ordonnés. Les requêtes HTTP/1.1 sortantes nécessitent exactement un `Host` valide ; les champs explicites de délimitation ou `Connection` sont rejetés.

### Corps

```cpp
std::vector<std::byte> body;
```

Corps complet possédé, borné par `Limits` et le plafond ponctuel de 64 Kio.

### En-têtes de fin

```cpp
std::vector<HeaderField> trailers;
```

Les en-têtes de fin reçus avec des fragments peuvent être retournés. Les en-têtes de fin sortants ponctuels ne sont pas pris en charge.

## Propriété et validation

`Request` possède ses chaînes, en-têtes, octets du corps et en-têtes de fin. La copie duplique ces valeurs ; le déplacement les transfère. La construction et la mutation ne valident pas la syntaxe sur le réseau. Une opération sortante ponctuelle valide et copie la requête avant de retourner ; l’original peut ensuite être modifié ou détruit. Les références et itérateurs vers ses vecteurs suivent les règles C++ ordinaires d’invalidation.

## Exemple

Construisez une valeur de requête avant de soumettre un échange :

```cpp
vix::http::Request request;
request.method = "GET";
request.target = "/sample";
request.headers.push_back({"Host", "peer.example"});
```

La construction ne transmet ni ne valide la requête. Consultez l’[échange complet](/docs/domains/http/getting-started/) pour l’opération qui l’envoie.

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L35): définition publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation et comportement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
