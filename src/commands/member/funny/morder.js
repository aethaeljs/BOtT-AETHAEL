import { makeTargetFunnyCommand } from "../../../services/funnyCommand.js";

export default makeTargetFunnyCommand({
  name: "morder",
  description: "Morde um membro do grupo.",
  commands: ["morder"],
  usage: `+morder @usuario`,
  verb: "morde",
  media: "morder_mikasa_eren.mp4",
});