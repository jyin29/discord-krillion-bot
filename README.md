# Discord Krillion Launcher

Lightweight Discord slash command that links to the **official** Krillion Discord Activity. No game data, database, or always-on gateway connection is required.

## Prerequisites

- Discord application at https://discord.com/developers/applications
- Cloudflare account
- Node.js 20+ (for local command registration)

## Deployment (Cloudflare dashboard + GitHub)

1. In Cloudflare, go to **Workers & Pages** and create/import a Worker from **GitHub**. Select this repository.
2. Keep the Worker name **discord-krillion-bot** (it must match `wrangler.toml`) and deploy using `npx wrangler deploy` if prompted for a command.
3. Open the Worker **Settings > Variables and Secrets**. Add **DISCORD_PUBLIC_KEY** with the **Public Key** from Discord Developer Portal > General Information. This public key can be stored as a normal variable.
4. Redeploy if needed, then verify the Worker responds at its `https://<your-worker-subdomain>.workers.dev/` URL.
5. In Discord Developer Portal > **General Information**, set the **Interactions Endpoint URL** to `https://<your-worker-subdomain>.workers.dev/interactions`. Discord will verify the endpoint with a signed ping.

## Register slash command

The command registration script requires a Discord **Bot Token** and **Application ID**. The token is secret: never commit it or paste it into chat.

From your own computer run:

```bash
npm install
# Windows PowerShell:
$env:DISCORD_BOT_TOKEN="your_bot_token"
$env:DISCORD_APPLICATION_ID="your_application_id"
# Optional for fast server-specific testing:
$env:DISCORD_GUILD_ID="your_server_id"
npm run register
```

Without `DISCORD_GUILD_ID`, the command is registered globally and may take time to appear. **Do not** put your token in `wrangler.toml` or GitHub files.

## Add the application to your server

In Discord Developer Portal > **Installation**, enable Guild Install and include scopes **applications.commands** and **bot**. You need no privileged intents or administrator permission for this command. Use the installation link to authorize the app to your server.

## Use

Type `/krillion` in any allowed server channel. The bot posts an official Activity link:

https://discord.com/activities/1552528852784259112

Discord may display its native Activity preview or join/play UI. This bot does not directly invoke Discord's `LAUNCH_ACTIVITY` callback, which cannot launch another application's Activity.

## Security

The Worker verifies every Discord POST with its Ed25519 signature before responding. It never stores the Discord bot token. The token is used locally only for command registration.
