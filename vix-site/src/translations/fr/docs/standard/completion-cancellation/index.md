# Achèvement et annulation

Cette route reste disponible pour les liens existants. L’[Achèvement](/docs/standard/completion/) décrit une issue finale ; l’[Annulation](/docs/standard/cancellation/) décrit une demande que le travail peut observer.

## Annulation coopérative

Une [source et un jeton](/docs/standard/cancellation/) partagent l’état de la demande. Cette demande ne détermine pas à elle seule si le [Completion](/docs/standard/completion/) final est annulé.

## Durée de vie et concurrence des rappels

Les [enregistrements de rappels](/docs/standard/cancellation/callbacks/) contrôlent la notification et exigent de l’attention lorsque l’annulation et la destruction se produisent en concurrence. La [référence CancellationRegistration](/docs/reference/standard/types/cancellationregistration/) donne les membres exacts.
