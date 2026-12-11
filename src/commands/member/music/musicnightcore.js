import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "musicnightcore",
  description: "AETHAEL MUSIC — musicnightcore",
  commands: ["musicnightcore"],
  usage: `${PREFIX}musicnightcore`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("musicnightcore", props),
};
