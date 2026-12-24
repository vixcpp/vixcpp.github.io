# vix::Error::Context

**En-tête :** `<vix/Error.hpp>` · **Espace de noms :** `vix` · **Type propriétaire :** [`vix::Error`](/docs/reference/standard/types/error/)

Enregistrement public d'une paire clé-valeur de diagnostic. Il décrit une circonstance ; aucun de ses champs ne modifie l'identité de l'erreur qui le contient.

## Déclaration

```cpp
struct Context
{
    std::string key;
    std::string value;
};
```

`Context` est un agrégat dont les deux membres `std::string` possèdent leurs chaînes. Ses opérations implicites de copie et de déplacement sont disponibles. Un enregistrement déplacé reste destructible, mais son texte ne doit pas être supposé inchangé.

## Contrat

| Propriété | Comportement |
| --- | --- |
| Propriété | Un `Context` autonome possède ses deux chaînes. Le passage à `Error::with_context(Context)` les copie ou les déplace dans une `Error`. |
| Interprétation | Aucun vocabulaire universel des clés, contrainte d'unicité, typage numérique ou API de recherche. Une clé ou valeur vide n'est pas rejetée ici. |
| Emprunt | [`Error::contexts()`](/docs/reference/standard/types/error/#contexts) retourne un `span` emprunté des enregistrements stockés. |
| Sécurité des threads | Les lectures d'enregistrements inchangés sont sûres en concurrence ; synchroniser leur modification partagée. |

## Interface publique

| Membre | Déclaration | Signification |
| --- | --- | --- |
| [`key`](#key) | `std::string key;` | Nom descriptif du détail. |
| [`value`](#value) | `std::string value;` | Valeur textuelle descriptive. |

## Contrats des membres

### Fields

Les déclarations suivantes se trouvent dans `struct Context` :

```cpp
std::string key;
std::string value;
```

### Key

La clé est une chaîne possédée. Vix n'impose aucun schéma global et n'interdit pas les clés répétées lors de l'ajout de contextes.

### Value

La valeur est une chaîne possédée. L'appelant convertit explicitement les nombres, chemins et autres détails. Error ne masque pas les informations sensibles et ne valide pas l'encodage.

## Exemple

```cpp
vix::Error::Context context{{"field"}, {"threads"}};
```

Cet extrait suppose `<vix/Error.hpp>`. Le [programme complet](/docs/standard/errors/context-and-causes/) montre l'ajout et le parcours.

## Code source

- [Structure publique imbriquée](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Error.hpp#L119)

## Voir aussi

- [Error::with_context()](/docs/reference/standard/types/error/#with-context)
- [Propriété et durée de vie](/docs/standard/errors/ownership-and-lifetime/)
