# vix::files::OpenOptions::OpenOptions

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
OpenOptions() = delete;

OpenOptions(const OpenOptions &) = default;

OpenOptions(OpenOptions &&) noexcept = default;
```

La construction par défaut est supprimée. Les constructions par copie et par déplacement sont générées par défaut et préservent la valeur de politique de `OpenOptions` ; construire ou copier une option n’accède pas au système de fichiers.

Utilisez une fabrique nommée pour choisir une combinaison valide de mode d’accès et de disposition. L’objet obtenu possède deux petites valeurs de politique ; aucun des constructeurs n’ouvre de fichier. Après avoir déplacé une option, affectez-lui une nouvelle politique avant de vous fier à son contenu.

## Exemple

```cpp
auto original = vix::files::OpenOptions::existing(vix::files::FileAccess::read);
vix::files::OpenOptions copy{original};
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L129)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Ouverture des fichiers](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
