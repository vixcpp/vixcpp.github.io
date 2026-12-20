# vix::files::File::flush

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Déclaré dans `<vix/files/File.hpp>`

```cpp
[[nodiscard]] vix::Result<void> flush();
```

Demande la synchronisation des données écrites dans le fichier.

Réussite si l’opération se termine, ou une `Error` si elle échoue.

Pour les fichiers ouverts en écriture, demande une synchronisation au moyen de l’API native de la plateforme.

Sous POSIX, cette opération utilise `fsync()`. Sous Windows, elle utilise `_commit()`.

Pour un `File` en lecture seule, `flush()` réussit sans demander de synchronisation native.

Le fichier doit être ouvert.

Appeler `flush()` sur un `File` fermé termine le processus.

Une synchronisation réussie ne garantit ni transaction générale ni remplacement atomique.

L’appel est synchrone et peut bloquer pendant la demande de synchronisation native. Le `File` ouvert conserve sa propriété après chaque résultat. Le `Result` renvoyé doit être vérifié ; un échec natif reconnu peut recevoir une identité plus précise que [`flush_failed`](/docs/reference/files/errors/flush_failed/). La synchronisation du fichier seule ne garantit pas la persistance d’une entrée de répertoire nouvellement créée. Ne faites pas entrer `flush()` en concurrence avec des écritures, une fermeture, un déplacement ou la destruction du même `File` sans coordination par l’application.

## Exemple

Vérifiez la demande de synchronisation séparément de l’écriture :

```cpp
auto flushed = file.flush();

if (!flushed)
{
    // Report the synchronization failure; the File remains open.
}
```

## Code source

- [File.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/File.hpp#L447)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L284)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L317)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Propriété des ressources](/docs/domains/files/resource-ownership/)
- [`vix::Result`](/docs/standard/results-errors/)
