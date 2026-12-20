# vix::files::errors::invalid_offset

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto invalid_offset = ErrorIdentity::define<"vix.files">(9);
```

Le décalage demandé dans le fichier est invalide.

Cette identité concerne le positionnement et les déplacements dans un fichier.

Domaine : `vix.files`. Code : `9`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

`File::seek()` peut signaler cette identité si une position est refusée. Vérifiez l’arithmétique des décalages et la plage native ; ne supposez que l’ancienne position est conservée qu’après avoir examiné le résultat.

Les fournisseurs POSIX et Windows utilisent cette identité lorsque le déplacement natif signale `EINVAL`. D’autres échecs natifs peuvent avoir une autre identité. Un résultat de déplacement en échec n’établit pas la nouvelle position demandée.

## Exemple

Vérifiez la position renvoyée avant d’effectuer un transfert qui en dépend :

```cpp
auto positioned = file.seek(offset, vix::files::SeekOrigin::begin);

if (!positioned)
{
    if (positioned.error().identity() == vix::files::errors::invalid_offset)
    {
        // The native seek rejected this offset.
    }
}
else
{
    // positioned.value() is the new position.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L137)
- [FilesPosix.cpp : traduction des erreurs de positionnement POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L269)
- [FilesWindows.cpp : traduction des erreurs de positionnement Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L302)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
