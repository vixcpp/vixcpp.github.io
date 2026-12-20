# Vix.cpp

**Une plateforme de programmation C++ pour le développement de logiciels natifs.**

Écrivez et exécutez des programmes C++20 avec un Standard commun, des bibliothèques système et un Toolchain intégré.

<div class="home-actions"><a class="home-action-primary" href="/downloads/">Obtenir Vix</a><a class="home-action-secondary" href="/learn/first-program/">Premiers pas</a><a class="home-action-text" href="/docs/">Documentation</a></div>

<!-- HOME_HERO_END -->

<section class="home-section home-platform" aria-labelledby="home-platform-title">
  <div class="home-section-heading"><p class="home-kicker">La plateforme</p><h2 id="home-platform-title">Des programmes C++, des outils qui coopèrent</h2><p>Vix réunit dans un même SDK des contrats de programmation communs, des capacités système, des outils de projet et la gestion des dépendances. Choisissez les composants dont votre programme a besoin.</p></div>
  <div class="home-foundations">
    <article><h3><a href="/docs/standard/">Standard</a></h3><p>Contrats communs pour les résultats, les erreurs, l’achèvement, l’annulation, le temps, les entrées, les sorties et les arguments.</p></article>
    <article><h3><a href="/docs/domains/">Domaines</a></h3><p>Bibliothèques système qui utilisent le Standard et documentent leurs limites selon les plateformes.</p></article>
    <article><h3><a href="/docs/toolchain/">Toolchain</a></h3><p>Créez, construisez, exécutez, testez et maintenez des fichiers source et des projets C++.</p></article>
    <article><h3><a href="/docs/toolchain/dependencies/">Paquets</a></h3><p>Déclarez des dépendances, consignez les versions retenues dans un fichier de verrouillage et utilisez Git ou un Registry configuré.</p></article>
  </div>
  <div class="home-domains"><h3>Six Domaines intégrés</h3><nav aria-label="Domaines Vix"><a href="/docs/domains/files/">Files</a><a href="/docs/domains/process/">Process</a><a href="/docs/domains/network/">Network</a><a href="/docs/domains/concurrency/">Concurrency</a><a href="/docs/domains/tls/">TLS</a><a href="/docs/domains/http/">HTTP</a></nav></div>
</section>

<section class="home-section" aria-labelledby="home-build-title">
  <div class="home-section-heading"><p class="home-kicker">Que pouvez-vous construire ?</p><h2 id="home-build-title">Quatre points de départ</h2><p>Ces exemples montrent dans quels cas Vix peut être utile. Ils ne limitent pas ce que vous pouvez développer en C++.</p></div>
  <div class="home-use-grid">
    <article class="home-use-card"><svg aria-hidden="true" viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="22" rx="3"/><path d="m8 12 5 4-5 4M16 21h8"/></svg><h3>Ligne de commande</h3><p>Développez des applications en ligne de commande, des utilitaires de développement et des outils d’automatisation en C++ avec le Toolchain Vix.</p><a href="/learn/first-program/">Exécuter un premier programme</a></article>
    <article class="home-use-card"><svg aria-hidden="true" viewBox="0 0 32 32"><rect x="4" y="4" width="24" height="24" rx="3"/><path d="M10 4v24M16 11h7m-7 5h4"/></svg><h3>Programmation système</h3><p>Travaillez avec des fichiers, des processus, des ressources système et l’exécution concurrente dans des logiciels natifs.</p><a href="/docs/domains/files/">Explorer les Domaines système</a></article>
    <article class="home-use-card"><svg aria-hidden="true" viewBox="0 0 32 32"><circle cx="7" cy="16" r="3"/><circle cx="25" cy="8" r="3"/><circle cx="25" cy="24" r="3"/><path d="m10 15 12-6m-12 8 12 6"/></svg><h3>Communication réseau</h3><p>Créez des clients et serveurs TCP, des canaux TLS authentifiés et des échanges HTTP/1.1 bornés.</p><a href="/docs/domains/network/">Explorer Network et HTTP</a></article>
    <article class="home-use-card"><svg aria-hidden="true" viewBox="0 0 32 32"><rect x="3" y="6" width="20" height="16" rx="2"/><path d="M8 26h15M13 22v4M26 12h3v15h-8v-3"/></svg><h3>Logiciels multiplateformes</h3><p>Développez pour les hôtes Linux, Windows et macOS publiés. Les archives complètes incluent aussi des SDK cibles pour Android et WASI.</p><a href="/docs/platforms/">Consulter les limites des plateformes</a></article>
  </div>
