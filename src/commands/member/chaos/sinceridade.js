import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-sinceridade",
  description: "Brincadeira fictícia AETHAEL: sinceridade",
  commands: ["caossinceridade", "sinceridade"],
  usage: `${PREFIX}caossinceridade`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("sinceridade", props),
};
