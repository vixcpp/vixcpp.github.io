# Identités d’erreur de Concurrency

Le domaine emploie des identités stables `vix::concurrency::errors` au lieu de comparer des chaînes. Chaque identité appartient au domaine `vix.concurrency` ; son code numérique distingue les conditions. Un `Result` d’admission en échec, l’`Completion` d’un travail accepté et le `Result` d’enregistrement d’une notification se constatent à des étapes différentes.

| Identité | Code | Signification |
| --- | --- | --- |
| [`invalid_configuration`](/docs/reference/concurrency/errors/invalid_configuration/) | 1 | Configuration invalide de la ressource d’exécution native. |
| [`execution_unavailable`](/docs/reference/concurrency/errors/execution_unavailable/) | 2 | Exécution concurrente native indisponible. |
| [`resource_creation_failed`](/docs/reference/concurrency/errors/resource_creation_failed/) | 3 | Impossible de créer la ressource d’exécution ou l’état de soumission. |
| [`capacity_exhausted`](/docs/reference/concurrency/errors/capacity_exhausted/) | 4 | Plus aucune capacité d’admission dans la ressource d’exécution. |
| [`resource_shutting_down`](/docs/reference/concurrency/errors/resource_shutting_down/) | 5 | La ressource ferme ses admissions. |
| [`invalid_work_handle`](/docs/reference/concurrency/errors/invalid_work_handle/) | 6 | Handle de travail ou ressource sans état propriétaire valide. |
| [`completion_already_taken`](/docs/reference/concurrency/errors/completion_already_taken/) | 7 | Achèvement terminal déjà consommé. |
| [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/) | 8 | L’attente bloquante demandée produirait un interblocage. |
| [`shutdown_from_worker`](/docs/reference/concurrency/errors/shutdown_from_worker/) | 9 | Arrêt demandé sur un thread de travail de la ressource. |
| [`shutdown_from_cancellation_callback`](/docs/reference/concurrency/errors/shutdown_from_cancellation_callback/) | 10 | Arrêt demandé dans un rappel d’annulation. |
| [`worker_exception`](/docs/reference/concurrency/errors/worker_exception/) | 11 | Une fonction acceptée a lancé une exception. |
| [`shutdown_reentrant`](/docs/reference/concurrency/errors/shutdown_reentrant/) | 12 | L’arrêt a été rappelé par son thread propriétaire actuel. |
| [`notification_exception`](/docs/reference/concurrency/errors/notification_exception/) | 13 | Un rappel de notification d’achèvement a lancé une exception. |
| [`notification_already_registered`](/docs/reference/concurrency/errors/notification_already_registered/) | 14 | L’unique emplacement d’enregistrement de notification du travail est déjà occupé. |
| [`invalid_notification_registration`](/docs/reference/concurrency/errors/invalid_notification_registration/) | 15 | L’enregistrement de notification est vide ou indisponible. |
| [`notification_registration_failed`](/docs/reference/concurrency/errors/notification_registration_failed/) | 16 | Impossible de préparer le rappel de notification. |
| [`notification_capacity_exhausted`](/docs/reference/concurrency/errors/notification_capacity_exhausted/) | 17 | La ressource n’a plus de capacité pour les obligations de notification. |
| [`shutdown_from_notification_callback`](/docs/reference/concurrency/errors/shutdown_from_notification_callback/) | 18 | Arrêt demandé depuis un rappel de notification possédé par la ressource. |
| [`deadline_expired`](/docs/reference/concurrency/errors/deadline_expired/) | 19 | Une admission ou un travail en attente a dépassé son échéance. |

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
