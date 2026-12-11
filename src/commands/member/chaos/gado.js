import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-gado",
  description: "Brincadeira fictícia AETHAEL: gado",
  commands: ["caosgado", "gado"],
  usage: `${PREFIX}caosgado`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("gado", props),
};
