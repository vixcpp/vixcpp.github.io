## Comparer et traiter les erreurs {#handling}

Pour choisir une récupération, examinez [`error.identity()`](/docs/reference/standard/types/error/#identity) et comparez l'[`ErrorIdentity`](/docs/reference/standard/types/erroridentity/#operator-equal) **entière**. Deux composants peuvent attribuer le code `1` ; comparer seulement [`code()`](/docs/reference/standard/types/erroridentity/#code) confondrait des échecs indépendants.

**Extrait — les identités sont déclarées par la bibliothèque :**

```cpp
if (error.identity() == config_errors::missing_value)
{
    // Supply a documented default, if the application policy permits it.
}
else if (error.identity() == config_errors::invalid_format)
{
    // Ask for corrected input.
}
else
{
    // Preserve or report the unrecognized error.
}
```

Reconnaître n'est que la première étape. L'appelant peut récupérer, ajouter un contexte, propager inchangé, traduire avec une cause ou signaler l'échec. Une ressource facultative absente peut parfois être créée ; un refus de permission appelle généralement une autre réponse. La décision dépend du contrat de l'opération, pas du libellé du message. Comparer l'erreur externe n'inspecte pas automatiquement ses causes ; parcourez explicitement [`cause()`](/docs/reference/standard/types/error/#cause) si l'identité sous-jacente importe.

Les identités publiées par Vix, notamment celles de [Files](/docs/reference/files/errors/) et de [Process](/docs/reference/process/errors/), illustrent des domaines distincts. Le même code n'a pas nécessairement le même sens d'un domaine à l'autre.
