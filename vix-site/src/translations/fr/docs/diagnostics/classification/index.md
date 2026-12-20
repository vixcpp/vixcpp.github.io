# Classification des diagnostics

Vix.cpp distingue l’**observation** de l’**identité** qui lui est attribuée. L’observation peut provenir d’un analyseur de manifeste, d’une opération sur un paquet, d’un compilateur ou éditeur de liens externe, d’un processus enfant ou d’un rapport corroboré d’un outil de détection. Une identité du catalogue nomme uniquement la situation étayée par ces éléments. Le catalogue de la CLI examiné contient 38 identités provisoires ; il n’attribue pas un nouveau numéro à chaque erreur externe possible.

Le moteur de présentation reçoit un constat structuré comprenant une origine, une catégorie, un message propre à l’occurrence, d’éventuels emplacements dans la source, des notes, une aide et des références aux éléments probants. Il recherche l’identité dans le catalogue de cette catégorie. Si elle est inconnue ou appartient à une autre catégorie, il utilise l’identité générique de la catégorie. Ce repli conserve le constat réel sans prétendre à une cause plus précise. La [présentation](/docs/diagnostics/presentation/) explique quelles parties apparaissent dans les sorties normale et détaillée.

## Observations du compilateur et de l’éditeur de liens

L’analyseur GCC/Clang conserve les constats principaux, les positions dans la source et les notes associées du compilateur. Le contexte d’instanciation d’un modèle peut distinguer deux avertissements au même emplacement principal ; ils restent alors distincts. Une expression connue du compilateur et son contexte peuvent sélectionner une identité `C` précise, comme [C1001](/docs/diagnostics/C1001/) pour un en-tête signalé comme introuvable ou [C5001](/docs/diagnostics/C5001/) pour un avertissement de définition inutilisée. Si l’expression n’est pas reconnue, [C0000](/docs/diagnostics/C0000/) conserve le message du compilateur. Il s’agit de règles de reconnaissance fondées sur les éléments du compilateur, et non d’une preuve sémantique de l’intention du programmeur.

Les messages de l’éditeur de liens sont traités séparément. Une référence non définie établie par les éléments disponibles peut produire [L1001](/docs/diagnostics/L1001/) ; elle ne prouve pas quelle bibliothèque le développeur comptait lier. Une sortie non reconnue de l’éditeur de liens reste [L0000](/docs/diagnostics/L0000/). Le pilote du compilateur peut signaler un échec final de l’édition de liens après les lignes utiles de l’éditeur de liens : le diagnostic conserve ces lignes antérieures lorsqu’elles sont disponibles. Le format des compilateurs et éditeurs de liens externes varie selon la version et la plateforme ; les expressions actuellement reconnues ne couvrent pas tous les diagnostics C++ possibles.

## Observations des projets natifs, paquets et du Registre

L’adaptateur de manifestes natifs transforme les problèmes de l’analyseur en diagnostics `M`. Une véritable erreur de syntaxe TOML peut sélectionner [M1001](/docs/diagnostics/M1001/) ; une erreur de relation entre champs peut rester [M0000](/docs/diagnostics/M0000/) avec sa note sur le champ. Les adaptateurs de paquets transportent l’identité du paquet, le Registre, le point de terminaison, la cause de transport sous-jacente et la raison authentifiée liée au cycle de vie, lorsque les éléments disponibles les fournissent. [P0000](/docs/diagnostics/P0000/) couvre plusieurs échecs distincts : lisez son message et ses notes avant de modifier une exigence. Un échec réseau ne prouve pas l’absence d’un paquet. Un contenu en cache ou une commande hors ligne ne peut pas lever une révocation authentifiée.

La catégorie `G` concerne l’acquisition et l’acheminement vers le Registre, tandis que `T` concerne la découverte de la chaîne d’outils. `B` peut englober un échec de construction native ou un échec pris en charge d’une construction CMake externe. Dans un projet natif, [B1001](/docs/diagnostics/B1001/) ne signifie pas que Vix exige `CMakeLists.txt` ; cette identité concerne un chemin CMake externe ou de compatibilité. La validation des arguments utilise `A` et s’exécute avant une opération lorsqu’une option est invalide.

## Observations à l’exécution

Un code de sortie ou un signal de processus constitue une observation, pas un diagnostic de sûreté mémoire. Un SIGSEGV sans cause corroborée peut sélectionner [R4002](/docs/diagnostics/R4002/), tandis que [R1001](/docs/diagnostics/R1001/) exige un rapport corroboré d’accès par pointeur nul. Des identités plus précises d’AddressSanitizer, d’UndefinedBehaviorSanitizer et de ThreadSanitizer ne sont attribuées que lorsqu’une invocation contrôlée a produit le rapport requis et que le texte du constat reconnu étaye cette classification. Les autres rapports restent [R0000](/docs/diagnostics/R0000/) ou une sortie brute conservée.

Les coordonnées de la source dans un rapport d’outil de détection sont des observations rapportées ; Vix ne parcourt pas la source pour inventer une coordonnée manquante. Les emplacements associés à l’allocation, à la libération, aux accès incompatibles ou à l’ordre des verrous sont conservés lorsqu’ils sont présents. La disponibilité de TSan dépend de l’hôte. Une instrumentation combinée peut produire une sortie UBSan brute authentique sans le transport de rapport requis pour une identité Vix précise. Un processus enfant doté des mêmes privilèges peut falsifier les artefacts du rapport ; cette frontière de confiance n’est pas un bac à sable pour processus hostiles.

## Exemple

Lorsque `vix build` s’exécute dans un répertoire vide, la CLI installée signale [`R0000`](/docs/diagnostics/R0000/) avec un message indiquant qu’aucun projet natif ou CMake externe n’a été découvert. Le code appartient à une catégorie de repli d’exécution dans ce chemin de commande, mais aucun programme utilisateur n’a été exécuté. Le message et le contexte de la commande établissent la situation réelle. C’est pourquoi le seul préfixe de catégorie ne constitue pas un diagnostic.

## Utiliser un code de manière responsable

Lisez le message complet, l’extrait de source s’il existe, les notes et la sortie d’origine de l’outil externe avant d’agir. `--verbose` peut révéler l’origine et le contexte technique conservé. Un code générique est souvent le résultat correct lorsque les éléments sont incomplets. Les identités provisoires du catalogue ne doivent pas être réutilisées pour des significations sans rapport, mais cette documentation ne déclare pas leur numérotation définitive.

## Code source

- [Catalog.hpp : identités de diagnostic](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp)
- [IssueAdapters.cpp : adaptateurs de problèmes natifs](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp)
- [SanitizerDiagnostic.cpp : classification des rapports des outils de détection](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp)

## Documentation associée

- [Présentation des diagnostics](/docs/diagnostics/presentation/)
- [Index des diagnostics](/docs/diagnostics/)
- [`vix build`](/docs/toolchain/commands/build/)
