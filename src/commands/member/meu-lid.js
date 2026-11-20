import { PREFIX } from "../../config.js";
import InvalidParameterError from "../../errors/InvalidParameterError.js";

export default {
  name: "meu-lid",
  description: "Mostra seu LID ou o LID de alguém cuja mensagem você respondeu",
  commands: ["meu-lid", "my-lid", "lid"],
  usage: `${PREFIX}meu-lid`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendSuccessReply, replyLid, userLid, args, commandName }) => {
    if (args.length) {
      throw new InvalidParameterError(`Este comando não recebe número como argumento.

Para ver seu próprio LID:
${PREFIX}meulid

Para ver o LID de outra pessoa:
Responda a uma mensagem dela com ${PREFIX}lid`);
    }

    // +meulid / +mylid deve sempre identificar quem executou o comando,
    // mesmo que a mensagem do comando esteja respondendo a outra mensagem.
    if (commandName === "meulid" || commandName === "mylid") {
      await sendSuccessReply(
        `╭━━「 BOT・AETHAELメ 」━━╮\\n🪪 SEU LID\\nLID: ${userLid}\\n╰━━━━━━━━━━━━━━━━━━╯`,
      );
      return;
    }

    // +lid é reservado para identificar o autor da mensagem respondida.
    if (commandName === "lid") {
      if (!replyLid) {
        throw new InvalidParameterError(
          `Para consultar o LID de outra pessoa, responda a uma mensagem dela com ${PREFIX}lid.\\n\\nPara consultar o seu próprio LID, use ${PREFIX}meulid.`,
        );
      }

      await sendSuccessReply(
        `╭━━「 BOT・AETHAELメ 」━━╮\\n🪪 LID DO MEMBRO\\nLID: ${replyLid}\\n╰━━━━━━━━━━━━━━━━━━╯`,
      );
      return;
    }

    // Fallback defensivo para aliases futuros.
    await sendSuccessReply(
      `╭━━「 BOT・AETHAELメ 」━━╮\\n🪪 SEU LID\\nLID: ${userLid}\\n╰━━━━━━━━━━━━━━━━━━╯`,
    );
  },
};
