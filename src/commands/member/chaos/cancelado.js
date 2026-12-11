import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-cancelado",
  description: "Brincadeira fictícia AETHAEL: cancelado",
  commands: ["caoscancelado", "cancelado"],
  usage: `${PREFIX}caoscancelado`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("cancelado", props),
};
