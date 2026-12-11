
/**
 * AETHAEL・GAME SYSTEM メ
 *
 * Sistema de brincadeiras multiplayer para WhatsApp.
 * Partidas independentes por grupo.
 *
 * @author BOT・AETHAELメ
 */

import { randomInt, randomUUID } from "node:crypto";
import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { isGroup } from "../../utils/index.js";
import { errorLog } from "../../utils/logger.js";

// ==========================================
// CONFIGURAÇÕES E ARMAZENAMENTO
// ==========================================

const sessions = new Map();
const scores = new Map();

const modes = {
  boss: "Chefe mundial",
  bomba: "Bomba virtual",
  cofre: "Cofre secreto",
  reflexo: "Reflexo",
  memoria: "Memória",
  portal: "Portal dimensional",
  infiltrado: "Infiltrado",
  duelo: "Duelo de lógica",
};

const questions = [
  ["Quanto é 7 × 8?", "56"],
  ["Qual número segue 2, 4, 8, 16?", "32"],
  ["Quantos lados tem um hexágono?", "6"],
  ["Quanto é 81 ÷ 9?", "9"],
  ["Qual número segue 1, 4, 9, 16?", "25"],
  ["Quanto é 12 × 12?", "144"],
];

// Seleciona um elemento aleatório.
const pick = (items) => items[randomInt(items.length)];

// Formata a menção de um participante.
const tag = (id) => `@${id.split("@")[0]}`;

