# vix::files::RemoveTreeOptions::require_existing

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr RemoveTreeOptions require_existing() noexcept
{
    return RemoveTreeOptions{MissingPathPolicy::error};
}
```

Exige que le chemin cible existe.

Options qui signalent une cible absente comme une erreur.


Cette fonction construit une valeur de politique sans vérifier le chemin. [`remove_tree()`](/docs/reference/files/functions/remove_tree/) signale ultérieurement une racine absente comme une erreur. La politique ne garantit pas qu’une racine observée auparavant existera encore, et n’empêche pas une suppression partielle après le début du parcours.

## Exemple

```cpp
auto options = vix::files::RemoveTreeOptions::require_existing();
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L519)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Suppression](/docs/domains/files/removing/)
- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/)
- [`MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/)
