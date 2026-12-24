# vix::CancellationRegistration

**En-tête :** `<vix/Cancellation.hpp>` · **Espace de noms :** `vix`

## Déclaration

Extrait de l’interface publique ; les corps des fonctions définies dans l’en-tête et l’état privé du rappel sont omis.

```cpp
class CancellationRegistration
{
public:
    CancellationRegistration() noexcept = default;
    CancellationRegistration(const CancellationRegistration &) = delete;
    CancellationRegistration &operator=(const CancellationRegistration &) = delete;
    CancellationRegistration(CancellationRegistration &&other) noexcept;
    CancellationRegistration &operator=(CancellationRegistration &&other) noexcept;
    ~CancellationRegistration();

    void reset() noexcept;
};
```

Handle de durée de vie non copiable pour un rappel d’annulation.

La destruction appelle `reset()`. En dehors des rappels, la réinitialisation attend normalement la fin d’une invocation en cours ; depuis un rappel, elle n’attend pas. Gardez les objets capturés en vie jusqu’à la fin d’un rappel déjà en cours. Ne réinitialisez pas le même enregistrement simultanément sans synchronisation.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Propriété | Propriétaire RAII non copiable d’un enregistrement de rappel. Un enregistrement construit par défaut ou après déplacement est vide. |
| Destruction et réinitialisation | Les deux désenregistrent le rappel. En dehors d’un rappel, `reset()` attend normalement la fin d’une invocation en cours ; depuis un rappel, il n’attend pas. |
| Préconditions | Gardez les ressources capturées en vie jusqu’à la fin de toute invocation déjà commencée. Ne gardez pas un verrou nécessaire au rappel pendant l’attente dans `reset()`. |
| Sûreté entre threads | La destruction coordonne avec l’annulation ; ne réinitialisez ni ne déplacez simultanément le même objet d’enregistrement. |
| Échec | `reset()` est `noexcept` ; les exceptions issues du rappel terminent le processus pendant son invocation. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`construction`](#construction) | La construction par défaut crée un handle vide ; la construction par déplacement transfère la propriété de l’enregistrement. La construction par copie est supprimée. |
| [`operator_assign`](#operator-assign) | `CancellationRegistration& operator=(CancellationRegistration&&) noexcept` : désenregistre l’ancien rappel et adopte le nouveau. La copie est supprimée. |
| [`destruction`](#destruction) | `~CancellationRegistration()` : désenregistre le rappel à la destruction. |
| [`reset`](#reset) | `void reset() noexcept` : empêche toute nouvelle invocation ; attend une invocation en cours en dehors d’un rappel. |

## Contrats des membres

### Construction

```cpp
CancellationRegistration() noexcept = default;

CancellationRegistration(const CancellationRegistration &) = delete;

CancellationRegistration(CancellationRegistration &&other) noexcept;
```

Crée un handle vide ou prend la propriété d’un enregistrement.

### Operator Assign

```cpp
CancellationRegistration &operator=(const CancellationRegistration &) = delete;

CancellationRegistration &operator=(CancellationRegistration &&other) noexcept;
```

Désenregistre l’ancien rappel et adopte le nouveau. La copie est supprimée.

La destination exécute d’abord son ancien `reset()` : l’affectation par déplacement peut donc attendre la fin de son ancien rappel. La source devient vide. Déplacer un enregistrement transfère la responsabilité du désenregistrement ; cela ne demande pas l’annulation et n’invoque pas le rappel.

### Destruction

`~CancellationRegistration()`

Désenregistre le rappel à la destruction.

### Reset

`void reset() noexcept`

Empêche toute nouvelle invocation ; attend une invocation en cours en dehors d’un rappel.

Les appels répétés sur un enregistrement vide sont sûrs. Si un rappel a déjà commencé, le chemin ordinaire attend sa fin ; l’appelant peut ensuite libérer les objets capturés. Depuis *n’importe quel* rappel d’annulation sur le thread appelant, `reset()` saute cette attente pour éviter les cycles entre rappels. Un rappel exécuté en parallèle peut alors continuer après le retour de `reset()` ; l’appelant doit conserver ses captures indépendamment. Cette méthode est `noexcept` et n’indique pas si une invocation avait déjà démarré.

## Exemple

```cpp
vix::CancellationSource source;
int calls = 0;

auto registration = source.token().on_cancel([&calls]()
{
    ++calls;
});

registration.reset();
bool first_request = source.request_cancel();
```

Dans cette séquence exécutée par un seul thread, le rappel a été désenregistré avant la demande : `calls` reste donc égal à zéro. `reset()` peut attendre lorsqu’une invocation est déjà en cours dans un autre thread ; voir [achèvement et annulation](/docs/standard/cancellation/).

## Code source

- [Cancellation.hpp : déclaration de l’enregistrement et destruction dans l’en-tête](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Cancellation.hpp#L228)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/cancellation/)
