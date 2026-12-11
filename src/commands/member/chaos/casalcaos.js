import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-casalcaos",
  description: "Brincadeira fictícia AETHAEL: casalcaos",
  commands: ["caoscasalcaos", "casalcaos"],
  usage: `${PREFIX}caoscasalcaos`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("casalcaos", props),
};
