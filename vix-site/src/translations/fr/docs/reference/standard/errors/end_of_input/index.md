# vix::input_error::end_of_input

**En-tête :** `<vix/Input.hpp>` · **Espace de noms :** `vix::input_error` · **Domaine :** `vix.input` · **Code :** `1`

```cpp
inline constexpr auto end_of_input = ErrorIdentity::define<"vix.input">(1);
```

`input()` signale cette identité lorsque l’entrée standard atteint la fin du fichier avant le début d’une ligne ou d’un élément. Lors de la lecture d’une ligne, si au moins un octet a été lu avant la fin du fichier, cette ligne partielle est renvoyée avec succès. La saisie typée ignore les espaces initiaux ; si la fin du fichier survient avant le prochain octet non blanc, elle signale cette erreur. Une erreur du flux sous-jacent est signalée par [`read_failure`](/docs/reference/standard/errors/read_failure/).

## Exemple

```cpp
auto line = vix::input();
if (!line && line.error().identity() == vix::input_error::end_of_input)
{
    // No new line began before standard input ended.
}
```

Ce fragment lit l’entrée standard. N’accédez pas à `line.value()` dans la branche qui traite l’erreur.

## Code source

- [Input.hpp : identité publique et implémentation de la saisie](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Input.hpp#L27)

## Documentation associée

- [Identités des erreurs de saisie](/docs/reference/standard/errors/)
- [API `input()`](/docs/reference/standard/functions/input/)
- [Entrées et sorties](/docs/standard/input-output/)
