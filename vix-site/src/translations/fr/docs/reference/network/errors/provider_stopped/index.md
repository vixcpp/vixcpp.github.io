# vix::network::provider_stopped

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `22`

```cpp
inline constexpr auto provider_stopped = vix::ErrorIdentity::define<"vix.network">(22);
```

Une opération a été demandée après l’arrêt de son fournisseur ou la perte de son autorité sur le cycle de vie, ou une opération en file n’a pas pu être admise par un fournisseur actif. `run()` et `poll()` coopératif peuvent aussi rapporter cette identité pour un fournisseur indisponible.

## Traitement

Maintenez le fournisseur disponible jusqu’à l’achèvement des opérations dépendantes. Après un arrêt réussi, créez un nouveau fournisseur pour du nouveau travail ; ne supposez pas qu’un fournisseur arrêté peut être redémarré sans contrat public explicite.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

Ici, `provider` est un fournisseur Network coopératif. `poll()` n’est pas l’API de progression d’un fournisseur à threads.

```cpp
auto progress = provider.poll();
if (!progress && progress.error().identity() == vix::network::provider_stopped)
{
    // Stop driving this provider.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L211)
- [Network.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
