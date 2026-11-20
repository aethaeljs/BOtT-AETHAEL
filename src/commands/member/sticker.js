/**
 * Desenvolvido por: BOT・AETHAELメ
 * Implementação dos metadados: BOT・AETHAELメ
 *
 * @author BOT・AETHAELメ
 */
import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import { createSticker } from "../../services/sticker.js";
import { getStickerQuota, isStickerUnlimited } from "../../utils/database.js";

export default {
  name: "sticker",
  description: "Cria figurinhas de imagem ou vídeo de até 1 minuto. Limite de 10 por dia.",
  commands: ["f", "s", "sticker", "fig"],
  usage: `${PREFIX}sticker (marque ou responda uma imagem/gif/vídeo)`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async (paramsHandler) => {
    const { isImage, isVideo, sendWaitReact, sendSuccessReact, sendReply, socket, remoteJid, webMessage } = paramsHandler;

    if (!isImage && !isVideo) {
      throw new InvalidParameterError(
        `Você precisa marcar ou responder a uma imagem/gif/vídeo!`
      );
    }

    if (!isStickerUnlimited(paramsHandler.userLid)) {
      const quota = getStickerQuota(paramsHandler.userLid, 10);
      if (!quota.allowed) {
        throw new WarningError(`Você já usou ${quota.used}/${quota.limit} figurinhas hoje. O limite renova à meia-noite, no horário de Brasília.`);
      }
    }
    await sendWaitReact();
    await createSticker(paramsHandler);

    await sendSuccessReact();
    if (webMessage?.key?.id && !webMessage.key.fromMe) {
      try {
        await socket.sendMessage(remoteJid, { delete: webMessage.key });
      } catch {
        await sendReply("A figurinha foi enviada, mas não consegui apagar seu comando. Preciso estar como administrador do grupo.");
      }
    }
  },
};
