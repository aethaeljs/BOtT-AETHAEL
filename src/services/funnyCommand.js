import path from "node:path";
import { ASSETS_DIR } from "../config.js";
import { InvalidParameterError } from "../errors/index.js";
import { onlyNumbers } from "../utils/index.js";

export function makeTargetFunnyCommand({ name, description, commands, usage, verb, media }) {
  return {
    name,
    description,
    commands,
    usage,
    handle: async ({ sendGifFromFile, userLid, replyLid, args, isReply, webMessage }) => {
      const mentioned = webMessage?.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
        || webMessage?.message?.imageMessage?.contextInfo?.mentionedJid?.[0];
      const number = onlyNumbers(args?.[0] || "");
      const targetLid = replyLid || mentioned || (number ? `${number}@s.whatsapp.net` : null);
      if (!targetLid) throw new InvalidParameterError("Marque alguém ou responda à mensagem da pessoa.");
      const senderTag = `@${onlyNumbers(userLid || "")}`;
      const targetTag = `@${onlyNumbers(targetLid)}`;
      await sendGifFromFile(
        path.resolve(ASSETS_DIR, "images", "funny", media),
        `${senderTag} ${verb} ${targetTag}!`,
        [userLid, targetLid].filter(Boolean),
      );
    },
  };
}
