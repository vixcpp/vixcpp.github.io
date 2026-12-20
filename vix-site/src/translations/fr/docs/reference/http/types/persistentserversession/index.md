# vix::http::PersistentServerSession

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

Session serveur HTTP/1.1 séquentielle uniquement déplaçable, sur TCP ou sur un canal TLS négocié. Une requête complète précède une réponse ; les échanges parallèles ne sont pas pris en charge. La négociation TLS côté serveur n’authentifie pas les clients par cette API.

## Déclaration et membres publics

Extrait de l’interface publique ; l’état privé de la session est omis.

```cpp
class PersistentServerSession final
{
public:
    PersistentServerSession(PersistentServerSession &&) noexcept;
    PersistentServerSession &operator=(PersistentServerSession &&) noexcept;
    PersistentServerSession(const PersistentServerSession &) = delete;
    PersistentServerSession &operator=(const PersistentServerSession &) = delete;
    ~PersistentServerSession();

    [[nodiscard]] vix::Result<vix::network::Operation<Request>> receive_request(
        vix::network::OperationOptions = {},
        std::optional<vix::Deadline> idle_deadline = {});
    [[nodiscard]] vix::Result<vix::network::Operation<void>> send_response(
        const Response &, vix::network::OperationOptions = {},
        bool close_after_response = false);
    [[nodiscard]] vix::Result<vix::network::Operation<StreamRequestHead>>
    receive_request_head(vix::network::OperationOptions = {},
                         std::optional<vix::Deadline> idle_deadline = {});
    [[nodiscard]] vix::Result<vix::network::Operation<StreamBodyChunk>>
    read_request_body(std::span<std::byte>, vix::network::OperationOptions = {});
    [[nodiscard]] vix::Result<vix::network::Operation<void>>
    begin_response(const Response &, std::optional<std::uint64_t> body_length,
                   vix::network::OperationOptions = {},
                   bool close_after_response = false);
    [[nodiscard]] vix::Result<vix::network::Operation<void>>
    write_response_body(std::span<const std::byte>,
                        vix::network::OperationOptions = {});
    [[nodiscard]] vix::Result<vix::network::Operation<void>>
    finish_response(vix::network::OperationOptions = {});
    [[nodiscard]] bool ready_for_request() const noexcept;
    void close() noexcept;
};
```

