# Migrer les anciennes installations Vix

Les anciennes versions de Vix peuvent laisser une CLI ou un SDK différent avant la distribution actuelle dans `PATH`. Identifiez l’exécutable que votre shell utilisera avant d’installer une version actuelle de Vix.cpp :

```console
$ type -a vix
$ vix --version
```

La CLI signée de Vix 2.9.0 fournit `vix uninstall`. Si c’est l’exécutable installé, inspectez d’abord les profils SDK installés séparément avec `vix uninstall --sdk-list`. Supprimez les profils obsolètes avec `vix uninstall --sdk-all` uniquement si vous n’en avez plus besoin. Examinez ensuite la suppression de la CLI avec `vix uninstall --dry-run` avant de lancer `vix uninstall`. La gestion des profils et la suppression de la CLI sont deux opérations distinctes.

L’option `--purge` supprime les données Vix locales sous `~/.vix` ; elle n’est pas nécessaire pour une mise à niveau normale. Ne l’utilisez que si vous souhaitez supprimer ces données. D’autres versions antérieures et modes d’installation peuvent avoir des procédures de suppression différentes. Suivez la procédure fournie avec l’installation dont vous disposez réellement.

Les CLI Vix 3.0 ne fournissent pas `vix uninstall` : exécutez donc l’ancienne commande avant de remplacer une installation qui la propose. Si l’ancienne commande n’est plus disponible, supprimez son exécutable et son SDK selon leur méthode d’installation d’origine. Un répertoire de version isolé, absent de `PATH`, peut rester comme archive. Après l’installation de la nouvelle distribution, vérifiez de nouveau `type -a vix` pour éviter qu’un ancien exécutable reste prioritaire.

La page des [téléchargements](/downloads/) répertorie les archives hôtes complètes publiées. Le [guide d’installation](/docs/installation/) explique l’extraction contrôlée par le développeur. Aucun programme d’amorçage distinct n’est nécessaire ni publié avec la distribution actuelle Vix 3.0.2.
