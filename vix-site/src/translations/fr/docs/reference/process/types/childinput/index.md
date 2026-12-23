# vix::process::ChildInput

**En-tête :** `<vix/process/ChildInput.hpp>` · **Espace de noms :** `vix::process`

Écrivain exclusif du parent pour le stdin de l’enfant raccordé à un tube. Ne fermez pas cet objet pendant qu’une autre opération y écrit.

## Déclaration

Extrait de l’interface publique ; l’état du handle natif privé est omis.

```cpp
class ChildInput
{
public:
    ChildInput() = delete;
    ChildInput(const ChildInput &) = delete;
    ChildInput &operator=(const ChildInput &) = delete;
    ChildInput(ChildInput &&) noexcept;
    ChildInput &operator=(ChildInput &&) = delete;
    ~ChildInput() noexcept;

    [[nodiscard]] bool is_open() const noexcept;
    [[nodiscard]] vix::Result<std::size_t> write_some(
        std::span<const std::byte>);
    [[nodiscard]] vix::Result<void> close();
};
```

## Opérations publiques

| Déclaration | Contrat |
| --- | --- |
| [`ChildInput() = delete`](#childinput-delete) | Obtenez cette extrémité par `Process::take_stdin()`. |
| [`ChildInput(const ChildInput &) = delete`](#childinput-const-childinput-delete) | La propriété de l’extrémité est exclusive. |
| [`ChildInput &operator=(const ChildInput &) = delete`](#childinput-operator-const-childinput-delete) | La propriété de l’extrémité est exclusive. |
| [`ChildInput(ChildInput &&) noexcept`](#childinput-childinput-noexcept) | Transfère l’extrémité. |
| [`ChildInput &operator=(ChildInput &&) = delete`](#childinput-operator-childinput-delete) | L’affectation par déplacement n’est pas disponible. |
| [`~ChildInput() noexcept`](#childinput-noexcept) | Ferme l’extrémité restante sans rapporter les erreurs de fermeture ni terminer l’enfant. |
| [`bool is_open() const noexcept`](#bool-is-open-const-noexcept) | Indique la propriété de l’extrémité, pas si l’enfant est actif. |
| [`vix::Result<std::size_t> write_some(std::span<const std::byte>)`](#vix-result-std-size-t-write-some-std-span-const-std-byte) | Peut bloquer et écrire moins d’octets que demandé ; une vue vide réussit avec zéro. |
| [`vix::Result<void> close()`](#vix-result-void-close) | Ferme l’extrémité d’écriture pour que l’enfant puisse observer la fin de fichier ; conserve l’erreur de fermeture pour une observation ultérieure. |


### `ChildInput() = delete`

Obtenez cette extrémité par `Process::take_stdin()`.


### `ChildInput(const ChildInput &) = delete`

La propriété de l’extrémité est exclusive.

<span id="assignment"></span>

### `ChildInput &operator=(const ChildInput &) = delete`

La propriété de l’extrémité est exclusive.


### `ChildInput(ChildInput &&) noexcept`

Transfère l’extrémité.


### `ChildInput &operator=(ChildInput &&) = delete`

L’affectation par déplacement n’est pas disponible.

<span id="destructor-childinput"></span>

### `~ChildInput() noexcept`

Ferme l’extrémité restante sans rapporter les erreurs de fermeture ni terminer l’enfant.

<span id="is-open"></span>

### `bool is_open() const noexcept`

Indique la propriété de l’extrémité, pas si l’enfant est actif.

<span id="write-some"></span>

### `vix::Result<std::size_t> write_some(std::span<const std::byte>)`

Écriture partielle bloquante d’octets ; une vue vide réussit avec zéro ; un tube fermé est une erreur.

<span id="close"></span>

### `vix::Result<void> close()`

Ferme l’extrémité d’écriture pour que l’enfant puisse observer la fin de fichier ; conserve l’erreur de fermeture pour une observation ultérieure.

## Propriété, échec et concurrence

Après le transfert par `Process::take_stdin()`, l’extrémité possède une ressource de tube native. Son destructeur la ferme sans rapporter d’erreur de fermeture. Une écriture peut bloquer ; l’appelant doit conserver l’objet et le tampon jusqu’au retour de l’appel. La fermeture, le déplacement ou la destruction simultanés avec une écriture sur le même objet n’ont aucun contrat de synchronisation. Des instances `ChildInput` distinctes peuvent être utilisées indépendamment, sous réserve de la coordination par l’application des comportements concernant le même enfant.

## Transfert d’octets et fermeture

`write_some()` emprunte une vue pendant une écriture native synchrone. L’appel peut bloquer lorsque le tampon fini du tube est plein et retourner moins d’octets que la vue n’en contient ; avancez la vue du nombre retourné et réessayez si le protocole exige tous les octets. Une vue vide retourne zéro sans toucher au tube. Si l’enfant a fermé son extrémité de lecture, l’appel peut rapporter [`broken_pipe`](/docs/reference/process/errors/broken_pipe/). Sur les plateformes POSIX prises en charge, Vix traite `SIGPIPE` pour cette écriture afin de pouvoir retourner l’erreur ; les autres signaux en attente conservent leur sémantique. Une écriture réussie confirme l’acceptation par le tube, pas le traitement par l’enfant.

Fermer l’écrivain permet à un enfant qui attend la fin de fichier de terminer sa lecture après avoir consommé les octets en mémoire tampon, à condition qu’aucun autre écrivain ne reste ouvert. `close()` rapporte les erreurs natives de fermeture ; une erreur est conservée pour un appel ultérieur. Après une fermeture réussie, rappeler `close()` viole le contrat de cet objet. `is_open()` indique seulement la propriété de l’extrémité. Il ne permet pas de déterminer si l’enfant est encore actif ou si son extrémité de lecture est ouverte.

Le descripteur et l’état de fermeture ne sont pas synchronisés pour des opérations simultanées sur un même `ChildInput`. Conservez l’objet et son tampon d’entrée jusqu’au retour de l’appel bloquant. La destruction ferme l’extrémité sans rapporter d’erreur ; elle ne termine ni n’attend l’enfant.

## Exemple

Pour un `ChildInput writer` récupéré d’un processus dont le stdin utilise un tube :

```cpp
std::byte data[1]{std::byte{0x41}};
auto written = writer.write_some(data);
```

Vérifiez `written` et le nombre d’octets avant d’avancer dans un tampon d’entrée plus grand. Fermez l’écrivain lorsque l’entrée est terminée pour que l’enfant puisse observer la fin de fichier après la fermeture de tous les écrivains ; voir [flux et tubes](/docs/domains/process/streams-and-pipes/).

## Code source

- [ChildInput.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/ChildInput.hpp)
- [Fournisseur POSIX: Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows: handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Contrat conceptuel](/docs/domains/process/streams-and-pipes/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
