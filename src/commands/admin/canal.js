
import { PREFIX } from "../../config.js";

export default {
  name: "canal",
  description: "Envia o link do canal Prompt・AeThael メ",
  commands: ["canal"],
  usage: `${PREFIX}canal`,

  handle: async ({ sendReply }) => {
    await sendReply(
      '📢 Siga o canal "Prompt・AeThael メ" no WhatsApp:\n\nhttps://whatsapp.com/channel/0029VbDB5vxJZg4ALZfNTv1d'
    );
  },
};
