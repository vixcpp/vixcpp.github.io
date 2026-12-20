# vix::CancellationToken

**En-tête :** `<vix/Cancellation.hpp>` · **Espace de noms :** `vix`

## Déclaration

Extrait de l’interface publique ; l’état partagé privé et les corps des fonctions définies dans l’en-tête sont omis.

```cpp
class CancellationToken
{
public:
    CancellationToken() noexcept = default;
    CancellationToken(const CancellationToken &) = default;
    CancellationToken(CancellationToken &&) noexcept = default;
    CancellationToken &operator=(const CancellationToken &) = default;
    CancellationToken &operator=(CancellationToken &&) noexcept = default;
    ~CancellationToken() = default;

    [[nodiscard]] bool is_cancel_requested() const noexcept;
    [[nodiscard]] CancellationRegistration on_cancel(
        std::function<void()> callback) const;
};
```

Observation en lecture seule et rappels pour une demande d’annulation.

Un jeton construit par défaut est vide, ne signale jamais de demande et retourne de `on_cancel` un enregistrement vide sans invoquer le rappel. Les copies partagent l’état. Un jeton après déplacement est vide et se comporte comme un jeton construit par défaut. Un rappel enregistré après l’annulation s’exécute immédiatement dans le thread appelant. Un rappel enregistré avant l’annulation s’exécute dans le thread qui formule la demande, au plus une fois, dans un ordre non spécifié. Les exceptions qui s’échappent des rappels terminent le processus. La demande ne prouve pas qu’une opération s’est arrêtée.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Construction | Le jeton construit par défaut est vide ; la copie partage l’état d’une source. |
| Valeur de retour | `is_cancel_requested()` observe le drapeau. `on_cancel` retourne un enregistrement non copiable lorsqu’il est actif. |
| Préconditions | Le rappel doit être non vide ; un rappel vide termine le processus. |
| Moment d’invocation | Un rappel tardif s’exécute immédiatement avant le retour de l’enregistrement. Un rappel antérieur s’exécute dans le thread de la première demande ; l’ordre est non spécifié. |
| Durée de vie | Un jeton vide produit un enregistrement vide. Un enregistrement actif doit satisfaire aux exigences de durée de vie des captures du rappel. |
| Sûreté entre threads | L’observation et l’enregistrement dans l’état partagé sont coordonnés avec les demandes. Les modifications concurrentes d’un même objet jeton exigent une synchronisation. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`construction`](#construction) | La construction par défaut crée un jeton vide ; la copie partage l’état et le déplacement transfère la propriété de cet objet. |
| [`is_cancel_requested`](#is-cancel-requested) | `bool is_cancel_requested() const noexcept` : observe le drapeau de demande partagé. |
| [`on_cancel`](#on-cancel) | `CancellationRegistration on_cancel(std::function<void()> callback) const` : enregistre un rappel non vide ; l’enregistrement retourné possède sa durée de vie. |

## Contrats des membres

### Construction

```cpp
CancellationToken() noexcept = default;

CancellationToken(const CancellationToken &) = default;

CancellationToken(CancellationToken &&) noexcept = default;

CancellationToken &operator=(const CancellationToken &) = default;

CancellationToken &operator=(CancellationToken &&) noexcept = default;
```

Jeton vide ou partageant un état.

### Is Cancel Requested

`bool is_cancel_requested() const noexcept`

Observe le drapeau de demande partagé. Cela n’attend pas la fin des rappels et n’établit pas qu’une opération participante s’est arrêtée.

### On Cancel

`CancellationRegistration on_cancel(std::function<void()> callback) const`

Enregistre un rappel non vide ; l’enregistrement retourné contrôle sa durée de vie. Si l’annulation s’est déjà produite, le rappel s’exécute immédiatement et l’enregistrement retourné est vide. L’appel peut donc bloquer pendant l’exécution du rappel fourni par l’utilisateur.

## Membres spéciaux

### Destructeur

`~CancellationToken() = default;`

Libère une part d’observation de l’état partagé.

## Exemple

```cpp
vix::CancellationSource source;
vix::CancellationToken token = source.token();

auto registration = token.on_cancel([]()
{
    // Record a request or notify application-owned state.
});
```

Gardez `registration` en vie tant que son rappel peut être nécessaire. Demander l’annulation peut invoquer le rappel de manière synchrone ; voir [achèvement et annulation](/docs/standard/completion-cancellation/).

## Code source

- [Cancellation.hpp : déclaration du jeton et enregistrement des rappels](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Cancellation.hpp#L419)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/completion-cancellation/)
