# vix::network::ListenOptions

**En-tête :** `<vix/network/TcpListener.hpp>` · **Espace de noms :** `vix::network`

Configuration agrégée du socket d’écoute avec un champ public pour la taille de file demandée.

## Déclaration publique et membres

```cpp
struct ListenOptions
{
    std::uint32_t backlog{128};
};
```

| Membre | Contrat observable |
| --- | --- |
| [`std::uint32_t backlog{128}`](#backlog) | Taille demandée de la file des connexions en attente. Zéro est rejeté ; le système d’exploitation peut plafonner une valeur acceptée. |

### File des connexions en attente

```cpp
std::uint32_t backlog{128};
```

Taille demandée de la file des connexions en attente. Zéro est rejeté ; le système d’exploitation peut plafonner une valeur acceptée.

## Portée

La taille de file configure la demande transmise lors de la création d’un socket d’écoute. Elle ne constitue ni une limite d’admission applicative ni une promesse qu’exactement ce nombre de pairs peut attendre. La création vérifie zéro et la plage native ; le système d’exploitation détermine ensuite le comportement effectif de la file.


## Exemple

Pour demander une file de connexions en attente plus petite :

```cpp
vix::network::ListenOptions options;
options.backlog = 32;
```

Passez `options` à [`Provider::listen()`](/docs/reference/network/types/provider/#listen). Le système d’exploitation détermine le comportement effectif de la file ; voir [connexions et sockets d’écoute](/docs/domains/network/connections-and-listeners/).

## Code source

- [TcpListener.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/TcpListener.hpp#L82)
- [Network.cpp : implémentation des opérations publiques](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/connections-and-listeners/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
