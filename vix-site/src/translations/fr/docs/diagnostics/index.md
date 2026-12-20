# Diagnostics

La CLI Vix associe une catégorie et une identité du catalogue à un constat lorsque les éléments disponibles étayent cette classification. Le code ne remplace ni le message propre à l’occurrence, ni les notes du compilateur, ni l’emplacement dans la source, ni l’erreur sous-jacente, ni le statut du processus. Une identité générique conserve le constat lorsque sa cause précise ne peut être établie.

Ces 38 codes attribués correspondent au catalogue de la CLI examiné à la révision source `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. Les attributions restent provisoires dans l’attente de la revue du responsable du catalogue ; leurs significations actuelles ne doivent pas être réutilisées pour des situations sans rapport. Les valeurs `vix::ErrorIdentity` de Standard et des domaines sont distinctes de ces diagnostics de la chaîne d’outils.

## Lire un diagnostic

Par exemple, [`C1001`](/docs/diagnostics/C1001/) désigne un message du compilateur indiquant qu’un en-tête inclus n’a pas pu être ouvert. Le message nomme l’en-tête ; le code seul ne permet pas de savoir si la cause est une faute de frappe, un chemin d’inclusion ou une dépendance manquante. [`C0000`](/docs/diagnostics/C0000/) conserve un constat du compilateur dont les éléments ne satisfont pas un classificateur plus précis. Un signal de processus seul ne peut pas établir un accès par pointeur nul, et un échec de transport vers le Registre ne prouve pas l’absence d’un paquet.

Consultez la [classification et les éléments probants](/docs/diagnostics/classification/) pour comprendre le choix des identités, et la [présentation](/docs/diagnostics/presentation/) pour les sorties normale et détaillée. Conservez le message et les notes complets lorsque vous signalez un échec inconnu.

## Trouver un diagnostic

### Arguments

- [A0000 : diagnostic d’argument de la CLI](/docs/diagnostics/A0000/)

### Construction

- [B0000 : diagnostic de construction](/docs/diagnostics/B0000/)
- [B1001 : `CMakeLists.txt` manquant](/docs/diagnostics/B1001/)

### Compilateur

- [C0000 : diagnostic du compilateur](/docs/diagnostics/C0000/)
- [C1001 : en-tête introuvable](/docs/diagnostics/C1001/)
- [C1002 : nom non déclaré](/docs/diagnostics/C1002/)
- [C2001 : erreur de syntaxe du compilateur](/docs/diagnostics/C2001/)
- [C2002 : types incompatibles](/docs/diagnostics/C2002/)
- [C3001 : aucune surcharge correspondante](/docs/diagnostics/C3001/)
- [C4001 : type d’argument de modèle incompatible](/docs/diagnostics/C4001/)
- [C4002 : `typename` dépendant manquant](/docs/diagnostics/C4002/)
- [C4003 : candidat de modèle rejeté par substitution](/docs/diagnostics/C4003/)
- [C4004 : type de membre dépendant instancié invalide](/docs/diagnostics/C4004/)
- [C5001 : avertissement de définition inutilisée](/docs/diagnostics/C5001/)

### Acquisition et Registre

- [G0000 : diagnostic d’acquisition](/docs/diagnostics/G0000/)
- [G1001 : configuration d’acheminement vers le Registre invalide](/docs/diagnostics/G1001/)

### Éditeur de liens

- [L0000 : diagnostic de l’éditeur de liens](/docs/diagnostics/L0000/)
- [L1001 : symbole non résolu](/docs/diagnostics/L1001/)
- [L2001 : symbole dupliqué](/docs/diagnostics/L2001/)

### Manifeste

- [M0000 : diagnostic de manifeste](/docs/diagnostics/M0000/)
- [M1001 : syntaxe TOML incorrecte](/docs/diagnostics/M1001/)
- [M1002 : manifeste manquant](/docs/diagnostics/M1002/)

### Paquets

- [P0000 : diagnostic de paquet](/docs/diagnostics/P0000/)
- [P1001 : verrouillage du paquet manquant](/docs/diagnostics/P1001/)
- [P1002 : contenu du paquet indisponible hors ligne](/docs/diagnostics/P1002/)

### Exécution et outils de détection

- [R0000 : diagnostic d’exécution](/docs/diagnostics/R0000/)
- [R1001 : accès par pointeur nul](/docs/diagnostics/R1001/)
- [R1002 : dépassement de tampon sur le tas](/docs/diagnostics/R1002/)
- [R1004 : utilisation de mémoire libérée sur le tas](/docs/diagnostics/R1004/)
- [R2001 : dépassement d’entier signé](/docs/diagnostics/R2001/)
- [R2002 : division par zéro](/docs/diagnostics/R2002/)
- [R3001 : course aux données](/docs/diagnostics/R3001/)
- [R3002 : déverrouillage d’un mutex sans en être propriétaire](/docs/diagnostics/R3002/)
- [R3003 : inversion de l’ordre des verrous](/docs/diagnostics/R3003/)
- [R4001 : programme interrompu par un signal d’abandon](/docs/diagnostics/R4001/)
- [R4002 : défaut de segmentation](/docs/diagnostics/R4002/)

### Chaîne d’outils

- [T0000 : diagnostic de la chaîne d’outils](/docs/diagnostics/T0000/)
- [T1001 : compilateur indisponible](/docs/diagnostics/T1001/)

## Code source

- [Catalog.hpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp) déclare les identités, les catégories et les éléments requis.
- [IssueAdapters.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp) transforme les problèmes de manifestes natifs, de paquets et de Registre en constats de diagnostic.

## Documentation associée

- [Classification des diagnostics](/docs/diagnostics/classification/)
- [Présentation des diagnostics](/docs/diagnostics/presentation/)
- [Présentation de la chaîne d’outils](/docs/toolchain/)
