# Politique de sécurité

## Modèle de menace

Cette application est une page statique qui s'exécute entièrement dans le navigateur. Elle ne dispose d'aucun serveur, d'aucun compte utilisateur et d'aucun secret côté serveur. Les risques pertinents sont donc :

- l'exécution de code tiers dans la page ;
- l'exfiltration des données saisies ;
- une capacité de signature ou de dépense qui n'aurait pas lieu d'être.

## Garanties en place

- Aucune clé privée n'est créée, demandée ou stockée. Le wallet est strictement en lecture seule.
- Aucune primitive de signature ou d'envoi de transaction n'existe dans le code ; un test automatisé échoue si l'une d'elles est introduite.
- Politique de sécurité du contenu restrictive déclarée en balise `meta` : `default-src 'none'`, `base-uri 'none'`, `form-action 'none'`.
- Aucun script ni style chargé depuis une origine distante.
- Requêtes sortantes limitées à quatre hôtes de données publiques, tous déclarés dans la CSP.
- Données conservées uniquement dans le stockage local du navigateur, aucune requête `POST`.

## Signaler une vulnérabilité

N'ouvrez pas de ticket public pour une faille de sécurité. Utilisez le signalement privé de vulnérabilité de GitHub, onglet **Security** du dépôt. Précisez la version concernée, les étapes de reproduction et l'impact estimé. Une réponse est visée sous sept jours.

## Hors périmètre

- Les services tiers interrogés (Blockstream, mempool.space, open.er-api.com, Binance) et leur disponibilité.
- Les conséquences d'un paiement envoyé à une adresse erronée : vérifiez toujours l'adresse affichée avant d'envoyer des fonds.
- Les données saisies par l'utilisateur dans son propre navigateur.
