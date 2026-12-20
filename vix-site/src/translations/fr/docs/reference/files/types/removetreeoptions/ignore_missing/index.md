# vix::files::RemoveTreeOptions::ignore_missing

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr RemoveTreeOptions ignore_missing() noexcept
{
    return RemoveTreeOptions{MissingPathPolicy::ignore};
}
```

Accepte un chemin cible déjà absent.

Options traitant une cible absente comme une réussite.

Les autres échecs de suppression, notamment les erreurs de permission, sont toujours signalés.


Cette fonction construit une valeur de politique sans accéder au système de fichiers. [`remove_tree()`](/docs/reference/files/functions/remove_tree/) l’applique ultérieurement : une racine absente est acceptée, mais les échecs pendant le parcours ou la suppression restent des erreurs. Cette option ne rend pas la suppression récursive sûre, atomique ou réversible.

## Exemple

```cpp
auto options = vix::files::RemoveTreeOptions::ignore_missing();
```

Utilisez-la seulement si l’absence de la racine est un résultat acceptable.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L530)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Suppression](/docs/domains/files/removing/)
- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/)
- [`MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/)
