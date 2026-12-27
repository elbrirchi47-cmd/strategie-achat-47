# Stratégie d'achat 47 — Scout International & Enchères

Tableau de bord local pour gérer un catalogue d'articles, préparer des propositions, suivre des enchères, valider des ventes et vérifier un paiement Bitcoin. Le tout tient dans un seul fichier `index.html`, sans serveur ni base de données.

## Ce que c'est

- Un **catalogue** d'articles avec scores d'audit (prix, avis, délais, correspondance image/produit), liens et commissions.
- Un **générateur d'annonces** multilingue (FR, EN, ES, DE, IT) et un registre de scouts.
- Un suivi des **propositions**, des **enchères en continu** et des **ventes** avec validation manuelle ou vérification d'un TXID Bitcoin.
- Un **wallet Bitcoin en lecture seule** : solde et transactions consultés via Blockstream, plus un QR BIP-21 généré localement.
- Un **journal d'audit** chaîné en SHA-256, des exports JSON/CSV et un autotest intégré.

## Ce que ce n'est pas

- Ce n'est pas un portefeuille : aucune clé privée n'est créée, demandée ou stockée. Le site ne peut ni signer ni diffuser de transaction.
- Ce n'est pas un service hébergé : l'état reste dans le stockage local de votre navigateur, sur votre appareil.
- Ce n'est pas une promesse de revenu : la page ne garantit aucun gain et les commissions affichées dépendent de ventes réellement validées.

## Sécurité et vie privée

- **Lecture seule garantie.** Le code ne contient aucune primitive de signature ou d'envoi de transaction, et un test automatisé échoue si l'une d'elles apparaît.
- **Politique de sécurité du contenu** déclarée en balise `meta` (GitHub Pages ne permet pas d'en-têtes) : `default-src 'none'`, scripts et styles uniquement en ligne, `base-uri 'none'`, `form-action 'none'`.
- **Aucune ressource tierce en script ou en style.** Le fichier est autonome.
- **Requêtes sortantes limitées** à quatre hôtes, uniquement pour des données publiques : `blockstream.info` et `mempool.space` (chaîne Bitcoin), `open.er-api.com` (taux de change), `api.binance.com` (prix). Ces appels exposent votre adresse IP à ces services, comme toute requête web.
- **État local uniquement** : `localStorage`, aucune requête `POST`.

### Deux points à connaître avant publication

1. **Le code source est public par nature.** Une page statique est intégralement lisible par quiconque l'ouvre : les mentions de « formule protégée » ou d'algorithme confidentiel ne peuvent pas être garanties par ce mode de diffusion. Si les pondérations et seuils doivent rester secrets, il faut un serveur qui les garde côté serveur.
2. **L'adresse Bitcoin de réception est visible dans le code.** C'est le principe d'une adresse de paiement, mais elle devient publiquement associée à ce dépôt de façon permanente et traçable. Vérifiez qu'il s'agit bien de l'adresse voulue avant de recevoir des paiements.

## Démarrage local

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000/
```

Un contexte sécurisé (`https://` ou `localhost`) est nécessaire : le calcul SHA-256 de l'identité locale utilise l'API Web Crypto.

## Tests

```bash
npm install
npm test
```

La suite couvre huit scénarios : autoportance du fichier, robustesse de la CSP, absence de gestionnaires d'événements en ligne, unicité des identifiants, absence totale de capacité de signature ou de clé privée, appels distants limités aux origines déclarées, absence de `POST`, et démarrage sans erreur avec rendu des sections.

## Structure

```
index.html              page complète (HTML, CSS, JavaScript, bibliothèque QR intégrée)
tests/test.mjs          tests de sécurité et de démarrage
.github/workflows/      intégration continue
SECURITY.md             politique de signalement
LICENSE                 MIT
```

## Licence

MIT — voir [LICENSE](LICENSE).
