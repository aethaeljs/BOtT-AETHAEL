import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { setGroupCustomMessage } from "../../utils/database.js";

export default {
  name: "welcome-msg",
  description: "Personaliza a mensagem de boas-vindas deste grupo.",
  commands: ["welcome-msg", "msg-boasvindas"],
  usage: `${PREFIX}welcome-msg texto (use @member e @group)`,
  handle: async ({ fullArgs, remoteJid, sendReply, sendSuccessReact }) => {
    const message = String(fullArgs || "").trim();
    if (!message) throw new InvalidParameterError(`Digite a mensagem. Use @member para marcar a pessoa e @group para o nome do grupo.`);
    setGroupCustomMessage(remoteJid, "welcome", message.toLowerCase() === "reset" ? "" : message);
    await sendSuccessReact();
    await sendReply(message.toLowerCase() === "reset" ? "Mensagem de boas-vindas voltou ao padrão." : "Mensagem de boas-vindas salva somente neste grupo.");
  },
};
