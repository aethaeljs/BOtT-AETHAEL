import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "musicreverse",
  description: "AETHAEL MUSIC — musicreverse",
  commands: ["musicreverse"],
  usage: `${PREFIX}musicreverse`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("musicreverse", props),
};
