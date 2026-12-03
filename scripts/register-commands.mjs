const token = process.env.DISCORD_BOT_TOKEN;
const applicationId = process.env.DISCORD_APPLICATION_ID;
const guildId = process.env.DISCORD_GUILD_ID;

if (!token || !applicationId) {
  console.error("Set DISCORD_BOT_TOKEN and DISCORD_APPLICATION_ID first.");
  process.exit(1);
}

const endpoint = guildId
  ? `https://discord.com/api/v10/applications/${applicationId}/guilds/${guildId}/commands`
  : `https://discord.com/api/v10/applications/${applicationId}/commands`;

const response = await fetch(endpoint, {
  method: "PUT",
  headers: {
    Authorization: `Bot ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify([
    {
      name: "krillion",
      description: "Launch the official Krillion Discord Activity",
      type: 1,
      integration_types: [0],
      contexts: [0],
    },
  ].map((command) => guildId
    ? Object.fromEntries(Object.entries(command).filter(([key]) => !["integration_types", "contexts"].includes(key)))
    : command)),
});

const result = await response.json();
if (!response.ok) {
  console.error("Discord returned an error:", JSON.stringify(result, null, 2));
  process.exit(1);
}
console.log(`Registered /krillion ${guildId ? "for your server" : "globally"}.`);
