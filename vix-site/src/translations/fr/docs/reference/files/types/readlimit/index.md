# vix::files::ReadLimit

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Déclaré dans `<vix/files/Options.hpp>`

Extrait de l’interface publique ; les corps des fonctions définies dans l’en-tête et l’état privé sont omis.

```cpp
class ReadLimit
{
public:
    ReadLimit() = delete;

    constexpr explicit ReadLimit(std::uint64_t bytes) noexcept;

    ReadLimit(const ReadLimit &) = default;

    ReadLimit(ReadLimit &&) noexcept = default;

    ReadLimit &operator=(const ReadLimit &) = default;

    ReadLimit &operator=(ReadLimit &&) noexcept = default;

    [[nodiscard]] constexpr std::uint64_t bytes() const noexcept;
    [[nodiscard]] constexpr bool operator==(const ReadLimit &) const noexcept = default;
    [[nodiscard]] static constexpr ReadLimit maximum() noexcept;
};
```

Définit le nombre maximal d’octets autorisés lors d’une lecture.

`ReadLimit` limite le nombre d’octets de contenu acceptés par [`read_all()`](/docs/reference/files/functions/read_all/) et [`read_utf8()`](/docs/reference/files/functions/read_utf8/). Cette valeur contient un nombre de type `std::uint64_t` ; sa construction ou sa consultation ne lit aucun fichier.

Si un fichier contient plus d’octets que la limite configurée, l’opération renvoie une erreur au lieu de tronquer silencieusement le contenu.

`ReadLimit::maximum()` utilise la plus grande valeur de `uint64_t`. Cela ne garantit pas qu’il y ait suffisamment de mémoire pour lire un fichier de taille arbitraire.

La limite ne borne pas toutes les allocations temporaires. L’implémentation actuelle de la lecture complète alloue un bloc de lecture et agrandit un tampon de résultat ; `read_utf8()` crée aussi une chaîne distincte. Une limite de zéro n’accepte qu’un contenu vide. Des valeurs `ReadLimit` distinctes peuvent être utilisées indépendamment ; synchronisez l’affectation avec les lectures concurrentes d’un même objet.


## Membres publics

- [`ReadLimit`](/docs/reference/files/types/readlimit/constructor/): La construction par défaut est supprimée.
- [`operator=`](/docs/reference/files/types/readlimit/assignment/): Les affectations par copie et par déplacement sont générées par défaut.
- [`bytes`](/docs/reference/files/types/readlimit/bytes/): Renvoie la limite configurée en octets.
- [`operator==`](/docs/reference/files/types/readlimit/equality/): Compare deux limites de lecture.
- [`maximum`](/docs/reference/files/types/readlimit/maximum/): Renvoie la plus grande limite de lecture représentable.

## Exemple

```cpp
vix::files::ReadLimit limit{4096};
```

Passez `limit` à une lecture intégrale assortie d’une limite. Cette valeur plafonne le nombre d’octets, sans promettre que la lecture allouera exactement 4096 octets. Voir [lecture des fichiers](/docs/domains/files/reading-files/).

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L258)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Lecture des fichiers](/docs/domains/files/reading-files/)
