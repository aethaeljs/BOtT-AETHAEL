
/**
 * Funções úteis para trabalhar
 * com dados.
 *
 * @author BOT・AETHAELメ
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  OWNER_LID,
  PREFIX,
  SPIDER_API_TOKEN,
  STICKER_UNLIMITED_LIDS,
} from "../config.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const databasePath = path.resolve(__dirname, "..", "..", "database");

const AFK_GROUPS_FILE = "afk-groups";
const ANTI_LINK_GROUPS_FILE = "anti-link-groups";
const AUTO_RESPONDER_FILE = "auto-responder";
const AUTO_RESPONDER_GROUPS_FILE = "auto-responder-groups";
const AUTO_STICKER_GROUPS_FILE = "auto-sticker-groups";
const CONFIG_FILE = "config";
const EXIT_GROUPS_FILE = "exit-groups";
const GROUP_RESTRICTIONS_FILE = "group-restrictions";
const INACTIVE_GROUPS_FILE = "inactive-groups";
const MUTE_FILE = "muted";
const ONLY_ADMINS_FILE = "only-admins";
const PREFIX_GROUPS_FILE = "prefix-groups";
const RESTRICTED_MESSAGES_FILE = "restricted-messages";
const WELCOME_GROUPS_FILE = "welcome-groups";

function createIfNotExists(fullPath, formatIfNotExists = []) {
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, JSON.stringify(formatIfNotExists));
  }
}

function readJSON(jsonFile, formatIfNotExists = []) {
  const fullPath = path.resolve(databasePath, `${jsonFile}.json`);

  createIfNotExists(fullPath, formatIfNotExists);

  return JSON.parse(fs.readFileSync(fullPath, "utf8"));
}

function writeJSON(jsonFile, data, formatIfNotExists = []) {
  const fullPath = path.resolve(databasePath, `${jsonFile}.json`);

  createIfNotExists(fullPath, formatIfNotExists);

  fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), "utf8");
}

export function setAfkMember(groupId, memberId, reason) {
  const afkGroups = readJSON(AFK_GROUPS_FILE, {});

  if (!afkGroups[groupId]) {
    afkGroups[groupId] = {};
  }

  afkGroups[groupId][memberId] = reason.trim();

  writeJSON(AFK_GROUPS_FILE, afkGroups, {});
}

export function getAfkReason(groupId, memberId) {
  const afkGroups = readJSON(AFK_GROUPS_FILE, {});

  return afkGroups[groupId]?.[memberId] || null;
}

export function listAfkMembers(groupId) {
  const afkGroups = readJSON(AFK_GROUPS_FILE, {});

  return { ...(afkGroups[groupId] || {}) };
}

export function removeAfkMember(groupId, memberId) {
  const afkGroups = readJSON(AFK_GROUPS_FILE, {});

  if (!afkGroups[groupId]?.[memberId]) {
    return false;
  }

  delete afkGroups[groupId][memberId];

  if (!Object.keys(afkGroups[groupId]).length) {
    delete afkGroups[groupId];
  }

  writeJSON(AFK_GROUPS_FILE, afkGroups, {});

  return true;
}

export function activateExitGroup(groupId) {
  const filename = EXIT_GROUPS_FILE;
  const exitGroups = readJSON(filename);

  if (!exitGroups.includes(groupId)) {
    exitGroups.push(groupId);
  }

  writeJSON(filename, exitGroups);
}

export function deactivateExitGroup(groupId) {
  const filename = EXIT_GROUPS_FILE;
  const exitGroups = readJSON(filename);
  const index = exitGroups.indexOf(groupId);

  if (index === -1) {
    return;
  }

  exitGroups.splice(index, 1);
  writeJSON(filename, exitGroups);
}

export function isActiveExitGroup(groupId) {
  const filename = EXIT_GROUPS_FILE;
  const exitGroups = readJSON(filename);

  return exitGroups.includes(groupId);
}

export function activateWelcomeGroup(groupId) {
  const filename = WELCOME_GROUPS_FILE;
  const welcomeGroups = readJSON(filename);

  if (!welcomeGroups.includes(groupId)) {
    welcomeGroups.push(groupId);
  }

  writeJSON(filename, welcomeGroups);
}

export function deactivateWelcomeGroup(groupId) {
  const filename = WELCOME_GROUPS_FILE;
  const welcomeGroups = readJSON(filename);
  const index = welcomeGroups.indexOf(groupId);

  if (index === -1) {
    return;
  }

  welcomeGroups.splice(index, 1);
  writeJSON(filename, welcomeGroups);
}

export function isActiveWelcomeGroup(groupId) {
  const filename = WELCOME_GROUPS_FILE;
  const welcomeGroups = readJSON(filename);

  return welcomeGroups.includes(groupId);
}

export function activateGroup(groupId) {
  const filename = INACTIVE_GROUPS_FILE;
  const inactiveGroups = readJSON(filename);
  const index = inactiveGroups.indexOf(groupId);

  if (index === -1) {
    return;
  }

  inactiveGroups.splice(index, 1);
  writeJSON(filename, inactiveGroups);
}

export function deactivateGroup(groupId) {
  const filename = INACTIVE_GROUPS_FILE;
  const inactiveGroups = readJSON(filename);

  if (!inactiveGroups.includes(groupId)) {
    inactiveGroups.push(groupId);
  }

  writeJSON(filename, inactiveGroups);
}

export function isActiveGroup(groupId) {
  const filename = INACTIVE_GROUPS_FILE;
  const inactiveGroups = readJSON(filename);

  return !inactiveGroups.includes(groupId);
}

export function getAutoResponderResponse(match) {
  const filename = AUTO_RESPONDER_FILE;
  const responses = readJSON(filename);
  const matchUpperCase = match.toLocaleUpperCase();

  const data = responses.find(
    (response) => response.match.toLocaleUpperCase() === matchUpperCase,
  );

  if (!data) {
    return null;
  }

  return data.answer;
}

export function activateAutoResponderGroup(groupId) {
  const filename = AUTO_RESPONDER_GROUPS_FILE;
  const autoResponderGroups = readJSON(filename);

  if (!autoResponderGroups.includes(groupId)) {
    autoResponderGroups.push(groupId);
  }

  writeJSON(filename, autoResponderGroups);
}

export function deactivateAutoResponderGroup(groupId) {
  const filename = AUTO_RESPONDER_GROUPS_FILE;
  const autoResponderGroups = readJSON(filename);
  const index = autoResponderGroups.indexOf(groupId);

  if (index === -1) {
    return;
  }

  autoResponderGroups.splice(index, 1);
  writeJSON(filename, autoResponderGroups);
}

export function isActiveAutoResponderGroup(groupId) {
  const filename = AUTO_RESPONDER_GROUPS_FILE;
  const autoResponderGroups = readJSON(filename);

  return autoResponderGroups.includes(groupId);
}

export function activateAntiLinkGroup(groupId) {
  const filename = ANTI_LINK_GROUPS_FILE;
  const antiLinkGroups = readJSON(filename);

  if (!antiLinkGroups.includes(groupId)) {
    antiLinkGroups.push(groupId);
  }

  writeJSON(filename, antiLinkGroups);
}

export function deactivateAntiLinkGroup(groupId) {
  const filename = ANTI_LINK_GROUPS_FILE;
  const antiLinkGroups = readJSON(filename);
  const index = antiLinkGroups.indexOf(groupId);

  if (index === -1) {
    return;
  }

  antiLinkGroups.splice(index, 1);
  writeJSON(filename, antiLinkGroups);
}

export function isActiveAntiLinkGroup(groupId) {
  const filename = ANTI_LINK_GROUPS_FILE;
  const antiLinkGroups = readJSON(filename);

  return antiLinkGroups.includes(groupId);
}

export function activateAutoStickerGroup(groupId) {
  const filename = AUTO_STICKER_GROUPS_FILE;
  const autoStickerGroups = readJSON(filename);

  if (!autoStickerGroups.includes(groupId)) {
    autoStickerGroups.push(groupId);
  }

  writeJSON(filename, autoStickerGroups);
}

export function deactivateAutoStickerGroup(groupId) {
  const filename = AUTO_STICKER_GROUPS_FILE;
  const autoStickerGroups = readJSON(filename);
  const index = autoStickerGroups.indexOf(groupId);

  if (index === -1) {
    return;
  }

  autoStickerGroups.splice(index, 1);
  writeJSON(filename, autoStickerGroups);
}

export function isActiveAutoStickerGroup(groupId) {
  const filename = AUTO_STICKER_GROUPS_FILE;
  const autoStickerGroups = readJSON(filename);

  return autoStickerGroups.includes(groupId);
}

export function muteMember(groupId, memberId) {
  const filename = MUTE_FILE;
  const mutedMembers = readJSON(filename, {});

  if (!mutedMembers[groupId]) {
    mutedMembers[groupId] = [];
  }

  if (!mutedMembers[groupId]?.includes(memberId)) {
    mutedMembers[groupId].push(memberId);
  }

  writeJSON(filename, mutedMembers);
}

export function unmuteMember(groupId, memberId) {
  const filename = MUTE_FILE;
  const mutedMembers = readJSON(filename, {});

  if (!mutedMembers[groupId]) {
    return;
  }

  const index = mutedMembers[groupId].indexOf(memberId);

  if (index !== -1) {
    mutedMembers[groupId].splice(index, 1);
  }

  writeJSON(filename, mutedMembers);
}

export function checkIfMemberIsMuted(groupId, memberId) {
  const filename = MUTE_FILE;
  const mutedMembers = readJSON(filename, {});

  if (!mutedMembers[groupId]) {
    return false;
  }

  return mutedMembers[groupId]?.includes(memberId);
}

export function activateOnlyAdmins(groupId) {
  const filename = ONLY_ADMINS_FILE;
  const onlyAdminsGroups = readJSON(filename, []);

  if (!onlyAdminsGroups.includes(groupId)) {
    onlyAdminsGroups.push(groupId);
  }

  writeJSON(filename, onlyAdminsGroups);
}

export function deactivateOnlyAdmins(groupId) {
  const filename = ONLY_ADMINS_FILE;
  const onlyAdminsGroups = readJSON(filename, []);
  const index = onlyAdminsGroups.indexOf(groupId);

  if (index === -1) {
    return;
  }

  onlyAdminsGroups.splice(index, 1);
  writeJSON(filename, onlyAdminsGroups);
}

export function isActiveOnlyAdmins(groupId) {
  const filename = ONLY_ADMINS_FILE;
  const onlyAdminsGroups = readJSON(filename, []);

  return onlyAdminsGroups.includes(groupId);
}

export function readGroupRestrictions() {
  return readJSON(GROUP_RESTRICTIONS_FILE, {});
}

export function saveGroupRestrictions(restrictions) {
  writeJSON(GROUP_RESTRICTIONS_FILE, restrictions, {});
}

export function isActiveGroupRestriction(groupId, restriction) {
  const restrictions = readGroupRestrictions();

  if (!restrictions[groupId]) {
    return false;
  }

  return restrictions[groupId][restriction] === true;
}

export function updateIsActiveGroupRestriction(groupId, restriction, isActive) {
  const restrictions = readGroupRestrictions();

  if (!restrictions[groupId]) {
    restrictions[groupId] = {};
  }

  restrictions[groupId][restriction] = isActive;

  saveGroupRestrictions(restrictions);
}

export function readRestrictedMessageTypes() {
  return readJSON(RESTRICTED_MESSAGES_FILE, {
    sticker: "stickerMessage",
    video: "videoMessage",
    image: "imageMessage",
    audio: "audioMessage",
    product: "productMessage",
    document: "documentMessage",
    event: "eventMessage",
  });
}

export function setPrefix(groupJid, prefix) {
  const filename = PREFIX_GROUPS_FILE;
  const prefixGroups = readJSON(filename, {});

  prefixGroups[groupJid] = prefix;

  writeJSON(filename, prefixGroups, {});
}

export function getPrefix(groupJid) {
  const filename = PREFIX_GROUPS_FILE;
  const prefixGroups = readJSON(filename, {});

  return prefixGroups[groupJid] || PREFIX;
}

export function listAutoResponderItems() {
  const filename = AUTO_RESPONDER_FILE;
  const responses = readJSON(filename, []);

  return responses.map((item, index) => ({
    key: index + 1,
    match: item.match,
    answer: item.answer,
  }));
}

export function addAutoResponderItem(match, answer) {
  const filename = AUTO_RESPONDER_FILE;
  const responses = readJSON(filename, []);
  const matchUpperCase = match.toLocaleUpperCase();

  const existingItem = responses.find(
    (response) => response.match.toLocaleUpperCase() === matchUpperCase,
  );

  if (existingItem) {
    return false;
  }

  responses.push({
    match: match.trim(),
    answer: answer.trim(),
  });

  writeJSON(filename, responses, []);

  return true;
}

export function removeAutoResponderItemByKey(key) {
  const filename = AUTO_RESPONDER_FILE;
  const responses = readJSON(filename, []);
  const index = key - 1;

  if (index < 0 || index >= responses.length) {
    return false;
  }

  responses.splice(index, 1);
  writeJSON(filename, responses, []);

  return true;
}

export function setSpiderApiToken(token) {
  const filename = CONFIG_FILE;
  const config = readJSON(filename, {});

  config.spider_api_token = token;

  writeJSON(filename, config, {});
}

export function getSpiderApiToken() {
  const filename = CONFIG_FILE;
  const config = readJSON(filename, {});

  return config.spider_api_token || SPIDER_API_TOKEN;
}

// Dados personalizados isolados por grupo.
const GROUP_MESSAGES_FILE = "group-messages";
const GROUP_RULES_FILE = "group-rules";
const STICKER_QUOTA_FILE = "sticker-usage";
const STICKER_UNLIMITED_FILE = "sticker-unlimited";

function brasiliaDateKey() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
}

export function getGroupCustomMessage(groupId, type, fallback = "") {
  const messages = readJSON(GROUP_MESSAGES_FILE, {});
  return messages[groupId]?.[type] || fallback;
}

export function setGroupCustomMessage(groupId, type, message) {
  const messages = readJSON(GROUP_MESSAGES_FILE, {});

  if (!messages[groupId]) {
    messages[groupId] = {};
  }

  messages[groupId][type] = String(message || "").trim();

  writeJSON(GROUP_MESSAGES_FILE, messages, {});
}

export function getGroupRules(groupId) {
  const rules = readJSON(GROUP_RULES_FILE, {});
  return typeof rules[groupId] === "string" ? rules[groupId] : "";
}

export function setGroupRules(groupId, content) {
  const rules = readJSON(GROUP_RULES_FILE, {});
  rules[groupId] = String(content || "").trim();

  writeJSON(GROUP_RULES_FILE, rules, {});
}

export function deleteGroupRules(groupId) {
  const rules = readJSON(GROUP_RULES_FILE, {});
  delete rules[groupId];

  writeJSON(GROUP_RULES_FILE, rules, {});
}

export function isStickerUnlimited(userId) {
  if (!userId) return false;

  if (userId === OWNER_LID || STICKER_UNLIMITED_LIDS.includes(userId)) {
    return true;
  }

  const unlimited = readJSON(STICKER_UNLIMITED_FILE, []);
  return Array.isArray(unlimited) && unlimited.includes(userId);
}

export function addStickerUnlimited(userId) {
  const allowed = readJSON(STICKER_UNLIMITED_FILE, []);

  if (userId && !allowed.includes(userId)) {
    allowed.push(userId);
  }

  writeJSON(STICKER_UNLIMITED_FILE, allowed, []);
}

export function removeStickerUnlimited(userId) {
  const allowed = readJSON(STICKER_UNLIMITED_FILE, []);

  writeJSON(
    STICKER_UNLIMITED_FILE,
    allowed.filter((id) => id !== userId),
    [],
  );
}

export function getStickerQuota(userId, limit = 10) {
  const usage = readJSON(STICKER_QUOTA_FILE, {});
  const date = brasiliaDateKey();
  const used = usage[date]?.[userId] || 0;

  return { date, used, limit, allowed: used < limit };
}

export function consumeStickerQuota(userId, limit = 10) {
  const usage = readJSON(STICKER_QUOTA_FILE, {});
  const date = brasiliaDateKey();

  if (!usage[date]) {
    usage[date] = {};
  }

  const used = usage[date][userId] || 0;

  if (used >= limit) {
    return { date, used, limit, allowed: false };
  }

  usage[date][userId] = used + 1;

  for (const key of Object.keys(usage)) {
    if (key !== date) {
      delete usage[key];
    }
  }

  writeJSON(STICKER_QUOTA_FILE, usage, {});

  return { date, used: used + 1, limit, allowed: true };
}

export function refundStickerQuota(userId, date = brasiliaDateKey()) {
  const usage = readJSON(STICKER_QUOTA_FILE, {});
  const current = usage[date]?.[userId] || 0;

  if (current > 0) {
    usage[date][userId] = current - 1;
  }

  if (usage[date] && usage[date][userId] <= 0) {
    delete usage[date][userId];
  }

  if (usage[date] && !Object.keys(usage[date]).length) {
    delete usage[date];
  }

  writeJSON(STICKER_QUOTA_FILE, usage, {});
}

// =====================================================
// LISTA NEGRA DE MEMBROS, SEPARADA POR GRUPO
// =====================================================

const GROUP_BANS_FILE = "group-bans";

/**
 * Registra um membro na lista negra de um grupo.
 */
