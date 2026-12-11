
/**
 * AETHAEL・MUSIC PREVIEW 8.3
 *
 * Pesquisa e envio de prévias musicais.
 *
 * @author BOT・AETHAELメ
 */

import { PREFIX } from "../../config.js";
import { runMusicPreview } from "../../services/aethaelMusicPreview.js";

export default {
  name: "musicpreview",

  description: "Pesquisa e envia prévias musicais de até 30 segundos",

  commands: [
    "musicpreview",
    "preview",
    "previa",
    "trecho",
  ],

  usage: `${PREFIX}musicpreview Nome da música e artista`,

  /**
   * @param {CommandHandleProps} props
   */
  handle: async (props) => {
    await runMusicPreview(props);
  },
};
