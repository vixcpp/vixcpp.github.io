## Garanties et limites de Concurrency {#guarantees-and-limitations}

Concurrency est un exécuteur natif de fonctions à capacité bornée et à propriété explicite. Les [contrats approuvés](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/CONCURRENCY_CONTRACTS.md) définissent ses garanties publiques. La référence décrit séparément chaque [type](/docs/reference/concurrency/types/) et [identité d'erreur](/docs/reference/concurrency/errors/).

| Garantie établie | Conséquence pour la conception |
| --- | --- |
| L'admission est bornée par `max_concurrency + max_pending` et synchronisée avec la fermeture. | Un [`submit()`](/docs/reference/concurrency/types/executionresource/#submit) refusé n'a accepté aucun travail. L'application régule sa demande. |
| Un travail accepté possède un [`Completion<T>`](/docs/reference/standard/types/completion/) terminal unique. | Une admission ou une attente réussie ne signifie pas que le travail a réussi. |
| Un handle peut être copié, mais son achèvement est consommable une fois. | Coordonnez les consommateurs ou confiez la prise à un propriétaire unique. |
| Annulation ou expiration peuvent terminer un travail en attente sans l'invoquer. | L'absence d'effets du travail n'est possible que si cette transition précède l'invocation. |
| L'échéance ou l'annulation d'un travail en cours reste coopérative. | La fonction peut réussir, échouer ou continuer. |
| L'observation terminale synchronise la publication des effets du travail. | Elle n'autorise pas les accès conflictuels non synchronisés pendant l'exécution. |
| Un arrêt réussi établit la quiescence possédée par la ressource. | `is_shutdown()` indique seulement la fermeture de l'admission. |

### Conditions à gérer par l'application {#guarantees-and-limitations--conditions-the-application-must-handle}

Une fonction rvalue refusée pour capacité, arrêt ou échéance déjà expirée n'est ni déplacée ni invoquée ; une lvalue peut avoir été copiée pendant la préparation. Une fonction acceptée possède ses captures, mais les références et vues empruntent toujours un stockage externe. Une notification possède une durée de vie distincte de celle de l'achèvement du travail. Les rappels d'annulation peuvent s'exécuter synchroniquement sur le thread qui formule la demande et le bloquer. Leur traitement d'erreur diffère de celui des notifications de disponibilité Concurrency.

L'affectation des travailleurs, l'ordre d'exécution, l'équité, la latence fixe d'observation d'une échéance et le temps réel dur ne sont pas spécifiés. La forme actuelle de la file native ou sa préférence de distribution sont des détails d'implémentation. Cette liberté diffère du comportement indéfini du C++ : une course de données ou une capture pendante reste une erreur du programme.

### Hors de l'API publique {#guarantees-and-limitations--outside-the-public-domain}

Il n'existe ni runtime global, ni planificateur public, ni type public de pool de travailleurs, ni groupe de tâches, ni portée de concurrence structurée, ni priorité, ni canal, ni awaiter de coroutine pour les handles, ni interruption forcée d'une fonction en cours. Concurrency ne transforme pas les E/S bloquantes en E/S non bloquantes. Il ne protège pas l'état partagé de l'application, ne borne pas les octets d'une capture ou d'un résultat et ne garantit pas que shutdown finisse si le code utilisateur bloque indéfiniment.

Sous Linux, macOS, Windows et les cibles Android prises en charge, le fournisseur natif utilise des travailleurs et un observateur privé des échéances. Sous WASI Preview 2, [`ExecutionResource::create()`](/docs/reference/concurrency/types/executionresource/#create) retourne [`execution_unavailable`](/docs/reference/concurrency/errors/execution_unavailable/) ; aucune exécution native autonome n'est fournie. La présence du code source et la qualification à l'exécution sont distinctes ; voir les [plateformes](/docs/domains/concurrency/#platform-support).

### Frontières des échecs {#guarantees-and-limitations--failure-boundaries}

Création et admission rapportent des échecs par [`Result<T>`](/docs/reference/standard/types/result/). Un travail accepté rapporte échec ou annulation par [`Completion<T>`](/docs/reference/standard/types/completion/). Un rappel rapporte sa propre erreur par [`NotificationRegistration::wait()`](/docs/reference/concurrency/types/notificationregistration/#wait) ou [`reset()`](/docs/reference/concurrency/types/notificationregistration/#reset). Les exceptions interceptables de fonction deviennent [`worker_exception`](/docs/reference/concurrency/errors/worker_exception/) si les exceptions sont activées ; celles des notifications deviennent [`notification_exception`](/docs/reference/concurrency/errors/notification_exception/). Des durées de vie invalides ou des destructions en contexte interdit peuvent terminer le processus au lieu de retourner une erreur récupérable. L'épuisement des allocations suit la politique du Standard ; aucune récupération universelle n'est promise.
