# vix::files::OpenOptions::operator=

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
OpenOptions &operator=(const OpenOptions &) = default;

OpenOptions &operator=(OpenOptions &&) noexcept = default;
```

Les affectations par copie et par déplacement sont générées par défaut. Chacune renvoie une référence à l’objet affecté et remplace ses valeurs d’accès et de disposition sans accéder au système de fichiers. Les lectures et affectations concurrentes d’un même `OpenOptions` nécessitent une synchronisation.

## Exemple

```cpp
auto options = vix::files::OpenOptions::existing(vix::files::FileAccess::read);
options = vix::files::OpenOptions::append_or_create();
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L132)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Ouverture des fichiers](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
