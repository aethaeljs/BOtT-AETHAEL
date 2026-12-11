import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "musicinfo",
  description: "AETHAEL MUSIC — musicinfo",
  commands: ["musicinfo"],
  usage: `${PREFIX}musicinfo`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("musicinfo", props),
};
