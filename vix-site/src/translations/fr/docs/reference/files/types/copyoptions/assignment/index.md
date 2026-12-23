# vix::files::CopyOptions::operator=

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
CopyOptions &operator=(const CopyOptions &) = default;

CopyOptions &operator=(CopyOptions &&) noexcept = default;
```

Les affectations par copie et par déplacement sont générées par défaut. Affecter un `CopyOptions` copie ou transfère la politique choisie sans accéder au système de fichiers.

Les deux surcharges renvoient une référence à l’objet affecté. La source et la destination doivent rester valides pendant l’affectation ; les accès concurrents au même objet d’options nécessitent une synchronisation par l’application. Après une affectation par déplacement, ne vous fiez pas à la politique de l’objet source sans lui en affecter une nouvelle.

## Exemple

Modifiez une valeur de politique locale avant une copie ultérieure :

```cpp
auto options = vix::files::CopyOptions::create_new();
options = vix::files::CopyOptions::replace_existing();
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L428)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Copie et renommage](/docs/domains/files/copying-and-renaming/)
- [`CopyOptions`](/docs/reference/files/types/copyoptions/)
