# Énumérations du Standard

L’énumération publique `CompletionStatus` classe les états terminaux des opérations.

- [`vix::CompletionStatus`](/docs/reference/standard/enums/completionstatus/) : état terminal d’un `Completion`.

`Success`, `Failure` et `Cancelled` sont les trois énumérateurs publics. Ils classent un résultat terminé ; l’énumération ne possède pas de valeur représentant un travail en attente. Examinez l’état avant de demander la valeur ou l’erreur d’un [`Completion`](/docs/reference/standard/types/completion/).

## Exemple

```cpp
if (completion.status() == vix::CompletionStatus::Cancelled)
{
    // This completion carries neither a value nor an Error.
}
```

Ici, `completion` est un `vix::Completion<int>`.

## Code source

- [Completion.hpp : énumération et types d’achèvement](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/standard/include/vix/Completion.hpp#L39)

## Documentation associée

- [Présentation du Standard](/docs/standard/)
- [Référence de l’API Standard](/docs/reference/standard/)
