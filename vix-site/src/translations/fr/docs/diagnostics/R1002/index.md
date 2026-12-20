# R1002: Dépassement de tampon sur le tas

`runtime.heap_buffer_overflow` est une identité de diagnostic d’exécution. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

AddressSanitizer a signalé un accès au-delà d’une allocation sur le tas, avec des éléments concordants dans son rapport. Le rapport décrit l’adresse consultée et la limite de l’allocation, mais ne connaît pas la taille logique prévue pour la structure de données.

## Éléments requis

Rapport corroboré de dépassement de tampon sur le tas. Source prise en charge : AddressSanitizer. Gravité autorisée : erreur.

## Cause courante

Un indice, un incrément de pointeur ou un calcul de taille a franchi la limite d’une allocation.

## Exemple

```cpp
int main()
{
    int *values = new int[1];
    values[1] = 2;
    delete[] values;
}
```

Avec la CLI `vix 3.0.0-dev.127227c` installée sur Linux x86-64, `vix run R1002.cpp --asan` s’est terminé avec le code 134 et a affiché :

```console
Compiling R1002 0.11s
error[R1002]: heap buffer overflow
  --> R1002.cpp:4
```

Les temps de compilation et les emplacements du rapport de l’outil de détection peuvent varier selon la chaîne d’outils et l’exécution. Le résultat obtenu constitue un élément pour cette exécution, sans prouver que tous les défauts seront détectés.

## Points à vérifier

Utilisez un indice valide : `int* values = new int[1]; values[0] = 2; delete[] values;`. Préférez un conteneur dont la taille peut être vérifiée au point d’appel.

## Limites de cette classification

Cette identité ne détermine pas la taille d’allocation prévue et ne prouve pas que tous les accès hors limites sont détectables.

Le catalogue précise également qu’elle ne détermine pas les limites prévues. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L65)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L93)

<a id="related-diagnostics"></a>

## Documentation associée

- [R0000](/docs/diagnostics/R0000/)
- [R1004](/docs/diagnostics/R1004/)
