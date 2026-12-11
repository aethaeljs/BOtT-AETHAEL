import { PREFIX } from "../../../config.js";
import { runMusic } from "../../../services/aethaelMusic.js";

export default {
  name: "playvideo",
  description: "AETHAEL MUSIC — playvideo",
  commands: ["musicvideo"],
  usage: `${PREFIX}musicvideo`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runMusic("playvideo", props),
};
