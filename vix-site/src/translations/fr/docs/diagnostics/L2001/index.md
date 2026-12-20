# L2001 : symbole défini plusieurs fois

`linker.duplicate_symbol` est une identité de diagnostic de l'éditeur de liens. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

L'éditeur de liens a trouvé plusieurs définitions d'un symbole dans les entrées liées. Examinez les objets et les bibliothèques présents, ainsi que les définitions des en-têtes ; des objets générés peuvent participer au même échec.

## Éléments requis

L'éditeur de liens signale plusieurs définitions. Source d'éléments prise en charge : éditeur de liens. Gravité autorisée : error.

## Cause fréquente

La même définition à liaison externe apparaît plusieurs fois.

## Exemple

**a.cpp**

```cpp
int duplicate = 1;

int main()
{
    return duplicate;
}
```

**b.cpp**

```cpp
int duplicate = 2;
```

Lorsque les deux unités de traduction ont été liées dans une seule cible exécutable, le CLI installé sous Linux x86-64 a classé l'erreur de définitions multiples comme `L2001`. Le message exact de l'éditeur de liens contient les chemins des objets et varie selon le répertoire de construction et l'éditeur de liens. Ces fragments de source doivent être construits comme unités de traduction distinctes ; inclure un fichier dans l'autre illustrerait une autre erreur.

## Vérifications

Gardez une seule définition ; les autres unités de traduction peuvent utiliser `extern int duplicate;`. Les variables inline peuvent convenir pour des définitions intentionnelles dans les en-têtes à partir de C++17.

## Limites de cette classification

La reconnaissance des messages du compilateur et de l’éditeur de liens dépend du moteur et de son libellé. Les formes capturées prises en charge proviennent principalement de GCC/Clang et des éditeurs de liens GNU/Clang reconnus ; un test d’exécution MSVC réussi ne prouve pas que la grammaire des diagnostics MSVC soit complète. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que des objets générés peuvent être impliqués. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L52)
- [`src/ErrorHandler.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L542)
- [`src/errors/build/CMakeBuildErrors.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1616)

<a id="related-diagnostics"></a>

## Documentation associée

- [L1001](/docs/diagnostics/L1001/)
- [L0000](/docs/diagnostics/L0000/)
