# R1001: Accès par un pointeur nul

`runtime.null_pointer_access` est une identité de diagnostic d’exécution. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

UndefinedBehaviorSanitizer a signalé une lecture, une écriture ou un accès à un membre par un pointeur nul, avec des éléments concordants dans son rapport. Un simple défaut de segmentation ne suffit pas : de nombreuses défaillances sans rapport aboutissent au même signal.

## Éléments requis

Lecture, écriture ou accès à un membre par un pointeur nul corroboré. Source prise en charge : UndefinedBehaviorSanitizer. Gravité autorisée : erreur.

## Cause courante

Un pointeur susceptible d’être nul a été utilisé sans vérifier qu’il désigne un objet encore vivant.

## Exemple

```cpp
int main()
{
    int *value = nullptr;
    return *value;
}
```

Avec la CLI `vix 3.0.0-dev.127227c` installée sur Linux x86-64, `vix run R1001.cpp --ubsan` s’est terminé avec le code 1 et a affiché :

```console
Compiling R1001 0.10s
error[R1001]: null pointer access
  --> R1001.cpp:4:13
```

Les temps de compilation et les emplacements du rapport de l’outil de détection peuvent varier selon la chaîne d’outils et l’exécution. Le résultat obtenu constitue un élément pour cette exécution, sans prouver que tous les défauts seront détectés.

## Points à vérifier

Établissez un objet valide avant l’accès : `int value = 1; int* pointer = &value; return *pointer;`. Si la valeur nulle est une entrée valide, vérifiez-la explicitement et traitez ce cas.

## Limites de cette classification

L’association d’ASan et d’UBSan peut produire des messages UBSan authentiques sur stderr sans rapport privé. Vix.cpp conserve ces éléments sans attribuer R1001. Un défaut de segmentation seul ne prouve pas un accès par pointeur nul.

Le catalogue précise également que SIGSEGV seul est insuffisant. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L64)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L87)

<a id="related-diagnostics"></a>

## Documentation associée

- [R0000](/docs/diagnostics/R0000/)
- [R4002](/docs/diagnostics/R4002/)
