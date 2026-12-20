# Modèle d’exécution

## Soumission et admission

`submit(callable)` et `submit(WorkOptions, callable)` préparent d’abord l’état du travail. Une réservation réussie sous le mutex d’admission de la ressource marque l’acceptation du travail. La capacité est la somme vérifiée des travailleurs `max_concurrency` et des places supplémentaires `max_pending` en attente. Une fois la soumission validée, un travailleur peut commencer à exécuter la fonction avant même que `submit()` retourne son handle.

| Résultat de la soumission | Ce qui s’est produit | Responsabilité de l’appelant |
| --- | --- | --- |
| Réussite de `Result<WorkHandle<T>>` | Une place a été réservée, la fonction a été transférée dans l’état de travail et le travail a été validé par la ressource. Un travailleur peut déjà l’exécuter. | Conserver le handle si le résultat importe ; maintenir les captures empruntées en vie jusqu’à l’achèvement terminal. |
| `capacity_exhausted` | Aucune place n’a été réservée pour cette tentative. | Appliquer une politique d’admission ; une boucle de réessai rapide peut consommer du processeur sans créer de capacité. |
| `resource_shutting_down` | L’admission a été fermée avant la réservation. | Cesser les soumissions à cette ressource et se coordonner avec son propriétaire. |
| `deadline_expired` | L’échéance absolue était déjà atteinte lors d’un contrôle de soumission. | Traiter la tentative comme non admise ; choisir une nouvelle échéance seulement si l’opération reste nécessaire. |
| Erreur de création de ressource ou de handle invalide | La préparation a échoué ou le handle de ressource ne peut pas accepter de travail. | Examiner l’erreur retournée ; aucun handle de travail n’existe pour cette tentative. |

Un refus dû à la capacité, à l’arrêt ou à une échéance déjà expirée n’appelle jamais la fonction et ne déplace jamais une fonction temporaire. Une fonction nommée peut avoir été copiée pendant la préparation, avant le refus. La soumission alloue et prend aussi des verrous : « ne pas attendre l’exécution » ne signifie ni sans verrou, ni sans attente, ni sans allocation. Une entrée achevée peut encore compter brièvement dans la capacité jusqu’à son retrait de la file.

Une soumission réussie constitue une limite de propriété pour une fonction temporaire : ses captures passent dans l’état du travail accepté. Une capture par référence reste une référence. L’appelant doit conserver chaque objet référencé jusqu’à l’achèvement terminal. Si la fonction doit survivre à la portée d’origine, capturez des valeurs possédées ou une propriété partagée. Déplacer ou détruire le handle ne termine pas un travail accepté ; l’état du travail et la ressource conservent ce qui est nécessaire à son exécution.

## Exécution et ordre

Les travailleurs prennent le travail accepté dans la file de la ressource. L’implémentation actuelle utilise une file doublement terminée et donne priorité aux rappels de notification prêts par rapport au travail en attente. Ni l’exécution FIFO ni une planification équitable ne font partie du contrat public. Deux fonctions acceptées peuvent s’exécuter simultanément si plusieurs travailleurs existent. Une fonction peut soumettre d’autres travaux, mais attendre un travail inachevé depuis un travailleur de la même ressource retourne [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/), même si un autre travailleur pourrait faire progresser ce travail. Organisez les dépendances pour que le travailleur retourne avant qu’une autre opération ne doive être attendue.

La structure de la file et la priorité actuelle des rappels sont des détails d’implémentation, pas des promesses sur un futur planificateur. En particulier, l’ordre de soumission ne garantit pas l’ordre d’exécution. Une fonction peut se terminer avant que le thread soumetteur observe son handle ; une fonction admise plus tard peut s’exécuter avant la fin d’une fonction antérieure. Utilisez un verrou de synchronisation, un mutex, une variable de condition ou un autre mécanisme explicite lorsque l’ordre importe.

Cette API ne prévoit ni suspension ni migration de coroutines. Une fonction s’exécute comme une fonction C++ ordinaire sur le travailleur choisi jusqu’à son retour ou au lancement d’une exception. Un travailleur bloqué dans le code utilisateur ne peut pas exécuter une autre fonction. L’observateur d’échéances distinct demande le traitement des expirations ; il n’exécute pas le corps du travail. La planification et l’observation des expirations ne garantissent aucune latence fixe.

