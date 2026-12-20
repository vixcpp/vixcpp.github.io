# vix::network::invalid_address

**En-tête :** `<vix/network/Address.hpp>` · **Domaine :** `vix.network` · **Code :** `1`

```cpp
inline constexpr auto invalid_address = vix::ErrorIdentity::define<"vix.network">(1);
```

`Address::parse()` a rejeté un texte qui n’est pas une adresse numérique IPv4 ou IPv6 valide, ou un suffixe de portée IPv6 décimal invalide. L’analyseur ne résout pas les noms d’hôte ; un nom tel que `localhost` n’est pas une adresse numérique. L’analyse n’a tenté aucune opération de socket.

## Traitement

Fournissez une adresse numérique dans un format pris en charge. Si l’application part d’un nom d’hôte, utilisez un moyen de résolution de noms distinct. Même une analyse réussie ne garantit pas l’accessibilité.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

L’exemple fournit volontairement un nom d’hôte à un analyseur d’adresses numériques ; il ne contacte pas le réseau.

```cpp
auto parsed = vix::network::Address::parse("localhost");
if (!parsed && parsed.error().identity() == vix::network::invalid_address)
{
    // Supply numeric IP text instead.
}
```

## Code source

- [Address.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Address.hpp#L50)
- [Address.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Address.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
