# vix::process::spawn()

**En-tête :** `<vix/process/Process.hpp>` · **Espace de noms :** `vix::process`

```cpp
[[nodiscard]] vix::Result<Process> spawn(ProcessSpec);
```

L’argument passé par valeur contient la sélection de l’exécutable, les chaînes d’arguments possédées, l’environnement, le répertoire de travail et les politiques de flux. La fonction prépare des handles natifs et tente de lancer un enfant. En cas de réussite, elle retourne un [`Process`](/docs/reference/process/types/process/) déplaçable mais non copiable, propriétaire de l’état d’observation et des extrémités de tubes non transférées. Elle n’attend pas la fin de l’enfant et n’implique pas un code de sortie zéro. Le fournisseur interprète un chemin d’exécutable relatif selon le répertoire sélectionné pour l’enfant. [`Executable::search_path()`](/docs/reference/process/types/executable/) consulte le `PATH` effectif de l’enfant.

Un échec est une erreur [`Result`](/docs/reference/standard/types/result/) portant une identité `vix.process` de la [liste des erreurs](/docs/reference/process/errors/). Les politiques de flux associés à un fichier empruntent le [`files::File`](/docs/reference/files/types/file/) jusqu’à la fin de cet appel. La spécification peut être copiée avant le lancement, mais les appelants ne doivent pas modifier simultanément le même objet. Sur WASI Preview 2, le fournisseur retourne [`unsupported_capability`](/docs/reference/process/errors/unsupported_capability/).

Un lancement réussi peut être suivi d’un échec du chargeur ou du programme enfant. Utilisez `wait()` et examinez [`ExitStatus`](/docs/reference/process/types/exitstatus/) si l’issue compte. L’enfant hérite des permissions du système d’exploitation de l’appelant ; aucun bac à sable ni quota de ressources n’est installé.

## Exemple

```cpp
auto started = vix::process::spawn(spec);
if (!started)
{
    // Inspect started.error(); there is no Process handle to wait on.
}
else
{
    auto child = started.take();
    auto status = child.wait();
    if (!status)
    {
        // Waiting failed; this is not a child exit code.
    }
    else if (!status.value().succeeded())
    {
        // The child terminated, but its outcome was not success.
    }
}
```

Ici, `spec` est un `vix::process::ProcessSpec` configuré avec des sorties héritées ou ne pouvant pas bloquer. Une attente bloquante peut provoquer un interblocage si un tube de sortie se remplit et que le parent ne le lit pas. Voir [flux et tubes](/docs/domains/process/streams-and-pipes/) pour la coordination des tubes.

## Code source

- [Process.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Process.hpp#L839)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [Fournisseur WASI : lancement non pris en charge](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Premiers pas](/docs/domains/process/getting-started/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
