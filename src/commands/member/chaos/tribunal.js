import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-tribunal",
  description: "Brincadeira fictícia AETHAEL: tribunal",
  commands: ["caostribunal", "tribunal"],
  usage: `${PREFIX}caostribunal`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("tribunal", props),
};
