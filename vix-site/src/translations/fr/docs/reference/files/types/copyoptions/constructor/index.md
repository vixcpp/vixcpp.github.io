# vix::files::CopyOptions::CopyOptions

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
CopyOptions() = delete;

CopyOptions(const CopyOptions &) = default;

CopyOptions(CopyOptions &&) noexcept = default;
```

La construction par défaut est supprimée. Les constructions par copie et par déplacement sont générées par défaut et préservent la valeur de politique de `CopyOptions` ; construire ou copier une option n’accède pas au système de fichiers.

L’objet source doit rester valide pendant l’appel du constructeur. La destination est une valeur de politique indépendante. Un `CopyOptions` déplacé reste un objet C++ valide, mais le contrat public ne précise pas quelle politique il indique ensuite ; affectez-lui une nouvelle valeur avant de vous y fier.

## Exemple

Construisez une option au moyen d’une fabrique, puis copiez la politique choisie :

```cpp
auto original = vix::files::CopyOptions::create_new();
vix::files::CopyOptions copy{original};
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L401)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Copie et renommage](/docs/domains/files/copying-and-renaming/)
- [`CopyOptions`](/docs/reference/files/types/copyoptions/)
