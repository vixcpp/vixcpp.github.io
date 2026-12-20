# vix::network::Endpoint

**En-tête :** `<vix/network/Address.hpp>` · **Espace de noms :** `vix::network`

Valeur associant une `Address` à un port TCP de 16 bits ; sa construction n’effectue aucune E/S réseau.

## Déclaration publique et membres

```cpp
class Endpoint
{
public:
    static vix::Result<Endpoint> create(Address, std::uint32_t);
    [[nodiscard]] const Address& address() const noexcept;
    [[nodiscard]] std::uint16_t port() const noexcept;
    friend bool operator==(const Endpoint&, const Endpoint&) noexcept = default;

private:
    // Address and port storage and inline definitions omitted from this excerpt.
};
```

| Membre | Contrat observable |
| --- | --- |
| [`static vix::Result<Endpoint> create(Address, std::uint32_t)`](#create) | Accepte de 0 à 65535 et retourne `invalid_port` au-delà. Le port zéro est valide comme valeur et pour l’attribution d’un port d’écoute, mais pas pour une connexion sortante. |
| [`const Address &address() const noexcept`](#address) | Emprunte l’adresse conservée ; la référence cesse d’être valide à la destruction ou au déplacement du point de terminaison. |
| [`std::uint16_t port() const noexcept`](#port) | Retourne le port conservé, y compris zéro avant son attribution par le système d’exploitation. |
| [`friend bool operator==(const Endpoint &, const Endpoint &) noexcept = default`](#equality) | Compare l’adresse et le port conservés ; ne teste pas la connectivité. |

### Création

```cpp
static vix::Result<Endpoint> create(Address, std::uint32_t);
```

Accepte de 0 à 65535 et retourne `invalid_port` au-delà. Le port zéro est valide comme valeur et pour l’attribution d’un port d’écoute, mais pas pour une connexion sortante.

### Adresse

```cpp
const Address &address() const noexcept;
```

Emprunte l’adresse conservée ; la référence cesse d’être valide à la destruction ou au déplacement du point de terminaison.

### Port

```cpp
std::uint16_t port() const noexcept;
```

Retourne le port conservé, y compris zéro avant son attribution par le système d’exploitation.

### Égalité

```cpp
friend bool operator==(const Endpoint &, const Endpoint &) noexcept = default;
```

Compare l’adresse et le port conservés ; ne teste pas la connectivité.

## Contrat de valeur et de durée de vie

Le point de terminaison possède ses valeurs d’adresse et de port, avec des opérations de copie et de déplacement générées par le compilateur. Il ne possède aucun socket. La référence retournée par `address()` emprunte le stockage interne du point de terminaison ; elle ne doit ni lui survivre ni être utilisée après son déplacement. La construction d’un point de terminaison ne résout aucun nom et ne tente aucune connexion.


## Exemple

```cpp
auto address = vix::network::Address::parse("127.0.0.1");

if (address)
{
    auto endpoint = vix::network::Endpoint::create(address.take(), 0);

    if (endpoint)
    {
        // Port zero asks a listener to obtain a port during binding.
        // It is not a usable remote port for connect().
    }
}
```

Voir [adresses et points de terminaison](/docs/domains/network/addresses-and-endpoints/) pour la validation, et l’[échange en boucle locale](/docs/domains/network/getting-started/) pour l’attribution d’un port.

## Code source

- [Address.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Address.hpp#L385)
- [Address.cpp : construction des points de terminaison](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Address.cpp#L54)

## Documentation associée

- [Concepts de Network](/docs/domains/network/addresses-and-endpoints/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
