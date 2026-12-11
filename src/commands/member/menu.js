
/**
 * AETHAEL・MENU MEMBER 2.3
 *
 * Menu público de membros.
 *
 * - Imagem oficial do bot.
 * - Comandos atualizados automaticamente.
 * - Layout original.
 * - Não exibe comandos administrativos.
 * - Não exibe comandos do proprietário.
 *
 * @author BOT・AETHAELメ
 */

import path from "node:path";

import {
  ASSETS_DIR,
  PREFIX,
} from "../../config.js";

import {
  menuMessage,
} from "../../menu.js";

export default {
  name: "menu",

  description:
    "Exibe o menu público com a imagem oficial do bot.",

  commands: [
    "menu",
    "help",
    "menumembro",
  ],

  usage: `${PREFIX}menu`,

  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    remoteJid,
    sendSuccessReact,
    sendImageFromFile,
    sendReply,
  }) => {
    try {
      /**
       * Reação de confirmação.
       */
      await sendSuccessReact();

      /**
       * Gera o menu público.
       */
      const menu = await menuMessage(
        remoteJid,
        {
          complete: false,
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
       * Envia a imagem com o menu completo
       * utilizando a função original do bot.
       */
      await sendImageFromFile(
        imagePath,
        `\n\n${menu}`
      );

      console.log(
        "[AETHAEL MENU] Menu de membros enviado com imagem."
      );

    } catch (error) {
      console.error(
        "[AETHAEL MENU MEMBER]",
        error
      );

      await sendReply(
        "╭━━⪩ AETHAEL SYSTEM ⪨━━\n" +
        "▢\n" +
        "▢ • Não foi possível carregar o menu.\n" +
        "▢\n" +
        "╰━━─「❌」─━━"
      );
    }
  },
};
