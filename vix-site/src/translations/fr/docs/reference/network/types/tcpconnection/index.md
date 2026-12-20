# vix::network::TcpConnection

**En-tête :** `<vix/network/TcpConnection.hpp>` · **Espace de noms :** `vix::network`

Propriétaire déplaçable mais non copiable d’une connexion TCP en flux d’octets. Une réception et un envoi peuvent être actifs simultanément.

## Déclaration publique et membres

```cpp
class TcpConnection
{
public:
    TcpConnection(TcpConnection&&) noexcept;
    TcpConnection(const TcpConnection&) = delete;
    TcpConnection& operator=(TcpConnection&&) = delete;
    TcpConnection& operator=(const TcpConnection&) = delete;
    ~TcpConnection();

    vix::Result<void> close();
    vix::Result<void> shutdown_write();
    Operation<std::size_t> receive(std::span<std::byte>, OperationOptions = {});
    Operation<void> send(std::span<const std::byte>, OperationOptions = {});

private:
    // Owning connection state and implementation access omitted from this excerpt.
};
```

| Membre | Contrat observable |
| --- | --- |
| [`Move constructor`](#move-constructor) | Transfère la propriété publique sans créer d’autre connexion. |
| [`Copy constructor`](#copy-constructor) | La copie n’est pas disponible. |
| [`Move assignment`](#move-assignment) | L’affectation par déplacement n’est pas disponible. |
| [`Copy assignment`](#copy-assignment) | L’affectation par copie n’est pas disponible. |
| [`Destructor`](#destructor) | Libère l’état possédé ; le destructeur ne peut pas rapporter les erreurs natives de fermeture. |
| [`close()`](#close) | Ferme les deux sens. Une E/S active produit `operation_in_progress` ; une nouvelle fermeture est permise et reproduit toute erreur de fermeture antérieure. |
| [`shutdown_write()`](#shutdown-write) | Ferme le sens d’envoi local. La réception reste disponible ; un envoi actif empêche l’opération. |
| [`receive()`](#receive) | Emprunte un stockage modifiable jusqu’à l’achèvement terminal. Une réussite retourne le nombre réel d’octets ; zéro avec une vue non vide indique la fin du flux. |
| [`send()`](#send) | Emprunte des octets inchangés jusqu’à l’achèvement terminal. Une réussite signifie que la vue entière a été acceptée localement ; un échec peut avoir transmis un préfixe. |

### Constructeur de déplacement

```cpp
TcpConnection(TcpConnection &&) noexcept;
```

Transfère la propriété publique sans créer d’autre connexion.

### Constructeur de copie

```cpp
TcpConnection(const TcpConnection &) = delete;
```

La copie n’est pas disponible.

### Affectation par déplacement

```cpp
TcpConnection &operator=(TcpConnection &&) = delete;
```

L’affectation par déplacement n’est pas disponible.

### Affectation par copie

```cpp
TcpConnection &operator=(const TcpConnection &) = delete;
```

L’affectation par copie n’est pas disponible.

### Destructeur

```cpp
~TcpConnection();
```

Libère l’état possédé ; le destructeur ne peut pas rapporter les erreurs natives de fermeture.

### Fermeture

```cpp
vix::Result<void> close();
```

Ferme les deux sens. Une E/S active produit `operation_in_progress` ; une nouvelle fermeture est permise et reproduit toute erreur de fermeture antérieure.

### Arrêt de l’écriture

```cpp
vix::Result<void> shutdown_write();
```

Ferme le sens d’envoi local. La réception reste disponible ; un envoi actif empêche l’opération.

### Réception

```cpp
Operation<std::size_t> receive(std::span<std::byte>, OperationOptions = {});
```

Emprunte un stockage modifiable jusqu’à l’achèvement terminal. Une réussite retourne le nombre réel d’octets ; zéro avec une vue non vide indique la fin du flux.

### Envoi

```cpp
Operation<void> send(std::span<const std::byte>, OperationOptions = {});
```

Emprunte des octets inchangés jusqu’à l’achèvement terminal. Une réussite signifie que la vue entière a été acceptée localement ; un échec peut avoir transmis un préfixe.

## Contrat de transfert, propriété et échec

`receive()` et `send()` sont des opérations paresseuses. Un tampon de réception doit rester valide et modifiable ; les octets d’envoi doivent rester valides et inchangés. Leur durée de vie s’étend jusqu’à l’achèvement terminal, y compris en cas d’annulation ou d’expiration. Une seule opération au plus peut être active dans chaque sens ; dépasser cette limite constitue une faute de contrat, pas un échec ordinaire retourné. Un envoi échoué n’expose aucun nombre d’octets partiel, même si un préfixe a atteint le socket. `close()` rejette les E/S actives, tandis que `shutdown_write()` laisse la réception disponible. Après construction par déplacement, `close()` sur la source réussit et `shutdown_write()` rapporte `peer_closed`, mais appeler `receive()` ou `send()` sur celle-ci viole le contrat et termine actuellement le programme. La destruction libère le handle public ; une opération démarrée peut conserver son état interne jusqu’à son achèvement.


## Exemple

Pour une `TcpConnection` établie et son fournisseur, cet appel reçoit au plus la taille du tampon :

```cpp
std::array<std::byte, 64> buffer{};
auto result = vix::network::run(provider, connection.receive(buffer));

if (result && result.value().status() == vix::CompletionStatus::Success)
{
    const auto count = result.value().value();
    // count may be less than buffer.size(); zero means EOF here.
}
```

Conservez `buffer` jusqu’à l’achèvement terminal. L’[échange en boucle locale](/docs/domains/network/getting-started/) envoie également des données, observe la fin du flux et ferme les deux connexions.

## Code source

- [TcpConnection.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpConnection.hpp#L204)
- [Network.cpp : implémentation des opérations publiques](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp : progression des opérations et arrêt](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/streams-and-framing/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
