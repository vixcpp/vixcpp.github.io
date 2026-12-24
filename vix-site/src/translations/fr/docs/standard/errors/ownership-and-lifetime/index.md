## Propriété et durée de vie {#ownership-and-lifetime}

`Error` possède sa valeur d'identité, la chaîne du message et les enregistrements de contexte. Elle conserve une cause par propriété partagée d'une `Error` immuable. Les accesseurs exposent volontairement des observations **empruntées** : leur résultat ne prolonge pas la durée de vie du propriétaire.

```text
Error externe ─possède──► chaîne du message
              ├possède──► Context[] ─possède──► chaînes clé/valeur
              └partage──► Error cause immuable
message() ──emprunte──► caractères du message
contexts() ─emprunte──► Context[]
cause() ───emprunte──► Error cause
```

| Accesseur | Type retourné exact | Stockage et conservation sûre |
| --- | --- | --- |
| [`identity()`](/docs/reference/standard/types/error/#identity) | `const ErrorIdentity&` | Membre de cette `Error` ; copiez la petite valeur pour la conserver. Sa *vue de domaine* désigne un stockage statique. |
| [`message()`](/docs/reference/standard/types/error/#message) | `std::string_view` | Caractères possédés par cette `Error` ; copiez-les dans un `std::string` indépendant. |
| [`contexts()`](/docs/reference/standard/types/error/#contexts) | `std::span<const Context>` | Enregistrements possédés par cette `Error` ; copiez-les pour les conserver. |
| [`cause()`](/docs/reference/standard/types/error/#cause) | `const Error*` ou `nullptr` | Conservez une `Error` propriétaire plutôt que le seul pointeur. |

La destruction, l'affectation et le déplacement du propriétaire peuvent invalider ses références, vues ou pointeurs. Ajouter du contexte à une rvalue peut réallouer son vecteur. Une copie d'`Error` possède ses propres message et contextes, mais peut partager la même cause. **N'en déduisez pas** qu'un pointeur obtenu depuis une copie reste valable après la destruction de celle-ci parce qu'une autre copie pourrait partager la cause. Respectez la règle de durée de vie du propriétaire documenté.

```cpp
std::string independent_text = std::string(error.message()); // Copies characters.
auto borrowed_text = error.message();                         // Does not copy characters.
```

Ces extraits supposent que `error` reste en vie. La seconde vue ne doit pas lui survivre. Aucun exemple de vue pendante n'est exécuté : la lire produirait un comportement indéfini en C++. Voir [copie et déplacement](/docs/standard/errors/#copying-and-moving).
