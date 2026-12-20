# Séparer les outils hôtes des SDK cibles

La compilation croisée met en jeu deux machines. L’**hôte** exécute Vix et le compilateur. La **cible** est l’environnement où le programme obtenu doit s’exécuter. Une distribution hôte et un SDK cible répondent donc à des besoins différents, même lorsqu’ils sont livrés dans la même archive.

Une archive hôte doit contenir l’exécutable et les ressources nécessaires sur cet hôte. Un SDK cible fournit les en-têtes, bibliothèques et métadonnées de la cible choisie. Il ne fournit pas de CLI hôte et n’inclut pas nécessairement le compilateur cible. Une compilation croisée réussie prouve qu’une chaîne d’outils donnée a produit un artefact ; elle ne prouve pas que cet artefact s’exécute correctement sur un appareil.

## Identité et vérification des artefacts

L’étiquette de version ne suffit pas à identifier un artefact de publication. La plateforme, l’architecture, le composant, l’empreinte de l’archive et les métadonnées signées comptent aussi. Un client peut comparer les octets téléchargés à une empreinte publiée et vérifier une signature s’il fait déjà confiance à la clé de signature. Cela établit un lien entre ces octets et les métadonnées de la version. Cela ne certifie pas le comportement à l’exécution sur toutes les machines de même architecture.

Le [rapport sur la version 3.0.0](/engineering/reports/vix-3-0-0-qualification/) montre pourquoi la séquence de publication compte : la distribution corrigée a remplacé une publication antérieure plus limitée sous le même numéro de version. Le numéro seul ne permettait pas de distinguer les deux ensembles d’artefacts. Le catalogue actuel des [téléchargements](/downloads/) et le [guide de vérification](/docs/installation/verification/) fournissent la liste active des artefacts et la procédure d’installation.

La qualification d’une version doit aussi distinguer l’extraction sur l’hôte, le déplacement de l’installation, la compilation croisée pour une cible et l’exécution sur cette cible. Une archive hôte contrôlée peut encore rencontrer une dépendance d’exécution absente sur une autre machine. Un SDK cible capable de compiler un programme peut ne pas avoir été validé sur appareil. Le [processus de qualification des versions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/.github/workflows/release-qualification.yml) montre les contrôles automatisés à cette révision du code source.
