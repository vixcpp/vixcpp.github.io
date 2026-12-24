# Completion

Une opération susceptible d'échouer possède deux issues terminales : réussite ou échec. Si elle peut être annulée, une troisième issue devient nécessaire : elle peut s'arrêter avant d'atteindre son objectif. [`vix::Completion<T>`](/fr/docs/reference/standard/types/completion/) représente exactement l'une de ces issues. [`vix::Completion<void>`](/fr/docs/reference/standard/types/completion-void/) représente une réussite sans valeur.

```text
Fin de l'opération
├── Success   → T (aucune valeur pour Completion<void>)
├── Failure   → vix::Error
└── Cancelled → ni valeur ni Error
```

Un téléchargement peut échouer parce que la connexion est rompue ou s'arrêter parce que l'utilisateur n'en a plus besoin. Une annulation peut laisser des octets déjà transférés, des ressources utilisées ou d'autres effets. Le contrat de l'opération détermine ce qui a été réalisé avant son arrêt.

`Completion` est une **valeur terminale**. Il ne peut pas être en attente, démarrer un travail, attendre, demander une annulation ni départager des issues concurrentes. Le fournisseur de l'opération assume ces responsabilités et publie la valeur finale. [`CompletionStatus`](/fr/docs/reference/standard/enums/completionstatus/) indique l'issue.

## Première réussite

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<int> calculate()
{
    return 42;
}

int main()
{
    auto completion = calculate();

    if (completion.status() == vix::CompletionStatus::Success)
    {
        return vix::print(completion.value()) ? 0 : 1;
    }

    return 1;
}
```

**Terminal**

```console
$ vix main.cpp
42
```

Le constructeur accepte un `T` : l'entier devient la valeur d'une réussite. Le Completion possède cet `int`. L'appelant vérifie [`status()`](/fr/docs/reference/standard/types/completion/#status) avant d'emprunter la valeur avec [`value()`](/fr/docs/reference/standard/types/completion/#value). Le statut décrit l'issue de l'opération, pas la disponibilité ultérieure d'une valeur déplacée.

## Choisir le bon type

| Contrat | Type |
| --- | --- |
| Réussite ou échec, avec valeur | [`Result<T>`](/fr/docs/reference/standard/types/result/) |
| Réussite ou échec, sans valeur | [`Result<void>`](/fr/docs/reference/standard/types/result-void/) |
| Réussite, échec ou annulation, avec valeur | `Completion<T>` |
| Réussite, échec ou annulation, sans valeur | `Completion<void>` |

Une API asynchrone n'a pas automatiquement besoin de Completion ; un calcul synchrone peut être annulable. Le choix dépend de la présence d'une annulation comme issue distincte dans le contrat de l'API. Ni `Result` ni `Completion` n'exécutent le travail ou ne représentent une opération en cours.

## Parcours de lecture

1. [Issues terminales](/fr/docs/standard/completion/terminal-outcomes/) construit et traite chaque issue.
2. [Valeurs et propriété](/fr/docs/standard/completion/values-and-ownership/) explique emprunt, transfert et durée de vie.
3. [Achèvements sans valeur](/fr/docs/standard/completion/without-values/) présente `Completion<void>`.
4. [Conversion depuis Result](/fr/docs/standard/completion/result-conversion/) explique copies et déplacements.
5. [Propagation et composition](/fr/docs/standard/completion/propagation/) explicite les décisions de l'application.
6. [Cycle de vie d'une opération](/fr/docs/standard/completion/operation-lifecycle/) relie les issues à l'annulation, aux échéances et aux Domains.
7. [Exceptions et contrats](/fr/docs/standard/completion/exceptions-and-contracts/) distingue échec opérationnel, exception C++ et accès invalide.
8. [Concurrence et coût](/fr/docs/standard/completion/concurrency-and-cost/) traite publication, synchronisation et représentation.
9. [Modèles pratiques](/fr/docs/standard/completion/practical-patterns/) applique le modèle à des programmes natifs.
10. [Garanties et limites](/fr/docs/standard/completion/guarantees-and-limitations/) aide à concevoir une API.

Les [références API](/fr/docs/reference/standard/types/completion/) donnent les contrats exacts des surcharges. L'ancienne URL [Completion et annulation](/fr/docs/standard/completion-cancellation/) reste accessible.
