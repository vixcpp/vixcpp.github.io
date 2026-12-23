# vix::files::WriteOptions::replace_existing

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr WriteOptions replace_existing() noexcept
{
    return WriteOptions{DestinationPolicy::replace_existing};
}
```

Renvoie une valeur d’option exigeant une destination existante. L’appel n’accède pas au système de fichiers. [`write_all()`](/docs/reference/files/functions/write_all/) et [`write_utf8()`](/docs/reference/files/functions/write_utf8/) appliquent la politique ultérieurement et tronquent la destination. L’ouverture peut avoir des effets destructifs avant qu’une erreur ultérieure soit signalée.

## Exemple

```cpp
auto options = vix::files::WriteOptions::replace_existing();
auto policy = options.destination_policy();
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L349)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Écriture des fichiers](/docs/domains/files/writing-files/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
