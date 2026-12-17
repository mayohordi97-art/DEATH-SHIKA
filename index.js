
import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState
} from "@whiskeysockets/baileys";

import qrcode from "qrcode-terminal";
import pino from "pino";

const CONFIG = {
  name: "𝐃𝐄𝐀𝐓𝐇᭄𝐒𝐇𝐈𝐊𝐀",
  owner: "MAYO HORDI",
  prefix: ".",
  version: "10.0.0"
};

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState("./auth");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    markOnlineOnConnect: false,
    syncFullHistory: false
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log("SCANNE CE QR CODE AVEC WHATSAPP");
      qrcode.generate(qr, { small: true });
    }

    if (connection === "open") {
      console.log("================================");
      console.log("  𝐃𝐄𝐀𝐓𝐇᭄𝐒𝐇𝐈𝐊𝐀 CONNECTÉ");
      console.log("  PROPRIÉTAIRE : MAYO HORDI");
      console.log("  VERSION : " + CONFIG.version);
      console.log("================================");
    }

    if (connection === "close") {
      const status =
        lastDisconnect?.error?.output?.statusCode;

      if (status !== DisconnectReason.loggedOut) {
        console.log("Reconnexion en cours...");
        startBot();
      } else {
        console.log("Session déconnectée. Reconnexion nécessaire.");
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;

      const jid = msg.key.remoteJid;

      const text =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        "";

      if (!text.startsWith(CONFIG.prefix)) continue;

      const args = text.slice(1).trim().split(/\s+/);
      const command = args.shift()?.toLowerCase();

      try {
        switch (command) {
          case "menu":
            await sock.sendMessage(jid, {
              text:
`╭━━━〔 𝐃𝐄𝐀𝐓𝐇᭄𝐒𝐇𝐈𝐊𝐀 〕━━━╮
┃ 👑 PROPRIÉTAIRE : MAYO HORDI
┃ ⚙️ VERSION : ${CONFIG.version}
┃ 🤖 STATUT : EN LIGNE
╰━━━━━━━━━━━━━━━━━━━━╯

⚔️ COMMANDES DISPONIBLES

.menu
.ping
.owner
.info

🥷 LE ROYAUME DES OMBRES`
            });
            break;

          case "ping":
            await sock.sendMessage(jid, {
              text: "⚡ 𝐃𝐄𝐀𝐓𝐇᭄𝐒𝐇𝐈𝐊𝐀 EST ACTIF !"
            });
            break;

          case "owner":
            await sock.sendMessage(jid, {
              text: "👑 Propriétaire : MAYO HORDI"
            });
            break;

          case "info":
            await sock.sendMessage(jid, {
              text:
`🤖 ${CONFIG.name}
👑 MAYO HORDI
⚙️ Version ${CONFIG.version}
🔰 Préfixe : ${CONFIG.prefix}`
            });
            break;
        }
      } catch (error) {
        console.error("Erreur commande :", error);
      }
    }
  });
}

startBot().catch(console.error);
    
