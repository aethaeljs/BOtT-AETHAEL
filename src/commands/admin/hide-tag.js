
/**
 * AETHAEL・HIDE TAG 3.0
 *
 * Marcação de todos os participantes.
 *
 * MODOS:
 * - Silencioso: sem aviso de marcação.
 * - Anunciado: com aviso de marcação.
 *
 * SUPORTE:
 * - Textos
 * - Imagens
 * - Vídeos
 * - GIFs
 * - Mídias respondidas
 * - Comandos na legenda
 * - Exclusão do comando original
 *
 * @author BOT・AETHAELメ
 */

import { PREFIX } from "../../config.js";
import { onlyNumbers } from "../../utils/index.js";
import { downloadContentFromMessage } from "baileys";

/**
 * Configurações gerais.
 */
const MAX_MEDIA_SIZE = 64 * 1024 * 1024;

/**
 * Comandos com aviso de marcação.
 */
const ANNOUNCED_COMMANDS = new Set([
  "marcartodos",
  "tagall",
  "marcarall",
  "avisartodos",
]);

/**
 * Normaliza o nome do comando.
 */
function normalizeCommand(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Identifica mensagens encapsuladas.
 */
function unwrapMessage(message) {
  let content = message;

  while (content) {
    const nested =
      content.ephemeralMessage?.message ||
      content.documentWithCaptionMessage?.message;

    if (!nested) {
      break;
    }

    content = nested;
  }

  return content || {};
}

/**
 * Obtém o texto original da mensagem.
 */
function getMessageText(webMessage) {
  const content = unwrapMessage(
    webMessage?.message
  );

  return (
    content.conversation ||
    content.extendedTextMessage?.text ||
    content.imageMessage?.caption ||
    content.videoMessage?.caption ||
    ""
  );
}

/**
 * Identifica o comando executado.
 */
function getCommand(command, webMessage) {
  const text = getMessageText(
    webMessage
  ).trim();

  if (text.startsWith(PREFIX)) {
    return normalizeCommand(
      text
        .slice(PREFIX.length)
        .split(/\s+/)[0]
    );
  }

  return normalizeCommand(command);
}

/**
 * Identifica a mídia enviada ou respondida.
 */
function getMedia(webMessage) {
  const content = unwrapMessage(
    webMessage?.message
  );

  /**
   * Imagem enviada diretamente.
   */
  if (content.imageMessage) {
    return {
      type: "image",
      data: content.imageMessage,
      quoted: false,
    };
  }

  /**
   * Vídeo ou GIF enviado diretamente.
   */
  if (content.videoMessage) {
    return {
      type: "video",
      data: content.videoMessage,
      quoted: false,
    };
  }

  /**
   * Mensagem respondida.
   */
  const context =
    content.extendedTextMessage?.contextInfo ||
    content.imageMessage?.contextInfo ||
    content.videoMessage?.contextInfo;

  const quoted = unwrapMessage(
    context?.quotedMessage
  );

  if (quoted.imageMessage) {
    return {
      type: "image",
      data: quoted.imageMessage,
      quoted: true,
    };
  }

  if (quoted.videoMessage) {
    return {
      type: "video",
      data: quoted.videoMessage,
      quoted: true,
    };
  }

  return null;
}

/**
 * Download da mídia.
 */
async function downloadMedia(media) {
  const stream =
    await downloadContentFromMessage(
      media.data,
      media.type
    );

  const chunks = [];

  let size = 0;

  for await (const chunk of stream) {
    size += chunk.length;

    if (size > MAX_MEDIA_SIZE) {
      throw new Error(
        "A mídia ultrapassa o limite de 64 MB."
      );
    }

    chunks.push(chunk);
  }

  const buffer = Buffer.concat(chunks);

  if (!buffer.length) {
    throw new Error(
      "Não foi possível baixar a mídia."
    );
  }

  return buffer;
}

/**
 * Monta a mensagem conforme o modo.
 */
function buildCaption({
  announced,
  reason,
  sender,
}) {
  const parts = [];

  /**
   * Exibe o aviso somente no modo anunciado.
   */
  if (announced) {
    parts.push("📢 Marcando todos!");
  }

  /**
   * Adiciona o texto informado.
   */
  if (reason) {
    parts.push(reason);
  }

  /**
   * Identificação do responsável.
   */
  parts.push(`ENVIADO POR: ${sender}`);

  return parts.join("\n\n");
}

/**
 * Comando principal.
 */
export default {
  name: "hide-tag",

  description:
    "Marca todos os membros com ou sem aviso, incluindo fotos, vídeos e GIFs.",

  commands: [
    // Modo silencioso.
    "hide-tag",
    "hidetag",
    "to-tag",
    "marcar",
    "marca",
    "marcarsilencioso",

    // Modo anunciado.
    "tag-all",
    "tagall",
    "marcartodos",
    "marcarall",
    "avisartodos",
  ],

  usage:
    `${PREFIX}marcar mensagem\n` +
    `${PREFIX}marcartodos mensagem`,

  handle: async ({
    command,
    fullArgs,
    sendText,
    socket,
    remoteJid,
    sendReact,
    userLid,
    webMessage,
  }) => {
    try {
      /**
       * Verifica se está em um grupo.
       */
      if (!remoteJid?.endsWith("@g.us")) {
        return sendText(
          "❌ Este comando funciona apenas em grupos."
        );
      }

      /**
       * Identifica o modo utilizado.
       */
      const executedCommand = getCommand(
        command,
        webMessage
      );

      const announced =
        ANNOUNCED_COMMANDS.has(
          executedCommand
        );

      /**
       * Obtém todos os participantes.
       */
      const { participants } =
        await socket.groupMetadata(
          remoteJid
        );

      /**
       * Identifica o responsável.
       */
      const senderId =
        userLid ||
        webMessage?.key?.participant;

      const sender = senderId
        ? `@${onlyNumbers(senderId)}`
        : "Membro";

      /**
       * Marca todos os participantes,
       * sem excluir nenhum membro.
       */
      const mentions = [
        ...new Set(
          [
            ...participants.map(
              ({ id }) => id
            ),
            senderId,
          ].filter(Boolean)
        ),
      ];

      /**
       * Identifica a mídia.
       */
      const media = getMedia(
        webMessage
      );

      /**
       * Obtém a mensagem personalizada.
       */
      let reason = String(
        fullArgs || ""
      ).trim();

      /**
       * Preserva a legenda original
       * quando estiver respondendo uma mídia
       * sem informar uma nova legenda.
       */
      if (!reason && media?.quoted) {
        reason = String(
          media.data.caption || ""
        ).trim();
      }

      /**
       * Monta a legenda final.
       */
      const caption = buildCaption({
        announced,
        reason,
        sender,
      });

      /**
       * Reação somente no modo anunciado.
       *
       * O modo silencioso não envia reação.
       */
      if (announced) {
        try {
          await sendReact("📢");
        } catch {
          // A falha da reação não impede o envio.
        }
      }

      /**
       * Envio de mídia com menções.
       */
      if (media) {
        const buffer =
          await downloadMedia(media);

        /**
         * Envio de imagem.
         */
        if (media.type === "image") {
          await socket.sendMessage(
            remoteJid,
            {
              image: buffer,
              caption,
              mentions,
            }
          );
        }

        /**
         * Envio de vídeo ou GIF.
         */
        else if (media.type === "video") {
          await socket.sendMessage(
            remoteJid,
            {
              video: buffer,

              caption,

              mentions,

              mimetype:
                media.data.mimetype ||
                "video/mp4",

              gifPlayback:
                Boolean(
                  media.data.gifPlayback
                ),
            }
          );
        }
      }

      /**
       * Envio de texto com menções.
       */
      else {
        await socket.sendMessage(
          remoteJid,
          {
            text: caption,
            mentions,
          }
        );
      }

      /**
       * Apaga o comando original
       * somente após o envio bem-sucedido.
       *
       * A mídia respondida é preservada.
       */
      if (
        webMessage?.key?.id &&
        !webMessage.key.fromMe
      ) {
        try {
          await socket.sendMessage(
            remoteJid,
            {
              delete: webMessage.key,
            }
          );
        } catch (error) {
          console.error(
            "[HIDE TAG - DELETE]",
            error.message
          );
        }
      }

      /**
       * Registro no terminal.
       */
      console.log(
        `[AETHAEL・HIDE TAG] ` +
        `Modo: ${announced ? "Anunciado" : "Silencioso"} | ` +
        `Menções: ${mentions.length} | ` +
        `Mídia: ${media?.type || "Texto"}`
      );
    } catch (error) {
      console.error(
        "[AETHAEL・HIDE TAG]",
        error
      );

      await sendText(
        "╭━━「 AETHAEL・HIDE TAG 」━━╮\n\n" +
        "❌ Não foi possível executar a marcação.\n\n" +
        `Motivo: ${error.message}\n\n` +
        "╰━━━━━━━━━━━━━━━━━━━━╯"
      );
    }
  },
};
