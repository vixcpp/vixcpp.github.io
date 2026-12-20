# vix::files::write_utf8

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> write_utf8(
    const Path &path,
    std::string_view text,
    WriteOptions options);
```

Valide l’UTF-8 avant d’ouvrir la destination, puis écrit au moyen de `write_all()`. Si l’encodage est invalide, cette opération ne modifie pas la destination ; une erreur d’E/S survenant ensuite peut la modifier. Voir [Écriture des fichiers](/docs/domains/files/writing-files/).

## Paramètres

- `path` : chemin du fichier de destination.
- `text` : texte encodé en UTF-8 à écrire.
- `options` : politique de création ou de remplacement de la destination.

## Valeur de retour

Réussite lorsque l’écriture est terminée, ou une `Error` si la validation ou l’écriture échoue.

L’appel est synchrone. Il emprunte `path` et la mémoire désignée par `text` jusqu’à son retour ; conservez les deux valides et ne modifiez pas le texte pendant l’appel. `WriteOptions` est passé par valeur. La fonction valide les octets fournis en tant qu’UTF-8, mais ne normalise pas le texte et n’ajoute pas de marque d’ordre des octets. Une réussite couvre l’écriture et la fermeture comme [`write_all()`](/docs/reference/files/functions/write_all/), sans garantie de persistance en cas de panne.

## Exemple

Écrivez un texte UTF-8 valide dans une nouvelle destination :

```cpp
auto written = vix::files::write_utf8(
    path,
    text,
    vix::files::WriteOptions::create_new());

if (!written)
{
    // Invalid text is rejected before opening; I/O failure may leave partial data.
}
```

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L323)
- [FilesCommon.cpp : implémentation commune](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesCommon.cpp#L104)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Écriture des fichiers](/docs/domains/files/writing-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
