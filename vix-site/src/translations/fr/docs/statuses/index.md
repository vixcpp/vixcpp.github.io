# État technique de Vix

Problèmes et limites publiés pour les versions de Vix. Sélectionnez une version pour afficher les entrées correspondantes.

<!-- TECHNICAL_STATUS_REGISTRY -->

## Définition des états

Vix emploie des termes distincts pour le comportement observé, la qualification par les tests et la prise en charge d’une capacité. Un état ne s’applique qu’à la version, à la plateforme, à la configuration et au comportement indiqués à côté de lui. Lisez le périmètre et les éléments de preuve avant d’appliquer une entrée du tableau à une application.

L’état n’est pas une mesure de gravité. **Problème connu** signifie que le comportement est établi ; ce terme n’évalue pas son impact et ne désigne pas une vulnérabilité de sécurité. Un futur champ de gravité pourra décrire l’impact séparément. Si la gravité n’a pas été évaluée, Vix décrit directement les conditions et les conséquences.

## État du comportement

### Problème connu

Le comportement indiqué a été reproduit ou établi à partir du code source et des éléments pertinents, et il diffère du contrat prévu. Employez ce terme avec une version et des conditions précises. Il ne signifie pas que toute utilisation de cette version échoue. Par exemple, dans Vix 3.0.0, une copie avec remplacement vers un alias de lien physique pouvait tronquer le fichier partagé ; la copie vers un fichier distinct ne réunissait pas cette condition. **Corrigé** n’est utilisé que lorsque la correction du comportement indiqué a été vérifiée.

### Corrigé

Le problème indiqué a été corrigé dans la version nommée, comme l’attestent l’examen du code source et un test ou une qualification exerçant cette condition. Cela ne signifie ni que toutes les limites voisines ont disparu ni que toutes les plateformes ont été testées. Par exemple, Vix 3.0.1 rejette une requête `copy_file()` portant sur le même objet ; cela ne rend pas toutes les mises à jour de fichiers durables après un arrêt brutal.

### Limite

Le comportement nommé se situe hors d’une garantie documentée ou fait l’objet d’une restriction délibérée. Citez le contrat public ou la limite de l’implémentation. Une limite n’est pas nécessairement un défaut en attente de correction. Par exemple, `remove_tree()` peut laisser une suppression partielle après une erreur native, car cette opération n’est pas une transaction du système de fichiers.

### En cours d’examen

Les éléments disponibles sont incomplets et le résultat n’a pas été classé comme problème confirmé ou limite établie. Indiquez la question ouverte et le périmètre concerné. Cet état ne prouve ni l’existence d’un défaut ni l’absence de risque. Par exemple, un signalement propre à une plateforme reste en cours d’examen tant que ses conditions et son résultat ne sont pas établis.

## État de qualification

### Testé

Un comportement déclaré a réussi un test précis dans un environnement nommé. Consignez le test et sa plateforme ou sa configuration. Cette portée est plus étroite que **Pris en charge**, qui décrit le périmètre de capacité annoncé par le produit. Par exemple, une archive hôte complète testée sur son exécuteur CI désigné n’est pas pour autant testée sur chaque version du système d’exploitation.

### Partiellement testé

Certains aspects nommés ont réussi, tandis que d’autres aspects pertinents n’ont pas été exercés. Précisez les contrôles effectués et manquants. Ce n’est ni un échec automatique ni une qualification universelle. Par exemple, la compilation pour une cible et des contrôles limités à l’exécution n’établissent pas tous les environnements d’exécution de cette cible.

### Non vérifié

Les éléments disponibles n’établissent pas le comportement indiqué dans l’environnement nommé. Employez ce terme lorsque les preuves sont absentes ou insuffisantes. Il diffère de **Non pris en charge** : une configuration peut fonctionner sans avoir été qualifiée. Par exemple, une tâche de compilation croisée n’établit pas l’exécution d’Android sur un appareil physique.

## État de prise en charge des capacités

### Pris en charge

Le produit documente cette capacité pour la version et la plateforme indiquées, conformément à son contrat publié. Identifiez la spécification ou la déclaration de prise en charge pertinente et la qualification applicable. La prise en charge ne signifie ni absence de défaut ni compatibilité ABI universelle. Par exemple, une distribution hôte native documentée peut n’avoir été testée que sur un ensemble plus restreint de versions du système d’exploitation.

### Expérimental

La capacité est volontairement disponible avec un contrat susceptible d’évoluer ou une stabilité plus limitée. Citez la documentation qui la désigne comme expérimentale. Elle n’est pas nécessairement défectueuse ou non testée. Par exemple, le flux de mise à niveau automatique documenté de `vix upgrade` est expérimental ; les archives extraites manuellement suivent une procédure de mise à jour distincte.

### Non pris en charge

Le produit exclut explicitement cette capacité dans le contexte indiqué. Citez le contrat ou l’exigence de plateforme qui établit cette exclusion. Cette affirmation est plus forte que **Non vérifié**, qui signale seulement l’absence de preuves. Par exemple, une opération expressément indisponible sur une cible doit être présentée comme telle, pas simplement comme non testée.

## Lire les tableaux d’état

Chaque libellé d’état décrit une seule dimension. La colonne **Périmètre** nomme les plateformes ou conditions concernées ; **Comportement** décrit le résultat observable ; **Limites restantes** indique les restrictions qui s’appliquent toujours. Les entrées de qualification doivent préciser ce qui a réellement été exercé. Une page de version n’établit ni période de prise en charge ni date de fin de vie, sauf si une politique publiée séparément le prévoit.
