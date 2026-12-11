import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-delulu",
  description: "Brincadeira fictícia AETHAEL: delulu",
  commands: ["caosdelulu", "delulu"],
  usage: `${PREFIX}caosdelulu`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("delulu", props),
};
