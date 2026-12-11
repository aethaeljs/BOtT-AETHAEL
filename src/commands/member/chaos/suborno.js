import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-suborno",
  description: "Brincadeira fictícia AETHAEL: suborno",
  commands: ["caossuborno", "suborno"],
  usage: `${PREFIX}caossuborno`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("suborno", props),
};
