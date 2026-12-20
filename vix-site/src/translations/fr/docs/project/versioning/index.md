# Numérotation des versions

Les versions du logiciel Vix suivent `MAJOR.MINOR.PATCH`, par exemple `3.0.0`, `3.0.1`, `3.1.0` et `4.0.0`. Le numéro décrit la portée prévue des changements. Il ne prouve ni qu’une version soit exempte de défauts, ni qu’un binaire existant puisse charger une bibliothèque plus récente.

<p class="technical-scroll-hint">Faites défiler le tableau horizontalement pour voir toutes les colonnes.</p>

| Partie | Changement prévu | Revue requise |
| --- | --- | --- |
| Majeure | Peut modifier volontairement les interfaces publiques ou la sémantique d’une manière qui oblige à changer les applications. | Identifier les contrats concernés, les étapes de migration et la qualification avant publication. |
| Mineure | Ajoute des capacités ou des améliorations compatibles dans la version majeure actuelle. | Examiner chaque [dimension de compatibilité](/docs/project/compatibility/) ; décrire les exceptions et les besoins de migration. |
| Correctif | Corrige le comportement ou apporte des améliorations de maintenance compatibles, notamment à la fiabilité, la sécurité, l’outillage et la documentation. | Expliquer les corrections observables et leurs limites. Ne pas introduire silencieusement de nouvelles fonctions publiques incompatibles sans rapport. |

Un correctif peut changer le comportement lorsque celui de la version antérieure violait un contrat documenté. Par exemple, [Vix 3.0.1](/releases/v3.0.1/) refuse une copie de remplacement sur le même objet que Vix 3.0.0 pouvait exécuter dangereusement. Le relevé de version et l’[historique de l’API](/docs/reference/files/functions/copy_file/#version-history) précisent la condition. Cette correction ne promet pas une compatibilité comportementale ou binaire universelle.

Les identifiants de préversion désignent un logiciel destiné à l’évaluation avant une publication stable. Une version Alpha peut changer sensiblement. Les versions Beta et Release Candidate prévoient des changements progressivement plus limités selon le [calendrier des versions](/releases/schedule/). Une préversion ne devient pas la dernière version stable simplement parce que son numéro est supérieur. Une version planifiée n’est pas une version publiée.

La **version de l’implémentation Vix** identifie une distribution contenant une CLI, un Engine, Standard et des domaines particuliers. Une future **révision de Vix Standard** identifierait séparément les exigences normatives du modèle de programmation. Aucune version finale de Standard n’est déclarée ici. Plusieurs versions de l’implémentation pourraient se conformer à la même révision de Standard, mais cette conformité doit être établie par la spécification applicable et des éléments probants.

Consultez la [maintenance](/docs/project/maintenance/) pour les séries maintenues et l’[historique des versions](/releases/) pour les versions effectivement publiées. Un ancien correctif reste une publication historique lorsqu’un nouveau paraît.
