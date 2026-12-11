import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-presidio",
  description: "Brincadeira fictícia AETHAEL: presidio",
  commands: ["caospresidio", "presidio"],
  usage: `${PREFIX}caospresidio`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("presidio", props),
};
