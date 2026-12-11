
/**
 * AETHAEL・DYNAMIC MENU 2.2
 *
 * Sistema automático de menus.
 *
 * - Menu público de membros.
 * - Menu administrativo completo.
 * - Identificação automática de comandos.
 * - Organização por categorias.
 * - Suporte a aliases.
 * - Atualização automática.
 * - Imagem oficial do bot.
 * - Compatibilidade com Windows e Termux.
 *
 * @author BOT・AETHAELメ
 */

import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import pkg from "../package.json" with { type: "json" };

import {
  BOT_NAME,
  COMMANDS_DIR,
  PREFIX,
} from "./config.js";

import { getPrefix } from "./utils/database.js";
import { readMore } from "./utils/index.js";

/**
 * Configurações gerais.
 */
const CONFIG = Object.freeze({
  TIMEZONE: "America/Recife",
  CACHE_TIME: 30000,
  MAX_MESSAGE_LENGTH: 12000,
  MAX_CAPTION_LENGTH: 1024,
});

/**
 * Localização da imagem oficial.
 */
const MENU_IMAGE = new URL(
  "../assets/images/aethael-bot.png",
  import.meta.url
);

/**
 * Categorias e ordem de exibição.
 */
const CATEGORIES = [
  ["DONO", "🌌"],
  ["ADMINS", "⭐"],
  ["PRINCIPAL", "🚀"],
  ["FIGURINHAS", "🎨"],
  ["DOWNLOADS", "🎶"],
  ["MÚSICAS", "🎧"],
  ["FILMES & SÉRIES", "🎬"],
  ["BRINCADEIRAS", "🎡"],
  ["JOGOS & RPG", "🎮"],
  ["IA", "🚀"],
  ["CANVAS", "❇️"],
  ["UTILIDADES", "⚙️"],
  ["EDIÇÃO DE MÍDIA", "📸"],
  ["PESQUISAS", "🔎"],
  ["FINANÇAS", "💰"],
  ["CHAOS SYSTEM", "🔥"],
  ["BEYOND SYSTEM", "🌌"],
  ["SMART SYSTEM", "🧠"],
  ["DESENVOLVIMENTO", "💻"],
  ["OUTROS COMANDOS", "📦"],
];

/**
 * Categorias permitidas no menu público.
 */
const PUBLIC_CATEGORIES = new Set([
  "PRINCIPAL",
  "FIGURINHAS",
  "DOWNLOADS",
  "MÚSICAS",
  "FILMES & SÉRIES",
  "BRINCADEIRAS",
  "JOGOS & RPG",
  "IA",
  "CANVAS",
  "UTILIDADES",
  "EDIÇÃO DE MÍDIA",
  "PESQUISAS",
  "FINANÇAS",
  "CHAOS SYSTEM",
  "BEYOND SYSTEM",
  "SMART SYSTEM",
]);

/**
 * Cache de comandos.
 */
let commandCache = null;
let cacheTimestamp = 0;
let loadingCommands = null;

/**
 * Normalização de nomes.
 */
function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Comandos ocultos no menu público.
 *
 * Continuam aparecendo no +md.
 */
function isRestricted(value) {
  const name = normalize(value);

  return /^(md|menuadm|menuadmin|menudono|menuowner|menucompleto|exec|eval|shell|terminal|testing|rawmessage|exemplosdemensagens|backup|smartbackup|logs|diagnostico|manutencao|reiniciar|broadcast|painel|blackcard|setprefix|setmenuimage|setspiderapitoken|setproxy|blockbot|unblockbot|bloquearcomando|liberarcomando|caosblack|caosmoedas|caosanistia|caoschuva|marcar|marca|marcartodos|marcarall|avisartodos|hidetag|tagall|totag|marcarsilencioso)$/.test(
    name
  );
}

/**
 * Pesquisa arquivos JavaScript
 * dentro das pastas de comandos.
 */
