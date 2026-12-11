import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "music8d",
  description: "AETHAEL MUSIC — music8d",
  commands: ["music8d"],
  usage: `${PREFIX}music8d`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("music8d", props),
};
