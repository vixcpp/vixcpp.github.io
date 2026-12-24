# Résultats et erreurs

Les résultats décrivent l'issue d'une opération ; les erreurs expliquent pourquoi elle a échoué. Commencez par le guide qui répond à votre besoin :

## Retourner et examiner un résultat

Les [Résultats](/docs/standard/results/) aident à concevoir des fonctions qui retournent une valeur ou un échec récupérable. Les [résultats sans valeur](/docs/standard/results/result-void/) couvrent `Result<void>` ; la [propriété](/docs/standard/results/ownership/) explique l'emprunt et la consommation.

## Identités et contexte des erreurs

Les [Erreurs](/docs/standard/errors/) présentent les domaines, les codes et les identités définies par une application. Le [contexte et les causes](/docs/standard/errors/context-and-causes/) expliquent les informations diagnostiques entre couches.

## Distinguer les canaux d’échec

La [propagation](/docs/standard/results/error-propagation/) montre comment traiter ou transmettre une erreur. Les [violations de contrat](/docs/standard/results/contract-violations/) distinguent un accès invalide d'un échec opérationnel. Les déclarations exactes figurent dans les références de [`Result<T>`](/docs/reference/standard/types/result/), [`Result<void>`](/docs/reference/standard/types/result-void/) et d'[Error](/docs/reference/standard/types/error/).
