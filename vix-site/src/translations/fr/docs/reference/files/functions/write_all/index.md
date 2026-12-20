# vix::files::write_all

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> write_all(
    const Path &path,
    std::span<const std::byte> data,
    WriteOptions options);
```

Transfère tous les octets fournis et ferme explicitement le fichier. Les transferts partiels sont traités en interne. Le remplacement de la destination tronque son contenu existant ; une erreur peut laisser des modifications partielles. Aucune persistance ni annulation automatique des modifications n’est garantie.

## Paramètres

- `path` : chemin du fichier de destination.
- `data` : octets à écrire.
- `options` : politique de création ou de remplacement de la destination.

## Valeur de retour

Réussite lorsque tous les octets ont été écrits et que la fermeture du fichier a réussi, ou une `Error`.

L’appel est synchrone. Il emprunte `path` et la mémoire couverte par `data` jusqu’à son retour ; conservez cette mémoire allouée et inchangée pendant tout l’appel. `WriteOptions` est passé par valeur. Une réussite signifie que les appels d’écriture natifs ont accepté les octets et que le fichier a été fermé ; elle ne garantit pas leur persistance. Un échec ne fournit pas le nombre d’octets effectivement écrits, et la destination peut avoir été créée, tronquée ou partiellement écrite.

## Exemple

Choisissez explicitement la politique de destination et vérifiez le résultat de l’écriture complète :

```cpp
auto written = vix::files::write_all(
    path,
    bytes,
    vix::files::WriteOptions::create_new());

if (!written)
{
    // Apply the application's partial-destination policy.
}
```

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L281)
- [FilesCommon.cpp : implémentation commune](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesCommon.cpp#L85)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Écriture des fichiers](/docs/domains/files/writing-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
