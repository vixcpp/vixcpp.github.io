## Écrire sur la sortie standard {#print}

[`vix::print(values...)`](/docs/reference/standard/functions/print/) écrit les valeurs prises en charge, séparées par un espace ASCII et suivies d’un saut de ligne. Elle retourne un `bool`. `true` signifie que cet appel a accepté ses octets dans le flux C stdout sans détecter d’erreur pendant l’appel. Cela ne garantit ni un vidage ultérieur, ni une écriture durable, ni la réception par un lecteur en aval. `false` peut être retourné après une écriture partielle. Sur un tube POSIX fermé, la disposition du processus pour `SIGPIPE` peut agir avant qu’une valeur de retour soit observable.

**main.cpp**

```cpp
#include <vix/Print.hpp>

#include <string>
#include <vector>

int main()
{
    const std::vector<std::string> names{"Ada", "Lin"};
    if (!vix::print("count", names.size()))
    {
        return 1;
    }
    return vix::print(names) ? 0 : 1;
}
```

```console
$ vix main.cpp
count 2
["Ada", "Lin"]
```

Les chaînes de premier niveau sont écrites comme texte. Les chaînes dans un conteneur sont citées et échappées ; les conteneurs imbriqués utilisent des crochets et des virgules. Les valeurs acceptées comprennent `bool`, `char`, les types entiers et flottants pris en charge, les chaînes C, `std::string`, `std::string_view` et les conteneurs standard finis `vector`, `array`, `deque`, `list`, `span` et `initializer_list` dans leurs formes template prises en charge. Un caractère de premier niveau s’écrit comme un caractère ; un caractère imbriqué devient une chaîne échappée. Un pointeur de chaîne C nul affiche `<null>`. Une chaîne C non nulle doit être valide et terminée. L’insertion dans un flux définie par l’utilisateur ne rend pas un type imprimable ; les types non pris en charge échouent à la compilation.

L’imbrication des conteneurs est limitée à 16 niveaux. À la limite, l’appel peut retourner `false` après avoir écrit un préfixe. Chaque appel utilise un mutex stdout partagé et un tampon de préparation borné : les appels Vix print du processus sont sérialisés entre eux. Les écritures de `std::cout`, `printf` ou d’autres bibliothèques échappent à ce verrou. Les invites Input utilisent le même mutex stdout, mais les autres écrivains restent non coordonnés. Le tampon de préparation est une ressource d’implémentation ; il ne garantit pas qu’une ligne entière soit atomique pour le lecteur d’un tube externe.

Si un enregistrement de sortie complet est nécessaire, traitez `false` et tenez compte d’une sortie partielle ; ne retentez pas aveuglément car le préfixe peut déjà être visible. La page [Input et flux](/docs/standard/input-output/) explique la redirection du shell. `Print.hpp` n’est pas disponible sur Android et WASI dans Vix 3.0.2.

### Aperçu de développement : Vix 3.0.3

Sur la branche `next`, `vix::print` accepte aussi les valeurs composées courantes :

```cpp
#include <vix/Print.hpp>
#include <map>
#include <optional>
#include <string>
#include <vector>

int main()
{
    vix::print(std::vector<int>{1, 2, 3});
    vix::print(std::map<std::string, int>{{"x", 10}});
    vix::print(std::optional<int>{42});
}
```

```text
[1, 2, 3]
{"x": 10}
optional(42)
```

Les tableaux natifs bornés, `forward_list`, ensembles, dictionnaires, paires, tuples, optionnels, variantes, énumérations, `std::byte`, adresses de pointeurs d’objets et texte UTF-8 de C++20 sont pris en charge. Les conteneurs non ordonnés gardent leur ordre réel d’itération ; la notation des dictionnaires n’est pas du JSON. Les octets UTF-8 sont conservés, y compris les séquences invalides et les NUL internes dans les valeurs bornées. Les textes larges, UTF-16 et UTF-32 restent non pris en charge. La [référence de développement](/docs/reference/standard/functions/print/) précise les formes et limites. Cet aperçu ne modifie pas le contrat publié de Vix 3.0.2.
