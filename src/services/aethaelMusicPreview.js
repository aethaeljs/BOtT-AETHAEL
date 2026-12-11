
/**
 * AETHAEL・MUSIC PREVIEW 8.4
 *
 * Pesquisa musical automática.
 * Envio de prévias autorizadas pelo WhatsApp.
 *
 * Fontes:
 * - YouTube
 * - iTunes
 * - Deezer
 *
 * Formato: MP3
 * Qualidade: 128 kbps
 * Duração máxima: 30 segundos
 *
 * Compatível com Windows, Linux e Termux.
 *
 * @author BOT・AETHAELメ
 */

import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execFile);

/**
 * Configurações gerais.
 */
const CONFIG = Object.freeze({
  VERSION: "8.4",
  DURATION: 30,
  BITRATE: "128k",
  MAX_CONCURRENT: 3,
  MAX_INPUT_SIZE: 20 * 1024 * 1024,
  MAX_PREVIEW_SIZE: 8 * 1024 * 1024,
  MAX_OUTPUT_SIZE: 1024 * 1024,
  SEARCH_LIMIT: 10,
  REQUEST_TIMEOUT: 15000,
  DOWNLOAD_TIMEOUT: 90000,
  CONVERT_TIMEOUT: 45000,
});

const active = new Set();

/**
 * Carrega listas de configuração.
 */
function readList(value) {
  return new Set(
    String(value || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
  );
}

/**
 * IDs de vídeos autorizados.
 */
const authorizedIds = readList(
  process.env.MUSIC_AUTHORIZED_IDS
);

/**
 * IDs de prévias autorizadas.
 */
const authorizedPreviewIds = readList(
  process.env.MUSIC_AUTHORIZED_PREVIEW_IDS
);

/**
 * Provedores com autorização expressa
 * para redistribuição de áudio.
 */
const authorizedProviders = readList(
  process.env.MUSIC_AUTHORIZED_PROVIDERS
);

/**
 * Normalização de textos.
 */
function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Separa palavras da pesquisa.
 */
function tokens(value) {
  return [
    ...new Set(
      normalize(value)
        .split(" ")
        .filter(Boolean)
    ),
  ];
}

/**
 * Validação de IDs do YouTube.
 */
function validId(id) {
  return /^[a-zA-Z0-9_-]{11}$/.test(
    id || ""
  );
}

/**
 * Endereço do vídeo.
 */
function videoLink(id) {
  return `https://www.youtube.com/watch?v=${id}`;
}

/**
 * Formatação das mensagens.
 */
function message(content) {
  return (
    "╭━━「 AETHAEL・MUSIC 」━━╮\n\n" +
    content +
    "\n\n╰━━━━━━━━━━━━━━━━━━━━╯"
  );
}

/**
 * Verifica autorização da prévia.
 */
function isPreviewAuthorized(track) {
  return (
    authorizedPreviewIds.has(track.id) ||
    authorizedProviders.has(track.provider)
  );
}

/**
 * Verifica autorização do vídeo.
 */
function isVideoAuthorized(track) {
  return (
    authorizedIds.has(track.id) ||
    /creative commons|cc by/i.test(
      track.license || ""
    )
  );
}

/**
 * Localiza o yt-dlp.
 */
async function getYtdlp() {
  const local = path.resolve(
    process.platform === "win32"
      ? "yt-dlp.exe"
      : "yt-dlp"
  );

  try {
    await fs.access(local);

    return local;
  } catch {
    return "yt-dlp";
  }
}

/**
 * Executa o yt-dlp.
 */
async function yt(
  args,
  timeout = CONFIG.DOWNLOAD_TIMEOUT
) {
  const executable = await getYtdlp();

  try {
    const { stdout } = await exec(
      executable,
      [
        "--ignore-config",
        "--no-warnings",
        "--no-playlist",
        "--socket-timeout",
        "15",
        "--retries",
        "1",
        ...args,
      ],
      {
        timeout,
        maxBuffer: 16 * 1024 * 1024,
        windowsHide: true,
      }
    );

    return stdout;
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new Error(
        "yt-dlp não encontrado."
      );
    }

    if (error.killed) {
      throw new Error(
        "Tempo limite do YouTube atingido."
      );
    }

    throw new Error(
      String(
        error.stderr ||
        error.message
      ).slice(0, 400)
    );
  }
}

/**
 * Classificação inteligente das músicas.
 */
