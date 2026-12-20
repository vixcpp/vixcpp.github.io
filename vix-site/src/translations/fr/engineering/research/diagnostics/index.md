# Transformer la sortie des outils en diagnostic utile

Un compilateur signale l’échec d’une construction par un code de sortie et des octets écrits dans les flux de sortie. Le développeur a besoin de davantage : l’emplacement dans le code source, la condition, l’outil responsable et une raison de faire confiance à cette interprétation. Traiter chaque ligne de stderr comme une erreur Vix serait facile à implémenter et souvent incorrect. Un avertissement peut apparaître sur stderr pendant une construction réussie ; un compilateur inconnu peut formuler différemment un échec familier ; un éditeur de liens peut signaler un symbole sans indiquer de ligne source.

L’architecture des diagnostics de Vix sépare quatre couches :

```text
Tool invocation and outcome
    → captured stdout and stderr
    → interpreted findings with evidence
    → human-readable presentation
```

Un interpréteur peut ajouter un constat structuré lorsque les éléments le justifient. La sortie originale de l’outil conserve son intérêt quand aucune règle ne convient ou quand une règle est incertaine. Ainsi, la couche de présentation ne devient pas la seule trace de ce que le compilateur a réellement dit.

## Une identité exige des éléments probants

Une identité de diagnostic doit désigner une condition définie, pas une supposition fondée sur une sous-chaîne trop générale. Par exemple, « undefined reference » provenant d’un éditeur de liens pris en charge peut justifier une catégorie d’édition de liens ; une mention arbitraire des mêmes mots dans la sortie d’un autre outil ne le justifie pas. Le [catalogue de diagnostics](/docs/diagnostics/) de référence répertorie les identités prises en charge. Les règles d’interprétation, variantes linguistiques et auxiliaires d’affichage peuvent être plus nombreux que les identités publiques : compter les règles ne revient pas à compter les codes de diagnostic.

L’emplacement pose le même problème. Un fichier et une ligne fournis par le compilateur constituent des éléments directs. Une ligne déduite d’un journal de construction ou reconstruite après la lecture d’un fichier source potentiellement modifié représente une observation différente. Conserver la provenance permet d’éviter d’afficher un emplacement apparemment précis mais non étayé. Cela laisse aussi le message brut du compilateur accessible lorsque le constat structuré ne peut pas en représenter tous les détails.

Le code de sortie, le signal de terminaison, stdout, stderr et les constats interprétés doivent rester conceptuellement distincts. Un processus peut échouer sans diagnostic reconnaissable ; un compilateur peut émettre des avertissements et terminer avec succès. Si les flux sont fusionnés avant leur capture, leur attribution d’origine peut être irrécupérable. La [représentation Diagnostic](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Diagnostic.hpp) actuelle montre le côté structuré de cette conception, tandis que le [guide des diagnostics de la chaîne d’outils](/docs/diagnostics/) décrit ce sur quoi les utilisateurs peuvent compter.

## Une interprétation délibérément incomplète

Les familles de compilateurs, leurs versions, les langues de sortie et les moteurs de construction diffèrent. Un analyseur qui reconnaît une forme de message ne peut pas promettre de classer tous les échecs équivalents. Un échec dépourvu d’identité structurée reste un échec ; les éléments bruts et le résultat du processus doivent rester consultables. Inversement, une identité de diagnostic Vix ne remplace pas l’explication détaillée d’un compilateur lorsque celle-ci apporte un contexte important.

Cette conception préfère une incertitude honnête à une certitude fabriquée. Elle permet aussi à la présentation d’évoluer indépendamment de la collecte et de la classification. Le travail restant consiste à lier chaque interpréteur à des sorties d’outils vérifiées et à tester les combinaisons réelles de compilateurs et de plateformes que Vix affirme prendre en charge.