async function scanDirectory(directory) {
  const files = [];

  const entries = await fs.readdir(
    directory,
    {
      withFileTypes: true,
    }
  );

  for (const entry of entries) {
    if (entry.name.startsWith(".")) {
      continue;
    }

    const fullPath = path.join(
      directory,
      entry.name
    );

    if (entry.isDirectory()) {
      files.push(
        ...(await scanDirectory(fullPath))
      );

      continue;
    }

    if (
      entry.isFile() &&
      /\.(js|mjs)$/i.test(entry.name)
    ) {
      files.push(fullPath);
    }
  }

  return files;
}

/**
 * Identifica a categoria do comando.
 */
function getCategory(command) {
  const name = normalize(command.name);

  const folder = command.file
    .replace(/\\/g, "/")
    .toLowerCase();

  /**
   * Comandos do proprietário.
   */
  if (command.role === "owner") {
    return "DONO";
  }

  /**
   * Comandos administrativos.
   */
  if (command.role === "admin") {
    return "ADMINS";
  }

  /**
   * Desenvolvimento.
   */
  if (
    folder.includes("/exemplos/") ||
    isRestricted(name)
  ) {
    return "DESENVOLVIMENTO";
  }

  /**
   * Figurinhas.
   */
  if (
    /sticker|figurinha|figuaudio|attp|brat|^ttp$|^rename$/.test(name)
  ) {
    return "FIGURINHAS";
  }

  /**
   * Filmes, séries e animes.
   */
  if (
    /filmes|series|cinema|cine|anime|tmdb/.test(folder) ||
    /filme|serie|anime|trailer|cinema/.test(name)
  ) {
    return "FILMES & SÉRIES";
  }

  /**
   * Músicas.
   */
  if (
    folder.includes("/music/") ||
    /music|musica|playaudio|ytmp3|previa/.test(name)
  ) {
    return "MÚSICAS";
  }

  /**
   * Downloads.
   */
  if (
    folder.includes("/downloads/") ||
    /facebook|instagram|pinterest|tiktok|xtwitter|ytmp4|playvideo/.test(name)
  ) {
    return "DOWNLOADS";
  }

  /**
   * Chaos System.
   */
  if (
    folder.includes("/chaos/") ||
    name.startsWith("caos")
  ) {
    return "CHAOS SYSTEM";
  }

  /**
   * Beyond System.
   */
  if (
    folder.includes("/beyond/") ||
    /beyond|worldboss|corridaviva|enquete/.test(name)
  ) {
    return "BEYOND SYSTEM";
  }

  /**
   * Jogos e RPG.
   */
  if (
    folder.includes("/games/") ||
    /games|jogos|rpg|boss|duelo|memoria|reflexo|portal|infiltrado|cofre|bomba/.test(name)
  ) {
    return "JOGOS & RPG";
  }

  /**
   * Brincadeiras.
   */
  if (
    folder.includes("/funny/") ||
    folder.includes("/brincadeiras/") ||
    /brincadeira|abracar|abraco|beijar|casar|morder|dado|jantar|lutar|matar|socar|tapa|corno|verdade|desafio|sourico|pobre|feio|linda|dinheiro/.test(name)
  ) {
    return "BRINCADEIRAS";
  }

  /**
   * Finanças.
   */
  if (
    /gasto|extrato|balanco|dividirconta|cobranca|^meta$|^pix$|smartreceita|smartdividir/.test(name)
  ) {
    return "FINANÇAS";
  }

  /**
   * Inteligência artificial.
   */
  if (
    folder.includes("/ia/") ||
    folder.includes("/ai/") ||
    /^(ia|gemini|deepseek|flux|gpt5mini|tts|transcrever|corrigir|melhorar|smartmelhorar|responder|explicar|prompt|analisarimagem|estudar|curriculo|resumir)$/.test(name)
  ) {
    return "IA";
  }

  /**
   * Canvas.
   */
  if (
    folder.includes("/canvas/") ||
    /^(blur|bolsonaro|cadeia|contraste|espelhar|gray|inverter|pixel|rip)$/.test(name)
  ) {
    return "CANVAS";
  }

  /**
   * Edição de mídia.
   */
  if (
    /removebg|removerfundo|upscale|comprimir|metadados|extrairpdf|^pdf$|^gif$|^cortar$|^mp3$|^mp4$|^smartmp4$|^togif$|^toimage$|^tomp3$/.test(name)
  ) {
    return "EDIÇÃO DE MÍDIA";
  }

  /**
   * Utilidades.
   */
  if (
    /clima|cep|calculadora|traduzir|qrcode|ocr|rastreio|lembrete|anotacao|tarefas|agenda|gerarlink|receita/.test(name)
  ) {
    return "UTILIDADES";
  }

  /**
   * Smart System.
   */
  if (
    folder.includes("/smart/") ||
    name.startsWith("smart")
  ) {
    return "SMART SYSTEM";
  }

  /**
   * Pesquisas.
   */
  if (
    folder.includes("/search/") ||
    /ytsearch|pesquisar|buscar/.test(name)
  ) {
    return "PESQUISAS";
  }

  /**
   * Comandos principais.
   */
  if (
    /^(menu|help|menumembro|info|ping|perfil|meulid|suporte|regras|fakechat)$/.test(name)
  ) {
    return "PRINCIPAL";
  }

  return "OUTROS COMANDOS";
}

