import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "playmusic",
  description: "AETHAEL MUSIC — playmusic",
  commands: ["playmusic"],
  usage: `${PREFIX}playmusic`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("playmusic", props),
};
