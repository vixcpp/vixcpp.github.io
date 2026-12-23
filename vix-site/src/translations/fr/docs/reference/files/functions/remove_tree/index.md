# vix::files::remove_tree

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> remove_tree(
    const Path &path,
    RemoveTreeOptions options);
```


Supprime récursivement une arborescence selon la politique applicable à une racine absente. Sous POSIX, le parcours de Vix 3.0.1 ne suit pas les liens symboliques et refuse de franchir les limites d’un système de fichiers. La suppression n’est pas atomique et une erreur peut laisser une partie de l’arborescence supprimée.

Sous POSIX, le parcours est relatif à des descripteurs de répertoire ouverts. Les liens sont supprimés en tant qu’entrées, sans suivre leurs cibles ; un autre système de fichiers ou une profondeur excessive sont refusés. Windows utilise son implémentation native du système de fichiers et traite séparément un point de réanalyse final. Cela ne constitue pas un bac à sable général pour les chemins.

## Paramètres

- `path` : chemin racine à supprimer.
- `options` : politique de traitement d’une cible absente.

## Valeur de retour

Réussite lorsque la suppression est terminée, ou une `Error` si elle échoue.

L’appel est synchrone et emprunte `path` jusqu’à son retour. `ignore_missing()` accepte une racine absente, mais ne masque pas les erreurs ultérieures. Il n’y a ni retour à l’état initial ni garantie portable face aux modifications concurrentes des noms.

Le fournisseur POSIX parcourt l’arborescence relativement aux descripteurs. Il efface l’état d’erreur natif avant chaque lecture du répertoire pour qu’une ancienne valeur de `errno` ne produise pas un faux échec d’énumération.

## Exemple

N’appliquez la suppression récursive qu’à un chemin contrôlé par l’application :

```cpp
auto removed = vix::files::remove_tree(
    path,
    vix::files::RemoveTreeOptions::require_existing());

if (!removed)
{
    // Inspect what remains before retrying or reporting completion.
}
```

## Exemple de comportement

Sous POSIX, un lien symbolique situé dans une arborescence temporaire et pointant vers l’extérieur est supprimé en tant que lien ; sa cible n’est pas parcourue. Après l’échec d’une suppression récursive, certaines entrées peuvent néanmoins avoir été supprimées.

## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="remove_tree : historique des versions" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">S’applique à</th><th scope="col"><a href="/docs/statuses/#behavior-status">État</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.0</td><td>POSIX</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Le parcours récursif pouvait suivre des liens symboliques hors de l’arborescence choisie. Une ancienne valeur de errno pouvait également produire un faux échec d’énumération.</td><td>Une erreur pouvait survenir après une suppression partielle.</td></tr><tr><td>3.0.1</td><td>POSIX</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Corrigé</span></td><td>Le parcours relatif aux descripteurs supprime les liens sans suivre leurs cibles, refuse de franchir les limites d’un système de fichiers et efface l’état d’erreur d’énumération.</td><td>La suppression peut encore être partielle en cas d’échec, elle est soumise à une limite de profondeur et ne constitue pas un bac à sable général pour le système de fichiers.</td></tr></tbody></table></div>

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp#L613)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L516)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L505)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Suppression](/docs/domains/files/removing/)
- [`Path`](/docs/reference/files/types/path/)
- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
