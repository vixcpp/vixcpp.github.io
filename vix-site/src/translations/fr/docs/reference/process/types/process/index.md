# vix::process::Process

**En-tête :** `<vix/process/Process.hpp>` · **Espace de noms :** `vix::process`

Handle propriétaire d’un enfant géré, déplaçable mais non copiable. Conservez-le pendant les appels à ses membres ; coordonnez le transfert des extrémités et la destruction avec tout autre accès.

## Déclaration

```cpp
class Process
{
public:
    Process() = delete;
    Process(const Process&) = delete;
    Process& operator=(const Process&) = delete;
    Process(Process&&) noexcept;
    Process& operator=(Process&&) = delete;
    ~Process() noexcept;

    [[nodiscard]] ProcessId id() const noexcept;
    [[nodiscard]] vix::Result<ExitStatus> wait();
    [[nodiscard]] vix::Completion<ExitStatus> wait(WaitOptions);
    [[nodiscard]] vix::Result<void> terminate();
    [[nodiscard]] vix::Result<ChildInput> take_stdin();
    [[nodiscard]] vix::Result<ChildOutput> take_stdout();
    [[nodiscard]] vix::Result<ChildOutput> take_stderr();

private:
    // Owning process state and implementation access omitted from this excerpt.
};
```

## Opérations publiques

