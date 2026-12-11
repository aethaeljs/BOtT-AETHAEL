import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-redflag",
  description: "Brincadeira fictícia AETHAEL: redflag",
  commands: ["caosredflag", "redflag"],
  usage: `${PREFIX}caosredflag`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("redflag", props),
};
