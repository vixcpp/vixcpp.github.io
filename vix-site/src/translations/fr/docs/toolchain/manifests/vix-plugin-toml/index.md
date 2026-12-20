# `vix.plugin.toml`

Une extension exécutable déclare son nom de commande public et sa cible exécutable native dans un petit manifeste à la racine :

```toml
format = 1
name = "inspect"
target = "inspect"
```

Ce sont les trois seuls champs reconnus. `format` doit être l'entier `1`. `name` est validé comme nom de commande d'extension et ne peut pas être un nom intégré réservé. `target` doit désigner une cible exécutable dans le `vix.toml` du même dépôt ; une bibliothèque ou une cible absente est refusée. Le dépôt nécessite un manifeste de projet natif pour la construction. `vix.package.toml` est facultatif pour une extension exécutable minimale.

Le gestionnaire d'extensions acquiert une révision Git sélectionnée, valide le manifeste et toutes les dépendances natives, construit l'exécutable et enregistre l'installation. L'extension s'exécute avec les autorisations de l'utilisateur qui l'appelle. Le manifeste n'accorde pas d'isolation, ne déclare aucune permission réseau cachée et ne modifie pas la grammaire des commandes intégrées de Vix.cpp. Voir [`vix plugin`](/docs/toolchain/commands/plugin/) pour l'installation et les opérations du cycle de vie.

## Recherche par chemin de champ

| Chemin du champ | Valeur | Contrat |
| --- | --- | --- |
| <a id="field-format"></a>[`format`](#field-format) | entier | Version obligatoire `1` de la grammaire des extensions. |
| <a id="field-name"></a>[`name`](#field-name) | chaîne | Nom public obligatoire de la commande d'extension ; les noms intégrés réservés sont refusés. |
| <a id="field-target"></a>[`target`](#field-target) | chaîne | Nom obligatoire d'une cible exécutable dans le `vix.toml` du même dépôt. |

## Code source

- [Managed.cpp : validation et installation des extensions gérées](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/plugins/Managed.cpp)

## Documentation associée

- [Référence des manifestes](/docs/toolchain/manifests/)