/**
 * Carrega todos os comandos instalados.
 */
async function scanCommands() {
  const commands = [];

  for (const role of [
    "owner",
    "admin",
    "member",
  ]) {
    const directory = path.resolve(
      COMMANDS_DIR,
      role
    );

    let files;

    try {
      files = await scanDirectory(
        directory
      );
    } catch (error) {
      console.error(
        "[MENU - DIRETÓRIO]",
        directory,
        error.message
      );

      continue;
    }

    for (const file of files) {
      try {
        const imported = await import(
          pathToFileURL(file).href
        );

        const command = imported.default;

        if (
          !command ||
          typeof command.handle !== "function" ||
          !Array.isArray(command.commands)
        ) {
          continue;
        }

        const aliases = [
          ...new Set(
            command.commands
              .filter(
                (alias) =>
                  typeof alias === "string" &&
                  alias.trim()
              )
              .map(
                (alias) => alias.trim()
              )
          ),
        ];

        if (!aliases.length) {
          continue;
        }

        const item = {
          name:
            command.name ||
            aliases[0],

          aliases,

          role,

          file,

          description:
            command.description || "",

          usage:
            command.usage || "",
        };

        item.category =
          getCategory(item);

        commands.push(item);
      } catch (error) {
        console.error(
          "[MENU - IMPORTAÇÃO]",
          file,
          error.message
        );
      }
    }
  }

  console.log(
    `[AETHAEL MENU] ${commands.length} módulos encontrados.`
  );

  return commands;
}

/**
 * Cache automático.
 */
async function getCommands() {
  const now = Date.now();

  if (
    commandCache &&
    now - cacheTimestamp <
      CONFIG.CACHE_TIME
  ) {
    return commandCache;
  }

  if (!loadingCommands) {
    loadingCommands = scanCommands()
      .then((commands) => {
        commandCache = commands;

        cacheTimestamp = Date.now();

        return commands;
      })
      .finally(() => {
        loadingCommands = null;
      });
  }

  return loadingCommands;
}

/**
 * Permissões de visualização
 * do menu de membros.
 */
function isPublicCommand(command) {
  if (command.role !== "member") {
    return false;
  }

  if (
    !PUBLIC_CATEGORIES.has(
      command.category
    )
  ) {
    return false;
  }

  if (
    isRestricted(command.name) ||
    command.aliases.some(isRestricted)
  ) {
    return false;
  }

  return true;
}

/**
 * Cabeçalho padrão.
 */