function rank(items, query, describe) {
  const words = tokens(query);

  if (!words.length) {
    return [];
  }

  return items
    .filter(Boolean)
    .map((item) => {
      const description = normalize(
        describe(item)
      );

      const text = tokens(description);

      const matched = words.filter(
        (word) => text.includes(word)
      ).length;

      let score = matched * 20;

      score -=
        (words.length - matched) * 25;

      if (matched === words.length) {
        score += 40;
      }

      if (
        /clipe oficial|official video|official audio|audio oficial/.test(
          description
        )
      ) {
        score += 20;
      }

      if (
        /karaoke|reaction|cover|tutorial/.test(
          description
        ) &&
        !/karaoke|reaction|cover|tutorial/.test(
          normalize(query)
        )
      ) {
        score -= 30;
      }

      return {
        item,
        matched,
        score,
      };
    })
    .filter(
      (result) =>
        result.matched === words.length
    )
    .sort(
      (a, b) => b.score - a.score
    )
    .map((result) => result.item);
}

/**
 * Requisição JSON.
 */
async function json(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(
      CONFIG.REQUEST_TIMEOUT
    ),

    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `HTTP ${response.status}`
    );
  }

  return response.json();
}

/**
 * Pesquisa no iTunes.
 */
async function searchItunes(query) {
  const url = new URL(
    "https://itunes.apple.com/search"
  );

  url.search = new URLSearchParams({
    term: query,
    country: "BR",
    media: "music",
    entity: "song",
    limit: "25",
  });

  const data = await json(url);

  return (data.results || [])
    .map((track) => ({
      id: `itunes:${track.trackId}`,

      provider: "itunes",

      name: track.trackName,

      artist: track.artistName,

      url: track.previewUrl,

      link: track.trackViewUrl,
    }))
    .filter(
      (track) =>
        track.name &&
        track.url?.startsWith("https://")
    );
}

/**
 * Pesquisa no Deezer.
 */
async function searchDeezer(query) {
  const url = new URL(
    "https://api.deezer.com/search"
  );

  url.searchParams.set(
    "q",
    query
  );

  url.searchParams.set(
    "limit",
    "25"
  );

  const data = await json(url);

  return (data.data || [])
    .map((track) => ({
      id: `deezer:${track.id}`,

      provider: "deezer",

      name: track.title,

      artist: track.artist?.name,

      url: track.preview,

      link: track.link,
    }))
    .filter(
      (track) =>
        track.name &&
        track.url?.startsWith("https://")
    );
}

/**
 * Pesquisa no YouTube.
 */
async function searchYouTube(query) {
  const data = JSON.parse(
    await yt([
      "--flat-playlist",
      "--dump-single-json",
      "--skip-download",
      "--",
      `ytsearch${CONFIG.SEARCH_LIMIT}:${query}`,
    ])
  );

  return rank(
    (data.entries || []).filter(
      (track) =>
        track &&
        validId(track.id) &&
        track.title &&
        !track.is_live
    ),

    query,

    (track) =>
      `${track.title} ${
        track.channel ||
        track.uploader ||
        ""
      }`
  );
}

/**
 * Pesquisa simultânea de prévias.
 */
async function searchPreviews(query) {
  const responses =
    await Promise.allSettled([
      searchItunes(query),
      searchDeezer(query),
    ]);

  const tracks = responses.flatMap(
    (response) =>
      response.status === "fulfilled"
        ? response.value
        : []
  );

  return rank(
    tracks,

    query,

    (track) =>
      `${track.name} ${track.artist || ""}`
  );
}

/**
 * Download de prévia autorizada.
 */
async function fetchAudio(
  url,
  destination
) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(
      CONFIG.DOWNLOAD_TIMEOUT
    ),
  });

  if (
    !response.ok ||
    !response.body
  ) {
    throw new Error(
      "Arquivo de áudio indisponível."
    );
  }

  const declaredSize = Number(
    response.headers.get(
      "content-length"
    )
  );

  if (
    declaredSize >
    CONFIG.MAX_PREVIEW_SIZE
  ) {
    throw new Error(
      "Arquivo acima do limite permitido."
    );
  }

  const file = await fs.open(
    destination,
    "w"
  );

  let size = 0;

  try {
    for await (
      const chunk of response.body
    ) {
      size += chunk.length;

      if (
        size >
        CONFIG.MAX_PREVIEW_SIZE
      ) {
        throw new Error(
          "Prévia acima do limite permitido."
        );
      }

      await file.write(chunk);
    }
  } finally {
    await file.close();
  }

  if (!size) {
    throw new Error(
      "Arquivo de áudio vazio."
    );
  }
}

