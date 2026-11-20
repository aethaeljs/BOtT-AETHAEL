import { OWNER_LID, PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import { addStickerUnlimited, removeStickerUnlimited } from "../../utils/database.js";
import { onlyNumbers } from "../../utils/index.js";

async function getTarget({ args, replyLid, webMessage, socket, remoteJid }) {
  const context = webMessage?.message?.extendedTextMessage?.contextInfo
    || webMessage?.message?.imageMessage?.contextInfo;
  const mentioned = context?.mentionedJid?.[0];
  if (replyLid) return replyLid;
  const metadata = await socket.groupMetadata(remoteJid);
  if (mentioned) {
    const mentionedParticipant = (metadata.participants || []).find((item) =>
      item.id === mentioned || item.jid === mentioned ||
      onlyNumbers(item.phoneNumber || "") === onlyNumbers(mentioned)
    );
    return mentionedParticipant?.id || mentioned;
  }
  const number = onlyNumbers(args?.[0] || "");
  if (!number) return null;
  const participant = (metadata.participants || []).find((item) =>
    onlyNumbers(item.id) === number ||
    onlyNumbers(item.phoneNumber || "") === number ||
    onlyNumbers(item.jid || "") === number
  );
  return participant?.id || `${number}@s.whatsapp.net`;
}

export default {
  name: "sticker-liberar",
  description: "Libera ou remove o limite diário de figurinhas de um usuário.",
  commands: ["sticker-liberar", "sticker-revogar"],
  usage: `${PREFIX}sticker-liberar @membro ou respondendo à mensagem`,
  handle: async ({ commandName, args, replyLid, webMessage, socket, remoteJid, userLid, sendReply, sendSuccessReact }) => {
    if (userLid !== OWNER_LID) throw new WarningError("Somente o dono do BOT・AETHAELメ pode liberar figurinhas ilimitadas.");
    const target = await getTarget({ args, replyLid, webMessage, socket, remoteJid });
    if (!target) throw new InvalidParameterError("Marque ou responda a mensagem da pessoa.");
    if (commandName === "stickerrevogar") {
      removeStickerUnlimited(target);
      await sendSuccessReact();
      await sendReply("O limite diário de figurinhas voltou a valer para essa pessoa.");
    } else {
      addStickerUnlimited(target);
      await sendSuccessReact();
      await sendReply("Pessoa autorizada a criar figurinhas sem limite diário.");
    }
  },
};
