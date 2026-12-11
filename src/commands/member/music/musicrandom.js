import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "musicrandom",
  description: "AETHAEL MUSIC — musicrandom",
  commands: ["musicrandom"],
  usage: `${PREFIX}musicrandom`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("musicrandom", props),
};
