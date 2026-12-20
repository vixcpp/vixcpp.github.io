# Dépannage

Un échec Network peut être retourné par un `Result` synchrone, placé dans un `Completion` asynchrone ou survenir au niveau du protocole applicatif. Une violation de contrat, comme l’abandon d’un awaiter démarré mais incomplet ou le lancement d’une seconde opération dans le même sens, peut terminer le processus au lieu de produire une `Error`. L’absence de diagnostic de la CLI ne prouve pas qu’un programme réseau est correct.

| Symptôme | Cause possible | Réponse |
| --- | --- | --- |
| Échec de la construction d’une adresse ou d’un point de terminaison | Le texte n’est pas une adresse IP numérique prise en charge, ou le port dépasse 65535. | Utilisez une entrée numérique et vérifiez [`invalid_address`](/docs/reference/network/errors/invalid_address/) ou [`invalid_port`](/docs/reference/network/errors/invalid_port/). |
| Échec de `listen()` | L’adresse d’association est occupée, indisponible ou interdite ; la taille de la file peut aussi être invalide. | Examinez l’identité retournée et le contexte système ; choisissez une adresse locale maîtrisée et le port zéro si un port fixe n’est pas nécessaire. |
| `connect()` ne réussit pas | La destination peut refuser la connexion, être inaccessible, expirer ou rejeter le port zéro. | Vérifiez l’achèvement de l’opération ; une analyse réussie ne garantit pas la connectivité. |
| Connexion établie, mais aucun octet reçu | Une réception attend les données ou la fin de flux du pair ; celui-ci peut être inactif. | Définissez une échéance ou une politique d’annulation du protocole et maintenez la progression du fournisseur. |
| Réception de moins d’octets que demandé | TCP est un flux d’octets ; la disponibilité ne délimite pas les messages. | Conservez les données partielles et analysez-les progressivement jusqu’à obtenir un enregistrement applicatif complet. |
| Réception de zéro octet | Une vue vide signifie qu’aucune réception n’a été demandée ; une vue non vide indique la fin du flux en lecture. | Vérifiez la taille de la vue et décidez si une fermeture dans un sens ou une fermeture complète convient. |
| Expiration ou annulation d’un envoi | Un préfixe a peut-être déjà été accepté par le socket local. | Ne renvoyez pas aveuglément ; utilisez des règles applicatives de séquence ou d’idempotence si des tentatives sont nécessaires. |
| `close()` rapporte `operation_in_progress` | Un envoi, une réception ou une acceptation possède encore la ressource concernée. | Laissez l’opération atteindre son issue terminale par progression, annulation ou échéance, puis fermez. |
| `shutdown()` rapporte `provider_in_use` | Un socket d’écoute, une connexion ou une opération dépend encore du fournisseur. | Terminez les opérations et fermez les ressources avant de répéter l’arrêt. |
| Une opération coopérative semble bloquée | Aucun appel à `poll()` ni tour de `run()` sur le thread propriétaire ne fait progresser le fournisseur. | Appelez `poll()` selon le contrat et respectez ses restrictions de thread et de réentrance. |
| La mémoire ou le nombre de sockets augmente | L’admission, la délimitation ou l’accumulation des sorties applicatives n’est pas bornée. | Fixez des limites par pair et globales, puis assurez le nettoyage après échec. |

L’[exemple d’adresse](/docs/domains/network/addresses-and-endpoints/) vérifie deux identités de validation ; l’[exemple d’échéance](/docs/domains/network/cancellation-and-deadlines/) vérifie `timed_out` et `provider_in_use` sans dépendre du texte accessoire des erreurs système. Conservez les erreurs et l’état des achèvements pour diagnostiquer les autres cas. Un objet connexion peut être valide localement alors que le pair a déjà échoué ; cet échec peut devenir observable lors du transfert suivant.

## Code source

- [Déclarations publiques du fournisseur et des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp): lancement, progression et exécution synchrone.
- [Déclarations des connexions TCP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpConnection.hpp): transfert des flux et fermeture.
- [Implémentation de Network](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp): comportement des connexions, sockets d’écoute et opérations.
- [Implémentation du moteur](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp): disponibilité, échéances, continuations et arrêt.

## Documentation associée

- [Présentation de Network](/docs/domains/network/)
- [Référence API de Network](/docs/reference/network/)
- [Standard de Vix](/docs/standard/)
- [Domaine Concurrency](/docs/domains/concurrency/)
- [Plateformes prises en charge](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
