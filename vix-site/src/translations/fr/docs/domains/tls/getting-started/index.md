## Premiers pas avec TLS authentifié {#getting-started}

Cet exemple exécute deux instances indépendantes d’un même programme C++ natif. Le récepteur associe un port de boucle locale attribué par le système d’exploitation et écrit ce port dans un petit fichier `ready` ; l’émetteur le lit, se connecte par IP et vérifie le certificat du récepteur par rapport à l’identité DNS `peer.example`. Une autorité de certification jetable est créée localement et constitue la seule ancre de confiance de l’émetteur. Aucun des pairs n’échange de données applicatives en clair avant la réussite de sa négociation explicite.

Les fichiers de certificat ci-dessous servent uniquement à apprendre localement. Créez de nouveaux éléments, gardez les clés privées hors du contrôle de version et supprimez-les après usage. Ces étapes ne modifient pas la confiance du système. La cible native demande le composant SDK `TLS` ; les bibliothèques TLS et Network proviennent du SDK Vix choisi.

### Avant le programme complet {#getting-started--before-the-full-program}

Commencez par choisir une politique de confiance. Le client ci-dessous attend le service DNS `peer.example` et n’approuve qu’une autorité locale au projet. Il s’agit d’un **fragment**, pas d’un programme autonome ; la création de la configuration valide et charge l’autorité, sans contacter ni authentifier un serveur.

```cpp
vix::tls::TlsClientOptions client_options;
client_options.expected_peer = {vix::tls::PeerIdentityKind::dns_name, "peer.example"};
client_options.use_system_trust = false;
client_options.ca_file = "certs/ca.pem";
auto client_config = vix::tls::TlsClientConfig::create(client_options);
```

Le serveur charge sa chaîne de certificats et la clé privée correspondante. Sa négociation n’authentifie pas les clients, car cette API ne leur demande pas de certificat.

```cpp
vix::tls::TlsServerOptions server_options;
server_options.certificate_chain_file = "certs/server.pem";
server_options.private_key_file = "certs/server.key";
auto server_config = vix::tls::TlsServerConfig::create(server_options);
```

