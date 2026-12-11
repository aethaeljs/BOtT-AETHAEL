import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-advogado",
  description: "Brincadeira fictícia AETHAEL: advogado",
  commands: ["caosadvogado", "advogado"],
  usage: `${PREFIX}caosadvogado`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("advogado", props),
};
