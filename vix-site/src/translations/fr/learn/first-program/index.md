# Premier programme

Installez [Vix 3.0.2](/docs/installation/) pour [Linux](/docs/installation/linux/), [macOS](/docs/installation/macos/) ou [Windows](/docs/installation/windows/), avec le compilateur C++ nécessaire sur votre hôte.

## Écrire main.cpp

Enregistrez ce programme complet dans `main.cpp` :

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("Hello, world!");
}
```

[`vix::print`](/docs/reference/standard/functions/print/) écrit le message sur la sortie standard.

## Lancer le programme

Depuis le répertoire contenant `main.cpp` :

```console
$ vix main.cpp
```

Le programme affiche :

```text
Hello, world!
```

Vix peut afficher la progression de la compilation avant la sortie du programme. La [commande run](/docs/toolchain/commands/run/) explique l’exécution d’un seul fichier.

## Modifier le message

Remplacez `"Hello, world!"` par `"Hello, Vix!"` dans `main.cpp`, puis relancez `vix main.cpp`. Le programme affiche alors `Hello, Vix!`.

## Compiler sans lancer

[`vix build`](/docs/toolchain/commands/build/) compile le fichier sans démarrer le programme :

```console
$ vix build main.cpp
```

Sous Linux et macOS, lancez l’exécutable obtenu avec `./main`. Sous Windows, utilisez `.\main.exe` dans PowerShell. Ces commandes exécutent le programme compilé indépendamment de Vix.

Pour choisir les paramètres Release :

```console
$ vix build main.cpp -r
```

Pour passer des arguments au programme lancé par Vix, placez-les après `--` :

```console
$ vix main.cpp -- input.txt
```

Ce programme ignore l’argument. Consultez les [arguments](/docs/standard/arguments/) lorsque votre programme doit le lire, puis créez un [projet natif](/learn/first-project/).
