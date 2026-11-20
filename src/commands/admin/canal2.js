
import { PREFIX } from "../../config.js";

export default {
  name: "canal2",
  description: "Envia o link do canal Sob o Véu da Lady Karol",
  commands: ["canal2"],
  usage: `${PREFIX}canal2`,

  handle: async ({ sendReply }) => {
    await sendReply(
      '📢 Siga o canal "𝐒𝐨𝐛 𝐨 𝐕é𝐮 𝐝𝐚 𝐋𝐚𝐝𝐲 𝐊𝐚𝐫𝐨𝐥 👑✍🏿" no WhatsApp:\n\nhttps://whatsapp.com/channel/0029Vb8AHH229755ejoXt11N'
    );
  },
};