/**
 * Obtém informações completas do vídeo.
 */
async function getVideo(id) {
  if (!validId(id)) {
    throw new Error(
      "ID do YouTube inválido."
    );
  }

  return JSON.parse(
    await yt([
      "--dump-single-json",
      "--skip-download",
      "--",
      videoLink(id),
    ])
  );
}

/**
 * Download autorizado do YouTube.
 */
async function downloadYouTube(
  track,
  destination
) {
  if (!isVideoAuthorized(track)) {
    throw new Error(
      "Download não autorizado."
    );
  }

  await yt([
    "-f",
    "bestaudio/best",
    "--max-filesize",
    "20M",
    "--no-part",
    "-o",
    destination,
    "--",
    videoLink(track.id),
  ]);

  const stats = await fs.stat(
    destination
  );

  if (
    !stats.size ||
    stats.size > CONFIG.MAX_INPUT_SIZE
  ) {
    throw new Error(
      "Arquivo inválido ou acima de 20 MB."
    );
  }
}

/**
 * Conversão para MP3.
 */
async function convertAudio(
  input,
  output
) {
  try {
    await exec(
      "ffmpeg",
      [
        "-nostdin",
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-i",
        input,
        "-vn",
        "-t",
        String(CONFIG.DURATION),
        "-ar",
        "44100",
        "-ac",
        "2",
        "-c:a",
        "libmp3lame",
        "-b:a",
        CONFIG.BITRATE,
        output,
      ],
      {
        timeout: CONFIG.CONVERT_TIMEOUT,
        maxBuffer: 4 * 1024 * 1024,
        windowsHide: true,
      }
    );
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new Error(
        "FFmpeg não encontrado."
      );
    }

    throw new Error(
      "Erro na conversão: " +
      String(
        error.stderr ||
        error.message
      ).slice(0, 300)
    );
  }

  const audio = await fs.readFile(
    output
  );

  if (
    !audio.length ||
    audio.length >
      CONFIG.MAX_OUTPUT_SIZE
  ) {
    throw new Error(
      "Áudio final inválido."
    );
  }

  return audio;
}

/**
 * Nome seguro do arquivo.
 */
