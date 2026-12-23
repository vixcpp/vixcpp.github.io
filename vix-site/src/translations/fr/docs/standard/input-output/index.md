# Entrées et sorties

Un processus natif reçoit l’entrée standard, la sortie standard et la sortie d’erreur standard de son environnement. [`vix::input()`](/docs/reference/standard/functions/input/) lit stdin ; [`vix::print()`](/docs/reference/standard/functions/print/) écrit sur stdout. Vix Standard ne fournit pas d’équivalent pour stderr. Utilisez une interface C++ ou du système d’exploitation appropriée pour les diagnostics sur stderr.

Le shell établit les redirections et les tubes avant le démarrage du programme. Vix Standard lit et écrit les flux connectés ; il n’interprète ni `>` ni `|`. [`vix run`](/docs/toolchain/commands/run/#standard-streams-and-shell-redirection) démarre un exécutable de projet avec la gestion des flux décrite par le Toolchain.

## Choisir une opération

- [Print](/docs/standard/input-output/print/) explique les types acceptés, le formatage, les échecs d’écriture et la synchronisation des appels.
- [Input](/docs/standard/input-output/input/) explique les lignes, les tokens typés, les invites, les limites et la récupération après une entrée invalide.
- [Result et Error](/docs/standard/results/) expliquent le traitement d’une opération d’entrée en échec.

Dans un shell POSIX sous Linux ou macOS, `vix main.cpp < values.txt` lit un fichier, `vix main.cpp > output.txt` redirige stdout et `producer | vix main.cpp` établit un tube. PowerShell ne prend pas en charge la redirection d’entrée `<` de la même façon. Utilisez `Get-Content values.txt | vix main.cpp` pour transmettre le contenu du fichier et `vix main.cpp > output.txt` pour rediriger la sortie. Dans chaque cas, le shell fournit la connexion aux flux ; les appels à input et print ne changent pas.

`Print.hpp` et `Input.hpp` sont rejetés à la compilation sur Android et WASI dans Vix 3.0.2. L’en-tête général `<vix/standard.hpp>` les omet sur ces cibles. Les autres composants du Standard restent inclus séparément sous réserve des exigences C++20 et du SDK cible. Voir les [plateformes](/docs/platforms/).
