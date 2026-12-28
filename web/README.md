
# Cabanow — Application Web

Interface web de **CÅBÅNÖW** développée par l'équipe **OCDN**, connectée à la base de données temps réel Supabase (`Cabanow db`).

## Fonctionnalités

- Authentification sécurisée (Supabase Auth)
- Messagerie instantanée synchronisée avec l'application mobile (table `messages`)

## Configuration

1. Ouvrez `index.html` (ou `config.js`) et renseignez vos identifiants Supabase :
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY` (clé publique / publishable)

2. Lancez un serveur local ou ouvrez `index.html` dans votre navigateur :
   ```bash
   npx serve .
   ```
