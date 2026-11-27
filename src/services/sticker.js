
/**
 * Serviços de criação e personalização de figurinhas do BOT・AETHAELメ.
 */
import { exec } from "node:child_process";
import webp from "node-webpmux";
import fs from "node:fs";
import path from "node:path";
import { BOT_NAME, TEMP_DIR } from "../config.js";
import { getRandomName, getRandomNumber, getUserName } from "../utils/index.js";
import {
  getStickerQuota,
  isStickerUnlimited,
  isStickerUserBlocked,
} from "../utils/database.js";

export async function addStickerMetadata(media, metadata) {
  const tmpFileIn = path.resolve(TEMP_DIR, getRandomName("webp"));
  const tmpFileOut = path.resolve(TEMP_DIR, getRandomName("webp"));

  await fs.promises.writeFile(tmpFileIn, media);

  try {
    const img = new webp.Image();
    const json = {
      "sticker-pack-id": `${getRandomNumber(10_000, 99_999)}`,
      "sticker-pack-name": metadata.packName || metadata.username,
      "sticker-pack-publisher": metadata.botName || BOT_NAME,
      emojis: metadata.categories || [""],
    };

    const exifAttr = Buffer.from([
      0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57,
      0x07, 0x00, 0x00, 0x00, 0x00, 0x00, 0x16, 0x00, 0x00, 0x00,
    ]);

    const jsonBuff = Buffer.from(JSON.stringify(json), "utf-8");
    const exif = Buffer.concat([exifAttr, jsonBuff]);
    exif.writeUIntLE(jsonBuff.length, 14, 4);

    await img.load(tmpFileIn);
    img.exif = exif;
    await img.save(tmpFileOut);

    return tmpFileOut;
  } finally {
    if (fs.existsSync(tmpFileIn)) fs.unlinkSync(tmpFileIn);
  }
}

export async function isAnimatedSticker(filePath) {
  try {
    const buffer = fs.readFileSync(filePath);
    return (
      buffer.includes(Buffer.from("ANIM")) ||
      buffer.includes(Buffer.from("ANMF"))
    );
  } catch {
    return false;
  }
}

function runFfmpeg(command, errorMessage) {
  return new Promise((resolve, reject) => {
    exec(
      command,
      { maxBuffer: 10 * 1024 * 1024, windowsHide: true },
      (error, stdout, stderr) => {
        if (error) {
          const details = String(stderr || stdout || error.message || "")
            .trim()
            .slice(-4000);

          console.error("FFmpeg error:", details || error);
          reject(
            new Error(
              `${errorMessage}${details ? `\nDetalhes do FFmpeg: ${details}` : `\n${error.message}`}`,
            ),
          );
        } else {
          resolve();
        }
      },
    );
  });
}

/**
 * Processa uma imagem estática sem adicionar bordas.
 * Amplia a imagem e corta o excesso para preencher o quadrado.
 */
export async function processStaticSticker(inputPath, metadata) {
  const output = path.resolve(TEMP_DIR, getRandomName("webp"));

  try {
    await runFfmpeg(
      `ffmpeg -y -i "${inputPath}" -vf "scale=512:512:force_original_aspect_ratio=increase,crop=512:512,setsar=1" -frames:v 1 -f webp -quality 90 "${output}"`,
      "Erro ao processar figurinha estática.",
    );

    return await addStickerMetadata(
      await fs.promises.readFile(output),
      metadata,
    );
  } finally {
    if (fs.existsSync(output)) fs.unlinkSync(output);
  }
}

/**
 * Adiciona metadados a uma figurinha WebP animada existente.
 */
export async function processAnimatedSticker(inputPath, metadata) {
  const img = new webp.Image();
  await img.load(inputPath);

  const json = {
    "sticker-pack-id": `${getRandomNumber(10_000, 99_999)}`,
    "sticker-pack-name": metadata.packName || metadata.username,
    "sticker-pack-publisher": metadata.botName || BOT_NAME,
    emojis: metadata.categories || [""],
  };

  const exifAttr = Buffer.from([
    0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57,
    0x07, 0x00, 0x00, 0x00, 0x00, 0x00, 0x16, 0x00, 0x00, 0x00,
  ]);

  const jsonBuff = Buffer.from(JSON.stringify(json), "utf-8");
  const exif = Buffer.concat([exifAttr, jsonBuff]);
  exif.writeUIntLE(jsonBuff.length, 14, 4);
  img.exif = exif;

  const finalPath = path.resolve(TEMP_DIR, getRandomName("webp"));
  await img.save(finalPath);

  return finalPath;
}

/**
 * Converte GIF animado em WebP sem adicionar bordas.
 */
