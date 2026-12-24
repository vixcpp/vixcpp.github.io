## Garanties et limites de Process {#guarantees-and-limitations}

Dans Vix 3.0.2, Process gère un enfant natif à la fois au moyen d’un handle [`Process`](/docs/reference/process/types/process/) propriétaire. Son API publique sépare la configuration, le lancement, la communication, l’observation et la terminaison. Les contrats ci-dessous précisent ces frontières ; la [référence API](/docs/reference/process/) présente les déclarations et erreurs exactes.

### Lancement et issue de l’enfant {#guarantees-and-limitations--launch-and-child-outcome}

[`Executable`](/docs/reference/process/types/executable/) et [`ProcessSpec`](/docs/reference/process/types/processspec/) préparent une sélection et une configuration. Leur construction ne crée pas de processus et ne prouve pas qu’un programme pourra s’exécuter. [`spawn()`](/docs/reference/process/functions/spawn/) tente un lancement natif. Un résultat réussi donne au parent un handle d’observation ; il ne prouve pas que le chargement, le démarrage ou le travail de l’enfant réussiront.

L’[`wait()`](/docs/reference/process/types/process/#wait) ordinaire bloque jusqu’à l’observation de la terminaison ou à un échec d’observation. Un [`ExitStatus`](/docs/reference/process/types/exitstatus/) observé peut décrire un code de sortie non nul : l’observation réussit alors même que l’enfant signale un échec. Le fournisseur conserve l’état déjà observé pour les attentes ultérieures. L’ordonnancement exact du parent et de l’enfant n’est pas spécifié.

| Événement | Ce que sait le parent | Ce qui reste possible |
| --- | --- | --- |
| `spawn()` échoue | Aucun handle `Process` utilisable n’est renvoyé. | Un échec de préparation ou de lancement natif doit être traité. |
| `spawn()` réussit | Un enfant a été lancé selon le fournisseur. | L’enfant peut encore échouer ou se terminer immédiatement. |
| `wait()` renvoie un état | La terminaison a été observée. | L’enfant peut être sorti avec un code non nul ou anormalement ; des octets peuvent rester dans les tubes. |
| `wait()` renvoie une erreur | L’observation a échoué. | Cette erreur n’est pas le code de sortie de l’enfant. |

### Contraintes d’attente {#guarantees-and-limitations--waiting-constraints}

[`wait(WaitOptions)`](/docs/reference/process/types/process/#wait-options) renvoie un [`Completion<ExitStatus>`](/docs/reference/standard/types/completion/) terminal. Une [annulation](/docs/standard/cancellation/) demandée peut arrêter cette attente. Une [échéance](/docs/standard/time/#deadlines) atteinte peut produire [`wait_timed_out`](/docs/reference/process/errors/wait_timed_out/). Aucune de ces actions ne termine l’enfant, ne ferme ses tubes ou ne borne la durée d’une lecture ou d’une écriture dans un tube. Une attente ultérieure peut encore observer l’enfant.

Le fournisseur recherche une sortie observable avant de vérifier l’annulation et l’échéance pendant son cycle d’interrogation. Des événements rapprochés peuvent donc produire une réussite plutôt qu’une annulation ou une expiration. Aucune latence exacte de réveil n’est promise.

### Ressources et communication {#guarantees-and-limitations--resources-and-communication}

[`Process`](/docs/reference/process/types/process/) possède son enregistrement d’observation et les extrémités parentales des tubes qui n’ont pas été transférées. [`take_stdin()`](/docs/reference/process/types/process/#take-stdin), [`take_stdout()`](/docs/reference/process/types/process/#take-stdout) et [`take_stderr()`](/docs/reference/process/types/process/#take-stderr) transfèrent chacune une extrémité configurée. Un [`ChildInput`](/docs/reference/process/types/childinput/) ou [`ChildOutput`](/docs/reference/process/types/childoutput/) transféré possède son extrémité indépendamment de l’objet C++ `Process`. Une politique de flux fondée sur un fichier emprunte un [`files::File`](/docs/reference/files/types/file/) ouvert jusqu’à la duplication du handle natif par `spawn()`.

Les tubes transportent des octets et possèdent un tampon de capacité finie. Les lectures et écritures peuvent bloquer et transférer moins d’octets que demandé. `wait()` ne vide pas un tube. L’application doit permettre la progression de chaque flux actif, fermer les extrémités d’écriture lorsque son protocole atteint la fin de l’entrée et limiter la sortie conservée. Process ne fournit ni opération asynchrone intégrée sur les tubes ni collecte automatique de toute la sortie.

### Terminaison et nettoyage {#guarantees-and-limitations--termination-and-cleanup}

[`terminate()`](/docs/reference/process/types/process/#terminate) demande la terminaison forcée de l’enfant géré. Sa réussite ne prouve pas qu’un état terminal a déjà été observé ; appelez `wait()` lorsqu’une confirmation importe. Détruire `Process` libère les ressources parentales sans tuer ni attendre synchroniquement l’enfant. Cette destruction ne ferme pas non plus les extrémités déjà transférées à d’autres objets.

Process n’expose ni protocole général d’arrêt gracieux, ni groupe de processus, ni handle de processus détaché, ni terminaison d’un arbre de descendants, ni bac à sable, ni quota de CPU ou de mémoire, ni limite portable de ressources. Une application qui en a besoin doit les concevoir séparément pour son environnement de déploiement.

### Frontière des plateformes {#guarantees-and-limitations--platform-boundary}

Linux, macOS, Windows et les compilations Android prises en charge sélectionnent des fournisseurs natifs de lancement. WASI Preview 2 compile l’API publique, mais [`spawn()`](/docs/reference/process/functions/spawn/) renvoie [`unsupported_capability`](/docs/reference/process/errors/unsupported_capability/). Les chemins, les noms de variables d’environnement, l’encodage des arguments, l’héritage des handles, la classification des sorties et le nettoyage diffèrent selon le fournisseur. Voir [Plateformes et sécurité](/docs/domains/process/#platform-security).

Les exemples Process de ces guides ont été exécutés sous Linux x86-64 avec Vix 3.0.2. Cette exécution n’établit pas un comportement identique sur les autres cibles. L’[index des spécifications](/docs/specifications/) distingue les contrats normatifs approuvés des archives ; aucune spécification Process approuvée et distincte n’y est actuellement publiée.

### Voir aussi {#guarantees-and-limitations--see-also}

- [Propriété et sûreté des threads](/docs/domains/process/#ownership-and-thread-safety)
- [Flux standard et tubes](/docs/domains/process/#streams-and-pipes)
- [Attente et issues](/docs/domains/process/#waiting-and-outcomes)
- [Identités d’erreur Process](/docs/reference/process/errors/)
