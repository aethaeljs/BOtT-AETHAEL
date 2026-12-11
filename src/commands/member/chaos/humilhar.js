import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-humilhar",
  description: "Brincadeira fictícia AETHAEL: humilhar",
  commands: ["caoshumilhar", "humilhar"],
  usage: `${PREFIX}caoshumilhar`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("humilhar", props),
};
