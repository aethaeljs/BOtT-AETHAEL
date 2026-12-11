import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "musicbass",
  description: "AETHAEL MUSIC — musicbass",
  commands: ["musicbass"],
  usage: `${PREFIX}musicbass`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("musicbass", props),
};
