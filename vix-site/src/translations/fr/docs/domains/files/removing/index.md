## Suppression des fichiers et des répertoires {#removing}

Files distingue trois formes de suppression : celle d’une entrée autre qu’un répertoire, celle d’un répertoire vide et celle d’une arborescence entière. Choisissez l’opération selon ce que l’application entend supprimer. En particulier, utilisez `remove_directory()` lorsqu’un répertoire est censé être vide. La suppression récursive ne remplace pas cette vérification.

Les trois fonctions sont déclarées dans `<vix/files/Files.hpp>`, dans l’espace de noms `vix::files`.

```cpp
[[nodiscard]] vix::Result<void> remove_file(const Path& path);
[[nodiscard]] vix::Result<void> remove_directory(const Path& path);
[[nodiscard]] vix::Result<void> remove_tree(
    const Path& path, RemoveTreeOptions options);
```

Aucune de ces opérations ne permet d’annuler la suppression. Les entrées supprimées ne sont pas déplacées dans une corbeille. Un échec pendant une suppression récursive peut ne laisser qu’une partie de l’arborescence d’origine en place.

> **Vix 3.0.1 :** sous POSIX, le parcours récursif utilise des opérations relatives aux répertoires, ne suit pas les liens symboliques et refuse de franchir les limites des systèmes de fichiers. La suppression peut néanmoins être partielle en cas d’échec. L’API fondée sur les chemins n’est pas un bac à sable général pour le système de fichiers.

### Supprimer un fichier {#removing--removing-a-file}

`remove_file()` supprime une entrée du système de fichiers sans parcourir les répertoires. Malgré son nom, l’opération ne se limite pas aux fichiers ordinaires : le contrat autorise la suppression d’entrées qui ne sont pas des répertoires. Le système de fichiers natif détermine si une entrée d’un type donné peut être supprimée.

Un répertoire est refusé plutôt que supprimé récursivement. Un lien symbolique final doit être supprimé en tant qu’entrée, en laissant sa cible intacte. Ce contrat concerne l’entrée finale, pas la résolution de tous les composants du chemin. L’implémentation ne fournit aucune vérification atomique de l’identité entre l’inspection et la suppression d’une entrée.

L’opération renvoie `Result<void>`. Un fichier absent est une erreur opérationnelle, pas une suppression réussie. Si l’absence est acceptable pour l’application, traitez explicitement l’identité `errors::not_found`. N’assimilez pas toutes les erreurs à une absence : une erreur de permission ou d’E/S peut signifier que l’entrée existe toujours.

Sous POSIX, la suppression utilise `unlink()` après avoir examiné l’entrée avec `lstat()`. Sous Windows, elle utilise `std::filesystem::symlink_status()` et `std::filesystem::remove()`. Le comportement Windows dépend du système de fichiers natif et des règles de partage.

### Supprimer un répertoire vide {#removing--removing-an-empty-directory}

`remove_directory()` supprime un répertoire sans supprimer son contenu. S’il contient des entrées, l’opération échoue normalement. Cela permet de nettoyer un espace de travail censé ne plus contenir de fichiers, sans effacer silencieusement un contenu inattendu.

Le fournisseur POSIX appelle `rmdir()`. Le fournisseur Windows examine l’entrée avant de la supprimer, refuse les liens symboliques et les points de réanalyse identifiés à l’entrée finale, et exige un répertoire. Ces vérifications ne constituent pas une frontière de sécurité contre les modifications concurrentes du chemin.

