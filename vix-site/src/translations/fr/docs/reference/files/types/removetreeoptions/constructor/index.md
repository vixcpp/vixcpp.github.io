# vix::files::RemoveTreeOptions::RemoveTreeOptions

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
RemoveTreeOptions() = delete;

RemoveTreeOptions(const RemoveTreeOptions &) = default;

RemoveTreeOptions(RemoveTreeOptions &&) noexcept = default;
```

La construction par défaut est supprimée. Les constructions par copie et par déplacement sont générées par défaut et préservent la valeur de politique de `RemoveTreeOptions` ; construire ou copier une option n’accède pas au système de fichiers.

Utilisez une fabrique pour choisir si une racine absente doit être une erreur. La valeur ne possède que la politique et ne réserve ni n’examine aucun chemin. Après un déplacement, affectez une nouvelle politique à la source avant de vous fier à son contenu.

## Exemple

```cpp
auto original = vix::files::RemoveTreeOptions::require_existing();
vix::files::RemoveTreeOptions copy{original};
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L512)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Suppression](/docs/domains/files/removing/)
- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/)
