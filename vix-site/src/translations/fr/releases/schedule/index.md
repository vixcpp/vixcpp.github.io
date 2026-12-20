# Planification et calendrier des versions

Les versions de Vix suivent des objectifs techniques définis, une revue et une qualification. Les dates n’apparaissent ici que lorsque les responsables les annoncent. Une date cible ne fait pas avancer une version d’une phase à l’autre et ne garantit pas sa publication.

## Version stable actuelle

<!-- CURRENT_STABLE_RELEASE -->

Consultez l’[historique des versions](/releases/) pour les versions précédentes ou les [téléchargements](/downloads/) pour les distributions signées actuelles.

## Quelles versions sont prévues ?

<!-- RELEASE_SCHEDULE -->

Seules les versions ayant un dossier de planification public et maintenu figurent ici. Une cible sans date approuvée est indiquée comme « Non annoncée ».

## Comment une version progresse-t-elle ?

| Phase | Signification |
| --- | --- |
| Prévue | Les responsables ont consigné une version et des objectifs proposés. La date est facultative. |
| En développement | Les travaux sélectionnés sont mis en œuvre et examinés. |
| Alpha | Une version de développement facultative est disponible pour recueillir des premiers avis. Les interfaces peuvent encore changer. |
| Gel des fonctionnalités | Le périmètre des nouvelles fonctionnalités est fermé, sauf exception approuvée par les responsables. Les travaux inachevés peuvent passer à une autre version. |
| Bêta | L’ensemble des fonctionnalités prévues est disponible pour des tests plus larges. |
| Version candidate | La version candidate est contrôlée pour détecter les régressions et vérifier l’empaquetage ainsi que l’intégrité de la publication. |
| Publiée | La version stable officielle signée est publique et ses artefacts ont été vérifiés. |
| Reportée | Une cible précédemment annoncée a changé. Le dossier de planification en explique la raison. |

Les versions Alpha, Bêta et candidates sont des préversions. Elles ne deviennent pas stables à l’arrivée d’une date. La section [Versions](/releases/) recense les publications et les [Téléchargements](/downloads/) identifient la dernière distribution stable.

## Qu’est-ce qui détermine le périmètre ?

Les responsables choisissent les objectifs techniques selon les priorités du projet, les dépendances, la compatibilité et les éléments disponibles. Une [proposition d’évolution de Vix](/engineering/evolution/vep-process/) peut consigner une décision technique sans promettre sa livraison dans une version ou à une date précise. Les travaux inachevés peuvent être reportés. Un échec de qualification peut retarder la publication.

L’intégration pendant le développement, la qualification de la version et la publication sont des événements distincts. Les responsables annoncent les changements importants des plans publics dans les [actualités](/news/) et mettent cette page à jour.

## Quand les versions de maintenance sont-elles publiées ?

Les correctifs de maintenance sont publiés lorsque des corrections validées justifient une version et que les contrôles de qualification applicables réussissent. Il n’existe ni intervalle fixe entre les correctifs ni délai d’attente obligatoire. Une correction peut être développée rapidement sans être publiée le même jour. Consultez la [politique de maintenance](/docs/project/maintenance/) pour savoir comment les séries mineures sont examinées.

[Vix 3.0.1](/releases/v3.0.1/) a été publié le 17 décembre 2026 après des corrections vérifiées concernant la sûreté et la fiabilité. [Vix 3.0.2](/releases/v3.0.2/) a suivi le 18 décembre avec des corrections de la CLI liées à l’accès au Registry officiel. Ce sont des publications historiques, pas un calendrier périodique de correctifs.

## Que faut-il avant une version stable ?

Le processus de publication applicable exige des tests CI et de régression, la qualification des archives hôtes complètes et des SDK cibles, des attestations de provenance, des contrôles SHA-256, un environnement de publication protégé, un manifeste de version signé et une vérification publique des artefacts. La [vérification des téléchargements](/downloads/#release-verification) explique les contrôles d’intégrité publiés. La réussite d’un test de développement ne publie pas à elle seule une version stable et n’établit pas la prise en charge de toutes les configurations de plateforme.

Discutez du périmètre et du calendrier proposés dans les [discussions GitHub](https://github.com/vixcpp/vix/discussions/categories/ideas). Les décisions de publication effectives sont consignées dans les [pages des versions](/releases/) et les [actualités](/news/).
