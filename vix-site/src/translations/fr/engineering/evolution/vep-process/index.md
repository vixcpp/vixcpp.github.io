# Propositions d’évolution de Vix

Une **proposition d’évolution de Vix** (VEP) consigne une décision sur des sémantiques publiques auxquelles les développeurs ou les implémentations conformes peuvent se fier. La recherche examine une question ; une VEP tranche une règle proposée ; une spécification énonce les exigences normatives applicables ; l’implémentation et la qualification établissent quand le logiciel fournit le comportement. Ces documents n’ont pas la même autorité.

Une VEP est normalement nécessaire pour modifier de façon significative la propriété des ressources, les règles d’emprunt et de durée de vie, l’annulation ou les échéances, l’achèvement des opérations, la sémantique des erreurs ou des défaillances, le comportement entre domaines, les capacités des fournisseurs, la conformité et les profils Standard, les abstractions fondamentales ou les sémantiques publiques délibérément incompatibles. Les signalements ordinaires de défauts, les corrections compatibles, les demandes de fonctionnalités et les remaniements internes n’en exigent pas, sauf s’ils révèlent une décision fondamentale sur un contrat.

## De l’observation à la publication

1. Signalez le problème observé ou discutez d’une idée. Indiquez le comportement actuel et le périmètre concerné.
2. Étudiez le problème et les solutions possibles. Un prototype peut apporter des éléments, mais n’établit pas de contrat public.
3. Rédigez un brouillon à partir du [modèle de référence](https://github.com/vixcpp/vix/blob/main/veps/TEMPLATE.md). Attribuez le prochain identifiant permanent `VEP-NNNN` dans l’[index du dépôt source](https://github.com/vixcpp/vix/blob/main/veps/index.json) lorsque le brouillon rejoint le dépôt. `VEP-0001` et `VEP-0002` illustrent le format ; aucun de ces numéros ne désigne une proposition publiée tant qu’il n’apparaît pas dans l’index.
4. Ouvrez une [discussion publique dans Ideas](https://github.com/vixcpp/vix/discussions/categories/ideas) et reliez-la à la proposition. Quand le problème, les solutions et les effets sur la compatibilité sont prêts, passez-la à l’état Under Review.
5. Consignez les objections, les révisions et la décision du responsable. L’acceptation approuve une orientation sémantique, pas une implémentation achevée.
6. Le cas échéant, intégrez les sémantiques acceptées dans une révision Standard publiée séparément. Implémentez-les, ajoutez les tests de conformité, qualifiez les plateformes applicables et indiquez la première version stable qui les fournit.

L’[index public des propositions](/engineering/evolution/proposals/) présente les dossiers numérotés et leurs états. Le dépôt source Vix contient les fichiers et l’index de référence ; l’index du site est un instantané validé de ces dossiers, pas une autre autorité de décision.

## États des propositions

| État | Signification |
| --- | --- |
| Draft | Le problème et la conception sont en cours d’élaboration. Aucune décision n’est impliquée. |
| Under Review | La proposition est prête pour une revue sémantique publique et une décision du responsable. |
| Accepted | L’orientation sémantique a été approuvée. La spécification, l’implémentation et la qualification peuvent rester à faire. |
| Rejected | L’orientation a été examinée puis écartée ; la justification reste publique. |
| Withdrawn | L’auteur ou le responsable a clos la proposition sans adoption. |
| Superseded | Une proposition numérotée ultérieure remplace ce dossier ; la spécification applicable détermine la règle actuelle. |

L’avancement de l’implémentation est suivi séparément avec les états Not started, In progress, Implemented, Qualified ou Released. La fusion d’une implémentation ne change pas à elle seule l’état de décision d’une VEP. Un brouillon n’est pas une spécification normative, et une VEP acceptée n’est pas automatiquement une fonctionnalité publique stable.

## Revue et décision

Toute personne peut proposer une VEP. Le responsable principal décide après examen de la proposition, des éléments techniques, des solutions possibles et de la discussion publique. Les réactions ou les votes ne tranchent pas les sémantiques. Une proposition ordinaire arrivée à maturité bénéficie normalement d’environ **14 jours** de revue publique ; un changement sémantique majeur ou touchant la compatibilité, d’environ **28 jours**. Ce sont des objectifs de revue, pas des délais imposés pour décider. Une révision substantielle relance ou prolonge la revue et consigne la nouvelle date.

La proposition conserve les objections, les solutions envisagées, la justification et la date de la décision. Les propositions rejetées ou retirées restent indexées ; les identifiants attribués ne sont jamais réutilisés. Une proposition remplacée renvoie vers sa successeure. La [politique de compatibilité](/docs/project/compatibility/) définit les dimensions qu’une proposition doit évaluer. La [page de planification des versions](/releases/schedule/) consigne les plans annoncés sans promettre la livraison d’une VEP acceptée ; les [pages des versions](/releases/) indiquent les publications effectives. Les détails de vulnérabilités privées relèvent de la [procédure de signalement de sécurité](https://github.com/vixcpp/vix/blob/main/SECURITY.md), pas d’une discussion publique sur une VEP.
