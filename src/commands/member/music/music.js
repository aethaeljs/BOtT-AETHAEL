import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "music",
  description: "AETHAEL MUSIC — music",
  commands: ["music"],
  usage: `${PREFIX}music`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("music", props),
};