function buildHeader({
  complete,
  prefix,
  total,
}) {
  const date = new Date();

  const formattedDate =
    date.toLocaleDateString(
      "pt-BR",
      {
        timeZone: CONFIG.TIMEZONE,
      }
    );

  const formattedTime =
    date.toLocaleTimeString(
      "pt-BR",
      {
        timeZone: CONFIG.TIMEZONE,
        hour12: false,
      }
    );

  return [
    `╭━━⪩ BEM VINDO! ⪨━━${readMore()}`,
    "▢",
    `▢ • ${BOT_NAME}`,
    `▢ • Data: ${formattedDate}`,
    `▢ • Hora: ${formattedTime}`,
    `▢ • Prefixo: ${prefix}`,
    `▢ • Versão: ${pkg.version}`,
    `▢ • Comandos: ${total}`,
    `▢ • Menu: ${complete ? "COMPLETO" : "MEMBROS"}`,
    "▢",
    "╰━━─「🪐」─━━",
  ].join("\n");
}

/**
 * Monta cada categoria.
 */
function buildSection(
  title,
  emoji,
  commands,
  prefix
) {
  return [
    `╭━━⪩ ${title} ⪨━━`,
    "▢",

    ...commands.map(
      (command) =>
        `▢ • ${prefix}${command}`
    ),

    "▢",
    `╰━━─「${emoji}」─━━`,
  ].join("\n");
}

/**
 * Geração automática do menu.
 */
export async function menuMessage(
  groupJid,
  options = {}
) {
  const complete =
    options.complete === true ||
    options.owner === true;

  const prefix =
    (await getPrefix(groupJid)) ||
    PREFIX;

  const installed =
    await getCommands();

  /**
   * Menu completo:
   * nenhuma categoria é ocultada.
   *
   * Menu público:
   * somente comandos permitidos.
   */
  const available = complete
    ? installed
    : installed.filter(isPublicCommand);

  const grouped = new Map();

  const displayed = new Set();

  for (const command of available) {
    const aliases = complete
      ? command.aliases
      : [command.aliases[0]];

    for (const alias of aliases) {
      if (
        !complete &&
        isRestricted(alias)
      ) {
        continue;
      }

      const key = alias.toLowerCase();

      if (displayed.has(key)) {
        continue;
      }

      displayed.add(key);

      if (
        !grouped.has(command.category)
      ) {
        grouped.set(
          command.category,
          []
        );
      }

      grouped
        .get(command.category)
        .push(alias);
    }
  }

  const sections = [
    buildHeader({
      complete,
      prefix,
      total: displayed.size,
    }),
  ];

  /**
   * Organização por categorias.
   */
  for (const [
    category,
    emoji,
  ] of CATEGORIES) {
    const commands = grouped.get(
      category
    );

    if (!commands?.length) {
      continue;
    }

    commands.sort(
      (a, b) =>
        a.localeCompare(
          b,
          "pt-BR"
        )
    );

    sections.push(
      buildSection(
        category,
        emoji,
        commands,
        prefix
      )
    );
  }

  /**
   * Rodapé.
   */
  sections.push(
    [
      "╭━━⪩ AETHAEL SYSTEM ⪨━━",
      "▢",
      "▢ • Menu atualizado automaticamente.",
      "▢ • Desenvolvido por AETHAEL.",
      "▢",
      "╰━━─「メ」─━━",
    ].join("\n")
  );

  return sections.join("\n\n");
}

/**
 * Divide menus extensos,
 * preservando as categorias.
 */
export function splitMenu(text) {
  const pages = [];

  let current = "";

  const sections = String(
    text || ""
  ).split("\n\n");

  for (const section of sections) {
    if (
      section.length >
      CONFIG.MAX_MESSAGE_LENGTH
    ) {
      if (current) {
        pages.push(current.trim());
        current = "";
      }

      let part = "";

      for (const line of section.split("\n")) {
        if (
          part.length + line.length + 1 >
          CONFIG.MAX_MESSAGE_LENGTH
        ) {
          if (part.trim()) {
            pages.push(part.trim());
          }

          part = "";
        }

        part += `${line}\n`;
      }

      current = part.trim();

      continue;
    }

    if (
      current.length +
        section.length +
        2 >
      CONFIG.MAX_MESSAGE_LENGTH
    ) {
      if (current) {
        pages.push(current.trim());
      }

      current = "";
    }

    current += section + "\n\n";
  }

  if (current.trim()) {
    pages.push(current.trim());
  }

  return pages;
}

