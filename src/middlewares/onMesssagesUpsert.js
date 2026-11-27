/**
 * Evento chamado quando uma mensagem
 * é enviada para o grupo do WhatsApp.
 *
 * @author BOT・AETHAELメ
 */

import { DEVELOPER_MODE } from "../config.js";
import { badMacHandler } from "../utils/badMacHandler.js";

import {
  checkIfMemberIsMuted,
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
 * Normaliza um identificador WhatsApp.
 *
 * Exemplo:
 * 5581995584320:12@s.whatsapp.net
 * vira:
 * 5581995584320@s.whatsapp.net
 */
function normalizeParticipantId(identifier) {
  if (typeof identifier !== "string" || !identifier.trim()) {
    return null;
  }

  return identifier
    .trim()
    .replace(/:\d+(?=@)/, "");
}

/**
 * Remove o sufixo do identificador WhatsApp.
 */
function getParticipantIdentifier(identifier) {
  const normalized = normalizeParticipantId(identifier);

  if (!normalized) {
    return null;
  }

  return normalized.replace(
    /@(s\.whatsapp\.net|c\.us|lid)$/i,
    "",
  );
}

/**
 * Retorna os identificadores disponíveis do participante.
 */
function getParticipantIdentifiers(webMessage, commonFunctions) {
  const identifiers = [
    commonFunctions?.userLid,
    webMessage?.key?.participant,
    webMessage?.key?.participantAlt,
  ];

  return [
    ...new Set(
      identifiers
        .map(normalizeParticipantId)
        .filter(Boolean),
    ),
  ];
}

/**
 * Verifica se algum identificador do participante
 * está na lista de membros silenciados.
 */
function isParticipantMuted(groupJid, identifiers) {
  return identifiers.some((identifier) => {
    const normalizedIdentifier =
      getParticipantIdentifier(identifier);

    return (
      normalizedIdentifier &&
      checkIfMemberIsMuted(groupJid, normalizedIdentifier)
    );
  });
}

/**
 * Processa mensagens recebidas nos grupos.
 */
export async function onMessagesUpsert({
  socket,
  messages,
  startProcess,
}) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return;
  }

  for (const webMessage of messages) {
    try {
      // =====================================================
      // DEBUG DE MENSAGENS
      // =====================================================

      if (DEVELOPER_MODE) {
        infoLog(
          `\n\n⪨========== [ MENSAGEM RECEBIDA ] ==========⪩\n\n${JSON.stringify(
            webMessage,
            null,
            2,
          )}`,
        );
      }

      const remoteJid = webMessage?.key?.remoteJid;

      // Processa somente mensagens de grupos.
      if (
        typeof remoteJid !== "string" ||
        !remoteJid.endsWith("@g.us")
      ) {
        continue;
      }

      const timestamp = webMessage.messageTimestamp;

      // =====================================================
      // REGISTRO DA MENSAGEM
      // =====================================================

      recordMessageEnvelope(
        webMessage,
        hasPaymentMessage(webMessage),
      );

      // Ignora mensagens antigas.
      if (isAtLeastMinutesInPast(timestamp)) {
        continue;
      }

      // =====================================================
      // EVENTOS DE ENTRADA E SAÍDA DE PARTICIPANTES
      // =====================================================

      if (isAddOrLeave.includes(webMessage.messageStubType)) {
        let action = "";

        if (
          webMessage.messageStubType === GROUP_PARTICIPANT_ADD
        ) {
          action = "add";
        } else if (
          webMessage.messageStubType === GROUP_PARTICIPANT_LEAVE
        ) {
          action = "remove";
        }

        const participantData =
          webMessage.messageStubParameters?.[0];

        await onGroupParticipantsUpdate({
          data: participantData,
          remoteJid,
          socket,
          action,
        });

        await customMiddleware({
          socket,
          webMessage,
          type: "participant",
          action,
          data: participantData,
          commonFunctions: null,
        });

        continue;
      }

      // =====================================================
      // CARREGAMENTO DAS FUNÇÕES DA MENSAGEM
      // =====================================================

      const commonFunctions = loadCommonFunctions({
        socket,
        webMessage,
      });

      if (!commonFunctions) {
        continue;
      }

      // =====================================================
      // IDENTIFICAÇÃO DO PARTICIPANTE
      // =====================================================

      const participant = normalizeParticipantId(
        webMessage?.key?.participant,
      );

      const participantAlt = normalizeParticipantId(
        webMessage?.key?.participantAlt,
      );

      const participantIdentifiers =
        getParticipantIdentifiers(webMessage, commonFunctions);

      // =====================================================
      // VERIFICAÇÃO DE MEMBROS SILENCIADOS
      // =====================================================

      if (
        isParticipantMuted(
          remoteJid,
          participantIdentifiers,
        )
      ) {
        try {
          const { id, fromMe } = webMessage.key;

          const deleteKey = {
            remoteJid,
            fromMe: fromMe ?? false,
            id,
            participant,
          };

          await socket.sendMessage(remoteJid, {
            delete: deleteKey,
          });
        } catch (error) {
          errorLog(
            `Erro ao deletar mensagem de membro silenciado. Verifique se o bot é administrador do grupo: ${error.message}`,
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

      // =====================================================
      // MIDDLEWARE PERSONALIZADO
      // =====================================================

      await customMiddleware({
        socket,
        webMessage,
        type: "message",
        commonFunctions,
      });

      // =====================================================
      // TRATAMENTO DE REFERÊNCIAS AFK
      // =====================================================

      await handleAfkReferences({
        webMessage,
        commonFunctions,
      });

      // =====================================================
      // PROCESSAMENTO DE COMANDOS
      // =====================================================

      await dynamicCommand(
        commonFunctions,
        startProcess,
      );
    } catch (error) {
      // =====================================================
      // TRATAMENTO DE ERROS BAD MAC
      // =====================================================

      if (
        badMacHandler.handleError(
          error,
          "message-processing",
        )
      ) {
        continue;
      }

      // =====================================================
      // TRATAMENTO DE ERROS DE SESSÃO
      // =====================================================

      if (badMacHandler.isSessionError(error)) {
        errorLog(
          `Erro de sessão ao processar mensagem: ${error.message}`,
        );

        continue;
      }

      // =====================================================
      // OUTROS ERROS
      // =====================================================

      errorLog(
        `Erro ao processar mensagem: ${error.message} | Stack: ${error.stack}`,
      );

      continue;
    }
  }
}