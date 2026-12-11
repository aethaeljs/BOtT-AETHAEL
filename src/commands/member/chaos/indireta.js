import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-indireta",
  description: "Brincadeira fictícia AETHAEL: indireta",
  commands: ["caosindireta", "indireta"],
  usage: `${PREFIX}caosindireta`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("indireta", props),
};
