import { exec as execChild } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { BOT_NAME, PREFIX, TEMP_DIR } from "../../../config.js";
import { imageAI } from "../../../services/spider-x-api.js";
import { addStickerMetadata, buildStickerMetadata } from "../../../services/sticker.js";
import { getBuffer, getRandomName } from "../../../utils/index.js";

export default {
  name: "ia-sticker",
  description: "Cria uma figurinha com base em uma descrição",
  commands: ["ia-sticker", "ia-fig"],
  usage: `${PREFIX}ia-sticker descrição`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    args,
    sendWaitReply,
    sendWarningReply,
    sendStickerFromFile,
    sendErrorReply,
    sendSuccessReact,
    fullArgs,
    webMessage,
    userLid,
    getGroupName,
  }) => {
    if (!args[0]) {
      return sendWarningReply(
        "Você precisa fornecer uma descrição para a imagem."
      );
    }

    await sendWaitReply("gerando figurinha...");

    const data = await imageAI(fullArgs);

    if (data.image) {
      const buffer = await getBuffer(data.image);

      const inputTempPath = path.resolve(TEMP_DIR, getRandomName("png"));
      const outputTempPath = path.resolve(TEMP_DIR, getRandomName("webp"));

      fs.writeFileSync(inputTempPath, buffer);

      const cmd = `ffmpeg -y -i "${inputTempPath}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000" -f webp -quality 90 "${outputTempPath}"`;

      execChild(cmd, async (error, _, stderr) => {
        if (error) {
          console.error("FFmpeg error:", error);
          await sendErrorReply(
            `Houve um erro ao processar a imagem. Tente novamente mais tarde!
            
Detalhes: ${stderr}`
          );
        } else {
          const metadata = await buildStickerMetadata({ webMessage, userLid, getGroupName });
          const finalStickerPath = await addStickerMetadata(fs.readFileSync(outputTempPath), metadata);
          await sendSuccessReact();
          await sendStickerFromFile(finalStickerPath);
          fs.unlinkSync(inputTempPath);
          fs.unlinkSync(outputTempPath);
          if (fs.existsSync(finalStickerPath)) fs.unlinkSync(finalStickerPath);
        }
      });
    } else {
      await sendWarningReply(
        "Não foi possível gerar a figurinha. Tente novamente mais tarde."
      );
    }
  },
};
