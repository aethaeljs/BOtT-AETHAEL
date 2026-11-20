
import path from "node:path";
import { ASSETS_DIR, PREFIX } from "../../../config.js";

// Curadoria enxuta: lançamentos de 2026 aparecem primeiro em cada categoria.
// Títulos marcados como "previsto" ainda podem não estar disponíveis no streaming.
const CATALOGO = {
  filmes: {
    lancamentos2026: [
      "Greenland 2: Migration (2026)",
      "Minions & Monsters (2026)",
      "Moana (live-action, 2026)",
      "The Odyssey (2026)",
      "Resident Evil (2026)",
      "Digger (2026)",
      "Verity (2026)",
      "Godzilla Minus Zero (2026)",
      "The Hunger Games: Sunrise on the Reaping (2026)",
      "Jumanji: Open World (2026, previsto para dezembro)",
      "Avengers: Doomsday (2026, previsto para dezembro)",
    ],
    melhores: [
      "O Poderoso Chefão",
      "Um Sonho de Liberdade",
      "Interestelar",
      "A Origem",
      "Parasita",
      "Clube da Luta",
      "O Senhor dos Anéis: O Retorno do Rei",
      "O Senhor dos Anéis: A Sociedade do Anel",
      "Duna: Parte Dois",
      "Oppenheimer",
      "Whiplash: Em Busca da Perfeição",
      "À Espera de um Milagre",
      "Forrest Gump",
      "Gladiador",
      "Matrix",
      "Batman: O Cavaleiro das Trevas",
      "Coringa",
      "Homem-Aranha: Sem Volta para Casa",
      "Vingadores: Ultimato",
      "Pantera Negra",
      "De Volta para o Futuro",
      "O Silêncio dos Inocentes",
      "Seven: Os Sete Crimes Capitais",
      "A Viagem de Chihiro",
      "Your Name",
      "A Lista de Schindler",
      "Titanic",
      "Diário de uma Paixão",
      "Como Eu Era Antes de Você",
      "A Culpa é das Estrelas",
      "Viva: A Vida é uma Festa",
      "Divertida Mente 2",
      "Shrek 2",
      "Homem-Aranha no Aranhaverso",
      "O Castelo Animado",
    ],
  },

  series: {
    lancamentos2026: [
      "Run Away (2026)",
      "Best Medicine (2026)",
      "The Rookie: 8ª temporada (2026)",
      "Will Trent: 4ª temporada (2026)",
      "High Potential: 3ª temporada (2026)",
      "Good Partner: 2ª temporada (2026)",
      "Nine to Six (2026)",
      "Gift (2026)",
      "The Second Signal (2026)",
      "Tantara (2026)",
      "Your Ground (2026)",
    ],
    melhores: [
      "Breaking Bad",
      "Better Call Saul",
      "Game of Thrones",
      "House of the Dragon",
      "The Last of Us",
      "Dark",
      "Stranger Things",
      "The Sopranos",
      "The Wire",
      "Chernobyl",
      "Succession",
      "The Boys",
      "The Bear",
      "Sherlock",
      "Peaky Blinders",
      "The Walking Dead",
      "The Vampire Diaries",
      "The Originals",
      "Supernatural",
      "Teen Wolf",
      "The 100",
      "Prison Break",
      "Dexter",
      "Mindhunter",
      "Black Mirror",
      "The Queen's Gambit",
      "Fleabag",
      "The Office",
      "Friends",
      "Brooklyn Nine-Nine",
      "The Good Place",
      "Euphoria",
      "The Crown",
      "Outlander",
      "The Witcher",
    ],
  },

  doramas: {
    lancamentos2026: [
      "Good Partner: 2ª temporada (estreia em novembro de 2026)",
      "Nine to Six (estreia prevista para novembro de 2026)",
      "Gift (estreia prevista para dezembro de 2026)",
      "Sacred Jewel (estreia prevista para dezembro de 2026)",
      "The Second Signal (estreia prevista para dezembro de 2026)",
      "Tantara (estreia prevista para dezembro de 2026)",
      "Your Ground (estreia prevista para dezembro de 2026)",
      "100 Days of Deception (2026)",
      "Make Me Tingle (2026)",
      "Love in Disguise (2026)",
      "Sword & Silence (2026)",
      "Crash 2: Road of Fury (2026)",
    ],
    melhores: [
      "Pousando no Amor",
      "Goblin",
      "Beleza Verdadeira",
      "Tudo Bem Não Ser Normal",
      "Pretendente Surpresa",
      "Rainha das Lágrimas",
      "Vinte e Cinco, Vinte e Um",
      "Sorriso Real",
      "Uma Advogada Extraordinária",
      "Descendentes do Sol",
      "O Que Houve com a Secretária Kim?",
      "Meu Demônio Favorito",
      "Hotel Del Luna",
      "Alquimia das Almas",
      "Vincenzo",
      "A Lição",
      "Amanhã",
      "Hometown Cha-Cha-Cha",
      "Nosso Eterno Verão",
      "Enquanto Você Dormia",
      "Itaewon Class",
      "O Rei Eterno",
      "W: Dois Mundos",
      "Strong Woman Do Bong-soon",
      "Weightlifting Fairy Kim Bok-joo",
      "Business Proposal",
      "Lovely Runner",
      "Marry My Husband",
      "The Glory",
      "Hidden Love",
      "Quando Voo em Sua Direção",
      "Amor Oculto",
      "The Untamed",
      "Amor entre Fada e Demônio",
      "Você é Minha Glória",
    ],
  },

  animes: {
    lancamentos2026: [
      "Jujutsu Kaisen: nova temporada (2026)",
      "Frieren e a Jornada para o Além: nova temporada (2026)",
      "Oshi no Ko: nova temporada (2026)",
      "My Hero Academia: Vigilantes (2026)",
      "The Ghost in the Shell (estreia em julho de 2026)",
      "Bleach: Thousand-Year Blood War - The Calamity (2026)",
      "Re:Zero: 4ª temporada (2026)",
      "Tokyo Revengers: War of the Three Titans (2026)",
      "The Apothecary Diaries: 3ª temporada (2026)",
      "Black Clover: nova temporada (2026)",
      "Ranma ½: 3ª temporada (2026)",
      "Blue Box: 2ª temporada (2026)",
      "Firefly Wedding (2026)",
      "Dragon Ball Super: Beerus (2026)",
      "Cyberpunk: Edgerunners 2 (2026)",
      "My Happy Marriage: nova temporada (2026)",
    ],
    melhores: [
      "Attack on Titan",
      "Death Note",
      "Fullmetal Alchemist: Brotherhood",
      "Hunter x Hunter",
      "One Piece",
      "Naruto Shippuden",
      "Demon Slayer",
      "Jujutsu Kaisen",
      "Chainsaw Man",
      "Vinland Saga",
      "Steins;Gate",
      "Code Geass",
      "Monster",
      "Frieren",
      "The Apothecary Diaries",
      "Solo Leveling",
      "Mob Psycho 100",
      "Haikyuu!!",
      "Blue Lock",
      "Spy x Family",
      "JoJo's Bizarre Adventure",
      "Cowboy Bebop",
      "Violet Evergarden",
      "Your Lie in April",
      "Fruits Basket",
      "Kaguya-sama: Love Is War",
      "Hunter x Hunter",
      "Berserk",
      "Made in Abyss",
      "Erased",
      "Parasyte",
      "The Promised Neverland",
      "Your Name",
      "A Viagem de Chihiro",
      "Suzume",
    ],
  },
};

