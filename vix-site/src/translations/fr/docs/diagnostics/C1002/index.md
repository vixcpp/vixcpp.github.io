# C1002 : nom non déclaré

`compiler.undeclared_name` est une identité de diagnostic du compilateur. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Le compilateur a trouvé un nom non déclaré dans la portée visible à l'emplacement indiqué. Vérifiez son orthographe, l'ordre des déclarations, la qualification de l'espace de noms et les déclarations rendues disponibles par les en-têtes inclus avant de supposer qu'un paquet manque.

## Éléments requis

Le compilateur signale un identifiant non déclaré dans la portée. Sources d'éléments prises en charge : GCC|Clang. Gravité autorisée : error.

## Cause fréquente

Une déclaration est absente, mal orthographiée ou hors de portée.

## Exemple

```cpp
int main()
{
    return missing;
}
```

Avec le CLI `vix 3.0.0-dev.127227c` installé et GCC sous Linux x86-64, `vix build error.cpp` a renvoyé 1 et affiché :

```console
Compiling error 0.01s
error[C1002]: ‘missing’ was not declared in this scope
  --> error.cpp:3:12
  |
3 |     return missing;
  |            ^~~~~~~
  = help: Check the identifier's spelling, declaration, and scope.
```

## Vérifications

Déclarez la valeur voulue dans la portée ou corrigez une faute de frappe. Ces éléments n'identifient aucun en-tête manquant particulier.

Avec `CXX=clang++` dans le même environnement isolé, le CLI installé a également renvoyé 1. Clang a signalé `use of undeclared identifier 'missing'; did you mean 'using'?` comme `C1002`, et `expected expression` séparément comme `C0000`. Le second résultat reste visible au lieu d'être fusionné avec le premier. Une suggestion d'orthographe du compilateur est un élément fourni par ce compilateur, pas une affirmation de Vix qu'elle correspond à l'intention du développeur.

## Limites de cette classification

La reconnaissance des messages du compilateur et de l’éditeur de liens dépend du moteur et de son libellé. Les formes capturées prises en charge proviennent principalement de GCC/Clang et des éditeurs de liens GNU/Clang reconnus ; un test d’exécution MSVC réussi ne prouve pas que la grammaire des diagnostics MSVC soit complète. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code ne prouve pas quel en-tête est nécessaire. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L51)
- [`src/ErrorHandler.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L236)

<a id="related-diagnostics"></a>

## Documentation associée

- [C1001](/docs/diagnostics/C1001/)
- [C0000](/docs/diagnostics/C0000/)
