# R2002: Division par zéro

`runtime.division_by_zero` est une identité de diagnostic d’exécution. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

UndefinedBehaviorSanitizer a signalé une division par zéro avec des éléments concordants. Vérifiez le dénominateur et le chemin d’entrée qui le produit ; SIGFPE seul ne prouve pas une division par zéro.

## Éléments requis

Rapport corroboré de division par zéro. Source prise en charge : UndefinedBehaviorSanitizer. Gravité autorisée : erreur.

## Cause courante

Le dénominateur n’a pas été vérifié sur le chemin d’exécution emprunté.

## Exemple

```cpp
int main()
{
    volatile int zero = 0;
    return 1 / zero;
}
```

Avec la CLI `vix 3.0.0-dev.127227c` installée sur Linux x86-64, `vix run R2002.cpp --ubsan` s’est terminé avec le code 1 et a affiché :

```console
Compiling R2002 0.09s
error[R2002]: division by zero
  --> R2002.cpp:4:14
```

Les temps de compilation et les emplacements du rapport de l’outil de détection peuvent varier selon la chaîne d’outils et l’exécution. Le résultat obtenu constitue un élément pour cette exécution, sans prouver que tous les défauts seront détectés.

## Points à vérifier

Vérifiez le dénominateur avant la division. Choisissez un traitement d’erreur adapté à l’application plutôt que de renvoyer silencieusement zéro.

## Limites de cette classification

SIGFPE peut avoir d’autres causes. L’association d’ASan et d’UBSan peut ne laisser que les éléments UBSan bruts ; Vix.cpp n’attribue pas cette identité sans rapport corroboré.

Le catalogue précise également que SIGFPE seul est insuffisant. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L68)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L99)

<a id="related-diagnostics"></a>

## Documentation associée

- [R0000](/docs/diagnostics/R0000/)
- [R2001](/docs/diagnostics/R2001/)
