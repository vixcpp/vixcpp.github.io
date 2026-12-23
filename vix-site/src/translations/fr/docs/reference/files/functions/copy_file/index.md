# vix::files::copy_file

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> copy_file(
    const Path &source,
    const Path &destination,
    CopyOptions options);
```


Copie le contenu d’un fichier ordinaire au moyen d’un fichier intermédiaire appartenant à l’opération. Vix 3.0.1 refuse les alias entre source et destination et préserve une destination préexistante si le transfert échoue. Il ne garantit ni un instantané stable de la source, ni le confinement général du chemin, ni la persistance en cas de panne.

Les fournisseurs POSIX et Windows comparent l’identité des fichiers avant le transfert. Les octets sont écrits dans un fichier intermédiaire situé dans le répertoire de destination, puis rendus visibles après la réussite du transfert et de la fermeture. En cas d’échec, seul ce fichier intermédiaire est supprimé, dans la mesure du possible. Des modifications concurrentes de l’espace de noms peuvent encore entrer en concurrence avec l’examen des chemins.

## Paramètres

- `source` : chemin du fichier source.
- `destination` : chemin du fichier de destination.
- `options` : politique de création ou de remplacement de la destination.

## Valeur de retour

Réussite lorsque la copie est terminée, ou une `Error` si elle échoue.

L’opération est synchrone et emprunte les deux chemins jusqu’à son retour. Elle copie les octets, pas l’ensemble des métadonnées. Une réussite n’implique ni une mise à jour persistante après une coupure de courant ni un instantané immuable de la source.

Avec `create_new()`, la destination doit être absente au moment de rendre le fichier visible. Les politiques de remplacement préparent le nouveau contenu dans un fichier intermédiaire ; elles ne tronquent pas la destination existante avant le transfert. Si ce transfert échoue, une destination préexistante reste intacte.

## Exemple

Utilisez des chemins distincts, contrôlés par l’application, et vérifiez le résultat renvoyé :

```cpp
auto copied = vix::files::copy_file(
    source,
    destination,
    vix::files::CopyOptions::create_new());

if (!copied)
{
    // Keep the full Error, including any cleanup failure cause.
}
```

## Exemple de comportement

Par exemple, deux noms temporaires, `original.txt` et `alias.txt`, peuvent désigner le même inode par l’intermédiaire d’un lien matériel. Dans Vix 3.0.0, une copie avec remplacement d’un nom vers l’autre pouvait tronquer cet inode. Dans Vix 3.0.1, `copy_file(original, alias, CopyOptions::replace_existing())` renvoie `errors::copy_failed` et préserve son contenu.

## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="copy_file : historique des versions" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">S’applique à</th><th scope="col"><a href="/docs/statuses/#behavior-status">État</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.0</td><td>POSIX et Windows ; copies d’un même objet</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Une copie avec remplacement pouvait tronquer la source lorsque les deux chemins désignaient le même fichier, y compris par des alias de liens matériels.</td><td>Le résultat dépendait de la politique de destination et de l’identité du fichier.</td></tr><tr><td>3.0.0</td><td>POSIX ; échec d’un transfert avec remplacement</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Le nettoyage après échec pouvait supprimer une destination qui existait avant la copie.</td><td>Il s’agissait d’un cas d’échec distinct de la copie d’un même objet.</td></tr><tr><td>3.0.1</td><td>POSIX and Windows</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Corrigé</span></td><td>Les vérifications d’identité refusent les alias de la source. Un fichier intermédiaire appartenant à l’opération protège une destination préexistante si le transfert échoue.</td><td>Les modifications concurrentes de l’espace de noms, les changements de la source et la persistance en cas de panne restent hors de cette garantie.</td></tr></tbody></table></div>

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp#L667)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L553)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L523)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Copie et renommage](/docs/domains/files/copying-and-renaming/)
- [`Path`](/docs/reference/files/types/path/)
- [`CopyOptions`](/docs/reference/files/types/copyoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
