# Politique de compatibilité

La compatibilité comporte plusieurs dimensions. La revue d’une version doit nommer la dimension concernée, l’ancienne version, la nouvelle version et la configuration testée. Le seul mot « compatible » ne suffit pas à déterminer si une application peut être mise à niveau.

<p class="technical-scroll-hint">Faites défiler le tableau horizontalement pour voir toutes les colonnes.</p>

| Dimension | Ce que la revue doit vérifier | Limite |
| --- | --- | --- |
| Code source | Les utilisations C++ existantes et documentées compilent avec le nouveau SDK. | La compilation n’établit pas un résultat identique à l’exécution. |
| API | Les déclarations publiques et les contrats documentés restent disponibles ou disposent d’un remplacement documenté. | Les en-têtes privés et les comportements accidentels ne sont pas des engagements d’API publique. |
| Comportement | Les programmes qui dépendent de résultats documentés les conservent, sauf corrections ou changements annoncés. | Corriger un défaut peut conduire à refuser une requête dangereuse ; les notes de version doivent expliquer cette différence. |
| Binaires et ABI | Déterminer si des objets déjà construits peuvent être liés et exécutés avec des bibliothèques Vix modifiées, pour un hôte, un compilateur, une bibliothèque standard et une configuration de construction nommés. | Vix ne promet pas une stabilité ABI universelle. Reconstruisez avec le SDK correspondant, sauf si une version qualifie explicitement une autre combinaison. |
| Chaîne d’outils | Commandes, options, manifestes, fichiers de verrouillage, résolution des paquets et sorties de construction utilisés par les scripts et projets. | Les chemins internes du cache et la prose des diagnostics ne sont pas des interfaces stables, sauf indication contraire dans la documentation. |
| SDK | Composants hôtes, bibliothèques installées, SDK cibles inclus et chaînes d’outils externes nécessaires. | La présence d’un SDK cible ne rend pas l’archive de son hôte exécutable sur cette cible. |
| Plateforme | Versions du système d’exploitation, architecture, compilateur, environnement d’exécution natif et environnement cible. | Un résultat CI sur un exécuteur ne qualifie pas toutes les versions de cette plateforme. |
| Protocole du Registre | Manifestes de paquets, métadonnées signées, autorités de confiance et interprétation côté client et serveur. | Un changement de protocole ou de confiance nécessite sa propre revue de migration et d’interopérabilité ; un changement de l’interface du site est différent. |
| Conformité à Standard | La révision normative publiée à laquelle l’implémentation satisfait. | La révision de Standard est indépendante de la version de l’implémentation ; cette politique n’en finalise aucune. |

Dans une même série majeure, une version mineure vise à préserver les contrats publics documentés tout en ajoutant des capacités compatibles. Un correctif vise à préserver ces contrats tout en corrigeant les défauts établis. Une version majeure peut nécessiter une migration. Ces intentions sont évaluées dimension par dimension ; elles ne signifient pas que des binaires ou plateformes non testés sont compatibles.

Une capacité [prise en charge](/docs/statuses/#supported) possède un contrat produit défini. Les contrats des capacités [expérimentales](/docs/statuses/#experimental) peuvent évoluer ; la commande automatique [`vix upgrade`](/docs/toolchain/commands/upgrade/) en est un exemple. [Testé](/docs/statuses/#tested) décrit des éléments précis, pas une promesse universelle de prise en charge. [Non vérifié](/docs/statuses/#not-verified) est différent de [non pris en charge](/docs/statuses/#unsupported).

## Examiner une version

Avant de déclarer une version compatible, la personne responsable de la revue consigne les interfaces publiques modifiées, supprimées ou obsolètes ; les changements de comportement observables ; les exigences relatives aux compilateurs et hôtes ; les changements de SDK cibles ; les limites de l’ABI native ; les changements de la chaîne d’outils et du protocole du Registre ; les mesures de migration ; les problèmes non résolus ; les [historiques des API](/docs/reference/) et les [décisions VEP](/engineering/evolution/vep-process/) pertinents. Les responsables utilisent un modèle de revue conservé avec le code source du site. Les affirmations doivent citer le code source, des tests de régression ciblés et la qualification applicable des distributions. La réussite de la seule compilation n’établit ni la compatibilité comportementale ni la compatibilité ABI.

Le résultat de la revue figure dans la [page permanente de la version](/releases/) et les références concernées. Une VEP peut fixer la sémantique fondamentale, mais son acceptation est distincte de l’implémentation et de la qualification d’une version. Consultez la [numérotation des versions](/docs/project/versioning/) et la [maintenance](/docs/project/maintenance/) pour les autres limites de cette politique.