export function banGroupMember(groupId, memberId) {
  if (!groupId || !memberId) {
    return false;
  }

  const bans = readJSON(GROUP_BANS_FILE, {});

  if (!Array.isArray(bans[groupId])) {
    bans[groupId] = [];
  }

  if (!bans[groupId].includes(memberId)) {
    bans[groupId].push(memberId);
    writeJSON(GROUP_BANS_FILE, bans, {});
  }

  return true;
}

/**
 * Remove um membro da lista negra de um grupo.
 */
export function unbanGroupMember(groupId, memberId) {
  if (!groupId || !memberId) {
    return false;
  }

  const bans = readJSON(GROUP_BANS_FILE, {});

  if (!Array.isArray(bans[groupId])) {
    return false;
  }

  const updated = bans[groupId].filter((id) => id !== memberId);

  if (updated.length === bans[groupId].length) {
    return false;
  }

  if (updated.length) {
    bans[groupId] = updated;
  } else {
    delete bans[groupId];
  }

  writeJSON(GROUP_BANS_FILE, bans, {});

  return true;
}

/**
 * Verifica se um membro está banido de determinado grupo.
 */
export function isGroupMemberBanned(groupId, memberId) {
  if (!groupId || !memberId) {
    return false;
  }

  const bans = readJSON(GROUP_BANS_FILE, {});

  return (
    Array.isArray(bans[groupId]) &&
    bans[groupId].includes(memberId)
  );
}

