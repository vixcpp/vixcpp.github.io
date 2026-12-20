# vix::http::Limits

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

Budgets des messages par opération ou par session. Les valeurs par défaut figurent dans le tableau des membres ; les allocations applicatives et les sessions simultanées ne sont pas couvertes.

## Déclaration et membres publics

```cpp
struct Limits
{
    std::size_t request_body_bytes{65536};
    std::size_t response_body_bytes{65536};
    std::size_t start_line_bytes{8192};
    std::size_t header_bytes{32768};
    std::size_t header_fields{100};
    std::size_t trailer_bytes{8192};
    std::size_t trailer_fields{32};
    std::size_t total_decoded_message_bytes{131072};
    std::size_t serialized_message_bytes{131072};
};
```

| Membre | Contrat |
| --- | --- |
| [`std::size_t request_body_bytes{65536};`](#request-body-bytes) | Budget du corps de requête ; la réception ponctuelle avec tampon est également plafonnée à 65 536 octets. |
| [`std::size_t response_body_bytes{65536};`](#response-body-bytes) | Budget du corps de réponse ; la réception ponctuelle avec tampon est également plafonnée à 65 536 octets. |
| [`std::size_t start_line_bytes{8192};`](#start-line-bytes) | Nombre maximal d’octets de la ligne initiale ; la configuration publique de l’analyseur ne peut pas augmenter sa valeur interne par défaut. |
| [`std::size_t header_bytes{32768};`](#header-bytes) | Budget en octets de la section d’en-tête. |
| [`std::size_t header_fields{100};`](#header-fields) | Nombre maximal de champs d’en-tête. |
| [`std::size_t trailer_bytes{8192};`](#trailer-bytes) | Budget en octets de la section d’en-tête de fin. |
| [`std::size_t trailer_fields{32};`](#trailer-fields) | Nombre maximal de champs d’en-tête de fin. |
| [`std::size_t total_decoded_message_bytes{131072};`](#total-decoded-message-bytes) | Budget des données décodées du message, comprenant la syntaxe et le corps ; il peut limiter le traitement en flux. |
| [`std::size_t serialized_message_bytes{131072};`](#serialized-message-bytes) | Budget de sortie sérialisée ; la sortie ponctuelle avec tampon possède aussi un plafond de 131 072 octets. |

### Octets du corps de la requête

```cpp
std::size_t request_body_bytes{65536};
```

Budget du corps de requête ; la réception ponctuelle avec tampon est également plafonnée à 65 536 octets.

### Octets du corps de la réponse

```cpp
std::size_t response_body_bytes{65536};
```

Budget du corps de réponse ; la réception ponctuelle avec tampon est également plafonnée à 65 536 octets.

### Octets de la ligne initiale

```cpp
std::size_t start_line_bytes{8192};
```

Nombre maximal d’octets de la ligne initiale ; la configuration publique de l’analyseur ne peut pas augmenter sa valeur interne par défaut.

### Octets des en-têtes

```cpp
std::size_t header_bytes{32768};
```

Budget en octets de la section d’en-tête.

### Champs des en-têtes

```cpp
std::size_t header_fields{100};
```

Nombre maximal de champs d’en-tête.

### Octets des en-têtes de fin

```cpp
std::size_t trailer_bytes{8192};
```

Budget en octets de la section d’en-tête de fin.

### Champs des en-têtes de fin

```cpp
std::size_t trailer_fields{32};
```

Nombre maximal de champs d’en-tête de fin.

### Octets totaux du message décodé

```cpp
std::size_t total_decoded_message_bytes{131072};
```

Budget des données décodées du message, comprenant la syntaxe et le corps ; il peut limiter le traitement en flux.

### Octets du message sérialisé

```cpp
std::size_t serialized_message_bytes{131072};
```

Budget de sortie sérialisée ; la sortie ponctuelle avec tampon possède aussi un plafond de 131 072 octets.

## Application des limites

Les valeurs par défaut bornent un message ou une opération, non toutes les sessions du processus. Le chemin ponctuel avec tampon possède également des plafonds fixes de 64 Kio pour le corps et de 128 Kio pour la sérialisation. Une valeur configurée plus basse resserre ce chemin. Une valeur plus haute ne peut pas relever ces plafonds ponctuels. Les réponses persistantes en flux utilisent le total configuré pour le corps et des fragments de 16 Kio par écriture ; la syntaxe stockée temporairement possède des plafonds internes distincts.

## Exemple

Définissez un budget plus bas avant de préparer un échange ou d’accepter une session :

```cpp
vix::http::Limits limits;
limits.request_body_bytes = 4096;
limits.header_fields = 32;
```

Ces valeurs limitent les messages individuels. Elles ne plafonnent ni le nombre de sessions concurrentes ni toutes les allocations du processus.

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L72): définition publique.
- [HttpApi.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): limites des messages ponctuels.
- [PersistentSession.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): limites des messages persistants et en flux.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
