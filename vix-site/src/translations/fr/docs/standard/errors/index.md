# Erreurs

Un échec opérationnel exige une identité reconnaissable par le programme et une explication compréhensible par une personne. [`vix::Error`](/docs/reference/standard/types/error/) contient les deux, avec éventuellement un contexte et une cause. [`vix::ErrorIdentity`](/docs/reference/standard/types/erroridentity/) est le couple stable domaine-code. `Error` est une valeur : sa construction ne lance aucune exception et n'affiche aucun diagnostic.

```text
Opération → Result<T> → réussite : T
                      → échec : Error → identité + message + contextes + cause éventuelle
```

[`Result<T>`](/docs/reference/standard/types/result/) transporte la réussite ou l'échec d'une opération. [`Completion<T>`](/docs/reference/standard/types/completion/) concerne les opérations asynchrones achevées. Aucun ne modifie l'identité de l'`Error` portée. Une `Error` peut aussi exister indépendamment pendant qu'une bibliothèque prépare ou traduit un échec.

## Choisir le bon canal

| Mécanisme | Ce qu'il communique |
| --- | --- |
| `Error` | Un échec opérationnel doté d'une identité exploitable par le programme. |
| `Result` échoué | L'alternative d'échec d'une issue retournée. |
| Exception C++ | Un transfert de contrôle par les exceptions ; les exceptions arbitraires ne sont pas converties automatiquement. |
| Violation de contrat | Un usage incorrect d'une interface, comme l'accès à la mauvaise alternative de `Result` ; elle peut terminer le processus. |
| Diagnostic du compilateur ou [du Toolchain](/docs/diagnostics/) | Un problème de construction ou d'exécution du programme. |
| Code de sortie | Une décision de l'application à sa terminaison. |

L'application peut associer une identité à un code de sortie ou à un diagnostic. L'identité n'est ni une exception ni un état de sortie. Le message destiné à l'humain aide au signalement, mais ne doit pas décider de la récupération.