/**
 * Retorna todos os membros banidos de determinado grupo.
 */
export function listGroupBans(groupId) {
  const bans = readJSON(GROUP_BANS_FILE, {});

  return Array.isArray(bans[groupId])
    ? [...bans[groupId]]
    : [];
}

// =====================================================
// CONTROLE DE ACESSO AO BOT E DE CRIAÇÃO DE FIGURINHAS
// =====================================================

const BLOCKED_BOT_USERS_FILE = "blocked-users";
const BLOCKED_STICKER_USERS_FILE = "blocked-stickers";

/**
 * Normaliza números e identificadores do WhatsApp.
 *
 * Aceita:
 * +5581997982462
 * 5581997982462
 * 5581997982462@s.whatsapp.net
 * 5581997982462@c.us
 * 123456789012345@lid
 */
function normalizeBlockedIdentifier(identifier) {
  if (typeof identifier !== "string") {
    return null;
  }

  const value = identifier.trim();

  if (!value) {
    return null;
  }

  // Mantém LIDs no formato original.
  if (/@lid$/i.test(value)) {
    return value;
  }

  // Remove os sufixos de JID numérico.
  const withoutSuffix = value.replace(
    /@(s\.whatsapp\.net|c\.us)$/i,
    "",
  );

  // Aceita números com +, espaços, parênteses, pontos e hífens.
  if (!/^\+?[\d\s().-]+$/.test(withoutSuffix)) {
    return null;
  }

  const number = withoutSuffix.replace(/\D/g, "");

  return number || null;
}

