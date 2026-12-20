# Emprunter les arguments du processus sans masquer leur durée de vie

C++ transmet déjà les arguments du processus à `main(int argc, char** argv)`. Une interface de plateforme n’a pas besoin de les copier ou de les analyser simplement pour faciliter l’itération. [Arguments](/docs/reference/standard/types/arguments/) de Vix est une vue en lecture seule qui sépare le nom du programme des arguments de l’utilisateur. Dans `main`, cette vue peut s’utiliser ainsi :

```cpp
auto arguments =
    vix::args(argc, argv);

for (auto argument : arguments)
{
    if (!vix::print(argument))
    {
        return 1;
    }
}
```

`size()`, l’indexation et l’itération concernent les arguments de l’utilisateur. `program()` désigne `argv[0]` lorsqu’il existe. La construction stocke le nombre et le pointeur fournis ; elle ne parcourt pas les chaînes et ne copie pas leurs octets. Son coût est donc indépendant de la longueur totale des arguments, mais la propriété du stockage reste au processus hôte et à l’appelant.

Un `std::span<char* const>` pourrait exposer le tableau avec peu de mécanismes. Il ne distingue pas à lui seul le nom du programme, et ses éléments restent des pointeurs de caractères permettant une modification. `Arguments` exprime une vue en lecture seule plus étroite au moyen de valeurs `std::string_view`. C’est un choix sémantique, pas une affirmation selon laquelle un objet enveloppant serait intrinsèquement plus rapide qu’un span ou que l’utilisation directe de `argv`.

## Le coût est différé

La construction de la vue ne calcule pas la longueur des chaînes. L’appel de `program()`, l’indexation ou le déréférencement d’un itérateur crée un `string_view` à partir d’une chaîne C terminée par zéro et parcourt donc cette chaîne pour en déterminer la longueur. Un `std::vector<std::string>` propriétaire paie les copies et les allocations à la construction, mais conserve les longueurs et peut survivre au stockage d’arguments d’origine. Les solutions échangent le coût de construction, le coût de parcours et l’indépendance de durée de vie.

Une comparaison de prototypes utilisait 20 arguments utilisateur de 29 octets chacun, Linux x86-64, GCC 13.3.0, C++20 `-O2` et cinq répétitions. Les valeurs ci-dessous sont les médianes par construction de la collection ou par parcours des 20 arguments :

| Représentation | Construction | Parcours |
| --- | ---: | ---: |
| `argv` | 8.00 ns | 43.26 ns |
| `std::span` | 11.83 ns | 48.38 ns |
| `Arguments` | 15.78 ns | 52.22 ns |
| `std::vector` | 470.66 ns | 21.42 ns |

Les trois premières représentations n’ont effectué aucune allocation C++ mesurée pendant la construction ; le `std::vector<std::string>` copiant les arguments en a effectué 21 dans ce cas. Le vecteur propriétaire paie davantage à la construction, mais parcourt plus vite grâce aux longueurs conservées dans ses chaînes. Le processeur n’était pas isolé et la mesure comprend un échappement `volatile`. Il s’agit d’observations sur des prototypes, pas d’une nouvelle mesure de la version actuelle ; les différences de quelques nanosecondes indiquent une tendance. La conclusion utile concerne la forme du compromis, pas un classement universel.

## Une valeur empruntée n’est pas une valeur propriétaire

Le tableau de pointeurs et les chaînes terminées par zéro qu’ils désignent doivent rester valides tant que la vue et les `string_view` retournés sont utilisés. Copier ou déplacer l’objet `Arguments` ne prolonge pas cette durée de vie. La modification des octets sous-jacents peut changer des observations ultérieures ou invalider des vues existantes ; une modification concurrente exige une synchronisation. Un nombre invalide, des entrées nulles utilisées ou une indexation hors limites violent le contrat actuel et terminent le programme aussi bien en mode Debug qu’en mode Release, au lieu de retourner un résultat d’erreur.

`Arguments` n’interprète ni options, ni indicateurs, ni chemins, ni syntaxe applicative. En laissant l’analyse hors de la vue, la politique de ligne de commande reste à l’application. L’[en-tête public](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Args.hpp) montre la vue et ses contrôles de contrat ; la page [Arguments du programme](/docs/standard/arguments/) explique son utilisation ordinaire.
