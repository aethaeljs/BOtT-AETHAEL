import { OWNER_LID, PREFIX } from "../../config.js";
import { DangerError, InvalidParameterError } from "../../errors/index.js";
import { unblockBotUser } from "../../utils/database.js";
import { errorLog } from "../../utils/logger.js";

export default {
  name: "unblockbot",
  description: "Libera um usuário bloqueado de utilizar o bot.",
  commands: ["unblockbot"],
  usage: `${PREFIX}unblockbot @mencionar_usuario

ou

${PREFIX}unblockbot (respondendo a uma mensagem)`,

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

      if (!unblockBotUser(targetLid)) {
        throw new DangerError("Este usuário não está bloqueado ou o LID é inválido!");
      }

      await sendSuccessReact();
      await sendReply(
        "🔓 *ACESSO AO BOT LIBERADO!*\n\n" +
        "O usuário voltou a ter permissão para utilizar os comandos do BOT・AETHAELメ."
      );
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(`Ocorreu um erro ao liberar o usuário: ${error.message}`);
    }
  },
};
