
/**
 * AETHAEL・MUSIC SYSTEM 8.2
 *
 * Pesquisa musical diretamente no YouTube.
 * Classificação inteligente de resultados.
 * Download autorizado e conversão para MP3.
 * Integração com WhatsApp, yt-dlp e FFmpeg.
 *
 * Compatível com Windows, Termux e Linux.
 *
 * @author BOT・AETHAELメ
 */

import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { PREFIX } from "../config.js";

const exec = promisify(execFile);

/**
 * Configurações gerais.
 */
const CONFIG = Object.freeze({
  VERSION: "8.2",
  MAX_SIZE: 20 * 1024 * 1024,
  MAX_DURATION: 600,
  MAX_RESULTS: 5,
  SEARCH_LIMIT: 15,
  SEARCH_TIMEOUT: 60000,
  DOWNLOAD_TIMEOUT: 180000,
  CONVERT_TIMEOUT: 120000,
  CACHE_TTL: 600000,
  MAX_CACHE: 500,
  MAX_CONCURRENT: 3,
  BITRATE: "192k",
});

const DATABASE = path.resolve(
  "database/aethael-music.json"
);

const AUTHORIZED_IDS = new Set(
  String(process.env.MUSIC_AUTHORIZED_IDS || "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => /^[a-zA-Z0-9_-]{11}$/.test(id))
);

const active = new Set();
const results = new Map();

let db;
let queue = Promise.resolve();

/**
 * Banco de dados persistente.
 */
async function store(fn) {
  const job = queue.then(async () => {
    if (!db) {
      try {
        db = JSON.parse(
          await fs.readFile(DATABASE, "utf8")
        );
      } catch (error) {
        if (error.code !== "ENOENT") {
          throw error;
        }

        db = {};
      }
    }

    const output = fn(db);

    await fs.mkdir(path.dirname(DATABASE), {
      recursive: true,
    });

    await fs.writeFile(
      DATABASE + ".tmp",
      JSON.stringify(db, null, 2),
      { mode: 0o600 }
    );

    await fs.rename(
      DATABASE + ".tmp",
      DATABASE
    );

    return output;
  });

  queue = job.catch(() => {});

  return job;
}

/**
 * Normalização de textos.
 */
function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Validação do ID do YouTube.
 */
function valid(id) {
  return /^[a-zA-Z0-9_-]{11}$/.test(id || "");
}

/**
 * Informações da faixa.
 */
function title(track) {
  return `${track.title} — ${
    track.channel ||
    track.uploader ||
    "Artista desconhecido"
  }`;
}

function link(track) {
  return `https://www.youtube.com/watch?v=${track.id}`;
}

/**
 * Formatação de duração.
 */
function duration(seconds) {
  const value = Number(seconds);

  if (!Number.isFinite(value) || value <= 0) {
    return "Desconhecida";
  }

  const hours = Math.floor(value / 3600);

  const minutes = Math.floor(
    (value % 3600) / 60
  );

  const secs = Math.floor(value % 60);

  if (hours > 0) {
    return (
      `${hours}:` +
      `${String(minutes).padStart(2, "0")}:` +
      String(secs).padStart(2, "0")
    );
  }

  return (
    `${minutes}:` +
    String(secs).padStart(2, "0")
  );
}

/**
 * Verificação de autorização.
 *
 * Aceita licença Creative Commons identificada
 * ou IDs expressamente autorizados pelo titular
 * dos direitos e configurados pelo dono do bot.
 */
function downloadable(track) {
  return (
    /creative commons|cc by/i.test(
      track.license || ""
    ) ||
    AUTHORIZED_IDS.has(track.id)
  );
}

/**
 * Localiza o executável do yt-dlp.
 *
 * Prioriza o executável instalado na pasta
 * principal do bot no Windows.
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
async function youtube(
  args,
  timeout = CONFIG.SEARCH_TIMEOUT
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
        "20",
        "--retries",
        "2",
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
        "yt-dlp não encontrado. Instale ou coloque yt-dlp.exe na pasta principal do bot."
      );
    }

    if (error.killed) {
      throw new Error(
        "O YouTube demorou demais para responder."
      );
    }

    throw new Error(
      String(
        error.stderr ||
        error.message ||
        "Erro desconhecido no yt-dlp."
      ).slice(0, 500)
    );
  }
}

/**
 * Extrai o ID de links do YouTube.
 */
function videoId(value) {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:") {
      return null;
    }

    if (url.hostname === "youtu.be") {
      const id = url.pathname
        .split("/")
        .filter(Boolean)[0];

      return valid(id) ? id : null;
    }

    const hosts = [
      "youtube.com",
      "www.youtube.com",
      "m.youtube.com",
      "music.youtube.com",
    ];

    if (!hosts.includes(url.hostname)) {
      return null;
    }

    const id =
      url.searchParams.get("v") ||
      url.pathname.match(
        /^\/(?:shorts|live|embed)\/([^/]+)/
      )?.[1];

    return valid(id) ? id : null;
  } catch {
    return null;
  }
}

