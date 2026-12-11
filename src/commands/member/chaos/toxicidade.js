import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-toxicidade",
  description: "Brincadeira fictícia AETHAEL: toxicidade",
  commands: ["caostoxicidade", "toxicidade"],
  usage: `${PREFIX}caostoxicidade`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("toxicidade", props),
};
