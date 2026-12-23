# Identités des erreurs de saisie

**En-tête :** `<vix/Input.hpp>` · **Espace de noms :** `vix::input_error` · **Domaine :** `vix.input`

Les six identités publiques classent les échecs des appels à [`vix::input()`](/docs/reference/standard/functions/input/). Comparez l’[`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) complète, domaine compris. Il s’agit de valeurs d’erreur à l’exécution, pas de codes de diagnostic du Toolchain. Un échec de la saisie ne fournit pas de valeur partielle dans le `Result`.

| Identité | Code | Signification |
| --- | ---: | --- |
| [`end_of_input`](/docs/reference/standard/errors/end_of_input/) | 1 | La saisie s’est terminée avant le début d’une ligne ou d’un élément. |
| [`invalid_syntax`](/docs/reference/standard/errors/invalid_syntax/) | 2 | Un élément numérique ne correspondait pas au type demandé. |
| [`numeric_range`](/docs/reference/standard/errors/numeric_range/) | 3 | Un élément numérique était hors de la plage du type demandé. |
| [`read_failure`](/docs/reference/standard/errors/read_failure/) | 4 | Le flux de saisie sous-jacent ou l’opération de remise en tampon a échoué. |
| [`prompt_failure`](/docs/reference/standard/errors/prompt_failure/) | 5 | L’écriture ou le vidage d’une invite explicite a échoué. |
| [`resource_limit`](/docs/reference/standard/errors/resource_limit/) | 6 | Une ligne ou un élément de type chaîne dépassait 1 Mio, ou un élément à virgule flottante dépassait 256 octets. |

### Fin de la saisie

La [référence d’`end_of_input`](/docs/reference/standard/errors/end_of_input/) explique le traitement de la fin du flux.

### Syntaxe invalide

La [référence d’`invalid_syntax`](/docs/reference/standard/errors/invalid_syntax/) décrit l’analyse des nombres.

### Plage numérique

La [référence de `numeric_range`](/docs/reference/standard/errors/numeric_range/) traite des valeurs hors limites.

### Échec de lecture

La [référence de `read_failure`](/docs/reference/standard/errors/read_failure/) décrit les échecs du flux.

### Échec de l’invite

La [référence de `prompt_failure`](/docs/reference/standard/errors/prompt_failure/) décrit les échecs d’une invite explicite.

### Limite de ressources

La [référence de `resource_limit`](/docs/reference/standard/errors/resource_limit/) décrit les limites propres à chaque saisie.

## Exemple

```cpp
auto value = vix::input<int>();
if (!value)
{
    if (value.error().identity() == vix::input_error::end_of_input)
    {
        // No numeric token began before input ended.
    }
    else
    {
        // Handle another input failure without reading a value.
    }
}
```

Le fragment lit l’entrée standard du processus courant. Il revient à l’application de décider comment réagir à chaque erreur.

## Code source

- [Input.hpp : identités publiques, surcharges de saisie et chemins de signalement](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/standard/include/vix/Input.hpp#L25)

## Documentation associée

- [Entrées et sorties](/docs/standard/input-output/)
- [API `input()`](/docs/reference/standard/functions/input/)
- [API `ErrorIdentity`](/docs/reference/standard/types/erroridentity/)
