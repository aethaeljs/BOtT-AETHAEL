import { makeTargetFunnyCommand } from "../../../services/funnyCommand.js";

export default makeTargetFunnyCommand({
  name: "casar",
  description: "Faz um casamento de brincadeira com alguém.",
  commands: ["casamento"],
  usage: `+casamento @usuario`,
  verb: "se casou com",
  media: "eren_mikasa_casamento_animado_476x354_20fps.mp4",
});
