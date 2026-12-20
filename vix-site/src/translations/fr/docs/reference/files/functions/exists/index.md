# vix::files::exists

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<bool> exists(
    const Path &path);
```

Renvoie une observation `true` ou `false` en cas de réussite, ou une erreur si la vérification échoue. Suit les liens symboliques ; un lien pendant peut produire `false`. Voir [Métadonnées](/docs/domains/files/metadata/).

## Paramètres

- `path` : chemin à examiner.

## Valeur de retour

`true` si la cible existe, `false` si elle n’existe pas, ou une `Error` si la vérification échoue. Le fournisseur POSIX renvoie aussi `false` lorsqu’un composant intermédiaire n’est pas un répertoire. Sous Windows, `std::filesystem::exists` fournit l’observation et le fournisseur traduit les erreurs.

L’appel est synchrone et emprunte `path` jusqu’à son retour. Le résultat est une observation à un instant donné. Il ne réserve pas le chemin et ne garantit pas la réussite d’une ouverture, d’une création ou d’une suppression ultérieure ; traitez les erreurs de chaque opération à partir de son propre résultat.

## Exemple

Distinguez l’absence du fichier d’un échec de la vérification :

```cpp
auto found = vix::files::exists(path);

if (!found)
{
    // Handle found.error() as an observation failure.
}
else if (!found.value())
{
    // The target was not found by this check.
}
```

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L399)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L327)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L394)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Métadonnées](/docs/domains/files/metadata/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
