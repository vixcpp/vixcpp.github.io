# vix::files::OpenOptions

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Déclaré dans `<vix/files/Options.hpp>`

Extrait de l’interface publique ; les corps des fonctions définies dans l’en-tête et l’état privé sont omis.

```cpp
class OpenOptions
{
public:
    OpenOptions() = delete;

    OpenOptions(const OpenOptions &) = default;

    OpenOptions(OpenOptions &&) noexcept = default;

    OpenOptions &operator=(const OpenOptions &) = default;

    OpenOptions &operator=(OpenOptions &&) noexcept = default;

    [[nodiscard]] static constexpr OpenOptions existing(FileAccess access) noexcept;
    [[nodiscard]] static constexpr OpenOptions open_or_create(FileAccess access) noexcept;
    [[nodiscard]] static constexpr OpenOptions create_new(FileAccess access) noexcept;
    [[nodiscard]] static constexpr OpenOptions truncate_existing() noexcept;
    [[nodiscard]] static constexpr OpenOptions create_or_truncate() noexcept;
    [[nodiscard]] static constexpr OpenOptions append_existing() noexcept;
    [[nodiscard]] static constexpr OpenOptions append_or_create() noexcept;

    [[nodiscard]] constexpr FileAccess access() const noexcept;
    [[nodiscard]] constexpr OpenDisposition disposition() const noexcept;
};
```

Configure la façon dont un fichier est ouvert.

`OpenOptions` associe un mode [`FileAccess`](/docs/reference/files/enums/fileaccess/) à une valeur [`OpenDisposition`](/docs/reference/files/enums/opendisposition/). Il possède ces valeurs de politique et aucune ressource du système de fichiers.

Utilisez les fonctions de fabrique nommées au lieu de construire les options manuellement.

La construction et la consultation d’une option n’accèdent pas au système de fichiers. [`open()`](/docs/reference/files/functions/open/) applique la politique lors de son appel et peut échouer en raison des permissions, de l’état du système de fichiers ou d’une combinaison de modes d’accès non prise en charge. La fonction de fabrique ne réserve aucun chemin et ne garantit pas la réussite de l’ouverture. Les lectures et affectations concurrentes d’un même objet d’options nécessitent une synchronisation.


## Membres publics

- [`OpenOptions`](/docs/reference/files/types/openoptions/constructor/): La construction par défaut est supprimée.
- [`operator=`](/docs/reference/files/types/openoptions/assignment/): Les affectations par copie et par déplacement sont générées par défaut.
- [`existing`](/docs/reference/files/types/openoptions/existing/): Renvoie une politique permettant d’ouvrir un fichier existant avec le mode `FileAccess` demandé, sans le créer ni le tronquer.
- [`open_or_create`](/docs/reference/files/types/openoptions/open_or_create/): Renvoie une politique permettant d’ouvrir un fichier avec le mode `FileAccess` demandé, en le créant s’il est absent.
- [`create_new`](/docs/reference/files/types/openoptions/create_new/): Renvoie une politique permettant de créer un fichier avec le mode `FileAccess` demandé uniquement si son nom est absent.
- [`truncate_existing`](/docs/reference/files/types/openoptions/truncate_existing/): Renvoie une politique d’ouverture en écriture seule avec troncature d’un fichier existant.
- [`create_or_truncate`](/docs/reference/files/types/openoptions/create_or_truncate/): Renvoie une politique d’écriture seule permettant de créer un fichier ou de tronquer un fichier existant.
- [`append_existing`](/docs/reference/files/types/openoptions/append_existing/): Renvoie une politique d’ouverture en écriture seule permettant d’ajouter des données à un fichier existant.
- [`append_or_create`](/docs/reference/files/types/openoptions/append_or_create/): Renvoie une politique d’ouverture en écriture seule permettant d’ajouter des données à un fichier, en le créant s’il est absent.
- [`access`](/docs/reference/files/types/openoptions/access/): Renvoie le mode d’accès configuré.
- [`disposition`](/docs/reference/files/types/openoptions/disposition/): Renvoie la disposition d’ouverture configurée.

## Exemple

```cpp
vix::files::OpenOptions options =
    vix::files::OpenOptions::existing(vix::files::FileAccess::read);
```

Passez `options` à `open()` pour demander l’accès en lecture à un fichier existant. La valeur de politique n’ouvre rien par elle-même ; voir [ouverture des fichiers](/docs/domains/files/opening-files/).

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L126)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Ouverture des fichiers](/docs/domains/files/opening-files/)