/**
 * Classificação inteligente dos resultados.
 */
function relevance(track, query) {
  const trackTitle = normalize(track.title);

  const channel = normalize(
    track.channel || track.uploader
  );

  const text = ` ${trackTitle} ${channel} `;

  const words = [
    ...new Set(
      normalize(query)
        .split(" ")
        .filter(Boolean)
    ),
  ];

  let score = 0;
  let matched = 0;

  for (const word of words) {
    if (text.includes(` ${word} `)) {
      matched++;
      score += 12;
    } else {
      score -= 15;
    }

    if (
      ` ${trackTitle} `.includes(` ${word} `)
    ) {
      score += 5;
    }

    if (
      ` ${channel} `.includes(` ${word} `)
    ) {
      score += 8;
    }
  }

  if (
    words.length &&
    matched === words.length
  ) {
    score += 40;
  }

  /**
   * Prioridade para clipes e áudios oficiais.
   */
  if (
    /\b(clipe oficial|video oficial|official video|official audio|audio oficial)\b/.test(
      trackTitle
    )
  ) {
    score += 35;
  }

  if (
    track.channel_is_verified === true
  ) {
    score += 25;
  }

  if (/\btopic\b/.test(channel)) {
    score += 15;
  }

  /**
   * Reduz prioridade de republicações,
   * versões alternativas e conteúdos
   * que não foram solicitados.
   */
  const unwanted = [
    "inscrevam se",
    "inscreva se",
    "karaoke",
    "cover",
    "reaction",
    "tutorial",
    "instrumental",
    "remix",
    "slowed",
    "nightcore",
    "letra",
    "lyrics",
    "reacao",
  ];

  const normalizedQuery = normalize(query);

  for (const term of unwanted) {
    if (
      trackTitle.includes(term) &&
      !normalizedQuery.includes(term)
    ) {
      score -= 25;
    }
  }

  const length = Number(track.duration);

  if (
    length >= 90 &&
    length <= CONFIG.MAX_DURATION
  ) {
    score += 10;
  }

  if (length > CONFIG.MAX_DURATION) {
    score -= 50;
  }

  return {
    score,
    matched,
    total: words.length,
  };
}

/**
 * Pesquisa diretamente no YouTube.
 */
async function search(query) {
  if (!query || query.length > 180) {
    throw new Error(
      "Informe o nome da música e do artista."
    );
  }

  const id = videoId(query);

  if (valid(id)) {
    return [await getTrack(id)];
  }

  const output = await youtube([
    "--flat-playlist",
    "--dump-single-json",
    "--skip-download",
    "--",
    `ytsearch${CONFIG.SEARCH_LIMIT}:${query}`,
  ]);

  const data = JSON.parse(output);

  const entries = (data.entries || [])
    .filter(Boolean)
    .filter(
      (track) =>
        valid(track.id) &&
        track.title &&
        !track.is_live &&
        track.live_status !== "is_live"
    );

  const unique = [
    ...new Map(
      entries.map((track) => [
        track.id,
        track,
      ])
    ).values(),
  ];

  return unique
    .map((track) => ({
      track,
      ...relevance(track, query),
    }))
    .filter(
      (item) =>
        item.matched >=
        Math.ceil(item.total * 0.75)
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, CONFIG.MAX_RESULTS)
    .map((item) => item.track);
}

/**
 * Informações completas do vídeo.
 */
async function getTrack(id) {
  if (!valid(id)) {
    throw new Error("ID do YouTube inválido.");
  }

  const output = await youtube([
    "--dump-single-json",
    "--skip-download",
    "--",
    link({ id }),
  ]);

  return JSON.parse(output);
}

/**
 * Cache de pesquisas.
 */
