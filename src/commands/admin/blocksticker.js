import { OWNER_LID, PREFIX } from "../../config.js";
import { DangerError, InvalidParameterError } from "../../errors/index.js";
import { blockStickerUser } from "../../utils/database.js";
import { errorLog } from "../../utils/logger.js";

export default {
  name: "blocksticker",
  description: "Impede um usuário de criar figurinhas.",
  commands: ["blocksticker"],
  usage: `${PREFIX}blocksticker @mencionar_usuario

ou

${PREFIX}blocksticker (respondendo a uma mensagem)`,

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

      if (targetLid === userLid || targetLid === OWNER_LID) {
        throw new DangerError("Você não pode bloquear o dono do bot!");
      }

      if (!blockStickerUser(targetLid)) {
        throw new DangerError("Este usuário já está bloqueado para criar figurinhas ou o LID é inválido!");
      }

      await sendSuccessReact();
      await sendReply(
        "🚫 *CRIAÇÃO DE FIGURINHAS BLOQUEADA!*\n\n" +
        "O usuário não poderá criar figurinhas manualmente nem automaticamente.\n\n" +
        "Os demais comandos continuam funcionando normalmente.\n\n" +
        "🔓 Para liberar, utilize unblocksticker."
      );
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(`Ocorreu um erro ao bloquear figurinhas: ${error.message}`);
    }
  },
};
