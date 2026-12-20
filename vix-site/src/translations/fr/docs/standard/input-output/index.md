# Entrées et sorties

Le shell fournit à un processus trois flux d’octets conventionnels : l’entrée standard, la sortie standard et la sortie d’erreur standard. [`vix::input()`](/docs/reference/standard/functions/input/) lit l’entrée standard ; [`vix::print()`](/docs/reference/standard/functions/print/) écrit sur la sortie standard. Aucune de ces fonctions n’implémente la redirection du shell. Le shell établit les connexions avec les fichiers et les pipelines avant le démarrage du programme : le même code fonctionne ainsi avec un terminal, un fichier ou un autre programme. Le Standard ne propose actuellement aucune fonction équivalente à `print()` pour la sortie d’erreur standard ; utilisez une interface C++ ou système adaptée si vous en avez besoin.

## Afficher des valeurs

`print(values...)` écrit les valeurs prises en charge, séparées par un espace ASCII, puis un saut de ligne. La fonction renvoie un `bool` : `false` signifie qu’un échec d’écriture a été détecté pendant cet appel. Vérifiez ce résultat lorsque l’échec de la sortie compte. `true` ne garantit ni le vidage ultérieur d’un flux tamponné, ni la conservation durable des données, ni leur consommation par le lecteur d’un pipeline. Un appel en échec peut déjà avoir écrit un préfixe. Si un tube est fermé, la gestion des signaux par le système d’exploitation peut terminer le processus avant qu’un résultat `false` soit observé.

**main.cpp**

```cpp
#include <vix/Print.hpp>

#include <string>
#include <vector>

int main()
{
    const std::vector<std::string> names{"Ada", "Lin"};
    if (!vix::print("count", 2, true) || !vix::print(names))
    {
        return 1;
    }
    return 0;
}
```

```console
$ vix main.cpp
count 2 true
["Ada", "Lin"]
```

Le même programme peut écrire dans un fichier ou un pipeline. Le shell interprète `>` et `|` ; `print()` écrit dans le flux de sortie standard qui lui est fourni.

```console
$ vix main.cpp > output.txt
$ cat output.txt
count 2 true
["Ada", "Lin"]
$ vix main.cpp | cat
count 2 true
["Ada", "Lin"]
```

Le formateur accepte `bool`, `char`, les types entiers et à virgule flottante pris en charge, les chaînes C, `std::string`, `std::string_view`, ainsi que les conteneurs standard finis `vector`, `array`, `deque`, `list`, `span` et `initializer_list` sous les formes déclarées de leurs éléments et allocateurs. Un `char` de premier niveau produit un seul caractère ; les caractères imbriqués sont représentés comme des chaînes échappées. Les chaînes imbriquées sont entourées de guillemets et échappées ; les chaînes de premier niveau sont écrites comme du texte. Un pointeur nul de chaîne C produit `<null>`. Les types définis par l’utilisateur ne deviennent pas formatables grâce à l’opérateur d’insertion dans un flux ; un type non pris en charge provoque une erreur de compilation. L’imbrication des conteneurs est limitée à 16 niveaux. Chaque appel à `print` utilise un mutex partagé et un tampon de préparation de taille bornée ; les appels passant par cette interface sont donc sérialisés. Les autres écritures sur la sortie standard ne sont pas coordonnées par ce mécanisme. `Print.hpp` n’est pas disponible sur Android ni WASI dans l’implémentation examinée.

## Lire une ligne

`input()` renvoie un [`Result<std::string>`](/docs/reference/standard/types/result/). Une chaîne vide obtenue avec succès signifie que l’utilisateur a saisi une ligne vide. Si le flux se termine avant le moindre octet, la fonction produit [`input_error::end_of_input`](/docs/reference/standard/errors/end_of_input/). Une dernière ligne sans saut de ligne est tout de même renvoyée. Le saut de ligne est retiré ; un `\r` qui le précède est aussi retiré lorsqu’un saut de ligne était présent. Les autres espaces en début ou en fin de ligne sont conservés.

**main.cpp**

```cpp
#include <vix/Input.hpp>
#include <vix/Print.hpp>

#include <string>

int main()
{
    auto line = vix::input();
    if (!line)
    {
        return 1;
    }
    return vix::print(std::string("[") + line.value() + "]") ? 0 : 1;
}
```

```console
$ printf '  hello  \n' | vix main.cpp
[  hello  ]
```

La limite d’une ligne est de 1 Mio. Si elle est dépassée, le reste de la ligne est consommé et [`resource_limit`](/docs/reference/standard/errors/resource_limit/) est signalé ; la lecture suivante commence donc après cette ligne. La surcharge avec invite, `input("value: ")`, écrit l’invite sur la sortie standard et vide le flux avant la lecture ; un échec de cette écriture produit [`prompt_failure`](/docs/reference/standard/errors/prompt_failure/). Si la sortie est redirigée, l’invite se retrouve aussi dans cette sortie.

