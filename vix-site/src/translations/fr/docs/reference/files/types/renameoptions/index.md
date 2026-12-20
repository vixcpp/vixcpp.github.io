# vix::files::RenameOptions

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [RenameOptions](/docs/reference/files/types/renameoptions/)

Déclaré dans `<vix/files/Options.hpp>`

Extrait de l’interface publique ; les corps des fonctions définies dans l’en-tête et l’état privé sont omis.

```cpp
class RenameOptions
{
public:
    RenameOptions() = delete;

    [[nodiscard]] static constexpr RenameOptions replace() noexcept;

    RenameOptions(const RenameOptions &) = default;

    RenameOptions(RenameOptions &&) noexcept = default;

    RenameOptions &operator=(const RenameOptions &) = default;

    RenameOptions &operator=(RenameOptions &&) noexcept = default;
};
```

Configure le remplacement lors d’un renommage.

`RenameOptions` fournit la politique explicite de remplacement utilisée par [`rename_replace()`](/docs/reference/files/functions/rename_replace/). Il ne possède aucune ressource du système de fichiers. Sa construction, sa copie, son déplacement et son affectation n’accèdent pas au système de fichiers.

L’API actuelle expose une seule politique prise en charge : `replace()`.

Le remplacement reste soumis aux restrictions du système de fichiers et de la plateforme.


## Membres publics

- [`RenameOptions`](/docs/reference/files/types/renameoptions/constructor/): La construction par défaut est supprimée.
- [`replace`](/docs/reference/files/types/renameoptions/replace/): Choisit la sémantique de remplacement de la destination.
- [`operator=`](/docs/reference/files/types/renameoptions/assignment/): Les affectations par copie et par déplacement sont générées par défaut.

## Exemple

```cpp
vix::files::RenameOptions options = vix::files::RenameOptions::replace();
```

Passez `options` à [`rename_replace()`](/docs/reference/files/functions/rename_replace/) pour demander le remplacement de la destination. L’opération ne dispose d’aucune garantie portable d’atomicité ou de persistance ; voir [copie et renommage](/docs/domains/files/copying-and-renaming/).

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L458)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Copie et renommage](/docs/domains/files/copying-and-renaming/)