function saveResults(key, items) {
  const now = Date.now();

  for (const [cacheKey, value] of results) {
    if (
      now - value.at > CONFIG.CACHE_TTL
    ) {
      results.delete(cacheKey);
    }
  }

  results.delete(key);

  while (results.size >= CONFIG.MAX_CACHE) {
    results.delete(
      results.keys().next().value
    );
  }

  results.set(key, {
    items,
    at: now,
  });
}

/**
 * Download de áudio autorizado.
 */
async function download(track, destination) {
  if (!downloadable(track)) {
    throw new Error(
      "A autorização para download não foi confirmada."
    );
  }

  await youtube(
    [
      "-f",
      "bestaudio",
      "--max-filesize",
      "20M",
      "--no-part",
      "-o",
      destination,
      "--",
      link(track),
    ],
    CONFIG.DOWNLOAD_TIMEOUT
  );

  let stats;

  try {
    stats = await fs.stat(destination);
  } catch {
    throw new Error(
      "O YouTube não disponibilizou o arquivo de áudio solicitado."
    );
  }

  if (
    stats.size === 0 ||
    stats.size > CONFIG.MAX_SIZE
  ) {
    throw new Error(
      "Arquivo vazio ou acima de 20 MB."
    );
  }
}

/**
 * Efeitos sonoros.
 */
const effects = Object.freeze({
  musicbass:
    "bass=g=8:f=100",

  musicslowed:
    "asetrate=44100*0.85,aresample=44100,aecho=0.8:0.7:60:0.25",

  musicnightcore:
    "asetrate=44100*1.25,aresample=44100",

  music8d:
    "aformat=channel_layouts=stereo,apulsator=hz=0.15",

  musicreverse:
    "areverse",
});

/**
 * Conversão para MP3.
 */
async function convert(
  source,
  output,
  filter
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
        source,
        "-vn",
        "-t",
        String(CONFIG.MAX_DURATION),
        "-ar",
        "44100",

        ...(filter
          ? [
              "-af",
              "aresample=44100," + filter,
            ]
          : []),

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
        "FFmpeg não encontrado no sistema."
      );
    }

    throw new Error(
      "Falha na conversão do áudio: " +
      String(
        error.stderr || error.message
      ).slice(0, 300)
    );
  }

  const stats = await fs.stat(output);

  if (
    stats.size === 0 ||
    stats.size > CONFIG.MAX_SIZE
  ) {
    throw new Error(
      "MP3 vazio ou acima de 20 MB."
    );
  }

  return fs.readFile(output);
}

/**
 * Formatação do nome do arquivo.
 */
function filename(value) {
  return (
    String(value || "AETHAEL Music")
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
      .trim()
      .slice(0, 100) ||
    "AETHAEL Music"
  ) + ".mp3";
}

/**
 * Serviço principal.
 */
