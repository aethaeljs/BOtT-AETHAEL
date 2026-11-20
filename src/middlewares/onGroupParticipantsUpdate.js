
/**
 * Mensagens imediatas de entrada e saída, com foto do participante.
 * Também impede a entrada de membros que estão na lista negra do grupo.
 */

import { exitMessage, welcomeMessage } from "../messages.js";

import {
  getGroupCustomMessage,
  isActiveExitGroup,
  isActiveGroup,
  isActiveWelcomeGroup,
  isGroupMemberBanned,
} from "../utils/database.js";

import { extractUserLid, onlyNumbers } from "../utils/index.js";
import { errorLog } from "../utils/logger.js";

export async function onGroupParticipantsUpdate({
  data,
  remoteJid,
  socket,
  action,
}) {
  try {
    if (!remoteJid?.endsWith("@g.us") || !isActiveGroup(remoteJid)) {
      return;
    }

    const userLid = extractUserLid(data);

    if (!userLid) return;

    // =========================================
    // VERIFICAÇÃO DA LISTA NEGRA DO GRUPO
    // =========================================

    if (action === "add" && isGroupMemberBanned(remoteJid, userLid)) {
      try {
        await socket.groupParticipantsUpdate(
          remoteJid,
          [userLid],
          "remove"
        );

        errorLog(
          `Membro banido impedido de entrar novamente no grupo: ${userLid}`
        );
      } catch (error) {
        errorLog(
          `Não foi possível remover membro da lista negra: ${error.message}`
        );
      }

      // Não envia boas-vindas para membros banidos.
      return;
    }

    // =========================================
    // SISTEMA DE BOAS-VINDAS E SAÍDA
    // =========================================

    const isWelcome =
      action === "add" && isActiveWelcomeGroup(remoteJid);

    const isExit =
      action === "remove" && isActiveExitGroup(remoteJid);

    if (!isWelcome && !isExit) return;

    const metadata = await socket
      .groupMetadata(remoteJid)
      .catch(() => null);

    const groupName = metadata?.subject || "nosso grupo";

    const fallback = isWelcome ? welcomeMessage : exitMessage;

    const template = getGroupCustomMessage(
      remoteJid,
      isWelcome ? "welcome" : "exit",
      fallback
    );

    const mention = `@${onlyNumbers(userLid)}`;

    const finalText = String(template)
      .replaceAll("@member", mention)
      .replaceAll("{member}", mention)
      .replaceAll("@group", groupName)
      .replaceAll("{group}", groupName);

    const mentions = [userLid];

    try {
      const photoUrl = await socket.profilePictureUrl(
        userLid,
        "image"
      );

      if (photoUrl) {
        await socket.sendMessage(remoteJid, {
          image: { url: photoUrl },
          caption: finalText,
          mentions,
        });

        return;
      }
    } catch {
      // Perfil privado ou indisponível.
    }

    await socket.sendMessage(remoteJid, {
      text: finalText,
      mentions,
    });

  } catch (error) {
    errorLog(
      `Erro em onGroupParticipantsUpdate: ${error.message}`
    );
  }
}
