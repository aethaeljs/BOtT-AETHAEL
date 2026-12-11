import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "musicfavoritar",
  description: "AETHAEL MUSIC — musicfavoritar",
  commands: ["musicfavoritar"],
  usage: `${PREFIX}musicfavoritar`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("musicfavoritar", props),
};
