import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "musicsearch",
  description: "AETHAEL MUSIC — musicsearch",
  commands: ["musicsearch"],
  usage: `${PREFIX}musicsearch`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("musicsearch", props),
};
