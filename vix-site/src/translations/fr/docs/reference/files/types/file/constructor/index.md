# vix::files::File::File

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Déclaré dans `<vix/files/File.hpp>`

```cpp
File() = delete;

File(const File &) = delete;

File(File &&) noexcept;
```

Les constructions par défaut et par copie sont supprimées. Obtenez un `File` avec [`vix::files::open()`](/docs/reference/files/functions/open/) ou une autre opération qui en renvoie un. La construction par déplacement transfère le descripteur natif ainsi que le mode d’accès, la disposition, le mode ajout et l’état d’une erreur de fermeture conservée. La source ne possède alors plus de descripteur ouvert ; son `is_open()` renvoie `false`.

## Exemple

Étant donné un `File file` ouvert :

```cpp
vix::files::File owner{std::move(file)};
```

Incluez `<utility>` pour `std::move`. Utilisez `owner` pour les opérations suivantes sur le fichier.

## Code source

- [File.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp#L131)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L239)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L277)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Propriété des ressources](/docs/domains/files/resource-ownership/)
- [`File`](/docs/reference/files/types/file/)
