import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-caos",
  description: "Brincadeira fictícia AETHAEL: caos",
  commands: ["caos"],
  usage: `${PREFIX}caos`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("caos", props),
};
