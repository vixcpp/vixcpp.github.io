# vix::files::OpenOptions::open_or_create

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions open_or_create(FileAccess access) noexcept
{
    return {access, OpenDisposition::open_or_create};
}
```

Renvoie une politique permettant d’ouvrir un fichier avec le mode `FileAccess` demandé, en le créant s’il est absent. L’appliquer au moyen de `open()` préserve le contenu d’un fichier existant.


Cette fonction construit une valeur de politique avec le mode [`FileAccess`](/docs/reference/files/enums/fileaccess/) demandé et `OpenDisposition::open_or_create`. Elle n’accède pas au système de fichiers. [`open()`](/docs/reference/files/functions/open/) crée ensuite un fichier absent ou ouvre un fichier existant sans le tronquer. La création ou l’ouverture peut néanmoins échouer.

## Exemple

```cpp
auto options = vix::files::OpenOptions::open_or_create(vix::files::FileAccess::read_write);
auto opened = vix::files::open(path, options);
```

Vérifiez `opened` avant d’utiliser le `File` renvoyé.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L153)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Ouverture des fichiers](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
