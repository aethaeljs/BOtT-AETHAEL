import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-treta",
  description: "Brincadeira fictícia AETHAEL: treta",
  commands: ["caostreta", "treta"],
  usage: `${PREFIX}caostreta`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("treta", props),
};
