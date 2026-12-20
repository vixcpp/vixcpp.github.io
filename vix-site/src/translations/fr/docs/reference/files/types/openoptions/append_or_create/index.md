# vix::files::OpenOptions::append_or_create

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions append_or_create() noexcept
{
    return {FileAccess::write, OpenDisposition::append_or_create};
}
```

Renvoie une politique d’ouverture en écriture seule permettant d’ajouter des données à un fichier et de le créer s’il est absent. Appliquée au moyen de `open()`, elle préserve le contenu existant et dirige les écritures vers la fin.


Cette fonction construit une valeur de politique sans accéder au système de fichiers. [`open()`](/docs/reference/files/functions/open/) demande ensuite `FileAccess::write` et `OpenDisposition::append_or_create`. Le contenu existant n’est pas tronqué à l’ouverture et les écritures ajoutent les données à la fin ; la création d’un nouveau fichier peut néanmoins échouer.

## Exemple

```cpp
auto options = vix::files::OpenOptions::append_or_create();
auto opened = vix::files::open(path, options);
```

Vérifiez `opened` avant d’utiliser le `File` renvoyé.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L208)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Ouverture des fichiers](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
