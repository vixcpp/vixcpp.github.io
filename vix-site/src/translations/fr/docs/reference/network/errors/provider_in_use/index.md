# vix::network::provider_in_use

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `20`

```cpp
inline constexpr auto provider_in_use = vix::ErrorIdentity::define<"vix.network">(20);
```

`Provider::shutdown()` a trouvé des ressources ou opérations dépendantes encore actives. Le fournisseur ne peut pas terminer son arrêt ordonné tant que ces dépendances subsistent. Elles peuvent comprendre des connexions, des sockets d’écoute ou des emprunts d’opération.

## Traitement

Observez l’issue terminale des opérations, fermez les connexions et les sockets d’écoute possédés, puis libérez leurs handles avant de redemander l’arrêt. Une demande d’annulation réussie ne prouve pas à elle seule que son opération est terminée.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

Ici, `provider` est un fournisseur Network actif. L’appel échoué ne signifie pas que l’arrêt est terminé.

```cpp
auto stopped = provider.shutdown();
if (!stopped && stopped.error().identity() == vix::network::provider_in_use)
{
    // Finish operations and release provider-owned resources first.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L163)
- [Engine.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
