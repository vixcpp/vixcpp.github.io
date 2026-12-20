# Mesurer le temps entre une modification et un résultat vérifiable

Un développeur ne vit pas la compilation comme un unique processus de compilation. L’intervalle utile commence après une modification du code source et se termine lorsque le programme suivant s’exécute ou qu’un diagnostic significatif apparaît. La découverte du projet, la résolution des paquets, la sélection du contexte, la vérification du cache, le démarrage du compilateur, l’édition de liens, le lancement du processus et le rendu des diagnostics peuvent tous entrer dans cet intervalle. Optimiser une étape sans mesurer l’ensemble peut améliorer un test de performance local sans changer le flux de travail.

Les charges de travail pertinentes diffèrent :

| Charge de travail | Ce qu’elle révèle |
| --- | --- |
| Première exécution d’un fichier source | Préparation, compilation, édition de liens et exécution. |
| Exécution depuis le cache d’un source inchangé | Validation de l’empreinte, recherche de l’artefact et coût du lancement. |
| Projet natif sans changement | Validation du graphe et coût d’une construction sans opération. |
| Une unité de traduction modifiée | Suivi des dépendances, compilation concernée et nouvelle édition de liens. |
| Construction produisant un diagnostic | Coût et fidélité de la collecte et de la présentation des échecs. |

Ces cas ne doivent pas être réduits à un seul « temps de construction ». Un cache froid comprend du travail qu’un cache chaud peut éviter. Une construction sans opération doit tout de même effectuer assez de vérifications pour savoir qu’elle n’a rien à faire. Les modes avec assainisseurs modifient le code généré et peuvent nécessiter un état de contexte distinct.

## Un résultat incrémental est une affirmation de correction

Réutiliser un fichier objet revient à affirmer que toutes ses entrées pertinentes restent compatibles. Le source et les en-têtes inclus sont des entrées évidentes. L’identité du compilateur, les options, le SDK, le graphe de paquets, l’ABI cible et l’instrumentation des diagnostics peuvent aussi changer le résultat. Un cache plus rapide qui manque l’un de ces changements n’est pas une optimisation : il produit une construction périmée. C’est pourquoi la [propriété du contexte de construction](/engineering/decisions/build-state/) et le [moteur de construction natif](/engineering/evolution/native-build-engine/) concernent aussi les performances.

Aucune mesure historique n’établit la latence de la version actuelle sans une nouvelle exécution reproductible dans des conditions correspondantes. La page publique des [mesures de performance](/engineering/benchmarks/) explique les éléments requis avant de présenter un résultat comparatif. Pour l’instant, le résultat de cette étude est un périmètre de mesure : évaluer le trajet complet entre la modification et le résultat vérifiable, indiquer l’état du cache et la charge de travail, et conserver les contrôles de correction dans le trajet mesuré. Le [guide actuel de la chaîne d’outils](/docs/toolchain/) décrit les flux de travail pris en charge sans promettre une latence fixe.