export async function runMusic(mode, p) {
  const {
    sendReply: reply,
    socket,
    remoteJid: jid,
    userLid,
  } = p;

  const raw = String(
    p.fullArgs ||
    p.args?.join(" ") ||
    ""
  ).trim();

  const who =
    userLid ||
    p.webMessage?.key?.participant ||
    (!jid.endsWith("@g.us")
      ? jid
      : null);

  const key = `${jid}|${who}`;

  let tmp;
  let source;
  let locked = false;

  try {
    /**
     * Menu principal.
     */
    if (mode === "music") {
      return reply(
        "╭━━「 AETHAEL・MUSIC 8.2 」━━╮\n\n" +
        "🎧 CENTRAL DE MÚSICAS\n\n" +
        [
          "playmusic Nome da música",
          "playmusic 1",
          "musicsearch Nome",
          "musicinfo 1",
          "musicfavoritar 1",
          "musicfavoritos",
          "musicplaylist Nome | 1",
          "musicplaylist Nome",
          "musictrend",
          "musicrandom",
          "musicvideo",
          "musicbass",
          "musicslowed",
          "musicnightcore",
          "music8d",
          "musicreverse",
        ]
          .map((command) => PREFIX + command)
          .join("\n") +
        "\n\n📌 Fonte: YouTube" +
        "\n🎵 Formato: MP3" +
        "\n🎧 Qualidade: 192 kbps" +
        "\n📥 Downloads autorizados" +
        "\n\nResponda um áudio próprio ou autorizado com " +
        PREFIX +
        "playmusic para converter em MP3." +
        "\n\n╰━━━━━━━━━━━━━━━━━━━━╯"
      );
    }

    if (!who) {
      throw new Error(
        "Não foi possível identificar o usuário."
      );
    }

    /**
     * Biblioteca pessoal no privado.
     */
    if (
      [
        "musicfavoritos",
        "musicplaylist",
        "musicfavoritar",
      ].includes(mode) &&
      jid.endsWith("@g.us")
    ) {
      return reply(
        "Use este comando no privado para proteger sua biblioteca."
      );
    }

    /**
     * Limite de processamento.
     */
    if (
      active.has(who) ||
      active.size >= CONFIG.MAX_CONCURRENT
    ) {
      throw new Error(
        "O sistema está processando outra solicitação. Aguarde."
      );
    }

    active.add(who);
    locked = true;

    /**
     * Seleciona uma música.
     */
    const pick = async (query) => {
      if (/^\d+$/.test(query)) {
        const cached = results.get(key);

        if (
          !cached ||
          Date.now() - cached.at >
            CONFIG.CACHE_TTL
        ) {
          throw new Error(
            "Pesquisa expirada. Pesquise novamente com " +
            PREFIX +
            "playmusic Nome da música."
          );
        }

        const track =
          cached.items[Number(query) - 1];

        if (!track) {
          throw new Error(
            "Número de música inválido."
          );
        }

        return getTrack(track.id);
      }

      const id = videoId(query);

      if (valid(id)) {
        return getTrack(id);
      }

      const items = await search(query);

      return items.length
        ? getTrack(items[0].id)
        : null;
    };

    /**
     * Formatação dos resultados.
     */
    const show = (items) =>
      items
        .map(
          (track, index) =>
            `*${index + 1}. ${track.title}*\n` +
            `👤 Canal: ${
              track.channel ||
              track.uploader ||
              "Desconhecido"
            }\n` +
            `⏱️ Duração: ${duration(track.duration)}\n` +
            `🔗 ${link(track)}`
        )
        .join("\n\n");

    /**
     * Exibe opções de seleção.
     */
    const selection = (items) =>
      items
        .map(
          (_, index) =>
            `${PREFIX}playmusic ${index + 1}`
        )
        .join("\n");

    /**
     * Pesquisa musical.
     */
    if (
      ["musicsearch", "musictrend"].includes(mode)
    ) {
      const items = await search(
        mode === "musictrend"
          ? "músicas brasileiras em alta"
          : raw
      );

      saveResults(key, items);

      if (!items.length) {
        return reply(
          "Nenhuma música correspondente encontrada."
        );
      }

      return reply(
        "╭━━「 AETHAEL・MUSIC 」━━╮\n\n" +
        "🎵 RESULTADOS DO YOUTUBE\n\n" +
        show(items) +
        "\n\n📌 Escolha uma música:\n" +
        selection(items) +
        "\n\n╰━━━━━━━━━━━━━━━━━━━━╯"
      );
    }

    /**
     * Informações da música.
     */
    if (mode === "musicinfo") {
      const track = await pick(raw);

      if (!track) {
        return reply("Música não encontrada.");
      }

      return reply(
        "╭━━「 MUSIC INFO 」━━╮\n\n" +
        `🎵 Música: ${track.title}\n` +
        `👤 Canal: ${
          track.channel ||
          track.uploader ||
          "Desconhecido"
        }\n` +
        `⏱️ Duração: ${duration(track.duration)}\n` +
        `👁️ Visualizações: ${
          Number(
            track.view_count || 0
          ).toLocaleString("pt-BR")
        }\n` +
        `📥 Download: ${
          downloadable(track)
            ? "Autorizado"
            : "Não confirmado"
        }\n` +
        `🔗 ${link(track)}\n\n` +
        "╰━━━━━━━━━━━━━━━━━━━━╯"
      );
    }

    /**
     * Favoritos.
     */
    if (mode === "musicfavoritos") {
      return reply(
        await store(
          (data) =>
            (data[who]?.favorites || [])
              .map(
                (track, index) =>
                  `${index + 1}. ${track.name}\n${track.url}`
              )
              .join("\n\n") ||
            "Nenhuma música nos favoritos."
        )
      );
    }

    /**
     * Playlists e favoritos.
     */
    if (
      mode === "musicfavoritar" ||
      mode === "musicplaylist"
    ) {
      const [name, query] = raw
        .split("|")
        .map((value) => value.trim());

      if (
        mode === "musicplaylist" &&
        (
          !name ||
          name.length > 60 ||
          [
            "__proto__",
            "constructor",
            "prototype",
          ].includes(name)
        )
      ) {
        throw new Error(
          "Nome de playlist inválido."
        );
      }

      if (
        mode === "musicplaylist" &&
        !query
      ) {
        return reply(
          await store(
            (data) =>
              (
                data[who]?.lists?.[name] || []
              )
                .map(
                  (track, index) =>
                    `${index + 1}. ${track.name}\n${track.url}`
                )
                .join("\n\n") ||
              "Playlist vazia.\n\n" +
              PREFIX +
              "musicplaylist Nome | música"
          )
        );
      }

      const track = await pick(
        mode === "musicfavoritar"
          ? raw
          : query
      );

      if (!track) {
        throw new Error(
          "Música não encontrada."
        );
      }

      await store((data) => {
        const user = (data[who] ??= {
          favorites: [],
          lists: {},
        });

        user.favorites ??= [];
        user.lists ??= {};

        const list =
          mode === "musicfavoritar"
            ? user.favorites
            : (user.lists[name] ??= []);

        if (
          list.some(
            (item) => item.id === track.id
          )
        ) {
          return;
        }

        if (list.length >= 100) {
          throw new Error(
            "Limite de 100 músicas atingido."
          );
        }

        list.push({
          id: track.id,
          name: title(track),
          url: link(track),
        });
      });

      return reply(
        "🎵 Música salva com sucesso!\n\n" +
        title(track)
      );
    }

    /**
     * Diretório temporário.
     */
    tmp = await fs.mkdtemp(
      path.join(
        os.tmpdir(),
        "aethael-music-"
      )
    );

    const output = path.join(
      tmp,
      "audio.mp3"
    );

    /**
     * Conversão de vídeos.
     */
    if (
      ["musicvideo", "playvideo"].includes(mode)
    ) {
      if (!p.isVideo) {
        return reply(
          "Responda um vídeo próprio ou autorizado."
        );
      }

      source = await p.downloadVideo(
        p.webMessage,
        path.basename(tmp)
      );

      if (
        (await fs.stat(source)).size >
        CONFIG.MAX_SIZE
      ) {
        throw new Error(
          "Vídeo acima de 20 MB."
        );
      }

      const video = path.join(
        tmp,
        "video.mp4"
      );

      await exec(
        "ffmpeg",
        [
          "-nostdin",
          "-hide_banner",
          "-loglevel",
          "error",
          "-y",
          "-i",
          source,
          "-t",
          "300",
          "-vf",
          "scale=640:-2",
          "-c:v",
          "libx264",
          "-pix_fmt",
          "yuv420p",
          "-c:a",
          "aac",
          "-movflags",
          "+faststart",
          video,
        ],
        {
          timeout: CONFIG.CONVERT_TIMEOUT,
          maxBuffer: 4 * 1024 * 1024,
          windowsHide: true,
        }
      );

      if (
        (await fs.stat(video)).size >
        CONFIG.MAX_SIZE
      ) {
        throw new Error(
          "Vídeo final acima de 20 MB."
        );
      }

      return await socket.sendMessage(
        jid,
        {
          video: await fs.readFile(video),
          mimetype: "video/mp4",
        }
      );
    }

    /**
     * Conversão de áudio próprio e efeitos.
     */
    if (
      Object.hasOwn(effects, mode) ||
      (
        mode === "playmusic" &&
        p.isAudio &&
        !raw
      )
    ) {
      if (!p.isAudio) {
        return reply(
          "Responda um áudio próprio ou autorizado."
        );
      }

      source = await p.downloadAudio(
        p.webMessage,
        path.basename(tmp)
      );

      if (
        (await fs.stat(source)).size >
        CONFIG.MAX_SIZE
      ) {
        throw new Error(
          "Áudio acima de 20 MB."
        );
      }

      await reply(
        "🎧 Processando áudio..."
      );

      const audio = await convert(
        source,
        output,
        effects[mode]
      );

      return await socket.sendMessage(
        jid,
        {
          audio,
          mimetype: "audio/mpeg",
          ptt: false,
          fileName: "AETHAEL-MUSIC.mp3",
        }
      );
    }

    /**
     * Seleção musical.
     */
    let track;

    if (mode === "musicrandom") {
      const candidates = await search(
        "music creative commons"
      );

      const shuffled = candidates
        .map((item) => ({
          item,
          random: Math.random(),
        }))
        .sort((a, b) => a.random - b.random)
        .map((entry) => entry.item);

      for (const candidate of shuffled) {
        try {
          const item = await getTrack(
            candidate.id
          );

          if (downloadable(item)) {
            track = item;
            break;
          }
        } catch {
          // Continua procurando outra faixa.
        }
      }
    } else if (
      /^\d+$/.test(raw) ||
      valid(videoId(raw))
    ) {
      track = await pick(raw);
    } else {
      if (!raw) {
        return reply(
          "🎵 Informe o nome da música.\n\n" +
          "Exemplo:\n" +
          PREFIX +
          "playmusic Falsidade Tayara Andreza"
        );
      }

      const items = await search(raw);

      if (!items.length) {
        return reply(
          "Nenhuma música correspondente encontrada no YouTube."
        );
      }

      saveResults(key, items);

      return reply(
        "╭━━「 AETHAEL・MUSIC 」━━╮\n\n" +
        "🎵 Músicas encontradas!\n\n" +
        show(items) +
        "\n\n📌 Escolha uma música:\n" +
        selection(items) +
        "\n\n╰━━━━━━━━━━━━━━━━━━━━╯"
      );
    }

    if (!track) {
      return reply(
        "Nenhuma faixa disponível encontrada."
      );
    }

    /**
     * Verificação de autorização.
     */
    if (!downloadable(track)) {
      return reply(
        "╭━━「 AETHAEL・MUSIC 」━━╮\n\n" +
        `🎵 ${track.title}\n` +
        `👤 ${
          track.channel ||
          track.uploader ||
          "Desconhecido"
        }\n\n` +
        "O download desta faixa não possui autorização confirmada.\n\n" +
        `▶️ Ouça no YouTube:\n${link(track)}\n\n` +
        "╰━━━━━━━━━━━━━━━━━━━━╯"
      );
    }

    if (
      track.is_live ||
      track.live_status === "is_live"
    ) {
      throw new Error(
        "Transmissões ao vivo não são suportadas."
      );
    }

    if (
      !Number.isFinite(Number(track.duration)) ||
      Number(track.duration) <= 0 ||
      Number(track.duration) >
        CONFIG.MAX_DURATION
    ) {
      throw new Error(
        "A música precisa ter duração conhecida de até 10 minutos."
      );
    }

    /**
     * Aviso de processamento.
     */
    await reply(
      "╭━━「 AETHAEL・MUSIC 」━━╮\n\n" +
      `🎵 Música: ${track.title}\n` +
      `👤 Canal: ${
        track.channel ||
        track.uploader ||
        "Desconhecido"
      }\n` +
      `⏱️ Duração: ${duration(track.duration)}\n` +
      "🎧 Qualidade: 192 kbps\n" +
      "💿 Formato: MP3\n\n" +
      "⏳ Baixando e convertendo áudio...\n\n" +
      "╰━━━━━━━━━━━━━━━━━━━━╯"
    );

    /**
     * Download e conversão.
     */
    const input = path.join(
      tmp,
      "input.audio"
    );

    await download(track, input);

    const audio = await convert(
      input,
      output
    );

    /**
     * Envio direto pelo WhatsApp.
     */
    await socket.sendMessage(
      jid,
      {
        audio,
        mimetype: "audio/mpeg",
        ptt: false,
        fileName: filename(track.title),
      }
    );

    return reply(
      "╭━━「 AETHAEL・MUSIC 」━━╮\n\n" +
      "✅ Áudio enviado com sucesso!\n\n" +
      `🎵 ${track.title}\n` +
      `🔗 ${link(track)}\n\n` +
      "╰━━━━━━━━━━━━━━━━━━━━╯"
    );
  } catch (error) {
    console.error(
      "[AETHAEL MUSIC]",
      error
    );

    return reply(
      "╭━━「 AETHAEL・MUSIC 」━━╮\n\n" +
      "❌ Não foi possível concluir.\n\n" +
      String(
        error.message || error
      ).slice(0, 500) +
      "\n\n╰━━━━━━━━━━━━━━━━━━━━╯"
    );
  } finally {
    /**
     * Limpeza dos arquivos temporários.
     */
    if (source) {
      await fs
        .rm(source, {
          force: true,
        })
        .catch(() => {});
    }

    if (tmp) {
      await fs
        .rm(tmp, {
          recursive: true,
          force: true,
        })
        .catch(() => {});
    }

    if (locked) {
      active.delete(who);
    }
  }
}
