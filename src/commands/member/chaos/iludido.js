import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-iludido",
  description: "Brincadeira fictícia AETHAEL: iludido",
  commands: ["caosiludido", "iludido"],
  usage: `${PREFIX}caosiludido`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("iludido", props),
};
