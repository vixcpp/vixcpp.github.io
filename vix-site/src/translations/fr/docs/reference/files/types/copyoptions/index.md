# vix::files::CopyOptions

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Déclaré dans `<vix/files/Options.hpp>`

Extrait de l’interface publique ; les corps des fonctions définies dans l’en-tête et l’état privé sont omis.

```cpp
class CopyOptions
{
public:
    CopyOptions() = delete;

    [[nodiscard]] static constexpr CopyOptions create_new() noexcept;

    [[nodiscard]] static constexpr CopyOptions replace_existing() noexcept;

    [[nodiscard]] static constexpr CopyOptions create_or_replace() noexcept;

    CopyOptions(const CopyOptions &) = default;

    CopyOptions(CopyOptions &&) noexcept = default;

    CopyOptions &operator=(const CopyOptions &) = default;

    CopyOptions &operator=(CopyOptions &&) noexcept = default;

    [[nodiscard]] constexpr DestinationPolicy destination_policy() const noexcept;
};
```

Configure le traitement de la destination lors de la copie d’un fichier.

`CopyOptions` détermine si [`copy_file()`](/docs/reference/files/functions/copy_file/) doit créer une destination ou peut remplacer un fichier existant. L’objet ne stocke qu’une valeur de politique. Sa construction, sa copie, son déplacement et sa consultation n’accèdent pas au système de fichiers. `copy_file()` le reçoit par valeur.

La politique est vérifiée lorsque `copy_file()` s’exécute : construire `CopyOptions` ne réserve donc pas de destination. Vix 3.0.1 prépare les octets de remplacement avant de les rendre visibles ; un transfert échoué préserve une destination préexistante. Les modifications concurrentes des chemins, les échecs lors de la mise à disposition et la persistance en cas de panne demeurent des [limites distinctes](/docs/reference/files/functions/copy_file/).


## Membres publics

- [`CopyOptions`](/docs/reference/files/types/copyoptions/constructor/): La construction par défaut est supprimée.
- [`create_new`](/docs/reference/files/types/copyoptions/create_new/): Copie uniquement si la destination est absente.
- [`replace_existing`](/docs/reference/files/types/copyoptions/replace_existing/): Copie sur une destination existante.
- [`create_or_replace`](/docs/reference/files/types/copyoptions/create_or_replace/): Copie vers une destination nouvelle ou existante.
- [`operator=`](/docs/reference/files/types/copyoptions/assignment/): Les affectations par copie et par déplacement sont générées par défaut.
- [`destination_policy`](/docs/reference/files/types/copyoptions/destination_policy/): Renvoie la politique de destination choisie.

## Exemple

```cpp
vix::files::CopyOptions options = vix::files::CopyOptions::create_new();
```

Passez `options` à `copy_file()` si une destination existante doit être refusée. Cette politique ne rend pas la copie atomique ; voir [copie et renommage](/docs/domains/files/copying-and-renaming/).

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L398)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Copie et renommage](/docs/domains/files/copying-and-renaming/)
