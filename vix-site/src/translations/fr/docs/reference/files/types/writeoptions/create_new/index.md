# vix::files::WriteOptions::create_new

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr WriteOptions create_new() noexcept
{
    return WriteOptions{DestinationPolicy::create_new};
}
```

Renvoie une valeur d’option exigeant que le fichier de destination soit absent au début de l’écriture. L’appel ne vérifie pas le chemin et ne le réserve pas. [`write_all()`](/docs/reference/files/functions/write_all/) et [`write_utf8()`](/docs/reference/files/functions/write_utf8/) appliquent la politique ultérieurement et refusent une cible existante. Une écriture échouée après la création peut laisser un nouveau fichier partiel.

## Exemple

```cpp
auto options = vix::files::WriteOptions::create_new();
auto policy = options.destination_policy();
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L340)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Écriture des fichiers](/docs/domains/files/writing-files/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
