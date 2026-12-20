# Flux et délimitation

TCP présente un flux d’octets ordonné dans chaque direction. Il n’expose pas de messages applicatifs. Un `send()` de cinq octets peut être observé par plusieurs réceptions ; une seule réception peut contenir les octets de plusieurs envois. Les applications qui ont besoin d’enregistrements doivent définir leur délimitation, par exemple une largeur fixe, un préfixe de longueur ou un séparateur, puis analyser les données progressivement. Validez les longueurs avant d’allouer du stockage et imposez une taille maximale définie par l’application. Vix Network ne fournit aucune couche automatique de délimitation ou d’encodage du texte.

[`receive(span<byte>)`](/docs/reference/network/types/tcpconnection/#receive) emprunte un stockage modifiable jusqu’à l’achèvement terminal de son opération. Un résultat réussi est le nombre réel d’octets, qui peut être inférieur à la taille de la vue. Avec une vue non vide, zéro signifie que le pair a terminé son envoi après consommation des octets en file. Avec une vue vide, zéro signifie qu’aucune donnée n’a été demandée et n’indique rien sur le pair. Une absence temporaire de données maintient la réception active en attente ; ce n’est pas une fin de flux. Le tampon d’octets doit rester alloué et ne doit pas être modifié simultanément pendant une réception active.

[`send(span<const byte>)`](/docs/reference/network/types/tcpconnection/#send) emprunte des octets immuables jusqu’à l’achèvement terminal. Contrairement à une seule écriture native dans un socket, il continue jusqu’à l’acceptation locale de la vue entière ou jusqu’à une autre issue terminale. Une réussite ne prouve ni la réception distante, ni le traitement applicatif, ni la persistance. Un échec, une annulation ou une expiration peut survenir après l’acceptation d’un préfixe, mais l’API n’expose pas le nombre final d’octets acceptés dans ces cas. Une répétition aveugle peut dupliquer des octets chez le pair. Un protocole qui exige des effets exactement une fois doit définir ses propres identifiants et règles de reprise.

```text
application:  [length][payload A][length][payload B]
TCP stream:   0..N bytes in each receive; boundaries can fall anywhere
parser:       retain incomplete prefix and payload until one full record exists
```

Un producteur peut remplir les tampons d’envoi finis du système d’exploitation plus vite que le pair ne les vide. L’envoi reste alors en attente ; l’API actuelle n’expose ni limite de capacité de connexion destinée à l’application ni taille de file de sortie. Bornez le nombre et la taille des messages applicatifs en attente. Une échéance ou une annulation arrête l’état de l’opération sans annuler les octets déjà acceptés par le socket.

Pour un enregistrement fixe de quatre octets, l’appelant doit utiliser chaque nombre retourné pour avancer dans la vue modifiable. Ce fragment suppose une `connection` établie sur `provider`. Il s’arrête à la fin du flux si l’enregistrement est incomplet et laisse la gestion des erreurs à la fonction englobante :

```cpp
std::array<std::byte, 4> record{};
std::size_t filled = 0;

while (filled < record.size())
{
    auto observed = vix::network::run(
        provider, connection.receive(std::span<std::byte>{record}.subspan(filled)));
    if (!observed || observed.value().status() != vix::CompletionStatus::Success)
    {
        return;
    }

    const std::size_t count = observed.value().value();
    if (count == 0)
    {
        // EOF occurred before a complete record arrived.
        return;
    }
    filled += count;
}
```

Le tampon de l’enregistrement reste valide pendant chaque appel à `run()`, y compris lorsqu’une réception est en attente. Cette boucle consomme un enregistrement ; si le pair a envoyé d’autres octets, ils restent dans le flux TCP pour de futures réceptions. Un protocole réel doit aussi préciser le traitement d’un dernier enregistrement tronqué et limiter la taille de toute charge utile variable.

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
