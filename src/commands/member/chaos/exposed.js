import { PREFIX } from "../../../config.js";
import { runChaos } from "../../../services/aethaelChaos.js";

export default {
  name: "chaos-exposed",
  description: "Brincadeira fictícia AETHAEL: exposed",
  commands: ["caosexposed", "exposed"],
  usage: `${PREFIX}caosexposed`,
  /** @param {CommandHandleProps} props */
  handle: async (props) => runChaos("exposed", props),
};
