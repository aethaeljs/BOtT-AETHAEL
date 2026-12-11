
/**
 * AETHAEL・MENU ADMIN 2.3
 *
 * Menu administrativo completo.
 *
 * - Imagem oficial do bot.
 * - Todos os comandos existentes.
 * - Todos os aliases disponíveis.
 * - Comandos de membros.
 * - Comandos administrativos.
 * - Comandos do proprietário.
 * - Atualização automática.
 *
 * Acesso exclusivo:
 * - Proprietário do bot.
 * - Administradores do grupo.
 * - Criador do grupo.
 *
 * @author BOT・AETHAELメ
 */

import path from "node:path";

import {
  ASSETS_DIR,
  PREFIX,
  OWNER_LID,
} from "../../config.js";

import {
  menuMessage,
} from "../../menu.js";

/**
 * Normaliza identificadores do WhatsApp.
 */
function normalizeJid(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/:\d+(?=@)/, "");
}

/**
 * Identifica quem executou o comando.
 */
function getUserIdentifiers({
  userLid,
  webMessage,
  remoteJid,
}) {
  const identifiers = [
    userLid,
    webMessage?.key?.participant,
    webMessage?.key?.participantAlt,
  ];

  /**
   * Identificadores de conversa privada.
   */
  if (!remoteJid?.endsWith("@g.us")) {
    identifiers.push(
      remoteJid,
      webMessage?.key?.remoteJidAlt
    );
  }

  return new Set(
    identifiers
      .map(normalizeJid)
      .filter(Boolean)
  );
}

/**
 * Verifica o proprietário do bot.
 */
function isBotOwner(identifiers) {
  const owner = normalizeJid(
    OWNER_LID
  );

  return (
    Boolean(owner) &&
    identifiers.has(owner)
  );
}

/**
 * Verifica administradores do grupo.
 */
async function isGroupAdmin(
  socket,
  remoteJid,
  identifiers
) {
  if (!remoteJid?.endsWith("@g.us")) {
    return false;
  }

  const metadata =
    await socket.groupMetadata(
      remoteJid
    );

  return metadata.participants.some(
    (participant) => {
      const participantIds = [
        participant.id,
        participant.lid,
        participant.phoneNumber,
      ]
        .map(normalizeJid)
        .filter(Boolean);

      const sameUser =
        participantIds.some(
          (id) => identifiers.has(id)
        );

      const admin =
        participant.admin === "admin" ||
        participant.admin === "superadmin";

      return sameUser && admin;
    }
  );
}

export default {
  name: "md",

  description:
    "Exibe todos os comandos existentes com a imagem oficial do bot.",

  commands: [
    "md",
    "menuadm",
    "menuadmin",
    "menudono",
    "menuowner",
    "menucompleto",
  ],

  usage: `${PREFIX}md`,

  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    socket,
    remoteJid,
    userLid,
    webMessage,
    sendReply,
    sendSuccessReact,
    sendImageFromFile,
  }) => {
    try {
      /**
       * Identificação do usuário.
       */
      const identifiers =
        getUserIdentifiers({
          userLid,
          webMessage,
          remoteJid,
        });

      /**
       * Verificação do proprietário.
       */
      const owner =
        isBotOwner(identifiers);

      /**
       * Verificação administrativa.
       */
      const admin = owner
        ? false
        : await isGroupAdmin(
            socket,
            remoteJid,
            identifiers
          );

      /**
       * Bloqueia membros comuns.
       */
      if (!owner && !admin) {
        return sendReply(
          "╭━━⪩ ACESSO RESTRITO ⪨━━\n" +
          "▢\n" +
          "▢ • Comando administrativo.\n" +
          "▢ • Disponível apenas para admins\n" +
          "▢   e proprietário do bot.\n" +
          "▢\n" +
          `▢ • Utilize ${PREFIX}menu\n` +
          "▢\n" +
          "╰━━─「🔒」─━━"
        );
      }

      /**
       * Reação de confirmação.
       */
      await sendSuccessReact();

      /**
       * Gera o menu completo.
       *
       * Inclui todos os comandos
       * e categorias existentes.
       */
      const menu = await menuMessage(
        remoteJid,
        {
          complete: true,
        }
      );

      /**
       * Localização da imagem oficial.
       */
      const imagePath = path.join(
        ASSETS_DIR,
        "images",
        "aethael-bot.png"
      );

      /**
       * Envia a imagem com todos
       * os comandos na legenda.
       *
       * Utiliza a função original do bot.
       */
      await sendImageFromFile(
        imagePath,
        `\n\n${menu}`
      );

      /**
       * Registro no terminal.
       */
      console.log(
        "[AETHAEL MENU COMPLETO] " +
        `Acesso: ${owner ? "OWNER" : "ADMIN"} | ` +
        "Menu enviado com imagem."
      );

    } catch (error) {
      console.error(
        "[AETHAEL MENU ADMIN]",
        error
      );

      await sendReply(
        "╭━━⪩ AETHAEL SYSTEM ⪨━━\n" +
        "▢\n" +
        "▢ • Erro ao carregar o menu completo.\n" +
        "▢\n" +
        "╰━━─「❌」─━━"
      );
    }
  },
};
