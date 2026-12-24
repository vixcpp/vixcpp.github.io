## Attente et issues {#waiting-and-outcomes}

Un lancement réussi marque le début de la vie de l’enfant, pas son résultat. Le parent utilise [\`Process::wait()\`](/docs/reference/process/types/process/#wait) pour observer sa terminaison et [\`ExitStatus\`](/docs/reference/process/types/exitstatus/) pour interpréter l’issue observée. \`wait()\` bloque le thread appelant ; il ne vide pas les tubes et n’utilise aucune ressource d’exécution [Concurrency](/docs/domains/concurrency/).

### Trois résultats distincts {#waiting-and-outcomes--three-separate-results}

| Situation | Résultat et signification | Action du parent |
| --- | --- | --- |
| [\`spawn()\`](/docs/reference/process/functions/spawn/) échoue | Aucun \`Process\` utilisable n’est renvoyé. Examinez son [identité d’erreur](/docs/reference/process/errors/) Process. | Corrigez la configuration ou signalez l’échec du lancement. |
| \`wait()\` échoue | La terminaison n’a pas pu être observée par cet appel. Son erreur n’est pas un code de sortie. | Examinez [\`wait_failed\`](/docs/reference/process/errors/wait_failed/) ou [\`observation_lost\`](/docs/reference/process/errors/observation_lost/) et conservez le handle pendant le choix d’une récupération. |
| \`wait()\` renvoie \`ExitStatus\` avec le code zéro | L’observation réussit et [\`succeeded()\`](/docs/reference/process/types/exitstatus/#succeeded) vaut vrai. | Appliquez le contrat de réussite de l’enfant. |
| \`wait()\` renvoie un code normal non nul | L’observation réussit, mais l’enfant signale son propre échec. | Interprétez le code selon la documentation de ce programme. |
| \`wait()\` renvoie un état anormal | La terminaison a été observée sans sortie ordinaire réussie. | Signalez-la sans inventer de signal natif ou de raison portable. |

Un enfant peut se terminer avant le retour de \`spawn()\`. Le parent peut encore attendre au moyen du handle renvoyé. Une fois un état terminal observé, le fournisseur le conserve pour les attentes répétées. Une seconde attente ne réexécute pas le programme. Le [premier programme Process](/docs/domains/process/#getting-started) montre le lancement, l’observation et \`succeeded()\` avec un exécutable externe réel.

### ExitStatus et ExitKind {#waiting-and-outcomes--exitstatus-and-exitkind}

[\`ExitKind\`](/docs/reference/process/enums/exitkind/) possède \`exited\` et \`abnormal\`. [\`ExitStatus::kind()\`](/docs/reference/process/types/exitstatus/#kind) indique la forme observée. [\`exit_code()\`](/docs/reference/process/types/exitstatus/#exit-code) retourne un code optionnel sur 32 bits ; il est absent après une terminaison par signal POSIX. \`succeeded()\` vaut vrai uniquement pour une sortie ordinaire avec le code zéro. Un code numérique est défini par le programme enfant et n’est pas une identité d’erreur Vix Process.

Windows présente le résultat de \`GetExitCodeProcess\` comme un état \`exited\`, y compris après un \`TerminateProcess\` forcé. POSIX classe une terminaison par signal comme \`abnormal\`. Ne construisez pas de politique de signaux multiplateforme à partir de \`ExitKind\` ; aucun numéro de signal n’est exposé publiquement.

[\`ProcessId\`](/docs/reference/process/types/processid/) identifie l’enfant géré pour l’observation et les diagnostics. Le texte de [\`display()\`](/docs/reference/process/types/processid/#display) n’est ni un PID numérique portable, ni une identité durable, ni un handle pour des processus externes arbitraires. Les identifiants natifs peuvent être réutilisés.

### Attente avec contraintes {#waiting-and-outcomes--waiting-with-constraints}

[\`wait(WaitOptions)\`](/docs/reference/process/types/process/#wait-options) renvoie un [\`Completion<ExitStatus>\`](/docs/reference/standard/types/completion/) terminal. \`Success\` contient un état observé ; \`Cancelled\` signifie que cette attente a observé une demande d’annulation ; \`Failure\` peut contenir [\`wait_timed_out\`](/docs/reference/process/errors/wait_timed_out/) ou une erreur d’observation. Ces états décrivent l’opération d’attente du parent, pas la réussite de l’enfant.

Une attente arrêtée n’arrête pas l’enfant. Une attente ordinaire ultérieure peut observer sa sortie. Le fournisseur cherche une sortie observable avant l’annulation et l’échéance à chaque cycle d’interrogation ; les événements rapprochés n’ont donc pas de garantie universelle d’ordre selon l’horloge. Voir [annulation et échéances](/docs/domains/process/#cancellation-and-deadlines) et [terminaison et nettoyage](/docs/domains/process/#termination-and-cleanup).

### Tubes et observations répétées {#waiting-and-outcomes--pipes-and-repeated-observation}

Si l’enfant écrit assez d’octets pour remplir un tube, un parent bloqué dans \`wait()\` peut empêcher l’enfant de se terminer. Videz ou redirigez les sorties actives pendant son exécution. La terminaison du processus et la fin d’un tube sont deux observations distinctes : des données tamponnées peuvent rester après la sortie de l’enfant. Voir [flux standard et tubes](/docs/domains/process/#streams-and-pipes).

### Code source {#waiting-and-outcomes--source-code}

- [Process.hpp : handle du processus, attente, terminaison et transfert des tubes](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp : fournisseur Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp : fournisseur Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Documentation associée {#waiting-and-outcomes--related-documentation}

- [Présentation de Process](/docs/domains/process/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Domaine Files](/docs/domains/files/)
- [Plateformes prises en charge](/docs/domains/process/#platform-security)
