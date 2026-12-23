# vix::files::MissingPathPolicy

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Énumérations](/docs/reference/files/enums/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
enum class MissingPathPolicy
{
    error, ///< Report an error when the target is missing.
    ignore ///< Treat a missing target as successful removal.
};
```

Définit le traitement d’un chemin cible absent lors d’une suppression.

## Valeurs

- <a id="error"></a>`MissingPathPolicy::error`: Signale une erreur si la cible est absente. [Code source](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L94)
- <a id="ignore"></a>`MissingPathPolicy::ignore`: Considère la suppression comme réussie si la cible est absente. [Code source](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L95)

## Exemple

La fabrique d’options nommée choisit le comportement face à une cible absente :

```cpp
const auto options = vix::files::RemoveTreeOptions::ignore_missing();

if (options.missing_path_policy() == vix::files::MissingPathPolicy::ignore)
{
    // An already-missing target is accepted by remove_tree().
}
```

Les autres échecs de suppression restent des erreurs. Voir [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/).

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L92)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
