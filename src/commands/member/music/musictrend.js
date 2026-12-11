import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "musictrend",
  description: "AETHAEL MUSIC — musictrend",
  commands: ["musictrend"],
  usage: `${PREFIX}musictrend`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("musictrend", props),
};
