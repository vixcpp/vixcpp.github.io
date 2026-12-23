# vix::network::AddressFamily

**En-tête :** `<vix/network/Address.hpp>` · **Espace de noms :** `vix::network`

```cpp
enum class AddressFamily : std::uint8_t
{
    ipv4,
    ipv6
};
```

Indique la famille d’adresse IP numérique représentée par une `Address`. Cette valeur n’établit pas la connectivité de l’hôte.

## ipv4

Sélectionne la représentation numérique IPv4. Une [`Address`](/docs/reference/network/types/address/) IPv4 possède un identifiant de portée nul. Cette valeur d’énumération ne garantit pas qu’une route ou un socket d’écoute IPv4 est disponible.

## ipv6

Sélectionne la représentation numérique IPv6. Un identifiant de portée décimal analysé peut être conservé. La disponibilité des sockets IPv6 dépend de la pile réseau et de la configuration de l’hôte ; la valeur d’énumération seule ne garantit pas une prise en charge à l’exécution.

## Exemple

```cpp
auto parsed = vix::network::Address::parse("::1");

if (parsed && parsed.value().family() == vix::network::AddressFamily::ipv6)
{
    // The value is a numeric IPv6 address, not a connected socket.
}
```

L’analyse d’une adresse numérique ne résout aucun nom et ne contacte aucun pair.

## Code source

- [Address.hpp : déclaration de l’énumération](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Address.hpp#L76)
- [Address.cpp : analyse et formatage numériques](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Address.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/addresses-and-endpoints/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
