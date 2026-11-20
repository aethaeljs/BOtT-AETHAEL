import { OWNER_LID, PREFIX } from "../../config.js";
import { DangerError, InvalidParameterError } from "../../errors/index.js";
import { unblockStickerUser } from "../../utils/database.js";
import { errorLog } from "../../utils/logger.js";

export default {
  name: "unblocksticker",
  description: "Libera um usuário para criar figurinhas.",
  commands: ["unblocksticker"],
  usage: `${PREFIX}unblocksticker @mencionar_usuario

ou

${PREFIX}unblocksticker (respondendo a uma mensagem)`,

  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    isReply,
    replyLid,
    mentionedJid,
    userLid,
    sendReply,
    sendSuccessReact,
    sendErrorReply,
  }) => {
    try {
      if (!OWNER_LID || userLid !== OWNER_LID) {
        throw new DangerError("Somente o dono do bot pode utilizar este comando!");
      }

      const targetLid = isReply ? replyLid : mentionedJid?.[0];

      if (!targetLid || !targetLid.endsWith("@lid")) {
        throw new InvalidParameterError(
          "Não consegui obter o LID real. Responda diretamente a uma mensagem do usuário ou mencione-o novamente."
        );
      }

      if (!unblockStickerUser(targetLid)) {
        throw new DangerError("Este usuário não está bloqueado para criar figurinhas ou o LID é inválido!");
      }

      await sendSuccessReact();
      await sendReply(
        "🔓 *CRIAÇÃO DE FIGURINHAS LIBERADA!*\n\n" +
        "O usuário voltou a poder criar figurinhas manualmente e automaticamente."
      );
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(`Ocorreu um erro ao liberar figurinhas: ${error.message}`);
    }
  },
};
