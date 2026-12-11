import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-corno",
  description: "Brincadeira fictícia AETHAEL: corno",
  commands: ["caoscorno"],
  usage: `${PREFIX}caoscorno`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("corno", props),
};
