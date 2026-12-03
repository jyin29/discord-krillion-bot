const KRILLION_URL = "https://discord.com/activities/1552528852784259112";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function decodeHex(hex) {
  if (!/^(?:[a-f0-9]{2})+$/i.test(hex)) return null;
  return Uint8Array.from(hex.match(/.{2}/g), (byte) => parseInt(byte, 16));
}

async function verifyDiscordRequest(request, publicKey) {
  const signatureHex = request.headers.get("X-Signature-Ed25519");
  const timestamp = request.headers.get("X-Signature-Timestamp");
  if (!signatureHex || !timestamp || !publicKey) return false;

  const signature = decodeHex(signatureHex);
  const keyBytes = decodeHex(publicKey);
  if (!signature || signature.length !== 64 || !keyBytes || keyBytes.length !== 32) return false;

  const rawBody = await request.text();
  try {
    const key = await crypto.subtle.importKey(
      "raw", keyBytes, { name: "Ed25519" }, false, ["verify"]
    );
    const message = new TextEncoder().encode(timestamp + rawBody);
    return crypto.subtle.verify("Ed25519", key, signature, message);
  } catch {
    return false;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/interactions") {
      return new Response("Krillion Discord launcher is online.", { status: 200 });
    }
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const valid = await verifyDiscordRequest(request.clone(), env.DISCORD_PUBLIC_KEY);
    if (!valid) return new Response("Invalid request signature", { status: 401 });

    let interaction;
    try {
      interaction = await request.json();
    } catch {
      return new Response("Invalid JSON", { status: 400 });
    }

    if (interaction.type === 1) return json({ type: 1 });

    if (interaction.type === 2 && interaction.data?.name === "krillion") {
      return json({
        type: 4,
        data: {
          content: `Play Krillion with us!\n${KRILLION_URL}`,
          allowed_mentions: { parse: [] },
        },
      });
    }

    return json({
      type: 4,
      data: { content: "Unknown command.", flags: 64 },
    });
  },
};
