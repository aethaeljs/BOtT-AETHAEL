import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-ficha",
  description: "Brincadeira fictícia AETHAEL: ficha",
  commands: ["caosficha", "ficha"],
  usage: `${PREFIX}caosficha`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("ficha", props),
};
