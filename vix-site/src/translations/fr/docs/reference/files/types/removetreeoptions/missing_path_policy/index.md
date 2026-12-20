# vix::files::RemoveTreeOptions::missing_path_policy

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr MissingPathPolicy missing_path_policy() const noexcept
{
    return policy_;
}
```

Renvoie la politique configurée pour un chemin absent.

Renvoie par valeur la politique [`MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/) choisie. L’appel n’examine pas le système de fichiers. Synchronisez-le avec les affectations au même objet d’options effectuées par un autre thread.

## Exemple

```cpp
auto options = vix::files::RemoveTreeOptions::require_existing();

if (options.missing_path_policy() == vix::files::MissingPathPolicy::error)
{
    // A missing root will be reported when remove_tree() runs.
}
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L542)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Suppression](/docs/domains/files/removing/)
- [`MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/)
