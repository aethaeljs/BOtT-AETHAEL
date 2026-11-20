
/**
 * Evento chamado quando uma mensagem
 * é enviada para o grupo do WhatsApp
 *
 * @author BOT・AETHAELメ
 */
import { DEVELOPER_MODE } from "../config.js";
import { badMacHandler } from "../utils/badMacHandler.js";
import {
  checkIfMemberIsMuted,
  isBotUserBlocked,
} from "../utils/database.js";
import { dynamicCommand } from "../utils/dynamicCommand.js";
import {
  GROUP_PARTICIPANT_ADD,
  GROUP_PARTICIPANT_LEAVE,
  isAddOrLeave,
  isAtLeastMinutesInPast,
} from "../utils/index.js";
import { loadCommonFunctions } from "../utils/loadCommonFunctions.js";
import { errorLog, infoLog } from "../utils/logger.js";
import { customMiddleware } from "./customMiddleware.js";
import { messageHandler } from "./messageHandler.js";
import { recordMessageEnvelope } from "../utils/messageEnvelopeRegistry.js";
import { hasPaymentMessage } from "../utils/paymentMessage.js";
import { handleAfkReferences } from "./afkHandler.js";
import { onGroupParticipantsUpdate } from "./onGroupParticipantsUpdate.js";

/**
 * Remove o identificador de dispositivo do JID.
 *
 * Exemplo:
 * 5581995584320:12@s.whatsapp.net
 * vira:
 * 5581995584320@s.whatsapp.net
 */
function normalizeParticipantId(identifier) {
  if (typeof identifier !== "string") {
    return null;
  }

  return identifier.replace(/:\d+(?=@)/, "");
}

export async function onMessagesUpsert({ socket, messages, startProcess }) {
  if (!messages.length) {
    return;
  }

  for (const webMessage of messages) {
    if (DEVELOPER_MODE) {
      infoLog(
        `\n\n⪨========== [ MENSAGEM RECEBIDA ] ==========⪩ \n\n${JSON.stringify(
          messages,
          null,
          2,
        )}`,
      );
    }

    try {
      if (!webMessage?.key?.remoteJid?.endsWith("@g.us")) {
        continue;
      }

      const timestamp = webMessage.messageTimestamp;

      recordMessageEnvelope(webMessage, hasPaymentMessage(webMessage));

      if (isAtLeastMinutesInPast(timestamp)) {
        continue;
      }

      if (isAddOrLeave.includes(webMessage.messageStubType)) {
        let action = "";

        if (webMessage.messageStubType === GROUP_PARTICIPANT_ADD) {
          action = "add";
        } else if (webMessage.messageStubType === GROUP_PARTICIPANT_LEAVE) {
          action = "remove";
        }

        await onGroupParticipantsUpdate({
          data: webMessage.messageStubParameters?.[0],
          remoteJid: webMessage.key.remoteJid,
          socket,
          action,
        });

        await customMiddleware({
          socket,
          webMessage,
          type: "participant",
          action,
          data: webMessage.messageStubParameters?.[0],
          commonFunctions: null,
        });

        continue;
      }

      const commonFunctions = loadCommonFunctions({
        socket,
        webMessage,
      });

      if (!commonFunctions) {
        continue;
      }

      const participant = normalizeParticipantId(
        webMessage?.key?.participant,
      );

      const participantAlt = normalizeParticipantId(
        webMessage?.key?.participantAlt,
      );

      const userLid = normalizeParticipantId(
        commonFunctions.userLid,
      );

      // =====================================================
      // DEBUG DO BLOQUEIO GLOBAL
      // =====================================================

      const blockedNumber = "+5581995584320";

      const isBlocked = isBotUserBlocked(
        userLid,
        participant,
        participantAlt,
      );

      console.log("\n");
      console.log("========== DEBUG BLOQUEIO GLOBAL ==========");
      console.log("Número cadastrado:", blockedNumber);
      console.log("userLid:", userLid);
      console.log("participant:", participant);
      console.log("participantAlt:", participantAlt);
      console.log("remoteJid:", webMessage?.key?.remoteJid);
      console.log("Resultado do bloqueio:", isBlocked);
      console.log("===========================================");
      console.log("\n");

      // =====================================================
      // BLOQUEIO GLOBAL DE UTILIZAÇÃO DO BOT
      // =====================================================

      if (isBlocked) {
        console.log(
          "🚫 USUÁRIO BLOQUEADO: execução dos comandos interrompida.",
        );

        await commonFunctions.sendReply(
          "🚫 Você não tem permissão para utilizar o BOT・AETHAELメ. Para solicitar a liberação do seu acesso, entre em contato com o dono do bot.",
        );

        continue;
      }

      // =====================================================
      // VERIFICAÇÃO DE MEMBROS SILENCIADOS
      // =====================================================

      const mutedParticipant = participant?.replace(
        /@(s\.whatsapp\.net|c\.us|lid)$/i,
        "",
      );

      if (
        checkIfMemberIsMuted(
          webMessage?.key?.remoteJid,
          mutedParticipant,
        )
      ) {
        try {
          const { id, remoteJid } = webMessage.key;

          const deleteKey = {
            remoteJid,
            fromMe: false,
            id,
            participant,
          };

          await socket.sendMessage(remoteJid, {
            delete: deleteKey,
          });
        } catch (error) {
          errorLog(
            `Erro ao deletar mensagem de membro silenciado, provavelmente eu não sou administrador do grupo! ${error.message}`,
          );
        }

        continue;
      }

      // =====================================================
      // PROCESSAMENTO DA MENSAGEM
      // =====================================================

      if (webMessage?.message) {
        await messageHandler(socket, webMessage);
      }

      await customMiddleware({
        socket,
        webMessage,
        type: "message",
        commonFunctions,
      });

      await handleAfkReferences({
        webMessage,
        commonFunctions,
      });

      await dynamicCommand(commonFunctions, startProcess);
    } catch (error) {
      if (badMacHandler.handleError(error, "message-processing")) {
        continue;
      }

      if (badMacHandler.isSessionError(error)) {
        errorLog(
          `Erro de sessão ao processar mensagem: ${error.message}`,
        );
        continue;
      }

      errorLog(
        `Erro ao processar mensagem: ${error.message} | Stack: ${error.stack}`,
      );

      continue;
    }
  }
}
