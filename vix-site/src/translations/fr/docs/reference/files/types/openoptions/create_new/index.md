# vix::files::OpenOptions::create_new

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions create_new(FileAccess access) noexcept
{
    return {access, OpenDisposition::create_new};
}
```

Renvoie une politique permettant de créer un fichier avec le mode `FileAccess` demandé seulement si son nom est absent. L’application de cette politique au moyen de `open()` échoue si le fichier existe déjà.


Cette fonction construit une valeur de politique avec le mode [`FileAccess`](/docs/reference/files/enums/fileaccess/) fourni et `OpenDisposition::create_new`. Elle ne vérifie ni ne réserve le chemin. [`open()`](/docs/reference/files/functions/open/) applique la politique ultérieurement et signale un échec si le nom de destination existe déjà.

## Exemple

```cpp
auto options = vix::files::OpenOptions::create_new(vix::files::FileAccess::write);
auto opened = vix::files::open(path, options);
```

Vérifiez `opened` avant d’utiliser le `File` renvoyé.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L163)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Ouverture des fichiers](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