Network établit ensuite TCP. [`create_client()`](/docs/reference/tls/types/tlschannel/#create-client) ou [`create_server()`](/docs/reference/tls/types/tlschannel/#create-server) transfère le transport connecté à TLS. Exécutez le [`handshake()`](/docs/reference/tls/types/tlschannel/#handshake) différé avec [`network::run()`](/docs/reference/network/functions/run/) et examinez le `Result` extérieur et le `Completion` intérieur. Seule une négociation réussie permet les données applicatives. [`send()`](/docs/reference/tls/types/tlschannel/#send) transmet des octets, tandis que [`receive()`](/docs/reference/tls/types/tlschannel/#receive) peut rendre n’importe quel fragment positif. Terminez par [`shutdown()`](/docs/reference/tls/types/tlschannel/#shutdown) pour une fermeture bidirectionnelle authentifiée ou par [`close()`](/docs/reference/tls/types/tlschannel/#close) pour abandonner le canal.

Le programme complet ci-dessous rassemble ces étapes, borne chaque attente et reçoit un nombre fixe d’octets au moyen de lectures répétées. Consultez la [délimitation des messages](/docs/domains/tls/#message-framing) pour d’autres protocoles.


```text
tls-peer/
├── .gitignore
├── vix.toml
├── src/
│   └── main.cpp
└── certs/
    ├── ca.cnf
    ├── server.cnf
    └── server.ext
```

**.gitignore**

```text
.vix/
ready
certs/*.key
certs/*.csr
certs/*.pem
certs/*.srl
```

**vix.toml**

```toml
format = 1

[project]
name = "tls-peer"

[[targets]]
name = "tls-peer"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["TLS"]
```

**certs/ca.cnf**

```text
[req]
prompt = no
distinguished_name = dn
x509_extensions = ca

[dn]
CN = Vix TLS example CA

[ca]
basicConstraints = critical,CA:TRUE
keyUsage = critical,keyCertSign,cRLSign
subjectKeyIdentifier = hash
```

**certs/server.cnf**

```text
[req]
prompt = no
distinguished_name = dn

[dn]
CN = peer.example
```

**certs/server.ext**

```text
[server]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature,keyEncipherment
extendedKeyUsage = serverAuth
subjectAltName = DNS:peer.example
```

Créez l’autorité de certification et l’identité du serveur à courte durée de vie avec l’utilitaire de ligne de commande OpenSSL. Les fichiers de clés privées sont créés localement et volontairement absents de cette documentation. `openssl verify` vérifie la chaîne créée avant son utilisation par Vix ; le client Vix effectue encore sa propre vérification pendant la négociation. L’utilitaire système `openssl` employé pour la création n’est pas nécessairement le même binaire que les bibliothèques OpenSSL 3.5.9 liées au composant TLS de Vix.

```bash
openssl req -x509 -newkey rsa:2048 -nodes \
    -keyout certs/ca.key -out certs/ca.pem -days 1 -sha256 \
    -config certs/ca.cnf
openssl req -newkey rsa:2048 -nodes \
    -keyout certs/server.key -out certs/server.csr -sha256 \
    -config certs/server.cnf
openssl x509 -req -in certs/server.csr \
    -CA certs/ca.pem -CAkey certs/ca.key -CAcreateserial \
    -out certs/server.pem -days 1 -sha256 \
    -extfile certs/server.ext -extensions server
openssl verify -CAfile certs/ca.pem certs/server.pem
```

**src/main.cpp**

```cpp
#include <algorithm>
#include <array>
#include <cstddef>
#include <fstream>
#include <optional>
#include <span>
#include <string>
#include <thread>
#include <vix/Args.hpp>
#include <vix/Deadline.hpp>
#include <vix/Duration.hpp>
#include <vix/Print.hpp>
#include <vix/network/Address.hpp>
#include <vix/network/Endpoint.hpp>
#include <vix/network/Provider.hpp>
#include <vix/network/TcpListener.hpp>
#include <vix/tls/Errors.hpp>
#include <vix/tls/TlsChannel.hpp>
#include <vix/tls/TlsConfig.hpp>

int main(int argc, char** argv)
{
    using namespace vix::network;
    using namespace vix::tls;

    auto arguments = vix::args(argc, argv);
    if (arguments.empty() || arguments.size() > 2 ||
        (arguments[0] != "receiver" && arguments[0] != "sender") ||
        (arguments[0] == "receiver" && arguments.size() != 1))
    {
        return 1;
    }
    const bool receiver = arguments[0] == "receiver";
    auto address = Address::parse("127.0.0.1");
    if (!address)
    {
        return 2;
    }
    unsigned port = 0;
    if (!receiver)
    {
        std::ifstream ready("ready");
        if (!(ready >> port) || port == 0 || port > 65535)
        {
            return 3;
        }
    }
    auto endpoint = Endpoint::create(address.take(), port);
    if (!endpoint)
    {
        return 3;
    }
    auto created = Provider::create();
    if (!created)
    {
        return 4;
    }
    auto provider = created.take();
    std::optional<TcpListener> listener;
    if (receiver)
    {
        auto listening = provider.listen(endpoint.value());
        if (!listening)
        {
            return 5;
        }
        listener.emplace(listening.take());
        std::ofstream ready("ready");
        if (!ready)
        {
            return 6;
        }
        auto local = listener->local_endpoint();
        if (!local)
        {
            return 6;
        }
        ready << local.value().port() << '\n';
        ready.close();
    }
    OperationOptions options;
    options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
    auto transport = receiver
        ? run(provider, listener->accept(options))
        : run(provider, provider.connect(endpoint.value(), options));
    if (!transport || transport.value().status() != vix::CompletionStatus::Success)
    {
        return 7;
    }
    vix::Result<TlsChannel> configured = [&]() -> vix::Result<TlsChannel>
    {
        if (receiver)
        {
            TlsServerOptions settings;
            settings.certificate_chain_file = "certs/server.pem";
            settings.private_key_file = "certs/server.key";
            auto config = TlsServerConfig::create(settings);
            if (!config)
            {
                return config.error();
            }
            return TlsChannel::create_server(transport.take().take(), config.value());
        }
        TlsClientOptions settings;
        settings.expected_peer = {PeerIdentityKind::dns_name,
            arguments.size() == 2 ? std::string(arguments[1]) : "peer.example"};
        settings.ca_file = "certs/ca.pem";
        settings.use_system_trust = false;
        auto config = TlsClientConfig::create(settings);
        if (!config)
        {
            return config.error();
        }
        return TlsChannel::create_client(transport.take().take(), config.value());
    }();
    if (!configured)
    {
        return 8;
    }
    auto channel = configured.take();
    auto retire = [&](int status)
    {
        channel.close();
        if (listener && !listener->close())
        {
            return 16;
        }
        auto limit = vix::Deadline::after(vix::Duration::milliseconds(5000));
        while (!limit.reached())
        {
            auto stopped = provider.shutdown();
            if (stopped)
            {
                return status;
            }
            if (stopped.error().identity() != provider_in_use)
            {
                return 16;
            }
            std::this_thread::yield();
        }
        return 16;
    };
    options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
    auto secured = run(provider, channel.handshake(options));
    if (!secured || secured.value().status() != vix::CompletionStatus::Success)
    {
        if (!secured)
        {
            (void)vix::print("handshake outer:", secured.error().message());
        }
        else if (secured.value().status() == vix::CompletionStatus::Failure)
        {
            if (secured.value().error().identity() == peer_identity_mismatch)
            {
                (void)vix::print("handshake rejected: peer identity mismatch");
            }
            else if (secured.value().error().identity() == authentication_failed)
            {
                (void)vix::print("handshake rejected: authentication failed");
            }
            else
            {
                (void)vix::print("handshake rejected:", secured.value().error().message());
            }
        }
        return retire(9);
    }
    const std::string outgoing = receiver ? "ack" : "sample";
    std::array<std::byte, 64> buffer{};
    if (!receiver)
    {
        auto bytes = std::as_bytes(std::span(outgoing.data(), outgoing.size()));
        options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
        auto sent = run(provider, channel.send(bytes, options));
        if (!sent || sent.value().status() != vix::CompletionStatus::Success)
        {
            return retire(10);
        }
    }
    const std::string expected = receiver ? "sample" : "ack";
    std::string text;
    while (text.size() < expected.size())
    {
        options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
        auto remaining = std::span(buffer.data(),
                                   std::min<std::size_t>(2, expected.size() - text.size()));
        auto received = run(provider, channel.receive(remaining, options));
        if (!received || received.value().status() != vix::CompletionStatus::Success ||
            received.value().value() == 0)
        {
            return retire(11);
        }
        text.append(reinterpret_cast<const char*>(buffer.data()),
                    received.value().value());
    }
    if (!vix::print(receiver ? "receiver received:" : "sender received:", text))
    {
        return retire(12);
    }
    if (receiver)
    {
        auto bytes = std::as_bytes(std::span(outgoing.data(), outgoing.size()));
        options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
        auto sent = run(provider, channel.send(bytes, options));
        if (!sent || sent.value().status() != vix::CompletionStatus::Success)
        {
            return retire(13);
        }
    }
    options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
    auto finished = run(provider, channel.shutdown(options));
    if (!finished || finished.value().status() != vix::CompletionStatus::Success)
    {
        return retire(14);
    }
    return retire(0);
}
```

Compilez une fois. Dans un terminal, lancez le récepteur et attendez l’apparition de `ready` à la racine du projet. Dans un second terminal, lancez l’émetteur. Le récepteur écrit le port choisi dans `ready` ; aucun port fixe n’est à réserver. Le programme définit une nouvelle échéance de cinq secondes pour l’acceptation ou la connexion Network et pour chaque opération TLS, et traite les résultats en échec avant d’accéder aux valeurs des achèvements. Le format du projet figure dans la [référence `vix.toml`](/docs/toolchain/manifests/vix-toml/) ; consultez [`vix build`](/docs/toolchain/commands/build/) et [`vix run`](/docs/toolchain/commands/run/) pour les commandes.

```console
$ openssl verify -CAfile certs/ca.pem certs/server.pem
certs/server.pem: OK
$ vix build --quiet
```

Terminal du récepteur :

```console
$ vix run tls-peer --quiet --diagnostics=off -- receiver
receiver received: sample
```

Terminal de l’émetteur, lancé après l’apparition du fichier `ready` :

```console
$ vix run tls-peer --quiet --diagnostics=off -- sender
sender received: ack
```

Les deux exécutions testées se sont terminées avec un code zéro sous Linux x86-64. L’émetteur vérifie la chaîne de l’autorité et le nom DNS attendu du récepteur. Cet exemple n’authentifie pas l’émetteur auprès du récepteur. Les chaînes `sample` et `ack` sont des messages applicatifs de taille fixe : chaque réception demande au plus deux octets restants et recommence jusqu’à la taille attendue. Cette limite impose plusieurs réceptions réussies, même sur la boucle locale. Un seul appel à `receive()` n’est pas tenu de rendre le message entier. Un véritable protocole doit définir et valider sa délimitation et sa taille maximale.

Pour provoquer un échec d’identité, lancez un nouveau récepteur et transmettez un autre nom attendu à l’émetteur. Celui-ci refuse la négociation ; aucun message applicatif n’est affiché. Un pair en échec doit être libéré et une nouvelle connexion authentifiée établie avant tout réessai. Ne changez pas l’identité attendue simplement pour la faire correspondre à un certificat inattendu.

```console
$ vix run tls-peer --quiet --diagnostics=off -- sender wrong.example
handshake rejected: peer identity mismatch
program exited with status 9
```

Le récepteur est démarré séparément, comme ci-dessus, pour ce test d’échec ; la classification exacte de son échec peut dépendre de l’alerte ou de l’événement de transport observé. Supprimez le fichier `ready` et les certificats et clés jetables à la fin. La boucle bornée de nettoyage du fournisseur dans l’exemple traite un résultat transitoire `provider_in_use` après un arrêt réussi du canal ; elle ne promet pas que tous les pairs distants s’arrêtent en cinq secondes.

### Code source {#getting-started--source-code}

- [TlsConfig.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsConfig.hpp)

### Documentation associée {#getting-started--related-documentation}

- [Message framing](/docs/domains/tls/#message-framing)

### Spécifications et références externes {#getting-started--specifications-and-external-references}

- [RFC 9525](https://www.rfc-editor.org/info/rfc9525/)