| Membre | Contrat |
| --- | --- |
| [`Constructeur de déplacement`](#move-constructor) | Transfère le handle ; coordonnez les appelants actifs. |
| [`Affectation par déplacement`](#move-assignment) | Remplace le handle et libère son état précédent ; des opérations actives peuvent encore conserver cet état. |
| [`Constructeur de copie`](#copy-constructor) | La construction par copie n’est pas disponible. |
| [`Affectation par copie`](#copy-assignment) | L’affectation par copie n’est pas disponible. |
| [`Destructeur`](#destructor) | Appelle `close` ; les opérations en attente nécessitent toujours une observation terminale. |
| [`receive_request()`](#receive-request) | Met une requête complète en tampon. L’échéance d’inactivité facultative ne s’applique que jusqu’au premier octet ; l’opération est plafonnée à 30 secondes. |
| [`send_response()`](#send-response) | Nécessite une requête complète. Copie la réponse mise en tampon ; peut revenir à la phase prête ou fermer. |
| [`receive_request_head()`](#receive-request-head) | Produit l’en-tête analysé avant le corps ; utilisez `read_request_body` jusqu’à la fin avant de répondre. |
| [`read_request_body()`](#read-request-body) | Nécessite une plage empruntée non vide ; traite au plus 16 Kio par appel. Conservez le stockage jusqu’à l’achèvement terminal. |
| [`begin_response()`](#begin-response) | La réponse fournit seulement le statut, le motif et les en-têtes. Une longueur connue choisit `Content-Length` ; son absence choisit une délimitation par fragments. |
| [`write_response_body()`](#write-response-body) | Nécessite de 1 à 16 384 octets d’entrée et un flux prêt. Copie les octets dans l’opération avant de retourner ; les longueurs et budgets sont vérifiés. |
| [`finish_response()`](#finish-response) | Termine la longueur déclarée ou le dernier fragment. Un corps fixe trop court échoue et met fin à la session. |
| [`ready_for_request()`](#ready-for-request) | Vrai uniquement lorsqu’une autre requête séquentielle peut démarrer ; ne promet pas que le pair en enverra une. |
| [`close()`](#close) | Met fin à la session persistante et au transport. |

### Constructeur de déplacement

```cpp
PersistentServerSession(PersistentServerSession &&) noexcept;
```

Transfère le handle ; coordonnez les appelants actifs.

### Affectation par déplacement

```cpp
PersistentServerSession &operator=(PersistentServerSession &&) noexcept;
```

Remplace le handle et libère son état précédent ; des opérations actives peuvent encore conserver cet état.

### Constructeur de copie

```cpp
PersistentServerSession(const PersistentServerSession &) = delete;
```

La construction par copie n’est pas disponible.

### Affectation par copie

```cpp
PersistentServerSession &operator=(const PersistentServerSession &) = delete;
```

L’affectation par copie n’est pas disponible.

### Destructeur

```cpp
~PersistentServerSession();
```

Appelle `close` ; les opérations en attente nécessitent toujours une observation terminale.

### Réception de la requête

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<Request>> receive_request(
    vix::network::OperationOptions = {},
    std::optional<vix::Deadline> idle_deadline = {});
```

Met une requête complète en tampon. L’échéance d’inactivité facultative ne s’applique que jusqu’au premier octet ; l’opération est plafonnée à 30 secondes.

### Envoi de la réponse

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<void>> send_response(
    const Response &, vix::network::OperationOptions = {},
    bool close_after_response = false);
```

Nécessite une requête complète. Copie la réponse mise en tampon ; peut revenir à la phase prête ou fermer.

### Réception de l’en-tête de la requête

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<StreamRequestHead>>
receive_request_head(vix::network::OperationOptions = {},
                     std::optional<vix::Deadline> idle_deadline = {});
```

Produit l’en-tête analysé avant le corps ; utilisez `read_request_body` jusqu’à la fin avant de répondre.

### Lecture du corps de la requête

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<StreamBodyChunk>>
read_request_body(std::span<std::byte>,
                  vix::network::OperationOptions = {});
```

Nécessite une plage empruntée non vide ; traite au plus 16 Kio par appel. Conservez le stockage jusqu’à l’achèvement terminal.

### Début de la réponse

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<void>>
begin_response(const Response &, std::optional<std::uint64_t> body_length,
               vix::network::OperationOptions = {},
               bool close_after_response = false);
```

La réponse fournit seulement le statut, le motif et les en-têtes. Une longueur connue choisit `Content-Length` ; son absence choisit une délimitation par fragments.

### Écriture du corps de la réponse

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<void>>
write_response_body(std::span<const std::byte>,
                    vix::network::OperationOptions = {});
```

Nécessite de 1 à 16 384 octets d’entrée et un flux prêt. Copie les octets dans l’opération avant de retourner ; les longueurs et budgets sont vérifiés.

### Fin de la réponse

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<void>>
finish_response(vix::network::OperationOptions = {});
```

Termine la longueur déclarée ou le dernier fragment. Un corps fixe trop court échoue et met fin à la session.

### Prête pour une requête

```cpp
bool ready_for_request() const noexcept;
```

Vrai uniquement lorsqu’une autre requête séquentielle peut démarrer ; ne promet pas que le pair en enverra une.

### Fermeture

```cpp
void close() noexcept;
```

Met fin à la session persistante et au transport.

<!-- version-history:persistent-https:start -->
## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="historique des versions de HTTPS persistant" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Concerne</th><th scope="col"><a href="/docs/statuses/#behavior-status">Statut</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.0</td><td>HTTPS persistant ; fermeture authentifiée initiée par le client après des réponses avec maintien de la connexion</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Le client pouvait recevoir des réponses HTTP complètes, puis observer une fin de flux inattendue en attendant l’arrêt TLS réciproque, le serveur ayant libéré le transport en premier.</td><td>Le problème concernait la fermeture TLS après les réponses ; il n’implique pas la perte des messages HTTP complets.</td></tr><tr><td>3.0.1</td><td>Chemins de réception HTTPS persistante, dont les requêtes avec tampon et en flux</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Corrigé</span></td><td>La session reconnaît la fermeture authentifiée du pair avant de libérer le transport et tente la séquence bornée d’arrêt TLS réciproque tant que l’état de l’opération reste possédé.</td><td>Les en-têtes ou corps incomplets échouent toujours. Une simple fin de flux TCP n’est pas une fermeture authentifiée ; l’annulation et les échéances peuvent interrompre l’arrêt.</td></tr></tbody></table></div>

Source du comportement décrit ci-dessus : [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/http/src/PersistentSession.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/PersistentSession.cpp). Les exemples d’exécution ailleurs sur cette page conservent les versions indiquées.
<!-- version-history:persistent-https:end -->

## Cycle de vie et propriété

La réussite d’[`accept_persistent()`](/docs/reference/http/functions/accept_persistent/) ou d’[`https_handshake_persistent()`](/docs/reference/http/functions/https_handshake_persistent/) produit une session propriétaire de son transport. Les phases se succèdent ainsi : prête pour une requête, réception de la requête, prête pour une réponse, envoi de la réponse, puis prête pour une autre requête ou fermée. La réception en flux sépare l’en-tête de la requête de son corps ; ce dernier doit être lu jusqu’à `StreamBodyChunk::end` avant de répondre. La construction d’une réponse en flux passe par `begin_response()`, zéro ou plusieurs appels à `write_response_body()`, puis `finish_response()`. Un échec ou une annulation met fin à la session au lieu de restaurer la phase précédente.

Chaque opération de réception ou d’envoi possède une échéance par défaut finie de 30 secondes, raccourcie par toute échéance antérieure de l’appelant. Une échéance d’inactivité facultative ne s’applique que jusqu’au premier octet de la requête ; elle ne remplace pas l’échéance de l’opération entière. `read_request_body()` emprunte une plage non vide et peut y écrire jusqu’à l’achèvement de l’opération. `write_response_body()` copie de 1 à 16 384 octets d’entrée avant de retourner son opération différée. Gardez le fournisseur disponible pour les opérations actives et l’objet d’attente d’une opération démarrée vivant jusqu’à l’achèvement. Coordonnez le déplacement, la fermeture ou la destruction du même handle public avec les autres accès. `close()` libère le transport ; il ne prouve pas que le pair a traité la réponse.

## Exemple

Avec une `PersistentServerSession session` acceptée, vérifiez qu’elle est prête avant de démarrer la prochaine requête séquentielle :

```cpp
if (session.ready_for_request())
{
    auto prepared = session.receive_request();
    // Check prepared, then await its operation before starting a response.
}
```

Ne démarrez pas un second échange avant l’achèvement de la réponse précédente. Consultez [Persistance et traitement en flux](/docs/domains/http/persistence-and-streaming/).

## Code source

Les liens ci-dessous désignent une version antérieure de l’inventaire de référence. L’historique ci-dessus renvoie à l’implémentation des sessions persistantes publiée avec Vix 3.0.1.

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L142): définition publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): validation et comportement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