Le programme suivant crée un répertoire et un fichier, supprime le fichier, puis le répertoire devenu vide. Exécutez-le dans un répertoire de travail vide contrôlé par l’application. Il s’arrête si le répertoire d’exemple existe déjà ; aucun répertoire préexistant n’est choisi pour le nettoyage.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;

    auto directory = Path::from_utf8("removal-example");
    auto file = Path::from_utf8("removal-example/sample.txt");
    if (!directory || !file)
    {
        return 1;
    }

    auto created = create_directory(directory.value());
    if (!created)
    {
        return 1;
    }

    auto written = write_utf8(file.value(), "Sample", WriteOptions::create_new());
    if (!written)
    {
        return 1;
    }

    auto removed_file = remove_file(file.value());
    if (!removed_file)
    {
        return 1;
    }

    auto removed_directory = remove_directory(directory.value());
    if (!removed_directory)
    {
        return 1;
    }

    return vix::print("File and directory removed") ? 0 : 1;
}
```

```console
$ vix main.cpp
File and directory removed
```

Si une étape échoue, le programme s’arrête avec un code non nul. Il ne se rabat pas sur la suppression récursive. Selon le point de l’échec, le répertoire ou le fichier créé par le programme peut rester présent.

### Suppression récursive {#removing--recursive-removal}

`remove_tree()` vise à supprimer un répertoire et ses descendants. Les fournisseurs actuels peuvent aussi supprimer une racine qui n’est pas un répertoire ; cette fonction ne doit donc pas servir à vérifier qu’un chemin désigne un répertoire.

L’appelant doit fournir une valeur `RemoveTreeOptions`. Il n’existe ni constructeur par défaut ni argument d’options par défaut.

| Politique | Racine absente | Racine existante |
| --- | --- | --- |
| `RemoveTreeOptions::require_existing()` | Une erreur est attendue. | Tente la suppression. |
| `RemoveTreeOptions::ignore_missing()` | Une réussite est attendue. | Tente la suppression. |

La politique choisie est accessible par `missing_path_policy()`, qui renvoie un `MissingPathPolicy` (`error` ou `ignore`). Accepter une racine absente ne masque pas les autres échecs, notamment les erreurs de permission ou survenant pendant le parcours. Le fournisseur POSIX applique cette politique lors de l’inspection initiale de la racine. La disparition ultérieure d’une entrée pendant la suppression peut encore produire une erreur. Windows utilise une autre implémentation ; un comportement équivalent face aux modifications concurrentes n’est pas établi.

Le fournisseur POSIX parcourt récursivement les répertoires et supprime leur contenu avant de supprimer le répertoire lui-même. Le fournisseur Windows délègue la suppression ordinaire de l’arborescence à `std::filesystem::remove_all()` après inspection de la racine. Il possède aussi une branche distincte pour un lien symbolique final ou un point de réanalyse.

Le contrat public exige qu’un lien symbolique final soit supprimé sans parcourir sa cible. Le fournisseur POSIX de Vix 3.0.1 utilise `openat()` et `unlinkat()` relativement à des descripteurs de répertoire ouverts, supprime les liens en tant qu’entrées sans les suivre et refuse de franchir les limites des systèmes de fichiers. Windows traite séparément un point de réanalyse final ; le comportement des points de réanalyse imbriqués et des modifications concurrentes demande un examen propre à la plateforme. Cela ne constitue pas une frontière générale de confinement des chemins.

#### Racine absente {#removing--an-absent-root}

Une routine de nettoyage peut devoir accepter un espace de travail jamais créé ou déjà supprimé. La politique relative à une racine absente exprime directement cette intention, sans vérification préalable par `exists()`.

Le programme suivant illustre uniquement le cas d’une racine absente. Exécutez-le dans un répertoire de travail nouvellement créé, vide et isolé, où `unused-workspace` n’existe pas. Ce n’est pas un exemple de nettoyage récursif sûr d’une arborescence existante.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("unused-workspace");
    if (!path)
    {
        return 1;
    }

    auto result = remove_tree(path.value(), RemoveTreeOptions::ignore_missing());
    if (!result)
    {
        return 1;
    }

    return vix::print("No removal required") ? 0 : 1;
}
```

```console
$ vix main.cpp
No removal required
```

Cet exemple établit seulement la politique relative à une racine absente. Pour supprimer une arborescence existante, tenez compte des limites du parcours et de la suppression partielle indiquées ci-dessus.

### Échec et suppression partielle {#removing--failure-and-partial-removal}

Une suppression récursive est une suite de modifications du système de fichiers, pas une transaction unique. Si une entrée ne peut pas être supprimée, les entrées supprimées auparavant ne sont pas restaurées. Le résultat contient une erreur, mais ni liste des entrées supprimées, ni nombre d’entrées restantes, ni jeton de récupération.

Les échecs courants comprennent les chemins absents, les permissions insuffisantes, les systèmes de fichiers en lecture seule, les répertoires non vides, l’épuisement des ressources natives et les erreurs d’E/S. Utilisez les identités de `<vix/files/Errors.hpp>` lorsqu’il importe de distinguer ces cas. L’identité précise dépend du fournisseur et de l’erreur native. Par exemple, sous POSIX, un répertoire non vide signalé par `rmdir()` avec `ENOTEMPTY` est associé par défaut à `errors::remove_failed` ; le vocabulaire d’erreurs Files actuel ne possède pas d’identité propre à ce cas.

Vix 3.0.1 efface l’état d’erreur natif avant chaque étape d’énumération POSIX. Un véritable échec du parcours ou de la suppression est renvoyé, mais les entrées supprimées auparavant ne sont pas restaurées. Examinez l’arborescence restante avant de décider de réessayer.

