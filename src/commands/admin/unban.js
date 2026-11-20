
import { OWNER_LID, PREFIX } from "../../config.js";
import {
  DangerError,
  InvalidParameterError,
} from "../../errors/index.js";
import { unbanGroupMember } from "../../utils/database.js";
import { onlyNumbers } from "../../utils/index.js";

export default {
  name: "unban",
  description: "Remove um membro da lista negra do grupo.",
  commands: ["unban", "desbanir"],
  usage: `${PREFIX}unban @usuario, LID ou respondendo à mensagem`,

  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    args,
    isReply,
    remoteJid,
    replyLid,
    userLid,
    sendReply,
    sendErrorReply,
  }) => {
    try {
      // Somente o dono do bot pode retirar banimentos.
      if (!OWNER_LID || userLid !== OWNER_LID) {
        throw new DangerError(
          "Somente o dono do bot pode remover alguém da lista negra!"
        );
      }

      if (!args.length && !isReply) {
        throw new InvalidParameterError(
          "Informe o LID, mencione ou responda à mensagem do membro!"
        );
      }

      let memberToUnban;

      if (isReply) {
        memberToUnban = replyLid;
      } else {
        const input = args[0].trim();

        if (input.includes("@lid")) {
          // Aceita LID completo.
          memberToUnban = input;
        } else if (input.includes("@")) {
          // Aceita menção.
          memberToUnban = `${onlyNumbers(input)}@lid`;
        } else {
          throw new InvalidParameterError(
            "Informe um LID válido ou mencione o membro com @!"
          );
        }
      }

      if (!memberToUnban) {
        throw new InvalidParameterError("Membro inválido!");
      }

      const removed = unbanGroupMember(
        remoteJid,
        memberToUnban
      );

      if (!removed) {
        throw new DangerError(
          "Este membro não está na lista negra deste grupo."
        );
      }

      await sendReply(
        "🔓 *BANIMENTO REMOVIDO!*\n\n" +
        "🦇 O membro foi retirado da lista negra deste grupo.\n\n" +
        "✨ Ele está liberado para entrar novamente."
      );

    } catch (error) {
      await sendErrorReply(error.message);
    }
  },
};
