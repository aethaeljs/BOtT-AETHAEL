import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-leilaohumano",
  description: "Brincadeira fictícia AETHAEL: leilaohumano",
  commands: ["caosleilaohumano", "leilaohumano"],
  usage: `${PREFIX}caosleilaohumano`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("leilaohumano", props),
};
