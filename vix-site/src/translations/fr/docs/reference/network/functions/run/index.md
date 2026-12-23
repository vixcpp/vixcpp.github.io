# vix::network::run<T>()

**En-tête :** `<vix/network/Provider.hpp>` · **Espace de noms :** `vix::network`

```cpp
template <class T>
vix::Result<vix::Completion<T>> run(Provider &, Operation<T> &&);
```

`T` est le type du résultat réussi, y compris `void`. `provider` doit posséder l’opération, et l’[`Operation<T>`](/docs/reference/network/types/operation/) rvalue est consommée une seule fois. L’appel admet et démarre une opération, puis bloque le thread appelant jusqu’à son achèvement terminal. Un `Result` extérieur en échec indique que l’admission ou la préparation par l’exécuteur a échoué. Un `Result` extérieur réussi contient un `Completion<T>` qui peut avoir réussi, échoué ou été annulé.

Un fournisseur d’arrière-plan progresse par son réacteur et ses travailleurs de continuation pendant l’attente de `run()`. Le thread propriétaire d’un fournisseur coopératif pilote des tours de progression bloquants pendant `run()`. Les appels réentrants depuis un contexte de progression du fournisseur sont rejetés avec `operation_in_progress` ; un fournisseur arrêté rapporte `provider_stopped`. L’exécuteur coopératif bloquant n’est pas pris en charge sur WASI Preview 2. Cet utilitaire n’est pas un planificateur général de coroutines et ne doit pas servir à abandonner une opération démarrée mais incomplète.

Les options d’annulation et d’échéance de l’opération régissent son attente et la progression des E/S. Sans elles, un pair qui ne progresse pas peut maintenir cet appel bloqué. `run()` possède son awaiter jusqu’à l’achèvement terminal ; tout tampon d’envoi ou de réception emprunté doit donc rester valide pendant tout l’appel.

## Exemple

```cpp
auto observed = vix::network::run(provider, provider.connect(endpoint));

if (!observed)
{
    // The runner could not start the operation.
}
else
{
    auto completion = observed.take();

    if (completion.status() == vix::CompletionStatus::Success)
    {
        auto connection = completion.take();
        // Use the connected transport.
    }
    else if (completion.status() == vix::CompletionStatus::Failure)
    {
        const vix::Error &error = completion.error();
        // Handle the connection failure.
    }
    else
    {
        // The operation was cancelled.
    }
}
```

Ici, `provider` et `endpoint` sont des objets existants. Le `Result` extérieur et le `Completion` intérieur décrivent des étapes d’échec distinctes. Voir le [programme complet en boucle locale](/docs/domains/network/getting-started/) pour la préparation et le nettoyage.

## Code source

- [Provider.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Provider.hpp#L115)
- [Provider.hpp : implémentation du modèle](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Provider.hpp#L1022)
- [Engine.cpp : progression et admission du fournisseur](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/providers-and-progress/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
