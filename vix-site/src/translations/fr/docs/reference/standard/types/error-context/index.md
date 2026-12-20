# vix::Error::Context

**En-tête :** `<vix/Error.hpp>` · **Espace de noms :** `vix` · **Type propriétaire :** [`Error`](/docs/reference/standard/types/error/)

## Déclaration

```cpp
struct Context
{
    std::string key;
    std::string value;
};
```

Contexte de diagnostic possédé sous forme de paire clé-valeur.

Les deux champs publics sont de type `std::string`. Le texte du contexte aide à expliquer un échec, mais ne fait pas partie de l’identité de l’erreur. Il est copié ou déplacé dans `Error::with_context`.

L’enregistrement possède ses chaînes. Une copie dispose d’un stockage indépendant ; un enregistrement après déplacement peut encore être détruit, mais il ne faut pas compter sur le contenu de son texte. Le Standard ne définit aucun vocabulaire universel pour les clés du contexte.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Champs | `key` et `value` sont des champs `std::string` possédés. |
| Signification | Le contexte est descriptif ; aucun de ses champs ne modifie l’identité de l’erreur qui le contient. |
| Durée de vie | La vue `span` renvoyée par `Error::contexts()` emprunte les enregistrements possédés par l’erreur. |
| Sûreté des threads | Les lectures simultanées de chaînes inchangées sont sûres ; la modification d’un même enregistrement exige une synchronisation. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`fields`](#fields) | Chaînes `key` et `value` possédées ; le Standard ne définit aucun vocabulaire universel pour les clés. |

## Contrats des membres

### Fields

```cpp
std::string key;

std::string value;
```

Clé et valeur descriptives ; le Standard ne définit aucun vocabulaire universel pour les clés.

## Exemple

```cpp
vix::Error::Context context{"path", "config.toml"};
```

La clé décrit la valeur associée ; elle ne modifie pas l’identité d’une erreur. Voir [Résultats et erreurs](/docs/standard/results-errors/) pour un exemple d’erreur qui conserve du contexte.

## Code source

- [Error.hpp : définition publique du type imbriqué Context et implémentation d’Error](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Error.hpp#L119)

## Documentation associée

- [Présentation du Standard](/docs/standard/)
- [Référence de l’API Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/results-errors/)