## Utiliser une invite dans un terminal

La surcharge avec invite écrit sur la sortie standard et vide le flux avant de lire. Dans cette session de terminal, `42` est la saisie de l’utilisateur répétée par le terminal ; `84` est la sortie du programme. Avec une entrée redirigée, cette répétition par le terminal n’a pas lieu.

**main.cpp**

```cpp
#include <vix/Input.hpp>
#include <vix/Print.hpp>

int main()
{
    auto value = vix::input<int>("Number: ");
    if (!value)
    {
        return 1;
    }
    return vix::print(value.value() * 2) ? 0 : 1;
}
```

```console
$ vix main.cpp
Number: 42
84
```

## Lire un élément typé

`input<T>()` ignore les espaces ASCII, lit un élément et l’analyse entièrement. Les types `T` pris en charge sont `std::string`, les types `short`, `int`, `long` et `long long` signés et non signés, ainsi que `float` et `double` si la bibliothèque C++ prend en charge la version de `std::from_chars` pour les nombres à virgule flottante. Un signe plus est invalide pour un entier ; un signe moins exige un type signé. La conversion n’accepte pas silencieusement un préfixe valide suivi d’autres caractères. Un élément à virgule flottante est limité à 256 octets, et un élément de type chaîne à 1 Mio. Des lectures successives continuent après l’élément précédent : l’appel suivant ignore le délimiteur laissé sur l’entrée standard.

**main.cpp**

```cpp
#include <vix/Input.hpp>
#include <vix/Print.hpp>

int main()
{
    auto number = vix::input<int>();
    if (!number)
    {
        return vix::print(number.error().identity().code()) ? 0 : 1;
    }
    return vix::print(number.value()) ? 0 : 1;
}
```

```console
$ printf '12\n' | vix main.cpp
12
$ printf 'oops\n' | vix main.cpp
2
$ printf '' | vix main.cpp
1
```

Dans les branches d’erreur, la valeur numérique affichée est le code de l’identité dans le domaine `vix.input` : `2` correspond à [`invalid_syntax`](/docs/reference/standard/errors/invalid_syntax/) et `1` à la [fin de la saisie](/docs/reference/standard/errors/end_of_input/). Dans un programme ordinaire, comparez l’identité complète plutôt que le seul code numérique. Une valeur hors de la plage du type cible produit [`numeric_range`](/docs/reference/standard/errors/numeric_range/) ; un échec de lecture du flux sous-jacent produit [`read_failure`](/docs/reference/standard/errors/read_failure/). L’échec d’un `Result` est distinct du code de sortie du processus : cet exemple affiche volontairement le code et se termine avec succès.

## Dans un projet natif

Placez le `main.cpp` de lecture d’une ligne présenté plus haut dans `src/main.cpp` d’un projet natif. Voici le manifeste complet :

```toml
format = 1

[project]
name = "standard-io"
cxx-standard = "c++20"

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]
```

Le comportement de l’entrée et de la sortie standard est identique lorsque [`vix run`](/docs/toolchain/commands/run/) construit et lance la cible du projet. Cette exécution utilisant le cache reprend le manifeste et le fichier source ci-dessus :

```console
$ printf 'from project\n' | vix run --quiet
[from project]
```

La première exécution peut aussi nécessiter une compilation. `--quiet` réduit les messages de Vix, pas la sortie de l’application. Un programme qui atteint la fin de la saisie reçoit toujours un `Result` en échec, quel que soit le mode d’exécution.

`input()` et `input<T>()` verrouillent leurs propres lectures ; les invites se coordonnent avec le mutex de sortie standard de `print()`. Ces mécanismes ne rendent pas atomiques les entrées et sorties arbitraires d’autres bibliothèques. `Input.hpp` n’est pas disponible sur Android ni WASI dans l’implémentation examinée. Voir [`vix run`](/docs/toolchain/commands/run/#standard-streams-and-shell-redirection) pour la gestion des flux par le Toolchain.

## Code source

- [Print.hpp : valeurs prises en charge, formatage et écritures sur la sortie standard](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Print.hpp)
- [Input.hpp : lecture des lignes et des éléments, conversion et erreurs de saisie](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Input.hpp)

## Documentation associée

- [API `print()`](/docs/reference/standard/functions/print/)
- [API `input()`](/docs/reference/standard/functions/input/)
- [Identités des erreurs de saisie](/docs/reference/standard/errors/)
- [Résultats et erreurs](/docs/standard/results-errors/)
- [Flux de `vix run`](/docs/toolchain/commands/run/#standard-streams-and-shell-redirection)
- [Analyse technique de Print](/engineering/research/print/) et d’[Input](/engineering/research/input/)
