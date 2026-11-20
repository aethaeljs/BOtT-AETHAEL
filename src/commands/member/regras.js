import { OWNER_LID, PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import { deleteGroupRules, getGroupRules, setGroupRules } from "../../utils/database.js";

export default {
  name: "regras",
  description: "Mostra as regras deste grupo; somente o dono do bot pode editar.",
  commands: ["regras", "regras-grupo", "regras-definir", "regras-apagar"],
  usage: `${PREFIX}regras | ${PREFIX}regras definir texto | ${PREFIX}regras apagar`,
  handle: async ({ fullArgs, commandName, remoteJid, userLid, sendReply, sendSuccessReact }) => {
    if (!remoteJid?.endsWith("@g.us")) {
      throw new WarningError("Use este comando dentro do grupo cujas regras deseja consultar ou editar.");
    }
    const raw = String(fullArgs || "").trim();
    const normalizedCommand = String(commandName || "").toLowerCase();
    const aliasDefine = normalizedCommand === "regrasdefinir";
    const aliasDelete = normalizedCommand === "regrasapagar";
    const firstToken = raw.match(/^\S+/)?.[0]?.toLowerCase() || "ver";
    const action = aliasDefine ? "definir" : aliasDelete ? "apagar" : firstToken;

    if (["definir", "editar", "alterar", "set"].includes(action)) {
      if (userLid !== OWNER_LID) {
        throw new WarningError("Somente o dono do BOT・AETHAELメ pode criar ou alterar as regras.");
      }
      const content = aliasDefine ? raw : raw.replace(/^\S+\s*/, "").trim();
      if (!content) {
        throw new InvalidParameterError(`Digite o texto depois de "${PREFIX}regras definir".`);
      }
      setGroupRules(remoteJid, content);
      await sendSuccessReact();
      await sendReply("📜 Regras deste grupo salvas! Nenhum outro grupo foi alterado.");
      return;
    }

    if (["apagar", "remover", "limpar", "delete"].includes(action)) {
      if (userLid !== OWNER_LID) {
        throw new WarningError("Somente o dono do BOT・AETHAELメ pode apagar as regras.");
      }
      deleteGroupRules(remoteJid);
      await sendSuccessReact();
      await sendReply("As regras personalizadas deste grupo foram apagadas.");
      return;
    }

    if (!["ver", "mostrar"].includes(action)) {
      throw new InvalidParameterError(`Use ${PREFIX}regras, ${PREFIX}regras definir texto ou ${PREFIX}regras apagar.`);
    }
    const rules = getGroupRules(remoteJid);
    await sendReply(rules ? `📜 *REGRAS DESTE GRUPO*\n\n${rules}` : "Este grupo ainda não tem regras cadastradas.");
  },
};