</section>

<section class="home-section home-workflow" aria-labelledby="home-workflow-title">
  <div class="home-section-heading"><p class="home-kicker">Du fichier source au projet</p><h2 id="home-workflow-title">Commencez avec un fichier. Évoluez vers un projet.</h2><p>Exécutez directement un fichier source ou décrivez les cibles, les tests et les dépendances dans <a href="/docs/toolchain/manifests/vix-toml/"><code>vix.toml</code></a>. La construction nécessite le SDK Vix correspondant et un Toolchain C++20 compatible.</p></div>
  <div class="home-workflow-grid"><div><p class="home-workflow-caption">Créez un projet dans un nouveau répertoire, puis lancez les autres commandes depuis la racine de ce projet.</p><div class="home-workflow-steps"><a href="/docs/toolchain/commands/new/"><code>vix new &lt;path&gt;</code><span>Créer un projet</span></a><a href="/docs/toolchain/commands/build/"><code>vix build</code><span>Construire ses cibles</span></a><a href="/docs/toolchain/commands/run/"><code>vix run</code><span>Exécuter un programme</span></a><a href="/docs/toolchain/commands/test/"><code>vix test</code><span>Lancer les tests déclarés</span></a></div></div><div class="home-workflow-detail"><h3>Dépendances et systèmes de construction</h3><p><a href="/docs/toolchain/dependencies/">Déclarez les dépendances</a> d’un projet et consignez les versions résolues dans <code>vix.lock</code>. Les sources Git et les Registry configurés participent aux opérations sur les paquets ; leur disponibilité à distance dépend du service et de sa configuration de confiance.</p><p>Le moteur de construction natif dispose d’un parcours qualifié sous Linux x86-64. Les autres hôtes publiés utilisent actuellement un système de compatibilité qui génère des projets CMake à partir des manifestes natifs. <a href="/docs/toolchain/build-system/">Consultez les limites du système de construction</a>.</p></div></div>
</section>

<section class="home-section home-release" aria-labelledby="home-release-title"><div class="home-section-heading"><p class="home-kicker">Logiciels publiés</p><h2 id="home-release-title">Obtenir la version actuelle de Vix</h2><p>Choisissez une distribution hôte complète et vérifiez sa <a href="/docs/platforms/">qualification sur votre plateforme</a> avant de l’installer.</p></div><!-- HOME_LATEST_RELEASE --></section>

<section class="home-section home-community" aria-labelledby="home-community-title"><div class="home-section-heading"><p class="home-kicker">Développement ouvert</p><h2 id="home-community-title">Consultez les travaux. Participez aux échanges.</h2><p>Vix est développé par <a href="https://softadastra.com/">Softadastra</a>, avec des publications d’ingénierie et des échanges publics.</p></div><div class="home-community-links"><a href="/engineering/"><strong>Ingénierie</strong><span>Recherche, décisions et qualification</span></a><a href="/engineering/evolution/proposals/"><strong>Propositions d’évolution</strong><span>Évolution publique des contrats sémantiques</span></a><a href="/community/"><strong>Communauté</strong><span>Participer et contribuer</span></a><a href="https://github.com/vixcpp/vix/discussions"><strong>Discussions</strong><span>Questions, idées et retours</span></a><a href="/news/"><strong>Actualités</strong><span>Annonces de versions et nouvelles du projet</span></a></div></section>
