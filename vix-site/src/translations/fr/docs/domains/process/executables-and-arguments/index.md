## Exécutables et arguments {#executables-and-arguments}

Un fichier exécutable contient un programme ; un processus est une instance en cours d’exécution de ce programme. [`Executable::path()`](/docs/reference/process/types/executable/#path) stocke un `files::Path` non vide. Un chemin absolu désigne un emplacement sans recherche dans `PATH`. Un chemin relatif est interprété par rapport au répertoire de travail de l’enfant lors de son lancement par le fournisseur. Aucune de ces formes ne prouve que la cible existe au moment de la construction. [`Executable::search_path()`](/docs/reference/process/types/executable/#search-path) stocke un nom UTF-8 sans `/` ni `\` ; le `PATH` effectif de l’enfant est consulté lors de `spawn()`.

| Fournisseur | Recherche du nom et exécution |
| --- | --- |
| Linux et Android | Vix parcourt le `PATH` effectif de l’enfant, y compris les composants relatifs ou vides, vérifie l’accès en exécution des candidats, puis appelle `execve`. Un candidat peut changer entre la vérification et l’exécution. `execve` signale l’échec du lancement au parent. |
| macOS | Le fournisseur POSIX recherche de la même manière dans l’environnement effectif ; les systèmes actuels peuvent employer `posix_spawn` pour le chemin sélectionné. |
| Windows | Vix recherche dans les variables effectives `PATH` et `PATHEXT`, avec `.COM` et `.EXE` par défaut si `PATHEXT` est absent, puis appelle `CreateProcessW` avec un chemin d’application explicite. Les scripts de commandes ne sont pas automatiquement lancés par un interpréteur. |

Dans le fournisseur POSIX actuel, la combinaison d’un répertoire de travail de l’enfant **relatif** et d’une entrée `PATH` **relative** peut rejeter un programme existant. Utilisez un répertoire de travail absolu ou choisissez l’exécutable par un chemin absolu dans cette configuration. Il s’agit d’une limite de l’implémentation actuelle, pas d’une règle du système d’exploitation.

Un [`ProcessSpec`](/docs/reference/process/types/processspec/) commence sans argument ajouté. Chaque `add_argument()` stocke une valeur UTF-8, y compris une chaîne vide ou contenant des espaces, des guillemets ou des barres obliques inverses. Les caractères NUL incorporés et l’UTF-8 invalide sont rejetés. La vue de chaîne de l’appelant peut expirer après l’appel. L’exécutable configuré est placé à la position du nom du programme dans l’enfant ; les arguments ajoutés suivent. Les limites du système d’exploitation sur la taille des lignes de commande s’appliquent toujours ; le fournisseur Windows rejette explicitement une ligne de commande d’au moins 32 767 unités de code UTF-16.

Lorsque le nom d’un exécutable doit être résolu au moyen du `PATH` effectif de l’enfant, configurez-le comme un nom et ajoutez chaque argument séparément. Ce fragment prépare une spécification ; `spawn()` effectuera la recherche et le lancement plus tard :

```cpp
auto executable = vix::process::Executable::search_path("worker");
if (!executable)
{
    return;
}

vix::process::ProcessSpec spec(executable.take());
if (!spec.add_argument("--mode") || !spec.add_argument("two words"))
{
    return;
}
```

Le second argument reste une seule valeur malgré son espace. `worker` n’est qu’un nom de programme illustratif ; l’application doit choisir un exécutable de confiance et définir l’environnement et le répertoire de travail appropriés avant le lancement.

Un lancement direct n’interprète pas `|`, `>`, `&&`, `*`, `$NAME` ni les commandes intégrées d’un shell. Transmettre l’une de ces chaînes comme argument remet cette chaîne à l’enfant. L’interprétation par un shell exige de sélectionner explicitement un exécutable de shell de confiance et de lui fournir ses propres arguments documentés. Les arguments structurés évitent une expansion accidentelle par un shell, mais ne rendent pas inoffensifs un programme non fiable ou une option dangereuse propre à l’enfant.

L’[exemple relatif à l’environnement et au répertoire](/docs/domains/process/#environment-and-directory) transmet `"two words"` et un argument vide à un enfant qui affiche les limites des deux. Son résultat est produit par le programme enfant, pas par un analyseur de shell. Un enfant Windows doté d’un analyseur de ligne de commande personnalisé peut interpréter la chaîne de `CreateProcessW` autrement que la convention de la bibliothèque d’exécution C Microsoft utilisée par la fonction de citation de Vix ; les limites des arguments sont vérifiées pour un destinataire conforme à cette convention, pas pour tous les analyseurs Windows possibles.

### Code source {#executables-and-arguments--source-code}

- [Process.hpp : handle du processus, attente, terminaison et transfert des tubes](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp : fournisseur Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp : fournisseur Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Documentation associée {#executables-and-arguments--related-documentation}

- [Présentation de Process](/docs/domains/process/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Domaine Files](/docs/domains/files/)
- [Plateformes prises en charge](/docs/domains/process/#platform-security)
