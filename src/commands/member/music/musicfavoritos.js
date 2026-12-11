import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "musicfavoritos",
  description: "AETHAEL MUSIC — musicfavoritos",
  commands: ["musicfavoritos"],
  usage: `${PREFIX}musicfavoritos`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("musicfavoritos", props),
};
