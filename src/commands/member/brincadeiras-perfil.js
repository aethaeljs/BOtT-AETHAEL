import { PREFIX } from "../../config.js";
import { onlyNumbers } from "../../utils/index.js";

const aliases = [
  "quem-e-corno", "quemecorno", "corno",
  "sou-corno", "soucorno", "sou-rico", "sourico",
  "pobre", "feio", "linda", "dinheiro",
];

export default {
  name: "brincadeiras-perfil",
  description: "Brincadeiras leves de perfil, sorte e zoeira.",
  commands: aliases,
  usage: `${PREFIX}quem-e-corno | ${PREFIX}sou-corno | ${PREFIX}sou-rico | ${PREFIX}pobre | ${PREFIX}feio | ${PREFIX}linda | ${PREFIX}dinheiro`,
  handle: async ({ commandName, userLid, socket, remoteJid, sendReply }) => {
    const people = (await socket.groupMetadata(remoteJid)).participants || [];
    const candidates = people.filter((p) => p.id && p.id !== userLid);
    const random = candidates[Math.floor(Math.random() * candidates.length)];
    const self = `@${onlyNumbers(userLid || "")}`;
    const other = random ? `@${onlyNumbers(random.id)}` : "alguém do grupo";
    const mentions = [userLid, random?.id].filter(Boolean);
    let text;
    if (["quemecorno", "corno"].includes(commandName)) text = `🐂 O detector de chifres apontou: ${other}! (é só brincadeira)`;
    else if (commandName === "soucorno") text = `🐂 ${self} assumiu o título de corno honorário do grupo!`;
    else if (commandName === "sourico") text = `💰 ${self} declarou que está milionário. O saldo ainda está em análise.`;
    else if (commandName === "pobre") text = `🪙 O prêmio de pessoa mais lisa do dia vai para ${other}!`;
    else if (commandName === "feio") text = `😈 O espelho escolheu ${other} para o prêmio de beleza duvidosa de hoje!`;
    else if (commandName === "linda") text = `✨ A votação aleatória de hoje elegeu ${other} como a pessoa mais linda!`;
    else if (commandName === "dinheiro") {
      const amount = Math.floor(Math.random() * 99001) + 1000;
      text = `💸 O BOT・AETHAELメ transferiu ficticiamente R$ ${amount.toLocaleString("pt-BR")} para ${self}. Dinheiro imaginário, infelizmente.`;
    } else text = `🎲 ${self}, tente novamente!`;
    await sendReply(text, mentions);
  },
};
