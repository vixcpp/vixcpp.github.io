# vix::files::CopyOptions::destination_policy

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr DestinationPolicy destination_policy() const noexcept
{
    return policy_;
}
```

Renvoie la politique de destination choisie.

Renvoie la valeur [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/) configurée. L’appel n’accède pas au système de fichiers et ne modifie pas l’option. Les lectures concurrentes d’un objet non modifié suivent les règles ordinaires de C++ ; synchronisez-les avec une affectation au même objet.

## Exemple

```cpp
auto options = vix::files::CopyOptions::create_new();

if (options.destination_policy() == vix::files::DestinationPolicy::create_new)
{
    // This option requires an absent destination when copy_file() runs.
}
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L436)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Copie et renommage](/docs/domains/files/copying-and-renaming/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
