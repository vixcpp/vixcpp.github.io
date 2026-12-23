# Définitions des états

Un état décrit une version, une plateforme, une configuration et un comportement précis. L’état ne mesure pas la gravité. Les termes ci-dessous décrivent trois dimensions distinctes.

## État du comportement

### Problème connu

Un comportement confirmé diffère du contrat prévu dans les conditions indiquées. Il ne concerne pas nécessairement tous les usages de la version. Consultez les [défauts publiés](/docs/statuses/).

### Corrigé

Le défaut indiqué possède une correction dans la version nommée. D’autres limitations peuvent subsister.

### Limitation

Une garantie documentée possède une frontière ou une opération est volontairement contrainte. Une limitation n’implique pas un défaut logiciel.

### En cours d’examen

Le résultat n’est pas encore confirmé. L’entrée précise la question ouverte et son périmètre ; elle n’établit ni l’innocuité ni l’existence d’un défaut.

## État de qualification

### Testé

Le comportement indiqué a réussi un test précis dans l’environnement nommé. Il s’agit d’un élément de preuve, pas d’une prise en charge sur tous les hôtes.

### Partiellement testé

Certains aspects indiqués ont réussi ; d’autres restent sans test. L’entrée précise les deux.

### Non vérifié

Les éléments disponibles n’établissent pas le comportement dans l’environnement indiqué. Non vérifié diffère de Non pris en charge, qui est une frontière explicite du produit.

## État de prise en charge

### Pris en charge

Le produit documente la capacité pour la version et la plateforme indiquées selon son contrat publié. La prise en charge ne promet ni l’absence de défaut ni une compatibilité binaire universelle.

### Expérimental

La capacité est disponible avec un contrat évolutif ou une attente de stabilité plus limitée. Le parcours automatique [`vix upgrade`](/docs/toolchain/commands/upgrade/) en est un exemple.

### Non pris en charge

Le produit exclut explicitement la capacité dans le contexte indiqué. Cette situation est plus précise qu’une absence de qualification.

## Lire les tableaux d’état

Comportement, qualification et prise en charge sont indépendants. Lisez la version, le périmètre, le comportement observable et les limites restantes avec chaque état. Une page de version seule ne fixe pas une période de maintenance.
