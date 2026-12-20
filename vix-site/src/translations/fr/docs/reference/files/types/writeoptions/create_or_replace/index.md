# vix::files::WriteOptions::create_or_replace

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr WriteOptions create_or_replace() noexcept
{
    return WriteOptions{DestinationPolicy::create_or_replace};
}
```

Renvoie une valeur d’option permettant de créer une destination absente ou de tronquer une destination existante. L’appel n’accède pas au système de fichiers. [`write_all()`](/docs/reference/files/functions/write_all/) et [`write_utf8()`](/docs/reference/files/functions/write_utf8/) appliquent la politique ultérieurement. Un échec après l’ouverture peut laisser des données partielles ; cette politique ne permet pas de revenir à l’état initial.

## Exemple

```cpp
auto options = vix::files::WriteOptions::create_or_replace();
auto policy = options.destination_policy();
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L358)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Écriture des fichiers](/docs/domains/files/writing-files/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
