# vix::input_error::resource_limit

**En-tête :** `<vix/Input.hpp>` · **Espace de noms :** `vix::input_error` · **Domaine :** `vix.input` · **Code :** `6`

```cpp
inline constexpr auto resource_limit = ErrorIdentity::define<"vix.input">(6);
```

Une ligne ou un élément de type chaîne dépassait 1 Mio d’octets en entrée, ou un élément à virgule flottante dépassait 256 octets. Dans l’implémentation actuelle, ces limites s’appliquent à chaque saisie. Le lecteur consomme la ligne ou l’élément trop long jusqu’à son terminateur avant de renvoyer l’erreur ; aucune valeur tronquée n’est renvoyée. L’analyse des entiers utilise des contrôles de plage et de syntaxe, plutôt que cette limite de taille. Ces limites ne bornent ni la mémoire totale du processus ni l’ensemble des données lues lors de plusieurs appels.

## Exemple

```cpp
auto value = vix::input<std::string>();
if (!value && value.error().identity() == vix::input_error::resource_limit)
{
    // The token exceeded the supported size; no partial string is returned.
}
```

Une application qui accepte des données plus volumineuses doit employer une autre méthode de lecture.

## Code source

- [Input.hpp : identité publique et implémentation de la saisie](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Input.hpp#L32)

## Documentation associée

- [Identités des erreurs de saisie](/docs/reference/standard/errors/)
- [API `input()`](/docs/reference/standard/functions/input/)
- [Entrées et sorties](/docs/standard/input-output/)
