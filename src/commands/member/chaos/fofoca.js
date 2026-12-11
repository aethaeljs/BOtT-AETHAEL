import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-fofoca",
  description: "Brincadeira fictícia AETHAEL: fofoca",
  commands: ["caosfofoca", "fofoca"],
  usage: `${PREFIX}caosfofoca`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("fofoca", props),
};
