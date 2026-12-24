## Lire l’entrée standard {#input}

[`vix::input()`](/docs/reference/standard/functions/input/) retourne un [`Result<std::string>`](/docs/standard/results/) contenant une ligne sans son saut de ligne. Une ligne vide réussit avec une chaîne vide. Une fin de flux avant tout octet produit [`end_of_input`](/docs/reference/standard/errors/end_of_input/) ; une dernière ligne sans saut de ligne réussit quand même. Hormis la suppression d’un retour chariot précédant un saut de ligne, les autres espaces de début et de fin sont conservés.

`input<T>()` saute les espaces ASCII et consomme un token. Les `T` acceptés sont `std::string` ; les variantes signées et non signées de `short`, `int`, `long` et `long long` ; ainsi que `float` ou `double` si la bibliothèque C++ fournit `std::from_chars` pour les flottants. L’analyse numérique doit consommer le token entier. Un signe plus initial est invalide pour les entiers, et un signe moins exige un type signé. Le token invalide est consommé avant le retour de l’erreur : un appel ultérieur peut lire le suivant.

### Récupérer après une entrée invalide {#input--recover-from-invalid-input}

**main.cpp**

```cpp
#include <vix/Input.hpp>
#include <vix/Print.hpp>

int main()
{
    for (;;)
    {
        auto number = vix::input<int>();
        if (number)
        {
            return vix::print("Accepted", number.value()) ? 0 : 1;
        }

        const auto identity = number.error().identity();
        if (identity == vix::input_error::invalid_syntax ||
            identity == vix::input_error::numeric_range)
        {
            if (!vix::print("Enter an integer"))
            {
                return 1;
            }
            continue;
        }
        if (identity == vix::input_error::end_of_input)
        {
            return 2;
        }
        return 3;
    }
}
```

```console
$ printf 'oops\n42\n' | vix main.cpp
Enter an integer
Accepted 42
$ printf '42\n' | vix main.cpp
Accepted 42
$ printf '' | vix main.cpp
program exited with status 2
```

Fournissez `oops` puis `42` sur deux lignes pour voir le programme demander un autre entier et accepter 42. La nouvelle tentative a un sens car le token invalide a été consommé. Dans un programme interactif, `input<int>("Number: ")` écrit et vide l’invite sur stdout avant la lecture. Une sortie redirigée reçoit aussi l’invite. Un échec de l’invite produit [`prompt_failure`](/docs/reference/standard/errors/prompt_failure/) ; un échec du flux sous-jacent produit [`read_failure`](/docs/reference/standard/errors/read_failure/).

### Limites et lectures successives {#input--limits-and-repeated-reads}

Une ligne ou un token chaîne est limité à 1 Mio ; un token flottant à 256 octets. En cas de dépassement, le reste de la ligne ou du token est consommé et [`resource_limit`](/docs/reference/standard/errors/resource_limit/) est retourné. Un appel suivant commence après. Les valeurs numériques hors plage produisent [`numeric_range`](/docs/reference/standard/errors/numeric_range/) ; les tokens numériques mal formés produisent [`invalid_syntax`](/docs/reference/standard/errors/invalid_syntax/). Comparez l’identité complète, y compris son domaine `vix.input`.

Les appels Input synchronisent leurs lectures ; les invites se coordonnent avec le verrou stdout de Vix print. Ces verrous ne couvrent pas les autres bibliothèques d’E/S. Construire des chaînes possédées peut allouer ; un épuisement des allocations contrôlées par Vix termine le programme plutôt que de retourner une erreur d’entrée. `Input.hpp` rejette Android et WASI à la compilation. La [référence API](/docs/reference/standard/functions/input/) donne les surcharges et l’[index des identités d’erreur](/docs/reference/standard/errors/) décrit les six échecs.
