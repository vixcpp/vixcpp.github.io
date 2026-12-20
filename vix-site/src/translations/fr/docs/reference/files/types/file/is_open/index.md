# vix::files::File::is_open

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Déclaré dans `<vix/files/File.hpp>`

```cpp
[[nodiscard]] bool is_open() const noexcept;
```

Vérifie si le fichier est ouvert.

`true` si cet objet possède un descripteur ouvert, `false` sinon.

Renvoie `false` après une tentative de fermeture réussie ou échouée qui libère la propriété du descripteur, ou après le transfert de cette propriété.

Cette valeur décrit la propriété locale du descripteur. Elle ne vérifie ni que le chemin existe toujours, ni qu’une écriture précédente est persistante, ni qu’une lecture ou écriture future réussira. Ne faites pas entrer cette lecture en concurrence avec la fermeture, le déplacement ou la destruction du même `File`.

## Exemple

```cpp
if (file.is_open())
{
    // This File currently owns an open descriptor.
}
```

## Code source

- [File.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/File.hpp#L194)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L250)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L283)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Propriété des ressources](/docs/domains/files/resource-ownership/)
