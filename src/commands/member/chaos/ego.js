import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-ego",
  description: "Brincadeira fictícia AETHAEL: ego",
  commands: ["caosego", "ego"],
  usage: `${PREFIX}caosego`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("ego", props),
};