export async function processAnimatedGifToSticker(inputPath, metadata) {
  const output = path.resolve(TEMP_DIR, getRandomName("webp"));

  try {
    await runFfmpeg(
      `ffmpeg -y -i "${inputPath}" -t 60 -vf "fps=12,scale=350:350:force_original_aspect_ratio=increase,crop=350:350,setsar=1" -c:v libwebp -loop 0 -quality 8 -compression_level 6 -method 6 -preset picture -an -f webp "${output}"`,
      "Erro ao processar figurinha animada.",
    );

    return await addStickerMetadata(
      await fs.promises.readFile(output),
      metadata,
    );
  } finally {
    if (fs.existsSync(output)) fs.unlinkSync(output);
  }
}

export async function buildStickerMetadata(paramsHandler) {
  const { webMessage, userLid, getGroupName } = paramsHandler;
  const displayName = getUserName(webMessage, userLid);

  let groupName = "";

  try {
    if (getGroupName) groupName = await getGroupName();
  } catch {
    groupName = "";
  }

  return {
    username: displayName,
    botName: BOT_NAME,
    packName: `${displayName} / ${BOT_NAME}${groupName ? `\nGRUPO: ${groupName}` : ""}`,
  };
}

/**
 * Cria uma figurinha dentro dos limites aceitos pelo WhatsApp.
 * O vídeo original é enviado separadamente para continuar disponível no celular.
 */
