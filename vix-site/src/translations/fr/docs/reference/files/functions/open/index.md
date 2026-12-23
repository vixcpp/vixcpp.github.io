# vix::files::open

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<File> open(
    const Path &path,
    OpenOptions options);
```


Ouvre un fichier ordinaire selon le mode d’accès et la disposition choisis, puis renvoie un `File` propriétaire. Sur les hôtes POSIX qui fournissent les indicateurs nécessaires, Vix 3.0.1 demande la fermeture lors d’une exécution et une ouverture non bloquante. Une création ou une troncature peut néanmoins précéder une erreur ultérieure.

Une ouverture permettant l’écriture refuse un lien symbolique final ; une ouverture en lecture seule peut le suivre. Après l’ouverture native, le fournisseur vérifie que l’objet est un fichier ordinaire. Sur les hôtes POSIX pris en charge, un tube nommé ou un périphérique peut être refusé sans attendre un autre processus. Les opérations ordinaires sur les fichiers ne disposent d’aucune échéance publique.

## Paramètres

- `path` : chemin du fichier à ouvrir.
- `options` : mode d’accès et disposition d’ouverture.

## Valeur de retour

Un `File` propriétaire en cas de réussite, ou une `Error` si l’opération échoue.

L’appel est synchrone et emprunte `path` jusqu’à son retour. En cas de réussite, l’appelant possède le `File` renvoyé ; un appel explicite à `close()` peut signaler un échec natif. Une interrogation préalable du chemin ne réserve pas l’objet.

Sous POSIX, lorsque `O_CLOEXEC` est disponible, il empêche qu’un descripteur Files ordinaire soit transmis à un processus enfant exécuté ultérieurement. Le fournisseur Windows demande un descripteur CRT non héritable. Ces règles ne régissent pas toutes les ressources ni tous les modes de lancement des processus.

## Exemple

Ouvrez un fichier ordinaire existant, puis observez explicitement le résultat de sa fermeture :

```cpp
auto opened = vix::files::open(
    path,
    vix::files::OpenOptions::existing(vix::files::FileAccess::read));

if (opened)
{
    auto file = opened.take();
    auto closed = file.close();
    if (!closed)
    {
        // Report the close error.
    }
}
```

## Exemple de comportement

Par exemple, sur un hôte POSIX pris en charge, l’ouverture d’un tube nommé est refusée parce qu’il ne s’agit pas d’un fichier ordinaire, sans attendre qu’un autre processus ouvre l’autre extrémité. Un fichier ordinaire reste ouvert selon la disposition choisie.

## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="open : historique des versions" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">S’applique à</th><th scope="col"><a href="/docs/statuses/#behavior-status">État</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.0</td><td>POSIX</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Un descripteur ouvert pouvait être hérité après l’exécution d’un processus. L’ouverture d’un tube nommé ou d’un périphérique pouvait bloquer avant la validation du type de fichier.</td><td>Ces observations ne décrivent pas la politique d’ouverture sous Windows.</td></tr><tr><td>3.0.1</td><td>Hôtes POSIX fournissant O_CLOEXEC et O_NONBLOCK</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Corrigé</span></td><td>L’ouverture demande les indicateurs de fermeture à l’exécution et de non-blocage avant de refuser les fichiers non ordinaires.</td><td>Ces indicateurs dépendent des capacités de l’hôte. Les E/S ordinaires sur les fichiers ne disposent toujours d’aucune échéance publique.</td></tr></tbody></table></div>

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp#L145)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L294)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L326)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Ouverture des fichiers](/docs/domains/files/opening-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`File`](/docs/reference/files/types/file/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