function safeFilename(name) {
  const value = String(
    name || "AETHAEL MUSIC"
  )
    .replace(
      /[<>:"/\\|?*\x00-\x1F]/g,
      ""
    )
    .trim()
    .slice(0, 100);

  return (
    value || "AETHAEL MUSIC"
  ) + ".mp3";
}

/**
 * Serviço principal.
 */
export async function runMusicPreview(p) {
  const {
    sendReply: reply,
    socket,
    remoteJid: jid,
  } = p;

  const query = String(
    p.fullArgs ||
    p.args?.join(" ") ||
    ""
  ).trim();

  /**
   * Validação do comando.
   */
  if (
    !query ||
    query.length > 180 ||
    !tokens(query).length
  ) {
    return reply(
      message(
        "🎧 Informe o nome da música.\n\n" +
        "Exemplo:\n" +
        "+musicpreview Falsidade Tayara Andreza"
      )
    );
  }

  const who =
    p.userLid ||
    p.webMessage?.key?.participant ||
    jid;

  /**
   * Controle de processamento.
   */
  if (
    active.has(who) ||
    active.size >= CONFIG.MAX_CONCURRENT
  ) {
    return reply(
      "⏳ Aguarde outro processamento terminar."
    );
  }

  active.add(who);

  let tmp;

  try {
    /**
     * Aviso inicial.
     */
    await reply(
      message(
        `🔎 Pesquisando: ${query}\n\n` +
        "🎧 Procurando áudio disponível..."
      )
    );

    /**
     * Pesquisa simultânea.
     */
    const [
      youtubeResult,
      previewResult,
    ] = await Promise.allSettled([
      searchYouTube(query),
      searchPreviews(query),
    ]);

    const videos =
      youtubeResult.status === "fulfilled"
        ? youtubeResult.value
        : [];

    const clips =
      previewResult.status === "fulfilled"
        ? previewResult.value
        : [];

    /**
     * Criação da pasta temporária.
     */
    tmp = await fs.mkdtemp(
      path.join(
        os.tmpdir(),
        "aethael-preview-"
      )
    );

    const input = path.join(
      tmp,
      "input.audio"
    );

    const output = path.join(
      tmp,
      "preview.mp3"
    );

    let label = "";
    let artist = "";
    let provider = "";
    let attribution = "";
    let audio = null;

    const errors = [];

    /**
     * Primeira tentativa:
     * prévias oficiais autorizadas.
     */
    const authorizedClips =
      clips.filter(
        isPreviewAuthorized
      );

    for (
      const track of authorizedClips
    ) {
      try {
        await fs.rm(input, {
          force: true,
        });

        await fetchAudio(
          track.url,
          input
        );

        audio = await convertAudio(
          input,
          output
        );

        label = track.name;

        artist =
          track.artist ||
          "Desconhecido";

        provider =
          track.provider === "itunes"
            ? "iTunes"
            : "Deezer";

        attribution = track.link;

        break;
      } catch (error) {
        errors.push(
          error.message
        );

        console.error(
          "[MUSIC PREVIEW]",
          track.provider,
          error.message
        );
      }
    }

    /**
     * Segunda tentativa:
     * vídeos autorizados do YouTube.
     */
    if (!audio) {
      for (
        const video of videos.slice(0, 3)
      ) {
        try {
          const track = await getVideo(
            video.id
          );

          if (
            track.is_live ||
            Number(track.duration) <= 0 ||
            Number(track.duration) > 600 ||
            !isVideoAuthorized(track)
          ) {
            continue;
          }

          await fs.rm(input, {
            force: true,
          });

          await downloadYouTube(
            track,
            input
          );

          audio = await convertAudio(
            input,
            output
          );

          label = track.title;

          artist =
            track.channel ||
            track.uploader ||
            "Desconhecido";

          provider = "YouTube";

          attribution = videoLink(
            track.id
          );

          break;
        } catch (error) {
          errors.push(
            error.message
          );

          console.error(
            "[MUSIC PREVIEW YOUTUBE]",
            error.message
          );
        }
      }
    }

    /**
     * Nenhum áudio encontrado.
     *
     * Não envia links como substituição
     * do arquivo de áudio.
     */
    if (!audio) {
      if (
        youtubeResult.status === "rejected" &&
        previewResult.status === "rejected"
      ) {
        throw new Error(
          "As fontes de pesquisa estão indisponíveis."
        );
      }

      if (errors.length) {
        return reply(
          message(
            "❌ Não foi possível baixar ou converter o áudio.\n\n" +
            String(
              errors[0]
            ).slice(0, 250)
          )
        );
      }

      if (
        !clips.length &&
        !videos.length
      ) {
        return reply(
          message(
            "❌ Música não encontrada.\n\n" +
            "Tente informar o nome da música e do artista."
          )
        );
      }

      return reply(
        message(
          "🎵 Música encontrada!\n\n" +
          "❌ Nenhuma prévia com autorização de redistribuição está disponível."
        )
      );
    }

    /**
     * Envio do áudio diretamente
     * no grupo ou conversa privada.
     */
    await socket.sendMessage(
      jid,
      {
        audio,

        mimetype: "audio/mpeg",

        ptt: false,

        fileName: safeFilename(
          label
        ),
      }
    );

    /**
     * Confirmação após o envio.
     */
    return reply(
      message(
        "✅ Áudio enviado!\n\n" +
        `🎵 Música: ${label}\n` +
        `👤 Artista: ${artist}\n` +
        `📡 Fonte: ${provider}\n` +
        `⏱️ Duração: até ${CONFIG.DURATION}s\n` +
        "🎧 Qualidade: 128 kbps\n" +
        "💿 Formato: MP3"
      )
    );
  } catch (error) {
    console.error(
      "[AETHAEL MUSIC PREVIEW]",
      error
    );

    return reply(
      message(
        "❌ Não foi possível enviar o áudio.\n\n" +
        String(
          error.message ||
          error
        ).slice(0, 350)
      )
    );
  } finally {
    /**
     * Liberação do processamento.
     */
    active.delete(who);

    /**
     * Limpeza automática.
     */
    if (tmp) {
      await fs.rm(
        tmp,
        {
          recursive: true,
          force: true,
        }
      ).catch(() => {});
    }
  }
}
