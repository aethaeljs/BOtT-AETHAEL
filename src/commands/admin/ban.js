
import { BOT_LID, OWNER_LID, PREFIX } from "../../config.js";
import { DangerError, InvalidParameterError } from "../../errors/index.js";
import {
  banGroupMember,
} from "../../utils/database.js";
import { onlyNumbers } from "../../utils/index.js";
import { errorLog } from "../../utils/logger.js";

export default {
  name: "ban",
  description: "Bane permanentemente um membro do grupo.",
  commands: ["ban", "kick"],
  usage: `${PREFIX}ban @marcar_membro

ou

${PREFIX}ban (respondendo a uma mensagem)`,

  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    args,
    isReply,
    socket,
    remoteJid,
    replyLid,
    sendReply,
    userLid,
    sendSuccessReact,
    sendErrorReply,
  }) => {
    try {
      if (!args.length && !isReply) {
        throw new InvalidParameterError(
          "Você precisa mencionar ou marcar um membro!"
        );
      }

      if (args.length && !args[0].includes("@")) {
        throw new InvalidParameterError(
          'Você precisa mencionar um membro com "@"!'
        );
      }

      const userId = args[0]
        ? `${onlyNumbers(args[0])}@lid`
        : null;

      const memberToRemoveLid = isReply ? replyLid : userId;

      if (!memberToRemoveLid) {
        throw new InvalidParameterError("Membro inválido!");
      }

      if (memberToRemoveLid === userLid) {
        throw new DangerError(
          "Você não pode banir você mesmo!"
        );
      }

      const resolvedOwnerLid = OWNER_LID;

      if (
        resolvedOwnerLid &&
        memberToRemoveLid === resolvedOwnerLid
      ) {
        throw new DangerError(
          "Você não pode banir o dono do bot!"
        );
      }

      if (BOT_LID && memberToRemoveLid === BOT_LID) {
        throw new DangerError(
          "Você não pode me banir!"
        );
      }

      // Registra o banimento permanente neste grupo.
      banGroupMember(remoteJid, memberToRemoveLid);

      // Remove o participante do grupo.
      await socket.groupParticipantsUpdate(
        remoteJid,
        [memberToRemoveLid],
        "remove"
      );

      await sendSuccessReact();

      await sendReply(
        "⛓️ *BANIMENTO PERMANENTE APLICADO!*\n\n" +
        "🚫 O membro foi removido e registrado na lista negra deste grupo.\n\n" +
        "🦇 Mesmo que algum administrador tente adicioná-lo novamente, " +
        "o AETHAEL tentará expulsá-lo automaticamente.\n\n" +
        "🔓 Somente o comando de unban poderá liberar sua entrada."
      );

    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));

      await sendErrorReply(
        `Ocorreu um erro ao banir o membro: ${error.message}`
      );
    }
  },
};