| Déclaration | Contrat |
| --- | --- |
| [`Process() = delete`](#process-delete) | Obtenez un processus au moyen de `spawn()`. |
| [`Process(const Process &) = delete`](#process-const-process-delete) | Propriété exclusive. |
| [`Process &operator=(const Process &) = delete`](#process-operator-const-process-delete) | Propriété exclusive. |
| [`Process(Process &&) noexcept`](#process-process-noexcept) | Transfère l’observation du processus et les extrémités non transférées. |
| [`Process &operator=(Process &&) = delete`](#process-operator-process-delete) | L’affectation par déplacement n’est pas disponible. |
| [`~Process() noexcept`](#process-noexcept) | Ferme les extrémités non transférées et libère les ressources de contrôle ; ne tue pas l’enfant et ne l’attend pas. |
| [`ProcessId id() const noexcept`](#processid-id-const-noexcept) | Retourne une identité de diagnostic opaque ; ne l’interprétez pas comme un PID natif. |
| [`vix::Result<ExitStatus> wait()`](#vix-result-exitstatus-wait) | Bloque jusqu’à l’observation de la terminaison ou l’échec de l’attente ; les attentes répétées retournent l’état conservé. |
| [`vix::Completion<ExitStatus> wait(WaitOptions)`](#vix-completion-exitstatus-wait-waitoptions) | Bloque avec annulation ou échéance facultative ; interrompre l’attente n’arrête pas l’enfant. Les attentes simultanées partagent l’observation. |
| [`vix::Result<void> terminate()`](#vix-result-void-terminate) | Demande la terminaison forcée de cet enfant seulement ; n’attend pas de confirmation. |
| [`vix::Result<ChildInput> take_stdin()`](#vix-result-childinput-take-stdin) | Transfère une fois l’écrivain du tube stdin ; erreur si aucun tube n’est configuré ou si l’écrivain a déjà été récupéré. |
| [`vix::Result<ChildOutput> take_stdout()`](#vix-result-childoutput-take-stdout) | Transfère une fois le lecteur du tube stdout ; erreur si aucun tube n’est configuré ou si le lecteur a déjà été récupéré. |
| [`vix::Result<ChildOutput> take_stderr()`](#vix-result-childoutput-take-stderr) | Transfère une fois le lecteur du tube stderr ; erreur si aucun tube n’est configuré ou si le lecteur a déjà été récupéré. |


### `Process() = delete`

Obtenez un processus au moyen de `spawn()`.


### `Process(const Process &) = delete`

Propriété exclusive.

<span id="assignment"></span>

### `Process &operator=(const Process &) = delete`

Propriété exclusive.


### `Process(Process &&) noexcept`

Transfère l’observation du processus et les extrémités non transférées.


### `Process &operator=(Process &&) = delete`

L’affectation par déplacement n’est pas disponible.

<span id="destructor-process"></span>

### `~Process() noexcept`

Ferme les extrémités non transférées et libère les ressources de contrôle ; ne tue pas l’enfant et ne l’attend pas.

<span id="id"></span>

### `ProcessId id() const noexcept`

Retourne une identité de diagnostic opaque ; ne l’interprétez pas comme un PID natif.

<span id="wait"></span>

### `vix::Result<ExitStatus> wait()`

Bloque jusqu’à l’observation de la terminaison ou l’échec de l’attente ; les attentes répétées retournent l’état conservé.

<span id="wait-options"></span>

### `vix::Completion<ExitStatus> wait(WaitOptions)`

Bloque avec annulation ou échéance facultative ; interrompre l’attente n’arrête pas l’enfant. Les attentes simultanées partagent l’observation.

<span id="terminate"></span>

### `vix::Result<void> terminate()`

Demande la terminaison forcée de cet enfant seulement ; n’attend pas de confirmation.

<span id="take-stdin"></span>

### `vix::Result<ChildInput> take_stdin()`

Transfère une fois l’écrivain du tube stdin ; erreur si aucun tube n’est configuré ou si l’écrivain a déjà été récupéré.

<span id="take-stdout"></span>

### `vix::Result<ChildOutput> take_stdout()`

Transfère une fois le lecteur du tube stdout ; erreur si aucun tube n’est configuré ou si le lecteur a déjà été récupéré.

<span id="take-stderr"></span>

### `vix::Result<ChildOutput> take_stderr()`

Transfère une fois le lecteur du tube stderr ; erreur si aucun tube n’est configuré ou si le lecteur a déjà été récupéré.

## Propriété, échec et concurrence

Le handle possède l’observation du côté du parent et les extrémités de tubes qui n’ont pas été récupérées. L’enfant peut survivre à sa destruction. `wait()` observe et conserve la terminaison ; `terminate()` demande la terminaison forcée sans attendre. Le fournisseur synchronise les attentes simultanées et les demandes de terminaison au moyen de l’enregistrement d’observation partagé. `id()` lit également cet enregistrement sous le verrou du fournisseur. Les méthodes de transfert des extrémités modifient les champs de l’objet `Process` sans synchronisation : coordonnez leurs appels entre eux ainsi qu’avec le déplacement et la destruction. Ne détruisez ni ne déplacez l’objet pendant qu’un autre thread appelle l’un de ses membres. Aucune de ces opérations ne gère les descendants.

## Observation et état terminal

Un appel réussi à [`spawn()`](/docs/reference/process/functions/spawn/) retourne un handle valide même si l’enfant quitte immédiatement. `wait()` est synchrone : il ne vide pas les tubes, ne fait pas progresser de contexte d’exécution et ne lance pas de shell. Lorsque le fournisseur observe la sortie, il conserve un [`ExitStatus`](/docs/reference/process/types/exitstatus/) dans l’enregistrement de processus partagé. Les attentes ultérieures retournent cet état. Un code de sortie non nul correspond à une observation réussie avec `succeeded() == false` ; un `Result` en échec indique au contraire que l’observation elle-même a échoué. Sous POSIX, le fournisseur peut rapporter [`observation_lost`](/docs/reference/process/errors/observation_lost/) si un autre acteur a consommé l’état en dehors de ce handle.

La surcharge avec [`WaitOptions`](/docs/reference/process/types/waitoptions/) vérifie l’annulation et une échéance monotone entre deux interrogations non bloquantes de l’état. Elle peut retourner `Cancelled` ou un échec avec [`wait_timed_out`](/docs/reference/process/errors/wait_timed_out/) alors que l’enfant est encore actif. Elle vérifie d’abord la sortie à chaque interrogation : lorsque la sortie coïncide avec l’annulation ou l’expiration, elle peut l’emporter. Aucune des deux surcharges ne consomme un tube ni ne modifie sa propriété.

`terminate()` envoie `SIGKILL` sous POSIX ou utilise `TerminateProcess` sous Windows. Une demande réussie ne confirme pas la sortie ; appelez ensuite `wait()`. Elle cible uniquement l’enfant géré, et non ses descendants. Une demande après observation de la sortie rapporte [`already_exited`](/docs/reference/process/errors/already_exited/) ; une demande coïncidant avec la sortie peut produire une autre issue dépendant du système d’exploitation. Si l’observation a été perdue sous POSIX, Vix refuse la terminaison au moyen de ce handle pour éviter d’agir sur un identifiant natif éventuellement réutilisé.

`take_stdin()`, `take_stdout()` et `take_stderr()` exigent chacune le mode `pipe()` propre au flux concerné. Chaque méthode peut réussir une fois et transfère l’extrémité du parent. Un flux non configuré comme tube retourne [`stdio_not_piped`](/docs/reference/process/errors/stdio_not_piped/) ; une seconde récupération de la même extrémité retourne [`pipe_already_transferred`](/docs/reference/process/errors/pipe_already_transferred/). `merge_with_stdout()` ne crée pas d’extrémité stderr distincte. L’extrémité retournée peut survivre à l’objet `Process`, même si son tube peut ensuite se fermer ou atteindre la fin de fichier.

## Nettoyage et exceptions

La destruction libère sans attendre les extrémités non transférées et les ressources de contrôle du parent. Sous POSIX, un mécanisme de collecte en arrière-plan récupère l’état d’un enfant géré abandonné tant que le parent reste actif ; sous Windows, l’enfant continue après la fermeture de son handle d’observation. Les destructeurs ne peuvent pas rapporter les erreurs natives de fermeture. Les déclarations explicites `noexcept` ci-dessus sont les seules garanties d’exception C++ par membre déclarées dans cet en-tête ; les échecs ordinaires de lancement et d’attente sont représentés par les types de retour. Ne détruisez pas l’objet pendant qu’un autre thread exécute l’un de ses membres.

## Exemple

Pour un `Process` retourné par `spawn()`, observez la terminaison séparément de la réussite propre à l’enfant :

```cpp
auto observed = child.wait();

if (!observed)
{
    // The parent could not observe the child's exit status.
}
else if (!observed.value().succeeded())
{
    // The child terminated, but did not report a successful exit.
}
```

Voir [création d’un processus](/docs/domains/process/getting-started/) pour un exemple de lancement complet.

## Code source

- [Process.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp#L269)
- [Fournisseur POSIX: Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows: handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Contrat conceptuel](/docs/domains/process/termination-and-cleanup/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
