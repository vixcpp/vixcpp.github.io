# vix::files::read_all

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<std::vector<std::byte>> read_all(
    const Path &path,
    ReadLimit limit);
```

Lit les octets jusqu’à la fin du fichier, dans la limite incluse. Un dépassement renvoie `errors::size_limit_exceeded` et non un vecteur tronqué. La mémoire utilisée augmente avec le contenu ; cette limite ne borne pas l’ensemble des allocations. Une erreur de fermeture finale peut également entraîner un échec.

## Paramètres

- `path` : chemin du fichier à lire.
- `limit` : nombre maximal d’octets autorisés.

## Valeur de retour

Un vecteur contenant le contenu du fichier, ou une `Error` si la lecture échoue.

L’appel est synchrone et emprunte `path` jusqu’à son retour. `ReadLimit` est passé par valeur. L’implémentation ouvre un fichier ordinaire, lit par blocs et le ferme explicitement. Le vecteur renvoyé possède ses octets. Une erreur de lecture, un dépassement de limite ou une erreur de fermeture ne renvoie aucun vecteur partiel, même si des octets ont déjà été lus en interne. Le système de fichiers peut changer pendant l’opération : le résultat contient les octets effectivement observés lors de cette séquence de lecture, pas un instantané stable du fichier.

## Exemple

Fixez une limite explicite avant de charger un fichier entier :

```cpp
auto content = vix::files::read_all(path, vix::files::ReadLimit{1024 * 1024});

if (content)
{
    auto bytes = content.take();
    // Process the owned bytes.
}
```

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp#L191)
- [FilesCommon.cpp : implémentation commune](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesCommon.cpp#L47)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Lecture des fichiers](/docs/domains/files/reading-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
- [`vix::Result`](/docs/standard/results-errors/)
