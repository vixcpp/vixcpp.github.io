# R4002: Défaut de segmentation

`runtime.segmentation_fault` est une identité de diagnostic d’exécution. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Le processus enfant s’est terminé avec `SIGSEGV`, sans éléments corroborant une cause plus précise. Ce signal indique comment le processus s’est terminé, sans désigner le pointeur, le dépassement de limites ou le défaut de mappage qui en est à l’origine.

## Éléments requis

Processus enfant terminé par SIGSEGV sans cause confirmée. Source prise en charge : statut d’attente du processus. Gravité autorisée : erreur.

## Cause courante

Un accès mémoire invalide est courant, mais ce code n’identifie ni l’opération ni l’objet à l’origine du signal.

## Exemple

```cpp
int main()
{
    volatile int *value = nullptr;
    return *value;
}
```

Avec la CLI `vix 3.0.0-dev.127227c` installée sur Linux x86-64, `vix run R4002.cpp --diagnostics=off` s’est terminé avec le code 139 et a affiché :

```console
Compiling R4002 0.06s
error[R4002]: program terminated by signal 11
```

Les temps de compilation et les emplacements du rapport de l’outil de détection peuvent varier selon la chaîne d’outils et l’exécution. Le résultat obtenu constitue un élément pour cette exécution, sans prouver que tous les défauts seront détectés.

## Points à vérifier

Examinez un fichier core ou des éléments corroborés fournis par un outil de détection, puis corrigez l’accès démontré. N’appliquez pas une correction pour pointeur nul sur la seule base de ce code.

## Limites de cette classification

SIGSEGV seul ne prouve pas un déréférencement de pointeur nul. Il ne fournit pas, à lui seul, un emplacement fiable dans la source.

Le catalogue précise également que le signal seul ne prouve pas un accès par pointeur nul. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L67)
- [`src/errors/RawLogDetectors.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/RawLogDetectors.cpp#L774)

<a id="related-diagnostics"></a>

## Documentation associée

- [R0000](/docs/diagnostics/R0000/)
- [R1001](/docs/diagnostics/R1001/)
