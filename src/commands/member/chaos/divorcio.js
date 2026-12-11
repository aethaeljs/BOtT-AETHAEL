import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-divorcio",
  description: "Brincadeira fictícia AETHAEL: divorcio",
  commands: ["caosdivorcio", "divorcio"],
  usage: `${PREFIX}caosdivorcio`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("divorcio", props),
};
