import { PREFIX } from "../../config.js";
import { onlyNumbers } from "../../utils/index.js";

export default {
  name: "hide-tag",
  description: "Marca todos, apaga o comando original e identifica quem executou.",
  commands: ["hide-tag", "hidetag", "to-tag", "marcar", "marca", "tag-all"],
  usage: `${PREFIX}hidetag motivo`,
  handle: async ({ fullArgs, sendText, socket, remoteJid, sendReact, userLid, webMessage }) => {
    const { participants } = await socket.groupMetadata(remoteJid);
    const mentions = [...new Set([...participants.map(({ id }) => id), userLid].filter(Boolean))];
    const sender = userLid ? `@${onlyNumbers(userLid)}` : "membro";
    await sendReact("📢");
    await sendText(`📢 Marcando todos!\n\n${fullArgs || "Atenção, pessoal!"}\n\nENVIADO POR: ${sender}`, mentions);
    if (webMessage?.key?.id && !webMessage.key.fromMe) {
      try {
        await socket.sendMessage(remoteJid, { delete: webMessage.key });
      } catch {
        await sendText("Não consegui apagar o comando original. Preciso estar como administrador do grupo.");
      }
    }
  },
};
