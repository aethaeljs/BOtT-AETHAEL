
/**
 * Este script é responsável por carregar
 * e otimizar os eventos do socket do WhatsApp.
 *
 * AETHAEL・PERFORMANCE SYSTEM
 *
 * Funcionalidades:
 * - Filtro de mensagens antigas.
 * - Proteção contra mensagens duplicadas.
 * - Proteção contra listeners duplicados.
 * - Limpeza automática de cache.
 * - Processamento de eventos recentes.
 * - Tratamento seguro de erros.
 * - Otimização após reconexões.
 *
 * @author BOT・AETHAELメ
 */

import { onCall } from "./middlewares/onCall.js";
import { onMessagesUpsert } from "./middlewares/onMesssagesUpsert.js";
import { badMacHandler } from "./utils/badMacHandler.js";
import { errorLog } from "./utils/logger.js";

/**
 * Configurações de desempenho.
 */
const PERFORMANCE = Object.freeze({
  MAX_MESSAGE_AGE: 60,
  MAX_FUTURE_TOLERANCE: 10,
  CACHE_TTL: 300_000,
  CACHE_CLEANUP_INTERVAL: 60_000,
  MAX_CACHE_SIZE: 20_000,
  DEBUG: false,
});

/**
 * Controle de sockets e mensagens processadas.
 */
const loadedSockets = new WeakSet();
const processedMessages = new Map();

let globalHandlersRegistered = false;
let lastCacheCleanup = 0;

/**
 * Remove mensagens expiradas do cache.
 */
function cleanupCache(now = Date.now()) {
  for (const [key, timestamp] of processedMessages) {
    if (now - timestamp >= PERFORMANCE.CACHE_TTL) {
      processedMessages.delete(key);
    }
  }

  while (processedMessages.size > PERFORMANCE.MAX_CACHE_SIZE) {
    const oldestKey = processedMessages.keys().next().value;
    processedMessages.delete(oldestKey);
  }

  lastCacheCleanup = now;
}

/**
 * Converte timestamps do Baileys.
 */
function getMessageTimestamp(message) {
  const timestamp = message?.messageTimestamp;

  if (timestamp == null) {
    return 0;
  }

  let value;

  if (typeof timestamp.toNumber === "function") {
    value = timestamp.toNumber();
  } else {
    value = Number(timestamp);
  }

  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }

  // Compatibilidade com timestamps em milissegundos.
  if (value > 1e12) {
    value = Math.floor(value / 1000);
  }

  return value;
}

/**
 * Gera uma identificação única para cada mensagem.
 */
function getMessageKey(message) {
  const key = message?.key;

  if (!key?.id || !key?.remoteJid) {
    return null;
  }

  return [
    key.remoteJid,
    key.id,
    key.fromMe ? "1" : "0",
  ].join(":");
}

/**
 * Verifica se uma mensagem deve ser processada.
 */
function shouldProcessMessage(message, now) {
  if (!message?.message || !message?.key) {
    return false;
  }

  const remoteJid = message.key.remoteJid;

  // Ignora atualizações de status.
  if (!remoteJid || remoteJid === "status@broadcast") {
    return false;
  }

  const timestamp = getMessageTimestamp(message);

  if (!timestamp) {
    return false;
  }

  const age = Math.floor(now / 1000) - timestamp;

  // Ignora mensagens antigas acumuladas.
  if (age > PERFORMANCE.MAX_MESSAGE_AGE) {
    return false;
  }

  // Ignora timestamps futuros inconsistentes.
  if (age < -PERFORMANCE.MAX_FUTURE_TOLERANCE) {
    return false;
  }

  const messageKey = getMessageKey(message);

  if (!messageKey) {
    return false;
  }

  const previousTimestamp = processedMessages.get(messageKey);

  // Impede processamento duplicado.
  if (
    previousTimestamp !== undefined &&
    now - previousTimestamp < PERFORMANCE.CACHE_TTL
  ) {
    return false;
  }

  processedMessages.set(messageKey, now);

  return true;
}

/**
 * Tratamento seguro dos eventos.
 */
async function safeEventHandler(callback, data, eventName) {
  try {
    await callback(data);
  } catch (error) {
    if (badMacHandler.handleError(error, eventName)) {
      return;
    }

    errorLog(
      `Erro ao processar evento ${eventName}: ${
        error?.message || String(error)
      }`
    );

    if (error?.stack) {
      errorLog(`Stack trace: ${error.stack}`);
    }
  }
}

/**
 * Registra os tratamentos globais apenas uma vez.
 *
 * Evita acumular listeners a cada reconexão.
 */
function registerGlobalHandlers() {
  if (globalHandlersRegistered) {
    return;
  }

  globalHandlersRegistered = true;

  process.on("uncaughtException", (error) => {
    if (badMacHandler.handleError(error, "uncaughtException")) {
      return;
    }

    errorLog(
      `Erro não capturado: ${error?.message || String(error)}`
    );
  });

  process.on("unhandledRejection", (reason) => {
    if (badMacHandler.handleError(reason, "unhandledRejection")) {
      return;
    }

    errorLog(
      `Promessa rejeitada não tratada: ${
        reason?.message || String(reason)
      }`
    );
  });
}

/**
 * Carrega os eventos do socket.
 */
export function load(socket) {
  if (!socket?.ev) {
    errorLog("Socket inválido ao carregar os eventos.");
    return;
  }

  // Impede carregar os eventos duas vezes no mesmo socket.
  if (loadedSockets.has(socket)) {
    return;
  }

  loadedSockets.add(socket);

  registerGlobalHandlers();

  /**
   * Processamento otimizado de mensagens.
   */
  socket.ev.on("messages.upsert", async (data) => {
    // Ignora sincronizações de mensagens antigas.
    if (data?.type !== "notify") {
      return;
    }

    if (!Array.isArray(data.messages) || !data.messages.length) {
      return;
    }

    const now = Date.now();

    // Limpeza periódica sem criar timers duplicados.
    if (
      now - lastCacheCleanup >= PERFORMANCE.CACHE_CLEANUP_INTERVAL ||
      processedMessages.size >= PERFORMANCE.MAX_CACHE_SIZE
    ) {
      cleanupCache(now);
    }

    // Filtra mensagens antes de chamar o middleware.
    const messages = data.messages.filter((message) =>
      shouldProcessMessage(message, now)
    );

    if (processedMessages.size > PERFORMANCE.MAX_CACHE_SIZE) {
      cleanupCache(now);
    }

    if (PERFORMANCE.DEBUG) {
      const ignored = data.messages.length - messages.length;

      console.log(
        `[PERFORMANCE] Recebidas: ${data.messages.length} | ` +
        `Aceitas: ${messages.length} | ` +
        `Ignoradas: ${ignored} | ` +
        `Cache: ${processedMessages.size}`
      );
    }

    if (!messages.length) {
      return;
    }

    const startProcess = Date.now();

    await safeEventHandler(
      () =>
        onMessagesUpsert({
          socket,
          messages,
          startProcess,
        }),
      { ...data, messages },
      "messages.upsert"
    );
  });

  /**
   * Processamento de chamadas.
   */
  socket.ev.process((events) => {
    if (events?.call?.length) {
      safeEventHandler(
        () =>
          onCall({
            socket,
            calls: events.call,
          }),
        events.call,
        "call"
      );
    }
  });

  console.log(
    "[PERFORMANCE] BOT・AETHAELメ — Loader otimizado."
  );
}
