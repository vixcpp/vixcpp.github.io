# vix::files::File::seek

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Déclaré dans `<vix/files/File.hpp>`

```cpp
[[nodiscard]] vix::Result<std::uint64_t> seek(std::int64_t offset, SeekOrigin origin);
```

Modifie la position courante du fichier.

`offset` : décalage signé en octets par rapport à `origin`. `origin` : position de référence du décalage.

La position absolue résultante en octets, ou une `Error` si le changement de position échoue.

`SeekOrigin` détermine la position de référence :

- `begin` : début du fichier.

- `current` : position courante du fichier.

- `end` : fin du fichier.

Les décalages négatifs sont autorisés si la position résultante est valide.

Se placer au-delà de la fin d’un fichier ordinaire ne l’agrandit pas en soi.

Le fichier doit être ouvert.

Changer la position d’un `File` fermé termine le processus.

Les décalages invalides et les échecs d’E/S de la plateforme sont signalés au moyen de `Result`.

L’appel est synchrone et ne change la position de ce handle que si la demande native réussit. La position renvoyée est un décalage absolu en octets. Un `Result` échoué n’établit pas la position demandée ; n’effectuez pas de transfert dépendant de cette position comme si le déplacement avait réussi. Les fournisseurs actuels associent `EINVAL` natif à [`invalid_offset`](/docs/reference/files/errors/invalid_offset/). Coordonnez les changements de position avec toutes les lectures et écritures sur le même `File`, y compris celles d’un autre thread.

## Exemple

Ne lisez qu’une fois la position demandée établie :

```cpp
auto positioned = file.seek(0, vix::files::SeekOrigin::begin);

if (positioned)
{
    // A following read begins from the resulting position.
}
```

## Code source

- [File.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp#L377)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L269)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L302)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Propriété des ressources](/docs/domains/files/resource-ownership/)
- [`SeekOrigin`](/docs/reference/files/enums/seekorigin/)
- [`vix::Result`](/docs/standard/results-errors/)
