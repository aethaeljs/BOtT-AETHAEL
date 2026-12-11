import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-reputacao",
  description: "Brincadeira fictícia AETHAEL: reputacao",
  commands: ["caosreputacao", "reputacao"],
  usage: `${PREFIX}caosreputacao`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("reputacao", props),
};
