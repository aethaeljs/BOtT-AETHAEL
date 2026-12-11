import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "musicslowed",
  description: "AETHAEL MUSIC — musicslowed",
  commands: ["musicslowed"],
  usage: `${PREFIX}musicslowed`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("musicslowed", props),
};