/**
 * Limpeza manual do cache.
 */
export function clearMenuCache() {
  commandCache = null;
  cacheTimestamp = 0;
}

/**
 * Envia o menu exclusivamente em texto.
 *
 * Utilizado como alternativa caso
 * a imagem não possa ser carregada.
 */
async function sendTextMenu({
  socket,
  remoteJid,
  menu,
}) {
  const pages = splitMenu(menu);

  for (const page of pages) {
    await socket.sendMessage(
      remoteJid,
      {
        text: page,
      }
    );
  }
}

/**
 * Envia o menu com a imagem oficial.
 *
 * - Compatível com Windows.
 * - Compatível com Linux.
 * - Compatível com Termux.
 * - Suporte a menus extensos.
 * - Preserva todos os comandos.
 */
export async function sendMenuWithImage({
  socket,
  remoteJid,
  menu,
}) {
  /**
   * Validação dos parâmetros.
   */
  if (!socket || !remoteJid) {
    throw new Error(
      "Parâmetros inválidos para enviar o menu."
    );
  }

  if (
    typeof menu !== "string" ||
    !menu.trim()
  ) {
    throw new Error(
      "O conteúdo do menu está vazio."
    );
  }

  /**
   * Carrega a imagem oficial.
   */
  let image;

  try {
    image = await fs.readFile(
      MENU_IMAGE
    );

    if (!image.length) {
      throw new Error(
        "A imagem oficial está vazia."
      );
    }
  } catch (error) {
    console.error(
      "[AETHAEL MENU - IMAGEM]",
      error.message
    );

    /**
     * Caso a imagem não exista,
     * envia o menu normalmente.
     */
    await sendTextMenu({
      socket,
      remoteJid,
      menu,
    });

    return;
  }

  /**
   * Remove os caracteres invisíveis
   * para evitar legendas muito extensas.
   */
  const cleanMenu = menu.replace(
    /[\u200B-\u200D\uFEFF]/g,
    ""
  );

  /**
   * Menu curto:
   * imagem e conteúdo juntos.
   */
  if (
    cleanMenu.length <=
    CONFIG.MAX_CAPTION_LENGTH
  ) {
    await socket.sendMessage(
      remoteJid,
      {
        image,

        caption: cleanMenu,

        mimetype: "image/png",
      }
    );

    console.log(
      "[AETHAEL MENU] Imagem e menu enviados."
    );

    return;
  }

  /**
   * Menu extenso:
   * separa o cabeçalho das categorias.
   */
  const sections =
    cleanMenu.split("\n\n");

  const header =
    sections.shift() || "";

  /**
   * Envia a imagem oficial
   * juntamente com o cabeçalho.
   */
  try {
    await socket.sendMessage(
      remoteJid,
      {
        image,

        caption:
          header.length <= CONFIG.MAX_CAPTION_LENGTH
            ? header
            : BOT_NAME,

        mimetype: "image/png",
      }
    );
  } catch (error) {
    console.error(
      "[AETHAEL MENU - ENVIO DA IMAGEM]",
      error.message
    );

    /**
     * Se o envio da imagem falhar,
     * preserva o menu completo em texto.
     */
    await sendTextMenu({
      socket,
      remoteJid,
      menu,
    });

    return;
  }

  /**
   * Preserva o cabeçalho caso
   * ultrapasse o limite da legenda.
   */
  if (
    header.length >
    CONFIG.MAX_CAPTION_LENGTH
  ) {
    sections.unshift(header);
  }

  /**
   * Recupera todas as categorias.
   */
  const remainingMenu =
    sections.join("\n\n");

  /**
   * Envia todos os comandos.
   */
  await sendTextMenu({
    socket,
    remoteJid,
    menu: remainingMenu,
  });

  /**
   * Registro no terminal.
   */
  console.log(
    "[AETHAEL MENU] Imagem oficial e comandos enviados."
  );
}
