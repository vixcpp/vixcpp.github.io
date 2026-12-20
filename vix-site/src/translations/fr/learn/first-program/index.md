# Premier programme

Installez une [distribution hôte Vix.cpp publiée](/docs/installation/) et un compilateur C++20 compatible. Enregistrez ce programme dans `main.cpp` :

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("Hello, world!") ? 0 : 1;
}
```

Lancez-le directement avec `vix main.cpp`. La chaîne d’outils construit le fichier source si nécessaire, puis exécute le programme obtenu en transmettant ses flux d’entrée, de sortie et d’erreur standards. Voici des exécutions réelles à froid et à chaud avec la CLI de développement installée sous Linux x86-64 ; le temps de compilation varie selon la machine :

```console
$ vix main.cpp
Compiling main...
Compiling main 0.83s
Hello, world!
$ vix main.cpp
Hello, world!
```

Le programme renvoie un code non nul si `vix::print()` échoue. Une deuxième exécution sans changement peut réutiliser l’artefact en cache sans afficher la progression de la construction.

`vix build main.cpp` produit un exécutable nommé `main` dans le répertoire d’invocation sur les systèmes de type Unix. `vix build main.cpp -r` sélectionne la compilation Release. Lancez ensuite `./main` indépendamment de la CLI. Une option explicite `-o app` choisit un autre nom de sortie ; la destination de sortie est protégée contre les remplacements dangereux.

Les arguments de l’application commencent après `--` : `vix main.cpp -- input.txt`. Les options de construction propres à Vix.cpp se placent avant ce séparateur. La [commande Run](/docs/toolchain/commands/run/) explique les répertoires de travail à l’exécution, les substitutions d’environnement, les codes de sortie et les diagnostics de développement.
