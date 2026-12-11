import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "musicplaylist",
  description: "AETHAEL MUSIC — musicplaylist",
  commands: ["musicplaylist"],
  usage: `${PREFIX}musicplaylist`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("musicplaylist", props),
};
