# vix::CancellationSource

**En-tête :** `<vix/Cancellation.hpp>` · **Espace de noms :** `vix`

## Déclaration

Extrait de l’interface publique ; l’état partagé privé et les corps des fonctions définies dans l’en-tête sont omis.

```cpp
class CancellationSource
{
public:
    CancellationSource();
    CancellationSource(const CancellationSource &) = default;
    CancellationSource(CancellationSource &&) noexcept = default;
    CancellationSource &operator=(const CancellationSource &) = default;
    CancellationSource &operator=(CancellationSource &&) noexcept = default;
    ~CancellationSource() = default;

    [[nodiscard]] CancellationToken token() const noexcept;
    [[nodiscard]] bool request_cancel() const noexcept;
    [[nodiscard]] bool is_cancel_requested() const noexcept;
};
```

Autorité permettant de demander une annulation coopérative.

Les copies partagent l’état d’annulation. La destruction seule ne demande pas d’annulation. Après un déplacement, l’objet source est vide ; `token()` retourne alors un jeton vide, mais `request_cancel()` et `is_cancel_requested()` exigent d’abord l’affectation d’une source valide. Les demandes et les observations sont coordonnées entre threads ; la modification simultanée du même objet source exige une synchronisation externe. La construction de l’état initial peut allouer de la mémoire.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Construction | Chaque construction par défaut alloue un état d’annulation partagé indépendant ; les copies partagent cet état. |
| Valeur de retour | `token()` partage l’accès en observation. Le premier `request_cancel()` retourne `true` ; les demandes ultérieures retournent `false`. |
| Durée de vie | Détruire une source libère sa part de propriété sans demander d’annulation ; les jetons survivants restent utilisables. |
| Sûreté entre threads | Les demandes et les observations concurrentes sont coordonnées. Modifier le même objet source par affectation ou déplacement exige une synchronisation. |
| Blocage et exceptions | La première demande invoque les rappels de manière synchrone et peut attendre leur fin. Une exception qui s’échappe d’un rappel termine le processus. |
| Garantie | Une demande enregistrée n’établit pas qu’une opération s’est arrêtée ou a retourné un achèvement annulé. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`construction`](#construction) | La construction par défaut crée un état ; la copie le partage et le déplacement transfère la propriété détenue par cet objet. |
| [`token`](#token) | `CancellationToken token() const noexcept` : fournit à un observateur un jeton partageant l’état. |
| [`request_cancel`](#request-cancel) | `bool request_cancel() const noexcept` : enregistre la première demande et invoque les rappels. Retourne `true` uniquement pour la première demande. |
| [`is_cancel_requested`](#is-cancel-requested) | `bool is_cancel_requested() const noexcept` : indique si une demande a été enregistrée. |

## Contrats des membres

### Construction

```cpp
CancellationSource();

CancellationSource(const CancellationSource &) = default;

CancellationSource(CancellationSource &&) noexcept = default;

CancellationSource &operator=(const CancellationSource &) = default;

CancellationSource &operator=(CancellationSource &&) noexcept = default;
```

Crée ou partage un état d’annulation.

### Token

`CancellationToken token() const noexcept`

Fournit à un observateur un jeton partageant l’état.

### Request Cancel

`bool request_cancel() const noexcept`

Enregistre la première demande et invoque les rappels de manière synchrone dans le thread qui la formule. Retourne `true` uniquement pour la première demande. Un observateur concurrent peut voir la demande pendant que les rappels s’exécutent encore : observer `true` ne prouve donc ni leur achèvement ni l’annulation d’une opération.

Le premier appel qui modifie l’état partagé sélectionne les rappels déjà enregistrés, puis les invoque après libération du verrou de cet état. Un appel ultérieur retourne `false` sans attendre la fin de ces invocations. L’ordre des rappels retenus n’est pas spécifié ; une exception échappant à un rappel termine le processus. Cet appel peut donc attendre le code applicatif malgré sa déclaration `noexcept`.

### Is Cancel Requested

`bool is_cancel_requested() const noexcept`

Indique si une demande a été enregistrée.

Cette observation est synchronisée avec l’indicateur de demande, mais ne constitue pas une barrière d’achèvement de l’opération. Après le déplacement de la source, réaffectez-la avant d’appeler ce membre ; `token()` reste disponible et retourne alors un jeton vide.

## Membres spéciaux

### Destructeur

`~CancellationSource() = default;`

Libère une part de propriété de l’état partagé sans demander d’annulation.

## Exemple

```cpp
vix::CancellationSource source;
auto token = source.token();

bool first_request = source.request_cancel();
bool observed = token.is_cancel_requested();
```

La première demande retourne `true` ; `observed` vaut ensuite `true` pour ce jeton. La demande n’arrête pas à elle seule un thread ou une opération. Voir [achèvement et annulation](/docs/standard/cancellation/).

## Code source

- [Cancellation.hpp : déclaration de la source et comportement de la demande partagée](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Cancellation.hpp#L659)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/cancellation/)
