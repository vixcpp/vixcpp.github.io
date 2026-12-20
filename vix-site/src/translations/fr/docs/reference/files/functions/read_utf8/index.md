# vix::files::read_utf8

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<std::string> read_utf8(
    const Path &path,
    ReadLimit limit);
```

Lit le fichier entier et valide son encodage UTF-8. Un encodage invalide renvoie `errors::invalid_utf8`. La limite porte sur les octets, pas sur les caractères ; le texte valide n’est ni normalisé ni analysé. Voir [Lecture des fichiers](/docs/domains/files/reading-files/).

L’implémentation accumule d’abord les octets dans un vecteur, puis construit une chaîne distincte avant de valider l’UTF-8. Le volume maximal de données simultanément en mémoire peut donc dépasser le double de la taille du fichier, sans compter la capacité du vecteur et les autres allocations.

## Paramètres

- `path` : chemin du fichier à lire.
- `limit` : taille maximale autorisée du fichier, en octets.

## Valeur de retour

Le contenu du fichier sous forme de chaîne UTF-8, ou une `Error` si la lecture ou la validation échoue.

L’appel est synchrone et emprunte `path` jusqu’à son retour. `ReadLimit` est passé par valeur. En cas de réussite, la chaîne possède son contenu. L’implémentation lit d’abord tous les octets, les copie dans une chaîne, puis valide l’UTF-8. Elle ne renvoie aucun texte partiellement décodé après une erreur de lecture, de limite, de fermeture ou de validation. Pour de grands volumes, envisagez des E/S incrémentales sur les octets et un décodage du texte géré par l’application.

## Exemple

Lisez un fichier texte avec une limite de taille et traitez séparément les encodages invalides :

```cpp
auto content = vix::files::read_utf8(path, vix::files::ReadLimit{1024 * 1024});

if (!content && content.error().identity() == vix::files::errors::invalid_utf8)
{
    // Report invalid file content or choose byte-oriented processing.
}
```

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L232)
- [FilesCommon.cpp : implémentation commune](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesCommon.cpp#L72)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Lecture des fichiers](/docs/domains/files/reading-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
- [`vix::Result`](/docs/standard/results-errors/)
