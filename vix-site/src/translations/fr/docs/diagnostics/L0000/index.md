# L0000 : diagnostic de l'éditeur de liens

`linker.unrecognized` est une identité de diagnostic de l'éditeur de liens. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

L'éditeur de liens externe a produit un résultat que Vix ne pouvait classifier plus précisément de façon sûre. Examinez son message d'origine et les objets fournis ; ce code de repli n'établit pas qu'un symbole, un fichier ou une bibliothèque précise manque.

## Éléments requis

Résultat de l'éditeur de liens sans critère plus précis pris en charge. Source d'éléments prise en charge : éditeur de liens. Gravités autorisées : error|warning|note.

## Cause fréquente

Utilisez le message d'origine, le code du problème de domaine conservé et les éléments du moteur pour déterminer la cause ; le code seul ne l'identifie pas.

## Exemple

La source suivante se compile, mais la commande demande une bibliothèque absente des chemins de recherche de l'éditeur de liens local :

```cpp
int main()
{
    return 0;
}
```

Avec ce fichier nommé `main.cpp`, le CLI `vix 3.0.0-dev.127227c` installé sous Linux x86-64 a renvoyé 1 pour `vix build main.cpp -l -lmissing_vix_example` et affiché :

```console
Compiling main 0.03s
error[L0000]: linking failed
  = note: Compilation succeeded, but the final executable could not be created.
  = help: check that every required .cpp file and library is included in the build
```

La durée peut varier. L'identité générique n'encode pas le nom de la bibliothèque indisponible ; examinez la sortie d'origine de l'éditeur de liens lorsqu'elle est disponible.

## Vérifications

Il n’existe pas de correction universelle. Traitez le problème observé après avoir examiné les éléments qui l’étayent. Ne modifiez pas la source ou la configuration sur la seule base de ce code de repli.

## Limites de cette classification

La reconnaissance des messages du compilateur et de l’éditeur de liens dépend du moteur et de son libellé. Les formes capturées prises en charge proviennent principalement de GCC/Clang et des éditeurs de liens GNU/Clang reconnus ; un test d’exécution MSVC réussi ne prouve pas que la grammaire des diagnostics MSVC soit complète. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code n'identifie pas l'entrée manquante. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L33)
- [`src/errors/RawLogDetectors.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/RawLogDetectors.cpp#L441)

<a id="related-diagnostics"></a>

## Documentation associée

- [L1001](/docs/diagnostics/L1001/)
- [L2001](/docs/diagnostics/L2001/)
