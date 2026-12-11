import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-processar",
  description: "Brincadeira fictícia AETHAEL: processar",
  commands: ["caosprocessar", "processar"],
  usage: `${PREFIX}caosprocessar`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("processar", props),
};
