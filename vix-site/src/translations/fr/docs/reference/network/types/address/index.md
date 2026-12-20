# vix::network::Address

**En-tête :** `<vix/network/Address.hpp>` · **Espace de noms :** `vix::network`

Valeur d’adresse numérique IPv4 ou IPv6. Son analyse ne résout pas les noms, n’ouvre pas de socket et ne contacte pas de pair.

## Déclaration publique et membres

```cpp
class Address
{
public:
    static vix::Result<Address> parse(std::string_view);
    [[nodiscard]] AddressFamily family() const noexcept;
    [[nodiscard]] std::uint32_t scope_id() const noexcept;
    [[nodiscard]] std::string display() const;
    friend bool operator==(const Address&, const Address&) noexcept = default;

private:
    // Address representation and inline definitions omitted from this excerpt.
};
```

| Membre | Contrat observable |
| --- | --- |
| [`static vix::Result<Address> parse(std::string_view)`](#parse) | Analyse une adresse numérique IPv4 ou IPv6 avec une portée IPv6 décimale facultative. Un texte invalide retourne `invalid_address` ; le texte d’entrée n’est pas conservé. |
| [`AddressFamily family() const noexcept`](#family) | Retourne `ipv4` ou `ipv6`. |
| [`std::uint32_t scope_id() const noexcept`](#scope-id) | Retourne la portée numérique ; zéro pour IPv4 et pour IPv6 sans portée non nulle. |
| [`std::string display() const`](#display) | Retourne un texte numérique, avec un suffixe de portée IPv6 non nul le cas échéant. Le formatage de la plateforme peut normaliser l’écriture. L’allocation de la chaîne peut échouer selon les règles C++ ordinaires ; l’implémentation termine le programme si le formatage numérique natif échoue de façon inattendue. |
| [`friend bool operator==(const Address &, const Address &) noexcept = default`](#equality) | Compare la famille, les octets et la portée plutôt que l’écriture d’origine. |

### Analyse

```cpp
static vix::Result<Address> parse(std::string_view);
```

Analyse une adresse numérique IPv4 ou IPv6 avec une portée IPv6 décimale facultative. Un texte invalide retourne `invalid_address` ; le texte d’entrée n’est pas conservé.

### Famille

```cpp
AddressFamily family() const noexcept;
```

Retourne `ipv4` ou `ipv6`.

### Identifiant de portée

```cpp
std::uint32_t scope_id() const noexcept;
```

Retourne la portée numérique ; zéro pour IPv4 et pour IPv6 sans portée non nulle.

### Affichage

```cpp
std::string display() const;
```

Retourne un texte numérique, avec un suffixe de portée IPv6 non nul le cas échéant. Le formatage de la plateforme peut normaliser l’écriture. L’allocation de la chaîne peut échouer selon les règles C++ ordinaires ; l’implémentation termine le programme si le formatage numérique natif échoue de façon inattendue.

### Égalité

```cpp
friend bool operator==(const Address &, const Address &) noexcept = default;
```

Compare la famille, les octets et la portée plutôt que l’écriture d’origine.

## Contrat de valeur et de durée de vie

L’objet possède sa famille d’adresses, ses octets et son identifiant de portée numérique. Il ne contient aucun port et ne possède aucun socket. Ses opérations de copie et de déplacement générées par le compilateur ont une sémantique de valeur. L’analyse et le formatage ne résolvent aucun nom d’hôte et n’établissent aucune connexion.


## Exemple

```cpp
auto parsed = vix::network::Address::parse("::1");

if (parsed)
{
    const auto family = parsed.value().family();
    const auto text = parsed.value().display();
    // family is ipv6; text is a numeric address without a port.
}
```

Voir [adresses et points de terminaison](/docs/domains/network/addresses-and-endpoints/) pour un exemple complet de validation.

## Code source

- [Address.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Address.hpp#L156)
- [Address.cpp : analyse et formatage numériques](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Address.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/addresses-and-endpoints/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