export async function createSticker(paramsHandler) {
  const {
    isImage,
    isVideo,
    downloadImage,
    downloadVideo,
    webMessage,
    sendStickerFromFile,
    sendVideoFromFile,
    userLid,
  } = paramsHandler;

  // Impede a criação manual de figurinhas por usuários bloqueados.
  if (
    isStickerUserBlocked(
      userLid,
      webMessage?.key?.participant,
      webMessage?.key?.participantAlt,
    )
  ) {
    await paramsHandler.sendReply?.(
      "🚫 Você não tem permissão para criar figurinhas com o BOT・AETHAELメ.",
    );
    return false;
  }

  if (!isImage && !isVideo) {
    throw new Error(
      "Marque ou responda uma imagem ou vídeo para criar a figurinha.",
    );
  }

  const metadata = await buildStickerMetadata(paramsHandler);
  const outputTempPath = path.resolve(TEMP_DIR, getRandomName("webp"));

  let inputPath = null;
  let stickerPath = null;

  try {
    // Tenta baixar a mídia até três vezes.
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        inputPath = isImage
          ? await downloadImage(webMessage, getRandomName())
          : await downloadVideo(webMessage, getRandomName());
        break;
      } catch (error) {
        if (attempt === 3) {
          throw new Error(
            `Falha ao baixar ${isImage ? "imagem" : "vídeo"}: ${error.message}`,
          );
        }

        await new Promise((resolve) =>
          setTimeout(resolve, 1000 * attempt),
        );
      }
    }

    // Imagens estáticas sem bordas.
    if (isImage) {
      await runFfmpeg(
        `ffmpeg -y -i "${inputPath}" -frames:v 1 -vf "scale=512:512:force_original_aspect_ratio=increase,crop=512:512,setsar=1" -c:v libwebp -quality 88 -compression_level 6 "${outputTempPath}"`,
        "Erro ao processar imagem com FFmpeg.",
      );

      stickerPath = await addStickerMetadata(
        await fs.promises.readFile(outputTempPath),
        metadata,
      );

      await sendStickerFromFile(stickerPath, false);
      return;
    }

    /*
     * Stickers animados:
     * máximo de 10 segundos e tentativa de manter o arquivo abaixo de 500 KB.
     * Perfis progressivamente menores evitam WebP pesado no WhatsApp móvel.
     */
    const profiles = [
      { fps: 20, size: 350, quality: 55 },
      { fps: 20, size: 320, quality: 45 },
      { fps: 18, size: 320, quality: 40 },
      { fps: 18, size: 280, quality: 35 },
      { fps: 17, size: 256, quality: 30 },
    ];

    let stickerReady = false;
    const conversionErrors = [];

    for (const profile of profiles) {
      if (fs.existsSync(outputTempPath)) {
        fs.unlinkSync(outputTempPath);
      }

      if (stickerPath && fs.existsSync(stickerPath)) {
        fs.unlinkSync(stickerPath);
        stickerPath = null;
      }

      const filter =
        `fps=${profile.fps},scale=${profile.size}:${profile.size}:force_original_aspect_ratio=increase,crop=${profile.size}:${profile.size},setsar=1`;

      try {
        await runFfmpeg(
          `ffmpeg -y -i "${inputPath}" -t 10 -an -vf "${filter}" -c:v libwebp -lossless 0 -q:v ${profile.quality} -compression_level 6 -loop 0 -f webp "${outputTempPath}"`,
          `Falha na conversão animada (perfil ${profile.size}px, ${profile.fps} FPS).`,
        );
      } catch (error) {
        conversionErrors.push(error.message);
        console.warn(
          `Perfil de figurinha ${profile.size}px/${profile.fps} FPS falhou. Tentando o próximo.`,
          error.message,
        );
        continue;
      }

      if (!fs.existsSync(outputTempPath)) {
        conversionErrors.push("O FFmpeg terminou sem criar o arquivo WebP.");
        continue;
      }

      const raw = await fs.promises.readFile(outputTempPath);

      const validAnimatedWebp =
        raw.subarray(0, 4).toString() === "RIFF" &&
        raw.subarray(8, 12).toString() === "WEBP" &&
        raw.includes(Buffer.from("ANMF"));

      if (!validAnimatedWebp) continue;

      stickerPath = await addStickerMetadata(raw, metadata);

      if ((await fs.promises.stat(stickerPath)).size <= 500_000) {
        stickerReady = true;
        break;
      }
    }

    /*
     * Se não foi possível criar uma animação compatível,
     * envia uma figurinha estática em vez de um WebP animado inválido.
     */
    if (!stickerReady) {
      if (stickerPath && fs.existsSync(stickerPath)) {
        fs.unlinkSync(stickerPath);
        stickerPath = null;
      }

      try {
        await runFfmpeg(
          `ffmpeg -y -i "${inputPath}" -frames:v 1 -vf "scale=512:512:force_original_aspect_ratio=increase,crop=512:512,setsar=1" -c:v libwebp -quality 85 -compression_level 6 "${outputTempPath}"`,
          "Não foi possível gerar uma figurinha estática de fallback.",
        );
      } catch (error) {
        const recentErrors = conversionErrors.slice(-2).join("\n---\n");
        throw new Error(
          `Falha ao converter o vídeo em figurinha.\nErro no fallback estático: ${error.message}` +
            (recentErrors ? `\nFalhas nas tentativas animadas:\n${recentErrors}` : ""),
        );
      }

      stickerPath = await addStickerMetadata(
        await fs.promises.readFile(outputTempPath),
        metadata,
      );
    }

    await sendStickerFromFile(stickerPath, false);

    /*
     * O sticker animado usa até 10 segundos.
     * O vídeo completo é enviado separado para assistir e baixar.
     * Não inclui LID nem menções na legenda.
     */
    if (sendVideoFromFile) {
      const groupName = metadata.packName.split("\nGRUPO: ")[1] || "";

      const caption =
        `Vídeo original para assistir/baixar\n${BOT_NAME}` +
        (groupName ? `\nGRUPO: ${groupName}` : "");

      await sendVideoFromFile(
        inputPath,
        caption,
        [],
        false,
      );
    }
  } finally {
    if (inputPath && fs.existsSync(inputPath)) {
      fs.unlinkSync(inputPath);
    }

    if (fs.existsSync(outputTempPath)) {
      fs.unlinkSync(outputTempPath);
    }

    if (stickerPath && fs.existsSync(stickerPath)) {
      fs.unlinkSync(stickerPath);
    }
  }
}

/**
 * Processamento automático de figurinhas.
 */
export async function processAutoSticker(paramsHandler) {
  const { webMessage, sendSuccessReact } = paramsHandler;

  const isDirectImage = !!webMessage?.message?.imageMessage;
  const isDirectVideo = !!webMessage?.message?.videoMessage;

  if (!isDirectImage && !isDirectVideo) return false;

  // Impede a criação automática antes de consultar a cota diária.
  if (
    isStickerUserBlocked(
      paramsHandler.userLid,
      webMessage?.key?.participant,
      webMessage?.key?.participantAlt,
    )
  ) {
    await paramsHandler.sendReply?.(
      "🚫 Você não tem permissão para criar figurinhas com o BOT・AETHAELメ.",
    );
    return true;
  }

  try {
    if (!isStickerUnlimited(paramsHandler.userLid)) {
      const quota = getStickerQuota(paramsHandler.userLid, 10);

      if (!quota.allowed) {
        await paramsHandler.sendReply?.(
          `Limite diário de ${quota.limit} figurinhas atingido (${quota.used}/${quota.limit}). Renova à meia-noite, no horário de Brasília.`,
        );

        return true;
      }
    }

    await createSticker(paramsHandler);
    await sendSuccessReact();

    return true;
  } catch (error) {
    console.error("Erro no processamento automático de sticker:", error);
    return false;
  }
}
