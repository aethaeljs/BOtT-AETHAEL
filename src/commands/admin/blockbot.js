
import { OWNER_LID, PREFIX } from "../../config.js";
import { DangerError, InvalidParameterError } from "../../errors/index.js";
import { blockBotUser } from "../../utils/database.js";
import { errorLog } from "../../utils/logger.js";

export default {
  name: "blockbot",
  description: "Bloqueia um usuário de utilizar o bot globalmente.",
  commands: ["blockbot"],
  usage: `${PREFIX}blockbot @mencionar_usuario

ou

${PREFIX}blockbot (respondendo a uma mensagem)`,

  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    isReply,
    replyLid,
    mentionedJid,
    userLid,
    webMessage,
    sendReply,
    sendSuccessReact,
    sendErrorReply,
  }) => {
    try {
      // DEBUG: informações recebidas do WhatsApp.
      console.log("\n========== DEBUG BLOCKBOT ==========");
      console.log("IS REPLY:", isReply);
      console.log("REPLY LID:", replyLid);
      console.log("MENTIONED JID:", mentionedJid);
      console.log("USER LID:", userLid);

      console.log(
        "MESSAGE KEY:",
        JSON.stringify(webMessage?.key, null, 2),
      );

      console.log(
        "CONTEXT INFO:",
        JSON.stringify(
          webMessage?.message?.extendedTextMessage?.contextInfo,
          null,
          2,
        ),
      );

      console.log("====================================\n");

      if (!OWNER_LID || userLid !== OWNER_LID) {
        throw new DangerError(
          "Somente o dono do bot pode utilizar este comando!",
        );
      }

      const targetLid = isReply ? replyLid : mentionedJid?.[0];

      if (!targetLid || !targetLid.endsWith("@lid")) {
        throw new InvalidParameterError(
          "Não consegui obter o LID real. Verifique o terminal para consultar os dados recebidos do WhatsApp.",
        );
      }

      if (targetLid === userLid || targetLid === OWNER_LID) {
        throw new DangerError(
          "Você não pode bloquear o dono do bot!",
        );
      }

      if (!blockBotUser(targetLid)) {
        throw new DangerError(
          "Este usuário já está bloqueado ou o LID é inválido!",
        );
      }

      await sendSuccessReact();

      await sendReply(
        "🚫 *USUÁRIO BLOQUEADO GLOBALMENTE!*\n\n" +
        "O usuário não poderá utilizar nenhum comando do BOT・AETHAELメ em nenhum grupo.\n\n" +
        "🔓 Para liberar o acesso, utilize unblockbot.",
      );
    } catch (error) {
      errorLog(
        `${error.name}: ${error.message}\n${error.stack || ""}`,
      );

      await sendErrorReply(
        `Ocorreu um erro ao bloquear o usuário: ${error.message}`,
      );
    }
  },
};
