import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { setGroupCustomMessage } from "../../utils/database.js";

export default {
  name: "exit-msg",
  description: "Personaliza a mensagem de saída deste grupo.",
  commands: ["exit-msg", "msg-saida"],
  usage: `${PREFIX}exit-msg texto (use @member e @group)`,
  handle: async ({ fullArgs, remoteJid, sendReply, sendSuccessReact }) => {
    const message = String(fullArgs || "").trim();
    if (!message) throw new InvalidParameterError(`Digite a mensagem. Use @member para marcar a pessoa e @group para o nome do grupo.`);
    setGroupCustomMessage(remoteJid, "exit", message.toLowerCase() === "reset" ? "" : message);
    await sendSuccessReact();
    await sendReply(message.toLowerCase() === "reset" ? "Mensagem de saída voltou ao padrão." : "Mensagem de saída salva somente neste grupo.");
  },
};