/**
 * Normaliza uma lista de identificadores.
 */
function normalizeBlockedIdentifiers(identifiers) {
  return [
    ...new Set(
      identifiers
        .flat(Infinity)
        .map(normalizeBlockedIdentifier)
        .filter(Boolean),
    ),
  ];
}

/**
 * Lê uma lista negra e garante que o resultado seja um array.
 */
function readBlockedUsers(filename) {
  const data = readJSON(filename, []);

  if (!Array.isArray(data)) {
    return [];
  }

  return normalizeBlockedIdentifiers(data);
}

/**
 * Adiciona um identificador à lista negra.
 */
function addBlockedIdentifier(filename, identifier) {
  const normalized = normalizeBlockedIdentifier(identifier);

  if (!normalized) {
    return false;
  }

  const blockedUsers = readBlockedUsers(filename);

  if (blockedUsers.includes(normalized)) {
    return false;
  }

  blockedUsers.push(normalized);

  writeJSON(filename, blockedUsers, []);

  return true;
}

/**
 * Remove um identificador da lista negra.
 */
function removeBlockedIdentifier(filename, identifier) {
  const normalized = normalizeBlockedIdentifier(identifier);

  if (!normalized) {
    return false;
  }

  const blockedUsers = readBlockedUsers(filename);

  if (!blockedUsers.includes(normalized)) {
    return false;
  }

  const updated = blockedUsers.filter(
    (id) => id !== normalized,
  );

  writeJSON(filename, updated, []);

  return true;
}

