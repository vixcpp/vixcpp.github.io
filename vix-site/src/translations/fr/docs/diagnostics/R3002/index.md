# R3002: Déverrouillage d’un mutex sans en être propriétaire

`runtime.mutex_unlock_without_ownership` est une identité de diagnostic d’exécution. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

ThreadSanitizer a signalé le déverrouillage d’un mutex dont la propriété n’a pas été établie. Son libellé peut désigner un mutex déjà déverrouillé ou un déverrouillage par le mauvais thread ; Vix ne prétend pas distinguer ces cas lorsque le rapport ne le permet pas.

## Éléments requis

Rapport TSan corroboré indiquant le déverrouillage d’un mutex déjà déverrouillé ou par le mauvais thread. Source prise en charge : ThreadSanitizer. Gravités autorisées : erreur ou avertissement.

## Cause courante

Par exemple, appeler `pthread_cond_wait` sans posséder d’abord son mutex, déverrouiller un mutex deux fois ou le déverrouiller depuis un autre thread.

## Exemple

Ce fragment viole les règles de propriété de `std::mutex` ; le thread courant n’a jamais verrouillé `mutex` :

```cpp
std::mutex mutex;
mutex.unlock(); // Invalid: this thread does not own the mutex.
```

Il illustre la situation signalée, mais n’est pas un programme à exécuter. La classification TSan prise en charge dépend d’un rapport corroboré ; cette seule forme de code source ne garantit pas un diagnostic précis sur chaque hôte.

## Points à vérifier

Verrouillez le mutex avant l’attente et conservez sa propriété pendant l’appel d’attente sur la variable de condition. En C++ courant, `std::unique_lock<std::mutex>` peut exprimer cette propriété lors de l’appel à `std::condition_variable::wait`. Vérifiez le protocole de synchronisation et son prédicat : un verrou seul ne rend pas sûr un prédicat incorrect.

## Limites de cette classification

Cette identité ne signifie pas qu’un interblocage s’est produit. La disponibilité de ThreadSanitizer dépend de l’hôte. Une sortie stderr arbitraire de l’application, une expression correspondante sans provenance du rapport ou un signal du processus ne suffisent pas. Un processus enfant doté des mêmes privilèges peut falsifier les artefacts du rapport. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise également que le libellé de TSan ne distingue pas les deux possibilités. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L56)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L110)

<a id="related-diagnostics"></a>

## Documentation associée

- [R3001](/docs/diagnostics/R3001/)
- [R0000](/docs/diagnostics/R0000/)
