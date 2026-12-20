# `publishing.toml`

La publication dans un Registre privé peut utiliser `$XDG_CONFIG_HOME/vix/publishing.toml` ou `$HOME/.config/vix/publishing.toml`. `VIX_PUBLISH_CONFIG` sélectionne un autre fichier. Il s'agit d'une configuration utilisateur, pas du contenu du paquet : ne placez pas d'identifiants d'authentification ou d'adresses locales d'opérateur dans `vix.package.toml`.

Le fichier de format 1 accepte `format` et une table `[registries]`. Chaque entrée `[registries.<id>]` exige une adresse de base HTTPS `endpoint` et peut désigner `token_env`, variable d'environnement contenant un identifiant de publication. La valeur du jeton est lue dans l'environnement, pas écrite dans ce fichier. Par exemple :

```toml
format = 1

[registries.private]
endpoint = "https://registry.example"
token_env = "VIX_PRIVATE_REGISTRY_TOKEN"
```

L'identifiant logique doit correspondre au Registre déclaré par le paquet. La publication refuse une adresse invalide, un identifiant inconnu, un jeton absent ou un champ mal formé au lieu d'essayer un autre Registre. Le flux interactif officiel assisté par navigateur est disponible sans cette configuration privée lorsque son autorité déployée et son interface sont configurées. La CI doit utiliser `VIX_REGISTRY_TOKEN` ou le mécanisme configuré de variable d'environnement pour le jeton, sans attendre une interaction avec le navigateur.

| Champ | Exigence | Signification |
| --- | --- | --- |
| `format` | Entier `1` obligatoire | Grammaire de configuration. |
| `[registries.<id>].endpoint` | URL HTTPS obligatoire | Adresse de base de l'API de publication du Registre logique. |
| `[registries.<id>].token_env` | Nom valide de variable d'environnement facultatif | Variable dans laquelle le CLI lit le jeton lors de l'appel. |

Le fichier sélectionne une adresse et nomme une source d'identifiants d'authentification. Il ne stocke pas lui-même ces identifiants. Un chemin `VIX_PUBLISH_CONFIG` explicite illisible constitue une erreur, et non une autorisation de publier silencieusement ailleurs.

## Recherche par chemin de champ

| Chemin du champ | Valeur | Contrat |
| --- | --- | --- |
| <a id="field-format"></a>[`format`](#field-format) | entier | Version obligatoire `1` de la grammaire de configuration de publication privée. |
| <a id="field-registries-id-endpoint"></a>[`registries.<id>.endpoint`](#field-registries-id-endpoint) | URL HTTPS | Adresse de base obligatoire de l'API de publication du Registre logique nommé. |
| <a id="field-registries-id-token-env"></a>[`registries.<id>.token_env`](#field-registries-id-token-env) | nom de variable d'environnement | Nom facultatif de la variable fournissant le jeton de publication ; le jeton lui-même n'est pas stocké ici. |

## Code source

- [PackagePublication.cpp : lecture des paramètres de publication](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackagePublication.cpp)

## Documentation associée

- [Référence des manifestes](/docs/toolchain/manifests/)