Aucun thread applicatif ne doit faire progresser la file des travailleurs après la création réussie de la ressource : celle-ci possède ses threads. Le corps d’un travail asynchrone reste du C++ synchrone ordinaire pendant que le travailleur l’appelle. Un appel système bloquant dans ce corps occupe ce travailleur. La ressource ne crée pas de travailleur supplémentaire pour chaque élément soumis, et une échéance ne peut pas interrompre de force un code bloquant arbitraire.

## Cycle de vie du travail

```text
                 +-> running ---------+
accepted/pending |                    +-> completing -> terminal
                 +-> expired/cancelled+
```

Un travail en attente peut devenir terminal sans être appelé s’il est annulé, expire ou si la ressource s’arrête. Un travail en cours s’achève par son propre retour ou par une exception convertie dans une compilation avec exceptions. La publication terminale se produit une seule fois. `ready()` observe cette publication ; `wait()` l’attend ; `take_completion()` consomme le résultat. « Terminal » signifie que la fonction s’est terminée et que ses captures ont été détruites avant publication. Cela ne signifie pas qu’un rappel de notification associé soit terminé ; son enregistrement possède une limite d’attente distincte.

Les étapes ci-dessus désignent des états de travail internes. Le handle public n’expose pas d’énumération détaillée des étapes. L’appelant peut vérifier la disponibilité du travail, attendre sa fin, demander son annulation ou consommer son résultat une fois. Une demande d’annulation d’un travail en attente peut achever l’état du travail de façon synchrone sans jamais appeler son corps. Une demande pendant l’exécution enregistre une intention coopérative ; le corps peut encore réussir. Une échéance expirant pendant l’exécution demande elle aussi l’annulation au lieu de terminer le travailleur.

La publication terminale et l’attente ou l’observation réussie de l’achèvement synchronisent l’accès au résultat stocké. Les écritures faites par la fonction avant sa fin deviennent visibles pour un observateur qui attend la publication terminale. Cela ne rend pas sûrs les accès concurrents non synchronisés à d’autres objets partagés pendant l’exécution. Protégez-les par la synchronisation C++ ordinaire.

Le statut public est le [`CompletionStatus`](/docs/reference/standard/enums/completionstatus/) à trois états : `Success`, `Failure` ou `Cancelled`. Aucun achèvement public `Pending` n’existe. Un `Result<T>` en échec ou un `Completion<T>` retourné par la fonction détermine le résultat du travail ; une exception du travailleur devient un échec [`worker_exception`](/docs/reference/concurrency/errors/worker_exception/) lorsque les exceptions sont activées.

## Progression

Les travailleurs doivent rester disponibles et le code utilisateur doit retourner ou coopérer. La ressource ne promet ni absence de famine ni latence bornée. « Accepté » ne signifie pas que le résultat réussira ; l’arrêt peut annuler un travail en attente avant son démarrage. Bloquer tous les travailleurs en attendant d’autres travaux sur la même ressource empêche la progression. Le contrôle de `wait()` détecte l’attente directe d’un travail inachevé par un travailleur, mais ne peut pas détecter tous les cycles de dépendances applicatifs.

`shutdown()` ferme l’admission, demande l’arrêt du travail accepté et attend que les travailleurs, notifications et l’observateur d’échéances aient cessé toute activité. Une fonction en cours reste responsable de son retour. La destruction de la ressource appelle l’arrêt si nécessaire ; une fonction qui ne coopère pas peut donc aussi bloquer la destruction. Un arrêt explicite permet à un propriétaire externe d’inspecter les erreurs d’un contexte d’appel invalide ; consultez [capacité et arrêt](/docs/domains/concurrency/capacity-and-shutdown/).

## Code source

- [ExecutionResource.hpp : déclarations publiques et mécanisme de soumission en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : implémentation des travailleurs, échéances, notifications et de l’arrêt](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Présentation de Concurrency](/docs/domains/concurrency/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Temps et échéances dans Standard](/docs/standard/time/)
- [Plateformes prises en charge](/docs/domains/concurrency/platform-support/)
