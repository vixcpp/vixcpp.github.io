# vix::files::Path

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
class Path
{
public:
    Path() = delete;

    Path(const Path&);

    Path(Path&&) noexcept;

    Path& operator=(const Path&);

    Path& operator=(Path&&) noexcept;

    ~Path() = default;

    [[nodiscard]] static vix::Result<Path> from_utf8(std::string_view value);
    [[nodiscard]] vix::Result<std::string> to_utf8() const;
    [[nodiscard]] std::string display() const;
    [[nodiscard]] bool empty() const noexcept;
    [[nodiscard]] bool is_absolute() const noexcept;
    [[nodiscard]] bool is_relative() const noexcept;
    [[nodiscard]] Path lexically_normal() const;
    [[nodiscard]] Path joined(const Path& relative) const;
    [[nodiscard]] std::optional<Path> parent() const;
    [[nodiscard]] std::optional<Path> filename() const;
    [[nodiscard]] std::optional<Path> extension() const;
    friend bool operator==(const Path&, const Path&) noexcept;
    friend bool operator!=(const Path&, const Path&) noexcept;

private:
    // Owned path representation and implementation access omitted from this excerpt.
};
```

Représente un chemin du système de fichiers.

`Path` stocke une valeur de chemin pour le fournisseur pris en charge et expose des opérations lexicales. Son interprétation dépend des règles de la plateforme ; le même texte ne désigne pas nécessairement le même objet sur tous les systèmes d’exploitation.

Il permet :

- De créer des chemins à partir de chaînes UTF-8.

- De convertir des chemins en texte UTF-8 ou en texte d’affichage.

- De reconnaître les chemins absolus et relatifs.

- De joindre des chemins.

- De normaliser les composants d’un chemin.

- D’extraire les répertoires parents, les noms de fichiers et les extensions.

Utilisez `from_utf8()` pour créer un `Path` à partir du texte fourni par l’application.

**Opérations sur les chemins.** La manipulation de `Path` est lexicale.

Des opérations comme `joined()`, `parent()`, `filename()` et `lexically_normal()` n’exigent pas l’existence d’un fichier ou d’un répertoire.

Elles n’accèdent pas au système de fichiers pour résoudre les liens symboliques ou vérifier l’existence du chemin.

**Comportement selon la plateforme.** L’interprétation des chemins suit les conventions du système de fichiers de la plateforme prise en charge.

La détection des chemins absolus, les séparateurs et la normalisation lexicale peuvent différer entre POSIX et Windows.

**Propriété.** `Path` est un type valeur qui peut être copié ou déplacé. Il possède sa représentation du chemin.

Un `Path` n’est ni une capacité d’accès au système de fichiers ni une frontière de sécurité. La normalisation lexicale ne garantit pas qu’un chemin reste dans un répertoire donné. Des instances distinctes peuvent être utilisées indépendamment ; synchronisez l’affectation ou la destruction avec les autres accès à la même instance.


## Membres publics

- [`Path`](/docs/reference/files/types/path/constructor/): La construction par défaut n’est pas prise en charge.
- [`operator=`](/docs/reference/files/types/path/assignment/): Copie un autre chemin dans celui-ci.
- [`~Path`](/docs/reference/files/types/path/destructor/): Détruit le chemin.
- [`from_utf8`](/docs/reference/files/types/path/from_utf8/): Crée un chemin à partir d’un texte UTF-8.
- [`to_utf8`](/docs/reference/files/types/path/to_utf8/): Convertit le chemin en texte UTF-8.
- [`display`](/docs/reference/files/types/path/display/): Renvoie une représentation affichable du chemin.
- [`empty`](/docs/reference/files/types/path/empty/): Vérifie si le chemin est vide.
- [`is_absolute`](/docs/reference/files/types/path/is_absolute/): Vérifie si le chemin est absolu.
- [`is_relative`](/docs/reference/files/types/path/is_relative/): Vérifie si le chemin est relatif.
- [`lexically_normal`](/docs/reference/files/types/path/lexically_normal/): Renvoie un chemin normalisé lexicalement.
- [`joined`](/docs/reference/files/types/path/joined/): Joint ce chemin à un chemin relatif.
- [`parent`](/docs/reference/files/types/path/parent/): Renvoie la partie parent du chemin.
- [`filename`](/docs/reference/files/types/path/filename/): Renvoie la partie nom de fichier du chemin.
- [`extension`](/docs/reference/files/types/path/extension/): Renvoie l’extension du nom de fichier.
- [`operator==`](/docs/reference/files/types/path/equality/): Compare deux chemins pour déterminer s’ils sont égaux.
- [`operator!=`](/docs/reference/files/types/path/inequality/): Compare deux chemins pour déterminer s’ils sont différents.

## Exemple

La normalisation lexicale modifie les composants du chemin sans accéder au système de fichiers :

```cpp
auto parsed = vix::files::Path::from_utf8("notes/../draft.txt");

if (parsed)
{
    const auto normalized = parsed.value().lexically_normal();
    const auto text = normalized.to_utf8();
    // Check text before using it as a filesystem path.
}
```

La normalisation seule n’établit pas qu’un chemin reste confiné dans un répertoire. Voir [chemins](/docs/domains/files/paths/) pour des exemples complets.

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Path.hpp#L92)
- [FilesPosix.cpp : règles des chemins POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L149)
- [FilesWindows.cpp : règles des chemins Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L201)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
