
import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { createStickerWithAudio } from "../../services/stickerWithAudio.js";

export default {
  name: "figuaudio",

  description: "Cria figurinhas animadas com áudio integrado.",

  commands: ["fa", "figuaudio"],

  usage: `${PREFIX}fa (marque ou responda a um vídeo)`,

  handle: async (paramsHandler) => {
    const {
      isVideo,
      sendWaitReact,
      sendSuccessReact,
    } = paramsHandler;

    if (!isVideo) {
      throw new InvalidParameterError(
        "Marque ou responda a um vídeo para criar uma figurinha com áudio!",
      );
    }

    await sendWaitReact();

    await createStickerWithAudio(paramsHandler);

    await sendSuccessReact();
  },
};
