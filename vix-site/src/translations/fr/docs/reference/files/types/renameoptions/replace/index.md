# vix::files::RenameOptions::replace

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [RenameOptions](/docs/reference/files/types/renameoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr RenameOptions replace() noexcept
{
    return RenameOptions{tag{}};
}
```

Choisit la sémantique de remplacement de la destination.

Options permettant le remplacement lors du renommage.

Le domaine ne prend pas en charge le renommage entre deux systèmes de fichiers différents.


Cette fonction construit la seule politique publique de `RenameOptions`. Elle n’examine aucun des deux chemins et n’effectue aucune opération sur le système de fichiers. [`rename_replace()`](/docs/reference/files/functions/rename_replace/) applique la politique ultérieurement ; le remplacement reste soumis aux restrictions de la plateforme et du système de fichiers, et le renommage entre systèmes de fichiers n’est pas pris en charge.

## Exemple

```cpp
auto options = vix::files::RenameOptions::replace();
auto result = vix::files::rename_replace(source, destination, options);
```

Vérifiez `result` avant de supposer que les deux chemins ont l’état attendu après le renommage.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L472)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Copie et renommage](/docs/domains/files/copying-and-renaming/)
- [`RenameOptions`](/docs/reference/files/types/renameoptions/)
