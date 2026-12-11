import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-emocionado",
  description: "Brincadeira fictícia AETHAEL: emocionado",
  commands: ["caosemocionado", "emocionado"],
  usage: `${PREFIX}caosemocionado`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("emocionado", props),
};
