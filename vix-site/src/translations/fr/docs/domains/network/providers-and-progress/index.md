# Fournisseurs et progression

Un [`Provider`](/docs/reference/network/types/provider/) possède le moteur qui enregistre les sockets, reçoit les événements de disponibilité, traite les échéances et l’annulation, puis planifie les continuations des opérations. La cible Network publique dépend du Standard de Vix. Pour une utilisation TCP ordinaire, elle ne nécessite pas l’édition de liens avec Concurrency, Process, TLS ou HTTP. Le moteur Linux actuel utilise `epoll` et `eventfd` ; macOS choisit `kqueue`, Windows utilise l’interrogation Winsock et Android utilise le fournisseur de la famille Linux. Il s’agit de choix d’implémentation, pas d’une promesse de délais identiques pour les applications.

| Mode | Construction | Progression | Limite entre threads |
| --- | --- | --- | --- |
| Arrière-plan | `Provider::create()` | Le thread du réacteur et les travailleurs de continuation font progresser les opérations. | Une continuation peut reprendre sur un travailleur Network ; ne supposez pas qu’elle reprend sur le thread ayant soumis l’opération. |
| Coopératif | `Provider::create_cooperative()` | Le propriétaire appelle `poll()` de façon répétée sans bloquer, ou `run()` pilote des tours bloquants. | Le fournisseur, ses ressources et ses opérations publiques sont confinés au thread créateur. Déplacer le `Provider` ne change pas son propriétaire. |

La construction d’une `Operation<T>` ne la démarre pas. Sa consommation par `co_await` ou [`run(provider, operation)`](/docs/reference/network/functions/run/) l’enregistre et la démarre. Une opération peut se terminer pendant son démarrage, avant même la suspension effective d’une coroutine. `poll()` rapporte des actions de progression, pas un nombre d’octets, de connexions ou d’achèvements. Il peut retourner zéro alors que du travail reste en attente. Il ne peut pas être appelé récursivement, depuis un autre thread sur un fournisseur coopératif, ni sur un fournisseur d’arrière-plan. Un programme coopératif qui cesse d’appeler `poll()` ne peut pas compter sur la progression des E/S, des échéances ou de l’annulation.

Pour un fournisseur coopératif existant avec du travail en cours, l’appelant sur son thread propriétaire peut exécuter un tour non bloquant et vérifier si ce tour a échoué :

```cpp
auto progressed = provider.poll();
if (!progressed)
{
    // Handle provider progress failure.
    return;
}

// progressed.value() counts progress actions, not completed operations.
```

L’appelant doit continuer à faire progresser le fournisseur tant que des opérations sont en cours. Un seul résultat zéro ne prouve pas que l’opération est terminée ou ne peut plus se terminer.

L’utilitaire coopératif `run()` peut faire progresser une opération unique depuis du code synchrone de premier niveau sur les plateformes prises en charge. Sous WASI Preview 2, la création en arrière-plan et `run()` bloquant ne sont pas pris en charge ; `poll()` coopératif est la voie prévue par le code source, mais son comportement à l’exécution n’a pas été vérifié ici.

`run()` retourne `Result<Completion<T>>`. Un échec extérieur signifie que l’admission ou la préparation par l’exécuteur a échoué, par exemple parce que le fournisseur est arrêté ou que l’appel provient d’un contexte de progression interdit. Un échec intérieur signifie que l’opération a démarré puis a rapporté une erreur de transport ou d’échéance. `run()` bloque l’appelant et n’est pas un planificateur de tâches général ; un pair distant qui ne progresse jamais peut maintenir l’attente, sauf si l’opération dispose d’une échéance ou d’une politique d’annulation effective. Ne l’appelez pas récursivement depuis une continuation du fournisseur.

## Code source

- [Configuration des cibles Network](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/CMakeLists.txt) : dépendance publique à Standard et sélection du moteur propre à la plateforme.
- [Déclarations publiques du fournisseur et des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp): lancement, progression et exécution synchrone.
- [Déclarations des connexions TCP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpConnection.hpp): transfert des flux et fermeture.
- [Implémentation de Network](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp): comportement des connexions, sockets d’écoute et opérations.
- [Implémentation du moteur](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp): disponibilité, échéances, continuations et arrêt.

## Documentation associée

- [Présentation de Network](/docs/domains/network/)
- [Référence API de Network](/docs/reference/network/)
- [Standard de Vix](/docs/standard/)
- [Domaine Concurrency](/docs/domains/concurrency/)
- [Plateformes prises en charge](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