const NOMES = {
  filmes: "🎬 FILMES",
  series: "📺 SÉRIES",
  doramas: "🌸 DORAMAS",
  animes: "🍥 ANIMES",
};

const normalizar = (texto) =>
  String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

function montarLista(categoria, dados) {
  const lancamentos = dados.lancamentos2026 || [];
  const melhores = dados.melhores || [];

  return (
    `╭━━━〔 ${NOMES[categoria]} 〕━━━╮\n` +
    `┃ 👑 BOT・AETHAELメ\n` +
    `┃ ✦ ${lancamentos.length + melhores.length} recomendações\n` +
    `╰━━━━━━━━━━━━━━━━━━╯\n\n` +
    `✦━━〔 🆕 LANÇAMENTOS 2026 〕━━✦\n` +
    lancamentos
      .map((titulo, index) => `${String(index + 1).padStart(2, "0")}. ${titulo}`)
      .join("\n") +
    `\n\n✦━━〔 ⭐ OS MELHORES 〕━━✦\n` +
    melhores
      .map((titulo, index) => `${String(index + 1).padStart(2, "0")}. ${titulo}`)
      .join("\n") +
    `\n\n╰━━━ ✧ CATÁLOGO AETHAELメ ━━━╯`
  );
}

export default {
  name: "fcategoria",
  description: "Catálogo selecionado de filmes, séries, doramas e animes.",
  commands: ["fcategoria"],
  usage:
    `${PREFIX}fcategoria | ${PREFIX}fcategoria filmes | ` +
    `${PREFIX}fcategoria buscar <nome>`,

  handle: async ({ args, socket, remoteJid, sendReply }) => {
    const subcomando = normalizar(args[0] || "");

    // Busca rápida em todas as categorias.
    if (subcomando === "buscar") {
      const termo = args.slice(1).join(" ").trim();

      if (!termo) {
        return sendReply(
          `🔎 *BUSCA RÁPIDA*\n\nUse: ${PREFIX}fcategoria buscar nome\n` +
          `Exemplo: ${PREFIX}fcategoria buscar Naruto`
        );
      }

      const pesquisa = normalizar(termo);
      const resultados = [];

      for (const [categoria, dados] of Object.entries(CATALOGO)) {
        const titulos = [
          ...(dados.lancamentos2026 || []),
          ...(dados.melhores || []),
        ];

        for (const titulo of titulos) {
          if (normalizar(titulo).includes(pesquisa)) {
            resultados.push(`${NOMES[categoria]}\n🎞️ ${titulo}`);
          }
        }
      }

      if (!resultados.length) {
        return sendReply(`🔎 Nenhum título encontrado para "${termo}".`);
      }

      return sendReply(
        `🔎 *RESULTADOS DA BUSCA*\n\n` +
        resultados.slice(0, 30).join("\n\n") +
        `\n\n✧ Encontrados: ${resultados.length}`
      );
    }

    // Mostra apenas uma categoria.
    if (subcomando && CATALOGO[subcomando]) {
      return sendReply(montarLista(subcomando, CATALOGO[subcomando]));
    }

    if (subcomando) {
      return sendReply(
        "❌ Categoria não encontrada.\n\n" +
        "🎬 filmes\n📺 series\n🌸 doramas\n🍥 animes"
      );
    }

    const imagem = path.join(ASSETS_DIR, "catalogo-aethael.png");

    const capa =
      "👑 *BOT・AETHAELメ | CATÁLOGO SELECIONADO*\n\n" +
      "Uma seleção especial com os títulos mais recomendados.\n\n" +
      "🆕 Lançamentos de 2026 no início de cada lista.\n" +
      "🎬 Filmes | 📺 Séries\n" +
      "🌸 Doramas | 🍥 Animes\n\n" +
      "🔎 Busca rápida por título\n" +
      "⭐ Apenas recomendações selecionadas\n\n" +
      "✧ Escolha sua próxima história!";

    await socket.sendMessage(remoteJid, {
      image: { url: imagem },
      caption: capa,
    });

    for (const [categoria, dados] of Object.entries(CATALOGO)) {
      await socket.sendMessage(remoteJid, {
        text: montarLista(categoria, dados),
      });
    }

    await sendReply(
      "✨ *CATÁLOGO ENVIADO!*\n\n" +
      `🔎 Buscar: ${PREFIX}fcategoria buscar nome\n\n` +
      "Abrir uma categoria:\n" +
      `${PREFIX}fcategoria filmes\n` +
      `${PREFIX}fcategoria series\n` +
      `${PREFIX}fcategoria doramas\n` +
      `${PREFIX}fcategoria animes`
    );
  },
};
