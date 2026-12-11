import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-karma",
  description: "Brincadeira fictícia AETHAEL: karma",
  commands: ["caoskarma", "karma"],
  usage: `${PREFIX}caoskarma`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("karma", props),
};
