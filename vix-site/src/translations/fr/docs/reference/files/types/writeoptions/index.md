# vix::files::WriteOptions

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Déclaré dans `<vix/files/Options.hpp>`

Extrait de l’interface publique ; les corps des fonctions définies dans l’en-tête et l’état privé sont omis.

```cpp
class WriteOptions
{
public:
    WriteOptions() = delete;

    [[nodiscard]] static constexpr WriteOptions create_new() noexcept;

    [[nodiscard]] static constexpr WriteOptions replace_existing() noexcept;

    [[nodiscard]] static constexpr WriteOptions create_or_replace() noexcept;

    WriteOptions(const WriteOptions &) = default;

    WriteOptions(WriteOptions &&) noexcept = default;

    WriteOptions &operator=(const WriteOptions &) = default;

    WriteOptions &operator=(WriteOptions &&) noexcept = default;

    [[nodiscard]] constexpr DestinationPolicy destination_policy() const noexcept;
};
```

Configure le traitement de la destination lors de l’écriture d’un fichier.

`WriteOptions` détermine si [`write_all()`](/docs/reference/files/functions/write_all/) et [`write_utf8()`](/docs/reference/files/functions/write_utf8/) créent ou remplacent le fichier de destination. Il ne possède qu’une valeur de politique et n’effectue aucune opération sur le système de fichiers lors de sa construction ou de sa consultation.

Le remplacement d’un fichier n’est pas une opération transactionnelle. Un échec de l’écriture peut laisser un contenu partiellement écrit.

L’opération applique la politique lorsqu’elle ouvre la destination : une option construite auparavant ne réserve donc pas le chemin. Des objets d’options distincts sont indépendants ; synchronisez l’affectation avec les autres accès au même objet.


## Membres publics

- [`WriteOptions`](/docs/reference/files/types/writeoptions/constructor/): La construction par défaut est supprimée.
- [`create_new`](/docs/reference/files/types/writeoptions/create_new/): Exige que le fichier de destination soit absent.
- [`replace_existing`](/docs/reference/files/types/writeoptions/replace_existing/): Remplace le contenu d’un fichier existant.
- [`create_or_replace`](/docs/reference/files/types/writeoptions/create_or_replace/): Crée ou remplace le fichier de destination.
- [`operator=`](/docs/reference/files/types/writeoptions/assignment/): Les affectations par copie et par déplacement sont générées par défaut.
- [`destination_policy`](/docs/reference/files/types/writeoptions/destination_policy/): Renvoie la politique de destination choisie.

## Exemple

```cpp
vix::files::WriteOptions options =
    vix::files::WriteOptions::create_new();
```

Passez `options` à `write_all()` si une destination existante doit être refusée. La construction de la politique n’écrit aucune donnée ; voir [écriture des fichiers](/docs/domains/files/writing-files/).

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L328)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Écriture des fichiers](/docs/domains/files/writing-files/)
