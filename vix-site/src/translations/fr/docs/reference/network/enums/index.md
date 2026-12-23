# Énumérations Network

L’énumération publique des familles d’adresses Network distingue les valeurs numériques IPv4 et IPv6. Elle ne crée aucun socket du système d’exploitation et ne prouve pas qu’une famille d’adresses donnée est activée sur l’hôte.

- [`AddressFamily`](/docs/reference/network/enums/addressfamily/) : famille IP numérique.

## Code source

- [Address.hpp : déclaration de l’énumération](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Address.hpp#L76)
- [Address.cpp : analyse et formatage numériques](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Address.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/addresses-and-endpoints/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
