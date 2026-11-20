import { makeTargetFunnyCommand } from "../../../services/funnyCommand.js";

export default makeTargetFunnyCommand({
  name: "abraco-forte",
  description: "Dá um abraço bem apertado em alguém.",
  commands: ["abracoforte", "abracoforte", "abraçoforte"],
  usage: `+abracoforte @usuario`,
  verb: "deu um abraço tão forte em",
  media: "eren_abraçoforte.mp4",
});