export default {
  name: "games",
  description: "Sistema de jogos multiplayer AETHAEL",

  commands: [
    "games",
    ...Object.keys(modes).map((mode) => `game-${mode}`),
  ],

  usage: `${PREFIX}games`,

  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    remoteJid,
    socket,
    sendReply,
    args: originalArgs = [],
    fullArgs,
    commandName,
    prefix,
    userLid,
    webMessage,
  }) => {
    const groupId = remoteJid;
    const userId = userLid || webMessage?.key?.participant;
    const activePrefix = prefix || PREFIX;

    if (!isGroup(groupId) || !userId) {
      throw new InvalidParameterError(
        "Este comando só pode ser usado em grupo."
      );
    }

    // ==========================================
    // SISTEMA DE MENSAGENS
    // ==========================================

    const buildCommand = (action = "") =>
      `${activePrefix}games ${action}`.trim();

    /**
     * Envia mensagens comuns para evitar
     * incompatibilidades com botões interativos.
     */
    const sendGameMessage = async (
      text,
      options = [],
      mentions = []
    ) => {
      return socket.sendMessage(groupId, {
        text,
        ...(mentions.length ? { mentions } : {}),
      });
    };

    /**
     * Envia o painel de ações da partida.
     */
    const sendGamePanel = (
      text,
      options = [],
      mentions = []
    ) => {
      const commands = options
        .map(
          ([label, action]) =>
            `${label}: ${buildCommand(action)}`
        )
        .join("\n");

      return sendGameMessage(
        text + (commands ? `\n\n${commands}` : ""),
        options,
        mentions
      );
    };

    // ==========================================
    // INTERPRETAÇÃO DOS COMANDOS
    // ==========================================

    const args = String(
      fullArgs ?? originalArgs.join(" ")
    )
      .trim()
      .split(/[\s|/\\]+/)
      .filter(Boolean);

    let actionName = String(
      args[0] || ""
    ).toLowerCase();

    let actionValue = String(
      args[1] || ""
    ).toLowerCase();

    // Reconhece comandos com ou sem hífen.
    const normalizedCommand = String(commandName || "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

    if (
      normalizedCommand.startsWith("game") &&
      normalizedCommand !== "games"
    ) {
      actionValue = normalizedCommand.slice(4);
      actionName = "criar";
    }

    let session = sessions.get(groupId);

    // ==========================================
    // GERENCIAMENTO DAS PARTIDAS
    // ==========================================

    /**
     * Encerra e remove uma partida.
     */
    const clearSession = () => {
      if (session?.timer) {
        clearTimeout(session.timer);
      }

      if (sessions.get(groupId) === session) {
        sessions.delete(groupId);
      }
    };

    /**
     * Agenda acontecimentos automáticos.
     */
    const scheduleEvent = (milliseconds, callback) => {
      clearTimeout(session.timer);

      session.timer = setTimeout(() => {
        if (sessions.get(groupId) !== session) {
          return;
        }

        Promise.resolve()
          .then(callback)
          .catch((error) => {
            errorLog(
              `Erro no evento de jogo: ${error.message}`
            );

            clearSession();
          });
      }, milliseconds);

      session.timer.unref?.();
    };

    /**
     * Finaliza a partida e registra os vencedores.
     */
    const finishGame = async (winners, text) => {
      clearSession();

      const ranking = scores.get(groupId) || new Map();

      scores.set(groupId, ranking);

      for (const id of winners) {
        ranking.set(
          id,
          (ranking.get(id) || 0) + 1
        );
      }

      const winnerMessage = winners.length
        ? `\n\n🏆 *Vencedores:*\n${winners
            .map(tag)
            .join(", ")}`
        : "";

      await sendGameMessage(
        text + winnerMessage,
        [],
        winners
      );
    };

    // Gera ações vinculadas à partida atual.
    const action = (name) =>
      `jogar ${session.id} ${name}`;

    // Encerra partidas inativas após dois minutos.
    const resetIdleTimer = () =>
      scheduleEvent(120000, () => {
        clearSession();

        return sendGameMessage(
          "⏳ Partida encerrada por inatividade."
        );
      });

    // ==========================================
    // PAINEL DO BOSS
    // ==========================================

    const sendBossBoard = () => {
      const players = [...session.players]
        .map(
          (id) =>
            `${tag(id)}: ${session.energy.get(id)} de energia`
        )
        .join("\n");

      const message = `
╭━━━「 ABYSS SYSTEM 」━━━╮

⚔️ *MALAKAR — O DEVORADOR*

❤️ *Vida:* ${session.hp}/${session.max}

👥 *Participantes:*
${players}

Escolha sua próxima habilidade.

╰━━━━━━━━━━━━━━━━━━╯`;

      return sendGamePanel(
        message,
        [
          ["⚔️ Atacar", action("atacar")],
          ["🔥 Especial", action("especial")],
          ["🛡️ Defender", action("defender")],
        ],
        [...session.players]
      );
    };

    // ==========================================
    // PAINEL DO DUELO
    // ==========================================

    const nextDuel = () => {
      session.q = session.deck.pop();

      const message = `
╭━━━「 DUELO DE LÓGICA 」━━━╮

🧠 *Rodada:* ${session.round}/5

❓ *Pergunta:*
${session.q[0]}

📝 *Responda utilizando:*
${buildCommand(action("resposta"))} SUA_RESPOSTA

╰━━━━━━━━━━━━━━━━━━╯`;

      return sendGamePanel(message);
    };

    // ==========================================
    // MENU PRINCIPAL
    // ==========================================

    if (!actionName || actionName === "menu") {
      const message = `
╭━━━「 AETHAEL・GAMES 」━━━╮

🎮 *SISTEMA MULTIPLAYER*

⚔️ *Chefe mundial*
${activePrefix}game-boss

💣 *Bomba-relógio*
${activePrefix}game-bomba

🔐 *Cofre secreto*
${activePrefix}game-cofre

⚡ *Teste de reflexo*
${activePrefix}game-reflexo

🧠 *Jogo da memória*
${activePrefix}game-memoria

🌀 *Portal dimensional*
${activePrefix}game-portal

🕵️ *Infiltrado*
${activePrefix}game-infiltrado

🎯 *Duelo de lógica*
${activePrefix}game-duelo

━━━━━━━━━━━━━━━━━━

🏆 *Ranking:* ${buildCommand("ranking")}
📊 *Partida:* ${buildCommand("status")}
🚪 *Sair:* ${buildCommand("sair")}

╰━━━━━━━━━━━━━━━━━━╯

_Powered by BOT・AETHAELメ_`;

      return await sendReply(message);
    }

    // ==========================================
    // RANKING
    // ==========================================

    if (actionName === "ranking") {
      const ranking = [...(scores.get(groupId) || [])]
        .sort((first, second) => second[1] - first[1])
        .slice(0, 10);

      const rankingText = ranking
        .map(
          ([id, victories], index) =>
            `${index + 1}º ${tag(id)} — ${victories} vitória(s)`
        )
        .join("\n");

      return sendGameMessage(
        `
╭━━━「 RANKING AETHAEL 」━━━╮

🏆 *MELHORES JOGADORES*

${rankingText || "Nenhuma vitória registrada."}

╰━━━━━━━━━━━━━━━━━━╯`,
        [],
        ranking.map(([id]) => id)
      );
    }

    // ==========================================
    // CRIAÇÃO DA PARTIDA
    // ==========================================

    if (actionName === "criar") {
      if (session) {
        return sendReply(
          "Já existe uma partida ativa neste grupo."
        );
      }

      if (!Object.hasOwn(modes, actionValue)) {
        return sendReply(
          `Modalidade inválida. Utilize ${buildCommand("menu")}.`
        );
      }

      session = {
        id: randomUUID().slice(0, 8),
        mode: actionValue,
        owner: userId,
        players: new Set([userId]),
        phase: "lobby",
      };

      sessions.set(groupId, session);

      resetIdleTimer();

      const message = `
╭━━━「 NOVA PARTIDA 」━━━╮

🎮 *Jogo:* ${modes[actionValue]}
👑 *Criador:* ${tag(userId)}
👥 *Jogadores:* 1/20
📡 *Status:* Aguardando participantes

Entre na sala para participar!

╰━━━━━━━━━━━━━━━━━━╯`;

      return sendGamePanel(
        message,
        [
          ["🎮 Entrar", `entrar ${session.id}`],
          ["🚀 Iniciar", `iniciar ${session.id}`],
          ["❌ Cancelar", `cancelar ${session.id}`],
        ],
        [userId]
      );
    }

    // Verifica se existe uma partida.
    if (!session) {
      return sendReply(
        `Nenhuma partida ativa. Utilize ${buildCommand("menu")}.`
      );
    }

    // ==========================================
    // STATUS DA PARTIDA
    // ==========================================

    if (actionName === "status") {
      return sendGamePanel(
        `
╭━━━「 STATUS DA PARTIDA 」━━━╮

🎮 *Jogo:* ${modes[session.mode]}
📡 *Status:* ${session.phase}
👥 *Participantes:* ${session.players.size}/20

╰━━━━━━━━━━━━━━━━━━╯`,
        session.phase === "lobby"
          ? [
              ["🎮 Entrar", `entrar ${session.id}`],
              ["🚀 Iniciar", `iniciar ${session.id}`],
            ]
          : []
      );
    }

    // ==========================================
    // SAIR DA PARTIDA
    // ==========================================

    if (actionName === "sair") {
      if (!session.players.has(userId)) {
        return sendReply(
          "Você não está participando da partida."
        );
      }

      if (session.phase !== "lobby") {
        clearSession();

        return sendGameMessage(
          "🚪 Partida encerrada por saída de participante."
        );
      }

      session.players.delete(userId);

      if (userId === session.owner) {
        clearSession();
      }

      return sendReply(
        "Você saiu da partida."
      );
    }

    // Impede ações de partidas antigas.
    if (actionValue !== session.id) {
      return sendReply(
        `Ação antiga ou inválida. Utilize ${buildCommand("status")}.`
      );
    }

    // ==========================================
    // CANCELAR PARTIDA
    // ==========================================

    if (actionName === "cancelar") {
      if (userId !== session.owner) {
        return sendReply(
          "Somente o criador pode cancelar a partida."
        );
      }

      clearSession();

      return sendGameMessage(
        "❌ A partida foi cancelada."
      );
    }

    // ==========================================
    // ENTRAR NA PARTIDA
    // ==========================================

    if (actionName === "entrar") {
      if (session.phase !== "lobby") {
        return sendReply(
          "Esta partida já foi iniciada."
        );
      }

      if (session.players.size >= 20) {
        return sendReply(
          "A sala está cheia."
        );
      }

      session.players.add(userId);

      return sendGameMessage(
        `🎮 ${tag(userId)} entrou na partida!\n\n👥 Jogadores: ${session.players.size}/20`,
        [],
        [userId]
      );
    }

    // ==========================================
    // INICIAR PARTIDA
    // ==========================================

    if (actionName === "iniciar") {
      if (
        userId !== session.owner ||
        session.phase !== "lobby"
      ) {
        return sendReply(
          "Apenas o criador pode iniciar uma sala aberta."
        );
      }

      const minimumPlayers = [
        "bomba",
        "duelo",
        "reflexo",
      ].includes(session.mode)
        ? 2
        : session.mode === "infiltrado"
          ? 3
          : 1;

      if (session.players.size < minimumPlayers) {
        return sendReply(
          `São necessários pelo menos ${minimumPlayers} jogadores.`
        );
      }

      session.phase = "ativo";

      resetIdleTimer();

      switch (session.mode) {
        // ======================================
        // BOSS MUNDIAL
        // ======================================

        case "boss": {
          session.max = 1800 * session.players.size;
          session.hp = session.max;

          session.energy = new Map(
            [...session.players].map((id) => [id, 100])
          );

          session.last = new Map();

          return sendBossBoard();
        }

        // ======================================
        // BOMBA-RELÓGIO
        // ======================================

        case "bomba": {
          session.holder = pick(
            [...session.players]
          );

          scheduleEvent(
            randomInt(18000, 35001),
            () =>
              finishGame(
                [...session.players].filter(
                  (id) => id !== session.holder
                ),
                `💥 *A BOMBA EXPLODIU!*\n\n${tag(session.holder)} perdeu a partida.`
              )
          );

          return sendGamePanel(
            `
💣 *BOMBA-RELÓGIO*

${tag(session.holder)} está com a bomba!

Passe para outro jogador antes que ela exploda!`,
            [
              ["💣 Passar bomba", action("passar")],
            ],
            [session.holder]
          );
        }

        // ======================================
        // COFRE SECRETO
        // ======================================

        case "cofre": {
          session.secret = String(
            randomInt(100, 1000)
          );

          session.attempts = 12;

          return sendGameMessage(`
╭━━━「 COFRE SECRETO 」━━━╮

🔐 Um código de três dígitos foi gerado.

🎯 *Tentativas:* 12

Descubra a combinação utilizando as pistas.

📝 *Exemplo:*
${buildCommand(action("palpite"))} 123

╰━━━━━━━━━━━━━━━━━━╯`);
        }

        // ======================================
        // TESTE DE REFLEXO
        // ======================================

        case "reflexo": {
          session.phase = "espera";

          scheduleEvent(
            randomInt(3000, 10001),
            () => {
              session.phase = "ativo";

              scheduleEvent(
                15000,
                () =>
                  finishGame(
                    [],
                    "⏳ Tempo esgotado."
                  )
              );

              return sendGamePanel(
                "🟢 *AGORA!*\n\nResponda o mais rápido possível!",
                [
                  ["⚡ Responder", action("agora")],
                ]
              );
            }
          );

          return sendGamePanel(
            "🔴 *AGUARDE O SINAL!*\n\nNão responda antes da hora.",
            [
              ["⚡ Responder", action("agora")],
            ]
          );
        }

        // ======================================
        // JOGO DA MEMÓRIA
        // ======================================

        case "memoria": {
          session.sequence = Array.from(
            { length: 6 },
            () => randomInt(1, 10)
          ).join("");

          session.phase = "espera";

          scheduleEvent(5000, () => {
            session.phase = "ativo";

            scheduleEvent(
              30000,
              () =>
                finishGame(
                  [],
                  "⏳ Tempo esgotado."
                )
            );

            return sendGameMessage(
              `🧠 *QUAL ERA A SEQUÊNCIA?*\n\n${buildCommand(action("resposta"))} SEQUENCIA`
            );
          });

          return sendGameMessage(`
🧠 *DESAFIO DA MEMÓRIA*

Memorize a sequência:

*${session.sequence}*

Você tem cinco segundos.

_Não vale consultar a mensagem anterior!_`);
        }

        // ======================================
        // PORTAL DIMENSIONAL
        // ======================================

        case "portal": {
          session.round = 1;
          session.hp = 100;
          session.turn = session.owner;

          return sendGamePanel(
            `
🌀 *PORTAL DIMENSIONAL*

🚪 Portal: 1/5
❤️ Vida coletiva: 100
👤 Vez de: ${tag(session.turn)}

Escolha um dos três caminhos.`,
            [
              ["⬅️ Esquerda", action("esquerda")],
              ["⬆️ Centro", action("centro")],
              ["➡️ Direita", action("direita")],
            ],
            [session.turn]
          );
        }

        // ======================================
        // DUELO DE LÓGICA
        // ======================================

        case "duelo": {
          session.round = 1;
          session.points = new Map();
          session.deck = [...questions];

          for (
            let index = session.deck.length - 1;
            index > 0;
            index--
          ) {
            const randomIndex = randomInt(
              index + 1
            );

            [
              session.deck[index],
              session.deck[randomIndex],
            ] = [
              session.deck[randomIndex],
              session.deck[index],
            ];
          }

          return nextDuel();
        }

        // ======================================
        // INFILTRADO
        // ======================================

        case "infiltrado": {
          session.spy = pick(
            [...session.players]
          );

          session.word = pick([
            "Praia",
            "Cinema",
            "Pizza",
            "Castelo",
            "Aeroporto",
            "Floresta",
          ]);

          session.phase = "distribuindo";

          try {
            for (const id of session.players) {
              await socket.sendMessage(id, {
                text:
                  id === session.spy
                    ? "🕵️ Você é o infiltrado! Disfarce e descubra a palavra secreta."
                    : `🔐 Sua palavra secreta é: *${session.word}*\n\nNão revele diretamente a palavra.`,
              });
            }
          } catch (error) {
            errorLog(
              `Erro ao distribuir papéis: ${error.message}`
            );

            clearSession();

            return sendGameMessage(
              "Não foi possível enviar todos os papéis no privado. Partida cancelada."
            );
          }

          session.phase = "ativo";
          session.votes = new Map();

          resetIdleTimer();

          const players = [...session.players]
            .map(
              (id, index) =>
                `${index + 1}. ${tag(id)}`
            )
            .join("\n");

          return sendGameMessage(
            `
╭━━━「 O INFILTRADO 」━━━╮

🕵️ Os papéis foram enviados no privado.

Um dos participantes não conhece a palavra secreta.

Conversem, deem pistas e descubram o infiltrado!

👥 *Suspeitos:*

${players}

🗳️ *Para votar:*
${buildCommand(action("votar"))} NÚMERO

╰━━━━━━━━━━━━━━━━━━╯`,
            [],
            [...session.players]
          );
        }
      }
    }

    // ==========================================
    // VALIDAÇÃO DAS AÇÕES
    // ==========================================

    if (
      actionName !== "jogar" ||
      !session.players.has(userId)
    ) {
      return sendReply(
        "Entre na partida para poder jogar."
      );
    }

    const playerAction = String(
      args[2] || ""
    ).toLowerCase();

    const answerValue = String(
      args[3] || ""
    ).toLowerCase();

    if (session.phase === "espera") {
      if (
        session.mode === "reflexo" &&
        playerAction === "agora"
      ) {
        session.early ??= new Set();

        session.early.add(userId);

        return sendReply(
          "🔴 Você queimou a largada!"
        );
      }

      return sendReply(
        "⏳ Aguarde."
      );
    }

    if (session.phase !== "ativo") {
      return sendReply(
        "Aguarde o início da partida."
      );
    }

    // ==========================================
    // PROCESSAMENTO DAS JOGADAS
    // ==========================================

    switch (session.mode) {
      // ========================================
      // AÇÕES DO BOSS
      // ========================================

      case "boss": {
        if (
          !["atacar", "especial", "defender"].includes(
            playerAction
          )
        ) {
          break;
        }

        const energy = session.energy.get(userId);

        const cost =
          playerAction === "especial" ? 35 : 10;

        if (
          playerAction !== "defender" &&
          energy < cost
        ) {
          return sendReply(
            "⚠️ Energia insuficiente."
          );
        }

        if (
          Date.now() -
            (session.last.get(userId) || 0) <
          1500
        ) {
          return sendReply(
            "⏳ Aguarde 1,5 segundo."
          );
        }

        session.last.set(
          userId,
          Date.now()
        );

        if (playerAction === "defender") {
          session.energy.set(
            userId,
            Math.min(100, energy + 30)
          );
        } else {
          const damage =
            playerAction === "especial"
              ? randomInt(350, 551)
              : randomInt(100, 201);

          session.energy.set(
            userId,
            energy - cost
          );

          session.hp = Math.max(
            0,
            session.hp - damage
          );
        }

        if (session.hp === 0) {
          return finishGame(
            [...session.players],
            "⚔️ *MALAKAR FOI DERROTADO!*\n\nTodos os participantes venceram!"
          );
        }

        resetIdleTimer();

        return sendBossBoard();
      }

      // ========================================
      // AÇÕES DA BOMBA
      // ========================================

      case "bomba": {
        if (
          playerAction === "passar" &&
          userId === session.holder
        ) {
          session.holder = pick(
            [...session.players].filter(
              (id) => id !== userId
            )
          );

          return sendGamePanel(
            `💣 A bomba agora está com ${tag(session.holder)}!\n\nPasse rapidamente!`,
            [
              ["💣 Passar bomba", action("passar")],
            ],
            [session.holder]
          );
        }

        break;
      }

      // ========================================
      // AÇÕES DO COFRE
      // ========================================

      case "cofre": {
        if (
          playerAction === "palpite" &&
          /^\d{3}$/.test(answerValue)
        ) {
          if (answerValue === session.secret) {
            return finishGame(
              [userId],
              "🔓 *COFRE ABERTO!*\n\nA combinação foi descoberta."
            );
          }

          session.attempts--;

          if (session.attempts === 0) {
            return finishGame(
              [],
              `🔒 Tentativas esgotadas!\n\nO código era: ${session.secret}.`
            );
          }

          const exact = [...answerValue].filter(
            (digit, index) =>
              digit === session.secret[index]
          ).length;

          const common = [
            ...new Set(answerValue),
          ].reduce(
            (total, digit) =>
              total +
              Math.min(
                answerValue.split(digit).length - 1,
                session.secret.split(digit).length - 1
              ),
            0
          );

          resetIdleTimer();

          return sendGameMessage(`
🔐 *ANÁLISE DO PALPITE*

🎯 Posição correta: ${exact}
🔄 Posição incorreta: ${common - exact}
❤️ Tentativas restantes: ${session.attempts}`);
        }

        break;
      }

      // ========================================
      // AÇÕES DO REFLEXO
      // ========================================

      case "reflexo": {
        if (
          playerAction === "agora" &&
          !session.early?.has(userId)
        ) {
          return finishGame(
            [userId],
            "⚡ *REFLEXO PERFEITO!*\n\nTemos um vencedor!"
          );
        }

        break;
      }

      // ========================================
      // AÇÕES DA MEMÓRIA
      // ========================================

      case "memoria": {
        if (
          playerAction === "resposta" &&
          answerValue === session.sequence
        ) {
          return finishGame(
            [userId],
            "🧠 *MEMÓRIA PERFEITA!*\n\nA sequência foi descoberta."
          );
        }

        break;
      }

      // ========================================
      // AÇÕES DO PORTAL
      // ========================================

      case "portal": {
        if (
          userId === session.turn &&
          ["esquerda", "centro", "direita"].includes(
            playerAction
          )
        ) {
          const variation = pick([
            -35,
            -20,
            0,
            15,
            25,
          ]);

          session.hp = Math.min(
            100,
            session.hp + variation
          );

          if (session.hp <= 0) {
            return finishGame(
              [],
              "☠️ O grupo perdeu toda a vida."
            );
          }

          if (session.round++ === 5) {
            return finishGame(
              [...session.players],
              "🌀 Todos escaparam dos portais!"
            );
          }

          const players = [...session.players];

          session.turn =
            players[
              (players.indexOf(userId) + 1) %
                players.length
            ];

          resetIdleTimer();

          return sendGamePanel(
            `
🌀 *PORTAL DIMENSIONAL*

✨ Evento: ${variation >= 0 ? "+" : ""}${variation} de vida
🚪 Portal: ${session.round}/5
❤️ Vida coletiva: ${session.hp}
👤 Vez de: ${tag(session.turn)}

Escolha seu próximo caminho.`,
            [
              ["⬅️ Esquerda", action("esquerda")],
              ["⬆️ Centro", action("centro")],
              ["➡️ Direita", action("direita")],
            ],
            [session.turn]
          );
        }

        break;
      }

      // ========================================
      // AÇÕES DO DUELO
      // ========================================

      case "duelo": {
        if (
          playerAction === "resposta" &&
          answerValue === session.q[1]
        ) {
          session.points.set(
            userId,
            (session.points.get(userId) || 0) + 1
          );

          if (session.round++ === 5) {
            const highestScore = Math.max(
              ...session.points.values()
            );

            const winners = [...session.points]
              .filter(
                ([id, points]) =>
                  points === highestScore
              )
              .map(([id]) => id);

            return finishGame(
              winners,
              `🎯 *DUELO FINALIZADO!*\n\nMaior pontuação: ${highestScore}`
            );
          }

          resetIdleTimer();

          return nextDuel();
        }

        break;
      }

      // ========================================
      // AÇÕES DO INFILTRADO
      // ========================================

      case "infiltrado": {
        if (playerAction === "votar") {
          const target = [...session.players][
            Number(answerValue) - 1
          ];

          if (
            !target ||
            session.votes.has(userId)
          ) {
            break;
          }

          session.votes.set(
            userId,
            target
          );

          if (
            session.votes.size ===
            session.players.size
          ) {
            const voteCount = new Map();

            for (const id of session.votes.values()) {
              voteCount.set(
                id,
                (voteCount.get(id) || 0) + 1
              );
            }

            const highestVotes = Math.max(
              ...voteCount.values()
            );

            const mostVoted = [...voteCount].filter(
              ([id, votes]) => votes === highestVotes
            );

            const spyDiscovered =
              mostVoted.length === 1 &&
              mostVoted[0][0] === session.spy;

            const winners = spyDiscovered
              ? [...session.players].filter(
                  (id) => id !== session.spy
                )
              : [session.spy];

            return finishGame(
              winners,
              `
╭━━━「 RESULTADO FINAL 」━━━╮

${spyDiscovered ? "🎯 O infiltrado foi descoberto!" : "🕵️ O infiltrado venceu!"}

👤 Infiltrado: ${tag(session.spy)}
🔐 Palavra secreta: ${session.word}

╰━━━━━━━━━━━━━━━━━━╯`
            );
          }

          return sendReply(
            `🗳️ Voto registrado!\n\n${session.votes.size}/${session.players.size} participantes votaram.`
          );
        }

        break;
      }
    }

    return sendReply(
      "Ação inválida, resposta incorreta ou fora da sua vez."
    );
  },
};
