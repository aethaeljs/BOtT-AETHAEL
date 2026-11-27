
import { exec } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { TEMP_DIR } from "../config.js";
import { getRandomName } from "../utils/index.js";

import {
  consumeStickerQuota,
  refundStickerQuota,
  isStickerUnlimited,
  isStickerUserBlocked,
} from "../utils/database.js";

import {
  addStickerMetadata,
  buildStickerMetadata,
} from "./sticker.js";

import { sendSoundSticker } from "./soundStickerProtocol.js";

function runCommand(command, errorMessage) {
  return new Promise((resolve, reject) => {
    exec(
      command,
      {
        maxBuffer: 10 * 1024 * 1024,
        windowsHide: true,
      },
      (error, stdout, stderr) => {
        if (error) {
          const details = String(stderr || stdout || error.message)
            .trim()
            .slice(-3000);

          reject(
            new Error(
              `${errorMessage}\n${details}`,
            ),
          );
          return;
        }

        resolve(String(stdout || "").trim());
      },
    );
  });
}

async function removeTempFiles(files) {
  for (const file of files) {
    if (!file) continue;

    try {
      await fs.promises.unlink(file);
    } catch {
      // Arquivo já removido ou inexistente.
    }
  }
}

export async function createStickerWithAudio(paramsHandler) {
  const {
    isVideo,
    webMessage,
    downloadVideo,
    socket,
    remoteJid,
    userLid,
  } = paramsHandler;

  if (!isVideo) {
    throw new Error("Marque ou responda a um vídeo.");
  }

  if (
    isStickerUserBlocked(
      userLid,
      webMessage?.key?.participant,
      webMessage?.key?.participantAlt,
    )
  ) {
    throw new Error(
      "Você não tem permissão para criar figurinhas.",
    );
  }

  const metadata = await buildStickerMetadata(paramsHandler);

  let inputPath = null;
  let outputPath = null;
  let audioPath = null;
  let stickerPath = null;
  let quotaReservation = null;

  try {
    inputPath = await downloadVideo(
      webMessage,
      getRandomName(),
    );

    if (!inputPath || !fs.existsSync(inputPath)) {
      throw new Error("Não consegui baixar o vídeo.");
    }

    outputPath = path.resolve(
      TEMP_DIR,
      getRandomName("webp"),
    );

    audioPath = path.resolve(
      TEMP_DIR,
      getRandomName("ogg"),
    );

    // Gera a animação WebP.
    const profiles = [
      { fps: 20, size: 350, quality: 55 },
      { fps: 20, size: 320, quality: 45 },
      { fps: 18, size: 320, quality: 40 },
      { fps: 18, size: 280, quality: 35 },
      { fps: 17, size: 256, quality: 30 },
    ];

    let stickerReady = false;

    for (const profile of profiles) {
      const filter =
        `fps=${profile.fps},scale=${profile.size}:${profile.size}:force_original_aspect_ratio=increase,crop=${profile.size}:${profile.size},setsar=1`;

      await runCommand(
        `ffmpeg -y -i "${inputPath}" -t 10 -an -vf "${filter}" -c:v libwebp -lossless 0 -q:v ${profile.quality} -compression_level 6 -loop 0 -f webp "${outputPath}"`,
        "Falha ao converter o vídeo em figurinha.",
      ).catch(() => null);

      if (!fs.existsSync(outputPath)) continue;

      const raw = await fs.promises.readFile(outputPath);

      const validAnimatedWebp =
        raw.subarray(0, 4).toString() === "RIFF" &&
        raw.subarray(8, 12).toString() === "WEBP" &&
        raw.includes(Buffer.from("ANMF"));

      if (!validAnimatedWebp) continue;

      const candidate = await addStickerMetadata(
        raw,
        metadata,
      );

      const size = (
        await fs.promises.stat(candidate)
      ).size;

      if (size <= 500_000) {
        stickerPath = candidate;
        stickerReady = true;
        break;
      }

      await removeTempFiles([candidate]);
    }

    if (!stickerReady || !stickerPath) {
      throw new Error(
        "O vídeo não coube no limite de tamanho da figurinha animada. Tente um vídeo menor.",
      );
    }

    // Extrai o áudio original em OGG/Opus.
    await runCommand(
      `ffmpeg -y -i "${inputPath}" -t 10 -map 0:a:0 -vn -ac 1 -ar 48000 -c:a libopus -b:a 64k -application voip "${audioPath}"`,
      "Esse vídeo não possui áudio compatível.",
    );

    if (!fs.existsSync(audioPath)) {
      throw new Error("Não consegui extrair o áudio do vídeo.");
    }

    const audio = await fs.promises.readFile(audioPath);
    const sticker = await fs.promises.readFile(stickerPath);

    if (!audio.length) {
      throw new Error("O áudio extraído está vazio.");
    }

    // Mede a duração real do áudio.
    const durationOutput = await runCommand(
      `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${audioPath}"`,
      "Não consegui identificar a duração do áudio.",
    );

    const durationSeconds = Number(durationOutput);

    if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
      throw new Error("A duração do áudio é inválida.");
    }

    // Reserva a cota de uma figurinha.
    if (!isStickerUnlimited(userLid)) {
      const quota = consumeStickerQuota(userLid, 10);

      if (!quota.allowed) {
        throw new Error(
          `Limite diário atingido: ${quota.used}/${quota.limit} figurinhas. Renova à meia-noite, no horário de Brasília.`,
        );
      }

      quotaReservation = {
        userId: userLid,
        date: quota.date,
      };
    }

    // Envia uma única mensagem com imagem e áudio incorporados.
    await sendSoundSticker(
      socket,
      remoteJid,
      {
        sticker,
        audio,
        durationMs: Math.round(durationSeconds * 1000),
        quoted: webMessage,
      },
    );

    quotaReservation = null;

    return true;

  } catch (error) {
    if (quotaReservation) {
      refundStickerQuota(
        quotaReservation.userId,
        quotaReservation.date,
      );
    }

    throw error;

  } finally {
    await removeTempFiles([
      inputPath,
      outputPath,
      audioPath,
      stickerPath,
    ]);
  }
}
