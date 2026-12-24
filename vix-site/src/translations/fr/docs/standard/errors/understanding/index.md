## Comprendre les erreurs {#understanding}

Un message seul ne permet pas d'identifier fiablement un échec. Il peut être traduit, reformulé ou complété par un chemin. Deux échecs indépendants peuvent même afficher « indisponible ». Analyser ce texte dans le programme crée une dépendance à la formulation, pas à la signification.

Vix sépare quatre questions :

| Question | Partie de `Error` | Exemple |
| --- | --- | --- |
| Quelle sorte d'échec ? | [`identity()`](/docs/reference/standard/types/error/#identity) | `example.config`, code `1` |
| Quelle explication ? | [`message()`](/docs/reference/standard/types/error/#message) | `invalid configuration` |
| Dans quelles circonstances ? | [`contexts()`](/docs/reference/standard/types/error/#contexts) | `field=threads` |
| Quel échec sous-jacent ? | [`cause()`](/docs/reference/standard/types/error/#cause) | Une erreur d'accès au fichier |

```text
Error
├── ErrorIdentity { domaine, code } ← décision du programme
├── message                       ← explication humaine
├── Context[]                     ← circonstances
└── cause? → Error                ← raison sous-jacente
```

L'identité existe même sans message. Le contexte ne la modifie pas. Une nouvelle erreur de niveau supérieur peut, à l'inverse, utiliser sa propre identité et conserver l'ancienne comme cause. L'appelant traite ainsi l'échec public tout en pouvant examiner sa raison sous-jacente.

Pour une construction minimale, poursuivez avec [créer des erreurs](/docs/standard/errors/#creating). Pour les règles de comparaison, consultez [les identités](/docs/standard/errors/#identities).
