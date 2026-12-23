# Erreurs

[`vix::Error`](/docs/reference/standard/types/error/) représente un échec opérationnel. Elle possède une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) pour les décisions du programme, et éventuellement un texte, un contexte et une cause pour l’expliquer. Une erreur n’est pas une valeur de succès ; placez-la dans un [`Result`](/docs/standard/results/) ou un [`Completion`](/docs/standard/completion/) lorsqu’une opération retourne une issue.

## Identité et présentation

Une identité possède un domaine non vide défini à la compilation et un code non nul. Comparez l’identité complète. Deux erreurs peuvent partager un message tout en signifiant autre chose ; les messages peuvent changer sans modifier leur signification programmatique. Une application ou une bibliothèque réutilisable peut définir son domaine et un ensemble de codes documentés. Vix 3.0.2 ne fournit aucun service global de réservation des domaines. Voir la [définition des identités](/docs/standard/errors/identities/).

Une `Error` peut ne pas avoir de message. Elle possède les chaînes de son message et de son contexte. [`message()`](/docs/reference/standard/types/error/#message) retourne une `std::string_view` empruntée ; [`contexts()`](/docs/reference/standard/types/error/#contexts) retourne une vue empruntée ; [`cause()`](/docs/reference/standard/types/error/#cause) retourne un pointeur emprunté éventuellement nul. Conservez l’erreur vivante et inchangée tant que vous utilisez ces vues.

Utilisez le [contexte et les causes](/docs/standard/errors/context-and-causes/) pour transmettre une erreur entre couches logicielles. L’enrichissement peut allouer. Un épuisement des allocations contrôlées par Vix pendant les opérations de diagnostic termine le programme plutôt que de retourner une erreur partielle. Les copies conservent l’identité, le message, le contexte et une cause immuable partagée. Les lectures constantes concurrentes d’une erreur immuable sont sûres ; modifier ou déplacer le même objet en concurrence exige une synchronisation.

## Choisir le canal d’échec

| Mécanisme | Signification |
| --- | --- |
| `Error` | Description et identité d’un échec opérationnel. |
| `Result` en échec | Issue succès ou échec retournée, contenant une `Error`. |
| Exception C++ | Échec signalé par le mécanisme d’exceptions du langage. Vix ne traduit pas automatiquement les exceptions arbitraires. |
| Violation de contrat | Usage incorrect d’une API, comme la lecture du mauvais état de `Result` ; peut terminer le programme. |
| État de sortie du processus | Ce que le processus signale à son parent ou au shell. |
| [Diagnostic du Toolchain](/docs/diagnostics/) | Message de construction ou d’exécution des outils Vix. |

Ces canaux peuvent être reliés par une politique applicative, mais ne sont pas interchangeables. Par exemple, une CLI peut examiner une identité d’erreur puis choisir un état de sortie ; l’identité n’est pas cet état. La [référence API](/docs/reference/standard/types/error/) donne les constructeurs et accesseurs exacts.