/**
 * Verifica se algum dos identificadores informados
 * está presente na lista negra.
 */
function isIdentifierBlocked(filename, ...identifiers) {
  const normalized = normalizeBlockedIdentifiers(identifiers);

  if (!normalized.length) {
    return false;
  }

  const blockedUsers = readBlockedUsers(filename);

  return normalized.some((identifier) =>
    blockedUsers.includes(identifier),
  );
}

/**
 * Bloqueia um usuário de utilizar o bot em todos os grupos.
 */
export function blockBotUser(identifier) {
  return addBlockedIdentifier(
    BLOCKED_BOT_USERS_FILE,
    identifier,
  );
}

/**
 * Desbloqueia um usuário do bloqueio global do bot.
 */
export function unblockBotUser(identifier) {
  return removeBlockedIdentifier(
    BLOCKED_BOT_USERS_FILE,
    identifier,
  );
}

/**
 * Verifica se um usuário está bloqueado globalmente.
 *
 * Pode receber LID, número ou JID numérico.
 */
export function isBotUserBlocked(...identifiers) {
  return isIdentifierBlocked(
    BLOCKED_BOT_USERS_FILE,
    ...identifiers,
  );
}

/**
 * Retorna todos os usuários bloqueados globalmente.
 */
export function listBlockedBotUsers() {
  return readBlockedUsers(BLOCKED_BOT_USERS_FILE);
}

/**
 * Bloqueia um usuário de criar figurinhas.
 *
 * Os demais comandos do bot continuam liberados.
 */
export function blockStickerUser(identifier) {
  return addBlockedIdentifier(
    BLOCKED_STICKER_USERS_FILE,
    identifier,
  );
}

/**
 * Desbloqueia um usuário da restrição de figurinhas.
 */
export function unblockStickerUser(identifier) {
  return removeBlockedIdentifier(
    BLOCKED_STICKER_USERS_FILE,
    identifier,
  );
}

/**
 * Verifica se um usuário está bloqueado para criar figurinhas.
 *
 * Pode receber LID, número ou JID numérico.
 */
export function isStickerUserBlocked(...identifiers) {
  return isIdentifierBlocked(
    BLOCKED_STICKER_USERS_FILE,
    ...identifiers,
  );
}

/**
 * Retorna todos os usuários bloqueados para criar figurinhas.
 */
export function listBlockedStickerUsers() {
  return readBlockedUsers(BLOCKED_STICKER_USERS_FILE);
}