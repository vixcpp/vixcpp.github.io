# vix::process::ChildOutput

**En-tête :** `<vix/process/ChildOutput.hpp>` · **Espace de noms :** `vix::process`

Lecteur exclusif du parent pour le stdout ou le stderr de l’enfant raccordé à un tube. Ne fermez pas cet objet pendant qu’une autre opération y lit.

## Déclaration

Extrait de l’interface publique ; l’état du handle natif privé est omis.

```cpp
class ChildOutput
{
public:
    ChildOutput() = delete;
    ChildOutput(const ChildOutput &) = delete;
    ChildOutput &operator=(const ChildOutput &) = delete;
    ChildOutput(ChildOutput &&) noexcept;
    ChildOutput &operator=(ChildOutput &&) = delete;
    ~ChildOutput() noexcept;

    [[nodiscard]] bool is_open() const noexcept;
    [[nodiscard]] vix::Result<std::size_t> read_some(
        std::span<std::byte>);
    [[nodiscard]] vix::Result<void> close();
};
```

## Opérations publiques

| Déclaration | Contrat |
| --- | --- |
| [`ChildOutput() = delete`](#childoutput-delete) | Obtenez cette extrémité par `Process::take_stdout()` ou `take_stderr()`. |
| [`ChildOutput(const ChildOutput &) = delete`](#childoutput-const-childoutput-delete) | La propriété de l’extrémité est exclusive. |
| [`ChildOutput &operator=(const ChildOutput &) = delete`](#childoutput-operator-const-childoutput-delete) | La propriété de l’extrémité est exclusive. |
| [`ChildOutput(ChildOutput &&) noexcept`](#childoutput-childoutput-noexcept) | Transfère l’extrémité. |
| [`ChildOutput &operator=(ChildOutput &&) = delete`](#childoutput-operator-childoutput-delete) | L’affectation par déplacement n’est pas disponible. |
| [`~ChildOutput() noexcept`](#childoutput-noexcept) | Ferme l’extrémité restante sans rapporter les erreurs de fermeture ni terminer l’enfant. |
| [`bool is_open() const noexcept`](#bool-is-open-const-noexcept) | Indique la propriété de l’extrémité, pas si l’enfant est actif ni si des octets sont en mémoire tampon. |
| [`vix::Result<std::size_t> read_some(std::span<std::byte>)`](#vix-result-std-size-t-read-some-std-span-std-byte) | Lecture partielle bloquante d’octets ; zéro pour un tampon non vide signifie la fin de fichier, mais un tampon vide retourne également zéro. |
| [`vix::Result<void> close()`](#vix-result-void-close) | Ferme le lecteur ; conserve l’erreur de fermeture pour une observation ultérieure. |


### `ChildOutput() = delete`

Obtenez cette extrémité par `Process::take_stdout()` ou `take_stderr()`.


### `ChildOutput(const ChildOutput &) = delete`

La propriété de l’extrémité est exclusive.

<span id="assignment"></span>

### `ChildOutput &operator=(const ChildOutput &) = delete`

La propriété de l’extrémité est exclusive.


### `ChildOutput(ChildOutput &&) noexcept`

Transfère l’extrémité.


### `ChildOutput &operator=(ChildOutput &&) = delete`

L’affectation par déplacement n’est pas disponible.

<span id="destructor-childoutput"></span>

### `~ChildOutput() noexcept`

Ferme l’extrémité restante sans rapporter les erreurs de fermeture ni terminer l’enfant.

<span id="is-open"></span>

### `bool is_open() const noexcept`

Indique la propriété de l’extrémité, pas si l’enfant est actif ni si des octets sont en mémoire tampon.

<span id="read-some"></span>

### `vix::Result<std::size_t> read_some(std::span<std::byte>)`

Lecture partielle bloquante d’octets ; zéro pour un tampon non vide signifie la fin de fichier, mais un tampon vide retourne également zéro.

<span id="close"></span>

### `vix::Result<void> close()`

Ferme le lecteur ; conserve l’erreur de fermeture pour une observation ultérieure.

## Propriété, échec et concurrence

Après le transfert par `Process::take_stdout()` ou `take_stderr()`, l’extrémité possède une ressource de tube native. Son destructeur la ferme sans rapporter d’erreur de fermeture. Une lecture peut bloquer ; l’appelant doit conserver l’objet et le tampon jusqu’au retour de l’appel. La fermeture, le déplacement ou la destruction simultanés avec une lecture sur le même objet n’ont aucun contrat de synchronisation. Des instances `ChildOutput` distinctes peuvent être lues indépendamment, avec une coordination adaptée si les deux flux appartiennent au même enfant.

## Lecture et fin de fichier

`read_some()` emprunte sa vue modifiable pour une lecture native synchrone. L’appel peut bloquer jusqu’à l’arrivée d’octets ou la fermeture de tous les écrivains ; un résultat positif peut être inférieur à la taille de la vue. Avec une vue non vide, zéro signifie la fin de fichier. Une vue vide retourne aussi zéro sans effectuer d’E/S et ne permet donc pas de tester la fin de fichier. Une lecture échouée peut rapporter [`pipe_read_failed`](/docs/reference/process/errors/pipe_read_failed/) au lieu d’un nombre d’octets. Les octets ne sont pas des messages : une écriture de l’enfant peut nécessiter plusieurs lectures du parent, et une lecture peut contenir plusieurs écritures de l’enfant. L’API ne décode pas le texte, ne collecte pas toute la sortie et n’impose aucune limite de taille totale.

`close()` libère le lecteur du parent et rapporte les erreurs natives de fermeture ; un échec est conservé. Une seconde fermeture après réussite viole le contrat. `is_open()` peut rester vrai après la fin de fichier, car l’objet C++ peut encore posséder le descripteur. Fermer le lecteur abandonne les données non lues et peut provoquer, lors d’une écriture ultérieure de l’enfant, le comportement du système d’exploitation associé à un tube sans lecteur.

Le descripteur et l’état de fermeture ne sont pas synchronisés pour l’utilisation simultanée d’un même `ChildOutput`. Conservez l’objet et la vue de destination pendant la lecture. Si stdout et stderr utilisent tous deux un tube, videz-les avec une progression indépendante ou fusionnez-les explicitement ; sinon, un enfant bloqué peut empêcher `wait()` de se terminer.

## Exemple

Pour un `ChildOutput reader` récupéré d’un processus dont stdout ou stderr utilise un tube :

```cpp
std::byte buffer[4096]{};
auto received = reader.read_some(buffer);
```

Vérifiez `received` ; avec ce tampon non vide, un nombre d’octets positif peut être inférieur à sa capacité, tandis que zéro signifie la fin de fichier. Videz les deux flux de sortie si nécessaire pour éviter la contre-pression ; voir [flux et tubes](/docs/domains/process/streams-and-pipes/).

## Code source

- [ChildOutput.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/ChildOutput.hpp)
- [Fournisseur POSIX: Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows: handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Contrat conceptuel](/docs/domains/process/streams-and-pipes/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