Si une récupération est nécessaire, inspectez indépendamment l’espace de travail restant après une erreur et appliquez une politique définie par l’application. Ne répétez pas automatiquement une opération destructive sur un chemin dont l’identité ou le contenu a pu changer. Voir [Gestion des erreurs](/docs/domains/files/#error-handling) pour la distinction entre échec opérationnel et violation de contrat.

### Fichiers ouverts et entrées du système de fichiers {#removing--open-files-and-filesystem-entries}

Supprimer un nom ne revient pas à détruire toutes les références à l’objet qu’il désigne. Sous POSIX, un fichier ordinaire ouvert avec succès reste généralement accessible par son descripteur natif après la suppression de son entrée de répertoire. Le stockage associé à l’objet n’est normalement récupéré qu’après la libération de ses dernières références et de ses liens, selon le système de fichiers.

Un lien matériel est un autre nom pour le même objet du système de fichiers. Supprimer un nom ne supprime pas les autres noms et n’efface pas séparément le contenu partagé. Sous Windows, les handles ouverts, les modes de partage et les restrictions du système de fichiers déterminent si la suppression est autorisée et quand elle prend effet. Ne supposez pas que le comportement POSIX observé s’applique à toutes les configurations Windows.

Un `File` existant conserve sa propriété et ses obligations de fermeture. Appeler une fonction de suppression ne ferme pas cet objet. De même, un `DirectoryEntry` obtenu auparavant ne réserve pas l’entrée et peut ne plus désigner un chemin valide après la suppression. Voir [Propriété des ressources](/docs/domains/files/#resource-ownership) et [Répertoires](/docs/domains/files/#directories).

### Ressources et temps d’exécution {#removing--resource-use-and-execution-time}

La suppression est synchrone. Elle peut bloquer pendant que le système d’exploitation résout les chemins, énumère les répertoires ou met à jour les métadonnées. L’API ne propose ni annulation, ni échéance, ni rappel de progression, ni nombre maximal d’entrées supprimées.

Sous POSIX, la suppression récursive garde des flux de répertoire natifs ouverts le long du parcours actif et utilise des appels récursifs ainsi qu’un stockage temporaire des chemins. L’implémentation POSIX refuse un parcours dépassant sa limite interne de profondeur de 256 ; les descripteurs, la mémoire et le temps d’exécution nécessitent néanmoins un budget défini par l’application. Le comportement correspondant de la bibliothèque standard sous Windows dépend de la plateforme. Aucun fournisseur ne garantit un temps d’exécution borné ni une consommation totale de mémoire constante pour une arborescence arbitraire.

### Frontières de sécurité {#removing--safety-boundaries}

Un chemin est un nom, pas une autorisation de supprimer une ressource. Ni la normalisation lexicale ni un appel préalable à `info()` ou `exists()` ne garantissent que l’objet sera encore le même au moment de la suppression. Les liens intermédiaires, la résolution propre à la plateforme et les modifications effectuées par d’autres processus doivent être pris en compte séparément. Ne transmettez pas directement des chemins non fiables à des opérations destructives et n’utilisez pas ces opérations comme frontière de bac à sable.

Files ne fournit ni effacement sûr, ni intégration à une corbeille, ni retour à l’état initial, ni mécanisme de récupération après panne. Vix 3.0.1 impose une vérification des limites de montage pour le parcours récursif POSIX, mais l’API publique n’expose aucune politique configurable relative aux systèmes de fichiers. Une suppression réussie indique que l’opération native demandée a été accomplie selon son contrat ; elle ne garantit ni l’effacement physique des données, ni la suppression de toutes les autres références, ni la persistance de la modification des métadonnées après une coupure de courant.

Pour les applications qui gèrent des données importantes, choisissez l’opération de suppression la plus étroite, restreignez les droits au niveau du système d’exploitation et maintenez une politique de récupération indépendante. Voir [Considérations de sécurité](/docs/domains/files/#security), [Concurrence et cohérence](/docs/domains/files/#concurrency-and-consistency) et [Garanties et limites](/docs/domains/files/#guarantees-and-limitations).

### Code source {#removing--source-code}

- [Files.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp) déclare les trois opérations de suppression.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implémentent leur comportement natif.

### Documentation associée {#removing--related-documentation}

- [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/) définit la politique relative à une racine absente.
- [Garanties et limites](/docs/domains/files/#guarantees-and-limitations) présente les autres limites.
