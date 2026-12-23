# vix::files::RemoveTreeOptions

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Déclaré dans `<vix/files/Options.hpp>`

Extrait de l’interface publique ; les corps des fonctions définies dans l’en-tête et l’état privé sont omis.

```cpp
class RemoveTreeOptions
{
public:
    RemoveTreeOptions() = delete;

    [[nodiscard]] static constexpr RemoveTreeOptions require_existing() noexcept;

    [[nodiscard]] static constexpr RemoveTreeOptions ignore_missing() noexcept;

    RemoveTreeOptions(const RemoveTreeOptions &) = default;

    RemoveTreeOptions(RemoveTreeOptions &&) noexcept = default;

    RemoveTreeOptions &operator=(const RemoveTreeOptions &) = default;

    RemoveTreeOptions &operator=(RemoveTreeOptions &&) noexcept = default;

    [[nodiscard]] constexpr MissingPathPolicy missing_path_policy() const noexcept;
};
```

Configure le traitement d’un chemin absent lors d’une suppression récursive.

`RemoveTreeOptions` détermine comment [`remove_tree()`](/docs/reference/files/functions/remove_tree/) traite un chemin racine absent. Il possède une simple valeur de politique, et non une ressource du système de fichiers, et n’examine pas le chemin lors de sa construction.

Il ne change pas le caractère récursif de la suppression.

`remove_tree()` est une opération destructive. Ces options n’apportent aucune garantie de récupération, de retour à l’état initial ou de transaction. L’implémentation actuelle présente d’autres [limites de correction de la suppression récursive](/docs/reference/files/functions/remove_tree/). Coordonnez les affectations et les lectures d’un même objet d’options selon les règles ordinaires de C++.


## Membres publics

- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/constructor/): La construction par défaut est supprimée.
- [`require_existing`](/docs/reference/files/types/removetreeoptions/require_existing/): Exige que le chemin cible existe.
- [`ignore_missing`](/docs/reference/files/types/removetreeoptions/ignore_missing/): Accepte un chemin cible déjà absent.
- [`operator=`](/docs/reference/files/types/removetreeoptions/assignment/): Les affectations par copie et par déplacement sont générées par défaut.
- [`missing_path_policy`](/docs/reference/files/types/removetreeoptions/missing_path_policy/): Renvoie la politique configurée pour un chemin absent.

## Exemple

```cpp
vix::files::RemoveTreeOptions options =
    vix::files::RemoveTreeOptions::require_existing();
```

Passez `options` à `remove_tree()` si une cible absente doit être signalée. L’opération reste destructive ; voir [suppression](/docs/domains/files/removing/).

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L509)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Suppression](/docs/domains/files/removing/)
