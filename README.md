# 🤖 BOT・AETHAELメ

![BOT・AETHAELメ](./assets/images/aethael-bot.png)

[![Version](https://img.shields.io/badge/Vers%C3%A3o-8.11.0-blue)](https://github.com/aethaeljs/BOtT-AETHAEL)
[![Tests](https://github.com/aethaeljs/BOtT-AETHAEL/actions/workflows/test.yml/badge.svg)](https://github.com/aethaeljs/BOtT-AETHAEL/actions/workflows/test.yml)

> Bot multifuncional para WhatsApp, personalizado e mantido por AETHAEL.

**Repositório:** https://github.com/aethaeljs/BOtT-AETHAEL.git

[![Node.js](https://img.shields.io/badge/Node.js-24-green?logo=node.js)](https://nodejs.org/en)
[![Baileys](https://img.shields.io/badge/Baileys-7.0.0.rc14-purple?logo=whatsapp)](https://github.com/WhiskeySockets/Baileys)
[![FFMPEG](https://img.shields.io/badge/FFMPEG-Latest-orange?logo=ffmpeg)](https://ffmpeg.org/)
[![Spider X API](https://img.shields.io/badge/Spider_X-API-green?logo=api)](https://api.spiderx.com.br)

## 📋 Sumário

- [Sobre o projeto](#sobre-este-projeto)
- [Instalação no Termux](#instalação-no-termux)
- [Instalação no Windows](#instalação-no-windows)
- [Instalação em VPS](#instalação-em-vps-debianubuntu)
- [Diagrama de conexão](#diagrama-de-conexão)
- [Configuração de APIs](#alguns-comandos-necessitam-de-api)
- [Funcionalidades gerais](#funcionalidades-gerais)
- [Catálogo de comandos](#catálogo-de-comandos)
- [Auto responder](#auto-responder)
- [Menu do bot](#onde-fica-o-menu-do-bot)
- [Mensagens de entrada e saída](#onde-modifico-a-mensagem-de-boas-vindas-e-quando-alguém-sai-do-grupo)
- [Diagrama de comandos](#diagrama-de-como-os-comandos-funcionam)
- [Diagrama de middlewares](#diagrama-de-como-funcionam-os-middlewares-interceptadores-de-recepção-e-saída)
- [Custom Middleware](#custom-middleware---personalize-o-bot-sem-modificar-arquivos-principais)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Atualizar o bot](#atualizar-o-bot)
- [Testes](#testes)
- [Erros comuns](#erros-comuns)
- [Personalização](#personalização-botaethaelメ)
- [Licença](#licença)

## ⚠ Atenção

O código do BOT・AETHAELメ está disponível no repositório do projeto. Alguns comandos dependem de serviços externos que podem exigir tokens ou planos próprios.

## Sobre este projeto

Este projeto não possui qualquer vínculo oficial com o WhatsApp. Ele foi desenvolvido de forma independente para interações automatizadas por meio da plataforma.

Não nos responsabilizamos por qualquer uso indevido deste bot. É de responsabilidade exclusiva do usuário garantir que sua utilização esteja em conformidade com os termos de uso do WhatsApp e a legislação vigente.

## Instalação no Termux

1 - Abra o Termux e execute os comandos abaixo.
_Instale o Termux antes de executar os comandos._

```sh
pkg update -y && pkg upgrade -y && pkg install git -y && pkg install nodejs-lts -y && pkg install ffmpeg -y
```

2 - Habilite o acesso da pasta storage, no termux.

```sh
termux-setup-storage
```

3 - Escolha uma pasta de sua preferência pra colocar os arquivos do bot.

Pastas mais utilizadas:

- /sdcard
- ~/storage/emulated/0
- ~/storage/emulated/0/Download (muito comum quando você baixa o bot pelo .zip)

No nosso exemplo, vamos para a `~/storage`

```sh
cd ~/storage
```

4 - Clone o repositório.

```sh
git clone https://github.com/aethaeljs/BOtT-AETHAEL.git
```

5 - Entre na pasta que foi clonada.

```sh
cd BOtT-AETHAEL
```

6 - Se estiver no armazenamento interno do Termux, habilite a execução dos scripts de manutenção (opcional).

```sh
chmod u+x update.sh reset-qr-auth.sh
```

7 - Instale as dependências do projeto.

Se você escolheu uma pasta de armazenamento compartilhado (como `/sdcard`, `~/storage/emulated/0` ou a pasta `Download`), use a flag `--no-bin-links`, pois esse tipo de armazenamento não suporta links simbólicos e o `npm install` normal vai falhar:

```sh
npm install --no-bin-links
```

Se você usou uma pasta interna do Termux (fora da `~/storage`), pode instalar normalmente:

```sh
npm install
```

8 - Execute o bot.

```sh
npm start
```

9 - Insira o número de telefone e pressione `enter`.

10 - No WhatsApp, abra **Dispositivos conectados → Conectar dispositivo → Conectar com número de telefone** e informe o código exibido no Termux.

11 - Aguarde 10 segundos, depois digite `CTRL + C` para parar o bot.

Depois, Configure o arquivo `config.js` que está dentro da pasta `src`.

```js
// Prefixo padrão dos comandos.
export const PREFIX = "+";

// Emoji do bot (mude se preferir).
export const BOT_EMOJI = "🤖";

// Nome do bot (mude se preferir).
export const BOT_NAME = "BOT・AETHAELメ";

// LID do bot (no caso, o que você rodará o bot).
// Para obter o LID do bot, use o comando <prefixo>lid respondendo em cima de uma mensagem do número do bot
// Troque o <prefixo> pelo prefixo do bot (ex: +lid).
export const BOT_LID = "12345678901234567890@lid";

// LID do dono do bot (no caso, o seu!).
// Para obter o LID do dono do bot, use o comando <prefixo>meu-lid
// Troque o <prefixo> pelo prefixo do bot (ex: +meu-lid).
export const OWNER_LID = "12345678901234567890@lid";
```

12 - Inicie o bot novamente.

```sh
npm start
```

## Instalação no Windows

1 - Abra o PowerShell como administrador.

Clique com o botão direito no menu iniciar, escolha `Terminal (Admin)` ou `Windows PowerShell (Admin)`.

2 - Instale o Git, Node.js 24.x.x ou superior e FFmpeg.

Se você usa Windows 10 ou Windows 11 com `winget`, execute:

```sh
winget install --id Git.Git -e
winget install --id OpenJS.NodeJS -e
winget install --id Gyan.FFmpeg -e
```

Se algum comando acima não funcionar, instale manualmente:

- Git: [https://git-scm.com/downloads/win](https://git-scm.com/downloads/win)
- Node.js 24.x.x ou superior: [https://nodejs.org/en](https://nodejs.org/en)
- FFmpeg: [https://ffmpeg.org/download.html](https://ffmpeg.org/download.html)

3 - Feche e abra o PowerShell novamente para atualizar o PATH.

4 - Verifique se o Node.js, npm, Git e FFmpeg foram instalados.

```sh
node -v
npm -v
git --version
ffmpeg -version
```

O comando `node -v` deve exibir uma versão `v24.x.x`.

5 - Escolha uma pasta para colocar os arquivos do bot.

No exemplo abaixo, vamos usar a Área de Trabalho:

```sh
cd $env:USERPROFILE\Desktop
```

6 - Clone o repositório.

```sh
git clone "https://github.com/aethaeljs/BOtT-AETHAEL.git"
```

7 - Entre na pasta clonada.

```sh
cd BOtT-AETHAEL
```

8 - Instale as dependências.

```sh
npm install
```

9 - Execute o bot.

```sh
npm start
```

10 - O bot vai solicitar que você digite seu número de telefone.
Digite **exatamente** como está no WhatsApp e apenas números.

Não adicione o 9º dígito em números que não sejam de SP ou RJ.

11 - Informe o código de pareamento no WhatsApp.

No WhatsApp, vá em `dispositivos conectados`, clique em `conectar dispositivo` e depois em `Conectar com número de telefone`.

12 - Aguarde a conexão e digite `CTRL + C` no PowerShell para parar o bot.

Depois, configure o arquivo `config.js` que está dentro da pasta `src`.

13 - Inicie o bot novamente.

```sh
npm start
```

## Instalação em VPS (Debian/Ubuntu)

1 - Abra um novo terminal e execute os seguintes comandos.

```sh
sudo apt update && sudo apt upgrade -y && sudo apt install -y ffmpeg
```

2 - Instale o `curl` se não tiver.

```sh
sudo apt install curl
```

3 - Instale o `git` se não tiver.

```sh
sudo apt install git
```

4 - Instale o NVM.

```sh
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
```

5 - Atualize o source do seu ambiente

```sh
source ~/.bashrc
```

6 - Instale a versão 24 mais recente do node.js.

```sh
nvm install 24
```

7 - Verifique se a versão foi instalada e está ativa.

```sh
node -v # Deve exibir a versão 24
```

8 - Verifique se o npm foi instalado junto.

```sh
npm -v # Deverá exibir a versão do npm
```

9 - Instale o PM2 (recomendado).

```sh
npm install pm2 -g
```

10 - Clone o repositório do bot onde você desejar.

```sh
git clone https://github.com/aethaeljs/BOtT-AETHAEL.git
```

11 - Entre na pasta clonada.

```sh
cd BOtT-AETHAEL
```

12 - Instale as dependências do projeto.

```sh
npm install
```

13 - Digite o seguinte comando.

```sh
npm start
```

14 - O bot vai solicitar que você digite seu número de telefone.
Digite **exatamente** como está no WhatsApp e apenas números.

Não adicione o 9º dígito em números que não sejam de SP ou RJ.

![tutorial-vps-1](./assets/images/tutorial-vps-1.png)

15 - Mantenha o bot em execução no terminal para realizar o pareamento.

16 - O bot exibirá um **código de pareamento** que deve ser colocado em `dispositivos conectados` no seu WhatsApp.

![tutorial-vps-2](./assets/images/tutorial-vps-2.png)

17 - Vá em `dispositivos conectados` no seu WhatsApp.

![tutorial-vps-3](./assets/images/tutorial-vps-3.png)

18 - Clique em `conectar dispositivo`

![tutorial-vps-4](./assets/images/tutorial-vps-4.png)

19 - No canto inferior, clique em `Conectar com número de telefone`

![tutorial-vps-5](./assets/images/tutorial-vps-5.png)

20 - Coloque o **código de pareamento** que você recebeu no terminal, que foi feito no passo `16`.

![tutorial-vps-6](./assets/images/tutorial-vps-6.png)

21 - Após isso, no terminal que ficou parado, ele deve exibir que **foi conectado com sucesso**

![tutorial-vps-7](./assets/images/tutorial-vps-7.png)

22 - Digite `CTRL + C` para parar o bot.

23 - Agora inicie ele pelo `PM2`, executando o seguinte código abaixo.

```sh
pm2 start npm --name "BOtT-AETHAEL" -- start
```

![tutorial-vps-8](./assets/images/tutorial-vps-8.png)

24 - Para aplicar as configurações, execute `pm2 stop BOtT-AETHAEL`.

Depois, configure o arquivo `config.js` que está dentro da pasta `src`.

```js
// Prefixo padrão dos comandos.
export const PREFIX = "+";

// Emoji do bot (mude se preferir).
export const BOT_EMOJI = "🤖";

// Nome do bot (mude se preferir).
export const BOT_NAME = "BOT・AETHAELメ";

// LID do bot (no caso, o que você rodará o bot).
// Para obter o LID do bot, use o comando <prefixo>lid respondendo em cima de uma mensagem do número do bot
// Troque o <prefixo> pelo prefixo do bot (ex: +lid).
export const BOT_LID = "12345678901234567890@lid";

// LID do dono do bot (no caso, o seu!).
// Para obter o LID do dono do bot, use o comando <prefixo>meu-lid
// Troque o <prefixo> pelo prefixo do bot (ex: +meu-lid).
export const OWNER_LID = "12345678901234567890@lid";
```

Substitua os LIDs de exemplo pelos reais e confira o prefixo `+`.

25 - Reinicie o serviço com `pm2 restart BOtT-AETHAEL` e teste o bot.

![tutorial-vps-9](./assets/images/tutorial-vps-9.png)

## Diagrama de conexão

```mermaid
sequenceDiagram
    autonumber
    participant Dev as 👨‍💻 Você
    participant Bot as 🤖 BOT・AETHAELメ
    participant WA as 💬 WhatsApp

    Note over Dev,WA: 🚀 Como o BOT・AETHAELメ conecta no WhatsApp?

    %% ========== PRIMEIRA VEZ ==========
    rect rgb(230, 240, 255)
        Note over Dev,WA: 🆕 Primeira vez rodando o bot
        
        Dev->>Bot: npm start
        Bot->>Dev: "Digite o número do bot: "
        Dev->>Bot: 5511999999999
        
        Bot->>WA: Pede código de pareamento
        WA-->>Bot: Retorna código (ex: 1234-5678)
        Bot->>Dev: 🔑 Mostra código: 1234-5678
        
        Note over Dev: Abra o WhatsApp no celular<br/>Vá em "Aparelhos Conectados"<br/>Clique em "Conectar Aparelho"<br/>Digite o código mostrado
        
        Dev->>WA: ✅ Código confirmado no celular
        WA->>Bot: Conexão autorizada!
        Bot->>Bot: Salva credenciais
        
        Note over Bot: ✅ BOT CONECTADO!<br/>Agora ele vai conectar<br/>automaticamente sempre
    end

    %% ========== PRÓXIMAS VEZES ==========
    rect rgb(240, 255, 240)
        Note over Dev,WA: 🔄 Nas próximas vezes
        
        Dev->>Bot: npm start
        Bot->>Bot: Carrega credenciais salvas
        Bot->>WA: Conecta automaticamente
        WA-->>Bot: ✅ Conectado!
        
        Note over Bot: ✅ PRONTO!<br/>Bot já está online<br/>e aguardando mensagens
    end
```

## Alguns comandos necessitam de API

Edite o arquivo `config.js` que está dentro da pasta `src` e cole sua api key da plataforma Spider X API, conforme o código abaixo.
Para obter seu token, acesse: [https://api.spiderx.com.br](https://api.spiderx.com.br) e crie sua conta gratuitamente!

```js
export const SPIDER_API_TOKEN = "seu_token_aqui";
```

Para comandos de **canvas** e **gerar-link**, é necessário configurar a API do **Linker**:

```js
export const LINKER_BASE_URL = "URL_DA_API_LINKER";
export const LINKER_API_KEY = "seu_token_aqui";
```

Utilize a URL e a chave fornecidas pelo serviço Linker que você utiliza. Não substitua a URL de uma API pelo endereço do GitHub.

## Funcionalidades gerais

| Função | Contexto | Requer a Spider X API? |
| ------------ | --- | --- |
| Alterar imagem do bot | Dono | ❌ |
| Desligar o bot no grupo | Dono | ❌ |
| Executar comandos de infra | Dono | ❌ |
| Ligar o bot no grupo | Dono | ❌ |
| Modificar o prefixo por grupo | Dono | ❌ |
| Obter o ID do grupo | Dono | ❌ |
| Abrir grupo | Admin | ❌ |
| Advertir | Admin | ❌ |
| Agendar mensagem | Admin | ❌ |
| Anti audio | Admin | ❌ |
| Anti documento | Admin | ❌ |
| Anti evento | Admin | ❌ |
| Anti ligação | Admin | ❌ |
| Anti imagem | Admin | ❌ |
| Anti link | Admin | ❌ |
| Anti lottie sticker | Admin | ❌ |
| Anti pagamento | Admin | ❌ |
| Anti produto | Admin | ❌ |
| Anti status grupo | Admin | ❌ |
| Anti sticker | Admin | ❌ |
| Anti video | Admin | ❌ |
| Banir membros | Admin | ❌ |
| Bloquear número no WhatsApp | Admin | ❌ |
| Excluir mensagens | Admin | ❌ |
| Fechar grupo | Admin | ❌ |
| Gestão de mensagens do auto-responder | Admin | ❌ |
| Ligar/desligar auto responder | Admin | ❌ |
| Ligar/desligar boas vindas | Admin | ❌ |
| Ligar/desligar saída de grupo | Admin | ❌ |
| Limpar chat | Admin | ❌ |
| Marcar ausência (AFK) | Admin | ❌ |
| Marcar todos | Admin | ❌ |
| Mudar nome do grupo | Admin | ❌ |
| Mute/unmute | Admin | ❌ |
| Obter o link do grupo | Admin | ❌ |
| Reativar advertência | Admin | ❌ |
| Remover advertência | Admin | ❌ |
| Revelar | Admin | ❌ |
| Somente admins | Admin | ❌ |
| Ver saldo da Spider X API | Admin | ❌ |
| Borrar imagem | Membro | ❌ |
| Brat (imagem com texto) | Membro | ✅ |
| Bratvid (Figurinha animada no estilo brat) | Membro | ✅ |
| Busca CEP | Membro | ❌ |
| Canvas Bolsonaro | Membro | ✅ |
| Canvas cadeia | Membro | ✅ |
| Canvas inverter | Membro | ✅ |
| Canvas RIP | Membro | ✅ |
| Comandos de diversão/brincadeiras | Membro |❌ |
| Deepseek V4 Flash | Membro | ✅ |
| Envio de botões | Membro | ✅ |
| Envio de listas | Membro | ✅ |
| Espelhar imagem | Membro | ❌ |
| Facebook download | Membro | ✅ |
| Fake chat | Membro | ❌ |
| Figurinha animada para GIF | Membro | ✅ |
| Figurinha de texto animada | Membro | ✅ |
| Geração de imagens com IA | Membro | ✅ |
| Gerar link | Membro | ❌ |
| Google Gemini | Membro | ✅ |
| Google search | Membro | ✅ |
| GPT-5 Mini | Membro | ✅ |
| Imagem com contraste | Membro | ❌ |
| Imagem IA Flux | Membro | ✅ |
| Imagem pixelada | Membro | ❌ |
| Imagem preto/branco | Membro | ❌ |
| Informações de um comando | Membro | ❌ |
| Instagram download | Membro | ✅ |
| Ping | Membro | ❌ |
| Pinterest download (carrossel) | Membro | ✅ |
| Play áudio | Membro | ✅ |
| Play vídeo | Membro | ✅ |
| Renomear figurinha | Membro | ❌ |
| Remover fundo de imagem | Membro | ✅ |
| Sticker | Membro | ❌ |
| Sticker IA  | Membro | ✅ |
| Sticker para imagem | Membro | ❌ |
| TikTok audio download | Membro | ✅ |
| TikTok video download | Membro | ✅ |
| Transcrever áudio | Membro | ✅ |
| TTS (texto para áudio) | Membro | ✅ |
| X/Twitter download | Membro | ✅ |
| YT MP3 | Membro | ✅ |
| YT MP4 | Membro | ✅ |
| YT search | Membro | ✅ |

## Catálogo de comandos

Prefixo padrão: `+`. Os nomes abaixo foram extraídos dos arquivos de comandos dos pacotes disponíveis. Os aliases são alternativas para o mesmo comando. A disponibilidade depende dos módulos instalados e das permissões. Use `+info nome-do-comando` para consultar a ajuda dos comandos originais. Alguns aliases coincidem entre módulos; prefira os nomes específicos.

### `admin`

| Arquivo | Comandos e aliases |
| --- | --- |
| `abrir.js` | `+abrir`, `+abri`, `+abre`, `+abrir-grupo`, `+abri-grupo`, `+abre-grupo`, `+open`, `+open-group` |
| `add-auto-responder.js` | `+add-auto-responder`, `+add-auto`, `+add-responder` |
| `afk.js` | `+afk`, `+ausente` |
| `agendar-mensagem.js` | `+agendar`, `+agendar-mensagem` |
| `anti-audio.js` | `+anti-audio`, `+anti-audios` |
| `anti-call.js` | `+anti-call`, `+anti-ligacao` |
| `anti-document.js` | `+anti-document`, `+anti-doc`, `+anti-documento`, `+anti-documentos` |
| `anti-event.js` | `+anti-event`, `+anti-evento`, `+anti-eventos` |
| `anti-image.js` | `+anti-image`, `+anti-img`, `+anti-imagem`, `+anti-imagens` |
| `anti-link.js` | `+anti-link` |
| `anti-lottier-sticker.js` | `+anti-lottie-sticker`, `+anti-lottie-figu`, `+anti-lottie-figurinha`, `+anti-lottie-figurinhas` |
| `anti-payment.js` | `+anti-payment`, `+anti-pagamento` |
| `anti-product.js` | `+anti-product`, `+anti-produto`, `+anti-produtos` |
| `anti-status-grupo.js` | `+anti-status-grupo`, `+anti-marcacao-status-grupo`, `+anti-marcação-status-grupo` |
| `anti-sticker.js` | `+anti-sticker`, `+anti-figu`, `+anti-figurinha`, `+anti-figurinhas` |
| `anti-video.js` | `+anti-video`, `+anti-videos` |
| `auto-responder.js` | `+auto-responder` |
| `auto-sticker.js` | `+auto-sticker`, `+auto-figu`, `+auto-fig`, `+auto-stick` |
| `ban.js` | `+ban`, `+kick` |
| `block-wpp.js` | `+block-wpp`, `+blok-wpp`, `+bloquear-wpp` |
| `blockbot.js` | `+blockbot` |
| `blocksticker.js` | `+blocksticker` |
| `canal.js` | `+canal` |
| `canal2.js` | `+canal2` |
| `delete-auto-responder.js` | `+delete-auto-responder`, `+delete-auto`, `+delete-responder`, `+del-auto`, `+del-responder`, `+remove-auto-responder`, `+remove-auto`, `+remove-responder` |
| `delete.js` | `+delete`, `+d`, `+apagar`, `+apaga`, `+del`, `+deletar` |
| `exit-msg.js` | `+exit-msg`, `+msg-saida` |
| `exit.js` | `+exit`, `+saida` |
| `fechar.js` | `+fechar`, `+fecha`, `+fechar-grupo`, `+fecha-grupo`, `+close`, `+close-group` |
| `hide-tag.js` | `+hide-tag`, `+hidetag`, `+to-tag`, `+marcar`, `+marca`, `+tag-all` |
| `limpar.js` | `+limpar-chat`, `+clean-chat`, `+clean`, `+clear-chat`, `+clear`, `+lc`, `+limpa-chat`, `+limpa`, `+limpar` |
| `link-grupo.js` | `+link-grupo`, `+link-gp` |
| `list-auto-responder.js` | `+list-auto-responder`, `+list-auto`, `+list-responder` |
| `mute.js` | `+mute`, `+mutar` |
| `only-admin.js` | `+only-admin`, `+only-adm`, `+only-administrator`, `+only-administrators`, `+only-admins`, `+so-adm`, `+so-admin`, `+so-administrador`, `+so-administradores`, `+so-admins` |
| `promover.js` | `+promover`, `+promove`, `+promote`, `+add-adm` |
| `rebaixar.js` | `+rebaixar`, `+rebaixa`, `+demote` |
| `revelar.js` | `+revelar`, `+rv`, `+reveal` |
| `saldo.js` | `+saldo`, `+balance` |
| `set-name.js` | `+set-name`, `+set-group-name`, `+mudar-nome-grupo`, `+nome-grupo` |
| `unban.js` | `+unban`, `+desbanir` |
| `unblockbot.js` | `+unblockbot` |
| `unblocksticker.js` | `+unblocksticker` |
| `unmute.js` | `+unmute`, `+desmutar` |
| `unwarn.js` | `+unwarn`, `+perdoaradvertência`, `+perdoaradvt`, `+removeradvertencia`, `+advtremove` |
| `warn-reactivate.js` | `+warn-reactivate`, `+reativarwarn`, `+reativaradvertencia`, `+reativaradvt` |
| `warn.js` | `+warn`, `+advertir`, `+adverter`, `+advt` |
| `welcome-msg.js` | `+welcome-msg`, `+msg-boasvindas` |
| `welcome.js` | `+welcome`, `+bemvindo`, `+boasvinda`, `+boasvindas`, `+boavinda`, `+boavindas`, `+welkom`, `+welkon` |

### `member`

| Arquivo | Comandos e aliases |
| --- | --- |
| `attp.js` | `+attp` |
| `brat.js` | `+brat` |
| `bratvid.js` | `+bratvid`, `+abrat` |
| `brincadeiras-perfil.js` | `+quem-e-corno`, `+sou-corno`, `+sou-rico`, `+pobre`, `+feio`, `+linda`, `+dinheiro` |
| `fake-chat.js` | `+fake-chat`, `+fq`, `+fake-quote`, `+f-quote`, `+fk` |
| `figuaudio.js` | `+fa`, `+figuaudio` |
| `gerar-link.js` | `+to-link`, `+up`, `+upload`, `+gera-link`, `+gerar-link` |
| `info.js` | `+info`, `+info-cmd`, `+info-comando`, `+info-command` |
| `menu.js` | `+menu`, `+help` |
| `meu-lid.js` | `+meu-lid`, `+my-lid`, `+lid` |
| `perfil.js` | `+perfil`, `+profile` |
| `ping.js` | `+ping`, `+pong` |
| `regras.js` | `+regras`, `+regras-grupo`, `+regras-definir`, `+regras-apagar` |
| `removebg.js` | `+removebg`, `+rmbg`, `+remove-bg` |
| `rename.js` | `+rename`, `+renomear`, `+rn` |
| `sticker.js` | `+f`, `+s`, `+sticker`, `+fig` |
| `suporte.js` | `+suporte`, `+help`, `+ajuda` |
| `to-gif.js` | `+togif`, `+gif` |
| `to-image.js` | `+toimage`, `+toimg` |
| `to-mp3.js` | `+to-mp3`, `+video2mp3`, `+mp3` |
| `transcrever.js` | `+transcrever`, `+transcribe` |
| `ttp.js` | `+ttp` |
| `verdade-desafio.js` | `+verdade`, `+desafio`, `+vddoudesafio`, `+verdadeoudesafio`, `+v-ou-d` |

### `member/beyond`

| Arquivo | Comandos e aliases |
| --- | --- |
| `beyond.js` | `+beyond` |
| `beyondcancelar.js` | `+beyondcancelar` |
| `beyondresultado.js` | `+beyondresultado` |
| `corridaviva.js` | `+corridaviva` |
| `enquete.js` | `+enquete` |
| `worldboss.js` | `+worldboss` |

### `member/canvas`

| Arquivo | Comandos e aliases |
| --- | --- |
| `blur.js` | `+blur`, `+embaça`, `+embaçar` |
| `bolsonaro.js` | `+bolsonaro` |
| `cadeia.js` | `+cadeia`, `+jail` |
| `contraste.js` | `+contraste`, `+contrast`, `+melhora`, `+melhorar`, `+hd`, `+to-hd` |
| `espelhar.js` | `+espelhar`, `+muda-direcao`, `+mudar-direcao`, `+mirror` |
| `gray.js` | `+gray`, `+preto-e-branco`, `+pb` |
| `inverter.js` | `+invert`, `+inverter` |
| `pixel.js` | `+pixel`, `+pixel-art`, `+px` |
| `rip.js` | `+rip` |

### `member/chaos`

| Arquivo | Comandos e aliases |
| --- | --- |
| `advogado.js` | `+caosadvogado`, `+advogado` |
| `cancelado.js` | `+caoscancelado`, `+cancelado` |
| `caos.js` | `+caos` |
| `casalcaos.js` | `+caoscasalcaos`, `+casalcaos` |
| `corno.js` | `+caoscorno` |
| `delulu.js` | `+caosdelulu`, `+delulu` |
| `divorcio.js` | `+caosdivorcio`, `+divorcio` |
| `ego.js` | `+caosego`, `+ego` |
| `emocionado.js` | `+caosemocionado`, `+emocionado` |
| `exposed.js` | `+caosexposed`, `+exposed` |
| `ficha.js` | `+caosficha`, `+ficha` |
| `fofoca.js` | `+caosfofoca`, `+fofoca` |
| `gado.js` | `+caosgado`, `+gado` |
| `humilhar.js` | `+caoshumilhar`, `+humilhar` |
| `iludido.js` | `+caosiludido`, `+iludido` |
| `indireta.js` | `+caosindireta`, `+indireta` |
| `karma.js` | `+caoskarma`, `+karma` |
| `leilaohumano.js` | `+caosleilaohumano`, `+leilaohumano` |
| `presidio.js` | `+caospresidio`, `+presidio` |
| `processar.js` | `+caosprocessar`, `+processar` |
| `redflag.js` | `+caosredflag`, `+redflag` |
| `reputacao.js` | `+caosreputacao`, `+reputacao` |
| `sinceridade.js` | `+caossinceridade`, `+sinceridade` |
| `suborno.js` | `+caossuborno`, `+suborno` |
| `toxicidade.js` | `+caostoxicidade`, `+toxicidade` |
| `treta.js` | `+caostreta`, `+treta` |
| `tribunal.js` | `+caostribunal`, `+tribunal` |

### `member/downloads`

| Arquivo | Comandos e aliases |
| --- | --- |
| `facebook.js` | `+facebook`, `+face`, `+fb` |
| `instagram.js` | `+instagram`, `+ig`, `+inst`, `+insta` |
| `pinterest.js` | `+pinterest`, `+pin` |
| `play-audio.js` | `+play-audio`, `+play`, `+pa` |
| `play-video.js` | `+play-video`, `+pv` |
| `tik-tok-audio.js` | `+tik-tok-audio`, `+tik-tok-mp3`, `+tik-audio`, `+tik-mp3`, `+ttk-audio`, `+ttk-mp3` |
| `tik-tok.js` | `+tik-tok`, `+ttk`, `+tik` |
| `x-twitter.js` | `+xtwitter`, `+twitter`, `+x` |
| `yt-mp3.js` | `+yt-mp3`, `+youtube-mp3`, `+yt-audio`, `+youtube-audio`, `+mp3` |
| `yt-mp4.js` | `+yt-mp4`, `+youtube-mp4`, `+yt-video`, `+youtube-video`, `+mp4` |

### `member/exemplos`

| Arquivo | Comandos e aliases |
| --- | --- |
| `enviar-audio-de-arquivo.js` | `+enviar-audio-de-arquivo` |
| `enviar-audio-de-buffer.js` | `+enviar-audio-de-buffer` |
| `enviar-audio-de-url.js` | `+enviar-audio-de-url` |
| `enviar-botoes.js` | `+enviar-botoes`, `+enviar-botao`, `+botoes-exemplo` |
| `enviar-carrossel.js` | `+enviar-carrossel` |
| `enviar-codigo.js` | `+enviar-codigo`, `+codigo` |
| `enviar-contato.js` | `+enviar-contato` |
| `enviar-documento-de-arquivo.js` | `+enviar-documento-de-arquivo` |
| `enviar-documento-de-buffer.js` | `+enviar-documento-de-buffer` |
| `enviar-documento-de-url.js` | `+enviar-documento-de-url` |
| `enviar-enquete.js` | `+enviar-enquete`, `+poll-example`, `+exemplo-poll` |
| `enviar-gif-de-arquivo.js` | `+enviar-gif-de-arquivo` |
| `enviar-gif-de-buffer.js` | `+enviar-gif-de-buffer` |
| `enviar-gif-de-url.js` | `+enviar-gif-de-url` |
| `enviar-imagem-de-arquivo.js` | `+enviar-imagem-de-arquivo` |
| `enviar-imagem-de-buffer.js` | `+enviar-imagem-de-buffer` |
| `enviar-imagem-de-url.js` | `+enviar-imagem-de-url` |
| `enviar-latex.js` | `+enviar-latex`, `+latex`, `+formula` |
| `enviar-lista.js` | `+enviar-lista`, `+lista-exemplo`, `+enviar-list` |
| `enviar-localizacao.js` | `+enviar-localizacao` |
| `enviar-mensagem-editada.js` | `+enviar-mensagem-editada` |
| `enviar-reacoes.js` | `+enviar-reacoes` |
| `enviar-reels.js` | `+enviar-reels`, `+reels`, `+rich-reels` |
| `enviar-resposta.js` | `+enviar-resposta` |
| `enviar-sticker-de-arquivo.js` | `+enviar-sticker-de-arquivo` |
| `enviar-sticker-de-buffer.js` | `+enviar-sticker-de-buffer` |
| `enviar-sticker-de-url.js` | `+enviar-sticker-de-url` |
| `enviar-tabela.js` | `+enviar-tabela`, `+tabela` |
| `enviar-texto-colorido.js` | `+enviar-texto-colorido`, `+texto-colorido`, `+rich-texto` |
| `enviar-texto.js` | `+enviar-texto` |
| `enviar-video-de-arquivo.js` | `+enviar-video-de-arquivo` |
| `enviar-video-de-buffer.js` | `+enviar-video-de-buffer` |
| `enviar-video-de-url.js` | `+enviar-video-de-url` |
| `exemplo-gatilho.js` | `+exemplo-gatilho`, `+gatilho-exemplo` |
| `exemplos-de-mensagens.js` | `+exemplos-de-mensagens`, `+exemplos`, `+help-exemplos`, `+exemplo-de-mensagem`, `+exemplo-de-mensagens`, `+enviar-exemplos`, `+enviar-exemplo` |
| `funcoes-grupo.js` | `+funcoes-grupo` |
| `obter-dados-grupo.js` | `+obter-dados-grupo` |
| `obter-metadados-mensagem.js` | `+obter-metadados-mensagem`, `+metadados`, `+info-msg` |
| `raw-message.js` | `+raw-message`, `+raw` |

### `member/filmesemuitomais`

| Arquivo | Comandos e aliases |
| --- | --- |
| `fcategoria.js` | `+fcategoria` |

### `member/funny`

| Arquivo | Comandos e aliases |
| --- | --- |
| `abracar.js` | `+abracar`, `+abraca`, `+abraco`, `+abracos` |
| `abraco-forte.js` | `+abracoforte`, `+abracoforte`, `+abraçoforte` |
| `beijar.js` | `+beijar`, `+beija`, `+beijo`, `+kiss` |
| `casar.js` | `+casamento` |
| `dado.js` | `+dado`, `+dice` |
| `jantar.js` | `+jantar`, `+janta` |
| `lutar.js` | `+lutar`, `+luta` |
| `matar.js` | `+matar`, `+mata` |
| `morder.js` | `+morder` |
| `socar.js` | `+socar`, `+soca`, `+soco`, `+socao` |
| `tapa.js` | `+tapa`, `+bater`, `+bater-em` |

### `member/ia`

| Arquivo | Comandos e aliases |
| --- | --- |
| `deepseek.js` | `+deepseek`, `+deep-seek` |
| `flux.js` | `+flux` |
| `gemini.js` | `+gemini` |
| `gpt-5-mini.js` | `+gpt-5-mini`, `+gpt-5`, `+gpt` |
| `ia-sticker.js` | `+ia-sticker`, `+ia-fig` |
| `tts.js` | `+tts`, `+falar`, `+text-to-speech` |

### `member/music`

| Arquivo | Comandos e aliases |
| --- | --- |
| `music.js` | `+music` |
| `music8d.js` | `+music8d` |
| `musicbass.js` | `+musicbass` |
| `musicfavoritar.js` | `+musicfavoritar` |
| `musicfavoritos.js` | `+musicfavoritos` |
| `musicinfo.js` | `+musicinfo` |
| `musicnightcore.js` | `+musicnightcore` |
| `musicplaylist.js` | `+musicplaylist` |
| `musicrandom.js` | `+musicrandom` |
| `musicreverse.js` | `+musicreverse` |
| `musicsearch.js` | `+musicsearch` |
| `musicslowed.js` | `+musicslowed` |
| `musictrend.js` | `+musictrend` |
| `playmusic.js` | `+playmusic` |
| `playvideo.js` | `+musicvideo` |

### `member/search`

| Arquivo | Comandos e aliases |
| --- | --- |
| `cep.js` | `+cep` |
| `yt-search.js` | `+yt-search`, `+youtube-search` |

### `member/smart`

| Arquivo | Comandos e aliases |
| --- | --- |
| `agenda.js` | `+agenda` |
| `analisarimagem.js` | `+analisarimagem` |
| `anotacao.js` | `+anotacao` |
| `balanco.js` | `+balanco` |
| `calculadora.js` | `+calculadora` |
| `clima.js` | `+clima` |
| `cobranca.js` | `+cobranca` |
| `comprimir.js` | `+comprimir` |
| `corrigir.js` | `+corrigir` |
| `cortar.js` | `+cortar` |
| `curriculo.js` | `+curriculo` |
| `dividirconta.js` | `+dividirconta` |
| `estudar.js` | `+estudar` |
| `explicar.js` | `+explicar` |
| `extrairpdf.js` | `+extrairpdf` |
| `extrato.js` | `+extrato` |
| `gasto.js` | `+gasto` |
| `ia.js` | `+ia` |
| `lembrete.js` | `+lembrete` |
| `meta.js` | `+meta` |
| `ocr.js` | `+ocr` |
| `pdf.js` | `+pdf` |
| `pix.js` | `+pix` |
| `prompt.js` | `+prompt` |
| `qrcode.js` | `+qrcode` |
| `rastreio.js` | `+rastreio` |
| `receita.js` | `+receita` |
| `removerfundo.js` | `+removerfundo` |
| `responder.js` | `+responder` |
| `resumir.js` | `+resumir` |
| `smart.js` | `+smart` |
| `smartagenda.js` | `+smartagenda` |
| `smartagendar.js` | `+smartagendar` |
| `smartapagar.js` | `+smartapagar` |
| `smartbackup.js` | `+smartbackup` |
| `smartbalanco.js` | `+smartbalanco` |
| `smartcancelar.js` | `+smartcancelar` |
| `smartconcluir.js` | `+smartconcluir` |
| `smartdividir.js` | `+smartdividir` |
| `smartgasto.js` | `+smartgasto` |
| `smartmelhorar.js` | `+smartmelhorar` |
| `smartmp4.js` | `+smartmp4` |
| `smartnota.js` | `+smartnota` |
| `smartnotas.js` | `+smartnotas` |
| `smartreceita.js` | `+smartreceita` |
| `smartstatus.js` | `+smartstatus` |
| `smarttarefa.js` | `+smarttarefa` |
| `smarttarefas.js` | `+smarttarefas` |
| `stickerpack.js` | `+stickerpack` |
| `tarefas.js` | `+tarefas` |
| `traduzir.js` | `+traduzir` |
| `upscale.js` | `+upscale` |

### `owner`

| Arquivo | Comandos e aliases |
| --- | --- |
| `exec.js` | `+exec` |
| `get-group-id.js` | `+get-group-id`, `+id-get`, `+id-group` |
| `off.js` | `+off`, `+bangp` |
| `on.js` | `+on` |
| `set-menu-image.js` | `+set-menu-image`, `+set-image`, `+set-imagem-menu`, `+set-img-menu`, `+set-menu-imagem`, `+set-menu-img` |
| `set-prefix.js` | `+set-prefix`, `+altera-prefix`, `+altera-prefixo`, `+alterar-prefix`, `+alterar-prefixo`, `+muda-prefix`, `+muda-prefixo`, `+mudar-prefix`, `+mudar-prefixo`, `+set-prefixo` |
| `set-spider-api-token.js` | `+set-spider-api-token`, `+altera-spider-api-token`, `+alterar-spider-api-token`, `+muda-spider-api-token`, `+mudar-spider-api-token`, `+spider-api-token` |
| `sticker-liberar.js` | `+sticker-liberar`, `+sticker-revogar` |
| `testing.js` | `+testing`, `+teste` |

### GAMES — jogos adicionais

`+games` abre o menu. Modos: `+game-boss`, `+game-bomba`, `+game-cofre`, `+game-reflexo`, `+game-memoria`, `+game-portal`, `+game-infiltrado`, `+game-duelo`. Consulte as instruções de cada partida.

### CHAOS 3.0 — economia e RPG social

- `+caos entrar`, `+caos sair`, `+caos bloquear`, `+caos carteira`, `+caos daily`, `+caos trabalhar`, `+caos transferir @usuario 100`, `+caos loja`, `+caos comprar coroa`, `+caos inventario`, `+caos ricos`.
- `+caos lance 100`, `+caos defesa texto`, `+caos votar 1`, `+caos resultado`, `+caos acordo`, `+caos fianca`, `+caos fugir`.
- `+caos perfilrpg`, `+caos banco`, `+caos depositar 100`, `+caos sacar 100`, `+caos emprestimo 100`, `+caos quitar`, `+caos investir 100`, `+caos empresa`, `+caos imoveis`, `+caos caixa`, `+caos imunidade`, `+caos missao`, `+caos faccao Nome`, `+caos procurados`, `+caos capturar @usuario`, `+caos duelo @usuario`, `+caos casar @usuario`, `+caos aceitar`, `+caos resgatar`.
- Proprietário: `+caos black`, `+caos soltar @usuario`, `+caospresidio @usuario`, subcomandos `moedas`, `evento`, `chuva`, `anistia` (consulte o menu para argumentos). BLACK CARD é saldo virtual ilimitado do proprietário, não dinheiro real.

### BEYOND 5.0 — interação

`+enquete Pergunta | Sim | Não` cria enquete com 2–12 opções; `+worldboss` inicia batalha por reações; `+corridaviva` inicia corrida; `+beyondresultado` consulta resultado; `+beyondcancelar` cancela evento conforme permissões.

### SMART 6.1 — exemplos

| Comando | Uso |
| --- | --- |
| `+lembrete 10m \| pagar internet` | Lembrete |
| `+smartagendar 10m \| mensagem` | Agendamento |
| `+smartnota texto` | Anotação |
| `+smarttarefa texto` | Tarefa |
| `+smartconcluir ID` | Concluir tarefa |
| `+smartcancelar ID` | Cancelar agendamento |
| `+smartgasto 50 Alimentação` | Registrar despesa |
| `+smartreceita 1500 Salário` | Registrar receita |
| `+smartdividir 100 4` | Dividir conta |
| `+calculadora 50*2` | Calcular |
| `+clima Recife` | Consultar clima |
| `+smartstatus` / `+smartbackup` | Proprietário; backup no privado |

Execute `+smart` após reiniciar para ativar o agendador. `+receita` distingue entrada financeira numérica de receita culinária. `+agendar`, `+melhorar`, `+mp4`, `+mp3` e `+gif` já possuem usos originais; prefira aliases SMART específicos quando aplicável. OCR requer Tesseract; extração de PDF requer Poppler; análise de imagem por IA pode exigir `OPENAI_API_KEY`. Rastreamento fornece link, upscale é redimensionamento e stickerpack não é um pacote nativo completo. Dados pessoais são armazenados localmente em JSON; proteja backups.

### MUSIC 8.1 — YouTube

```text
+playmusic Tayara Andreza, Dadá Boladão - Falsidade
+playmusic 1
+musicsearch Nome do artista
+musicinfo 1
+musicfavoritar 1
+musicplaylist Minha lista | 1
```

Pesquisa até dez resultados e apresenta cinco; escolha pelo número ou envie URL do YouTube. MP3 de 192 kbps, até 10 minutos e 20 MB; download condicionado à licença Creative Commons identificada, caso contrário retorna link. Favoritos e playlists no privado. Responda a um áudio autorizado para `+musicbass`, `+musicslowed`, `+musicnightcore`, `+music8d` ou `+musicreverse`; `+musicvideo` converte vídeo enviado. `+musictrend` é busca textual, não ranking oficial. O `+play` original continua usando Spider X.

### Dependências dos módulos adicionais

**Windows (PowerShell):**

```powershell
winget install --id yt-dlp.yt-dlp -e
winget install --id Gyan.FFmpeg -e
```

Instale também Tesseract e Poppler e adicione seus executáveis ao PATH para OCR/PDF.

**Termux:**

```sh
pkg install python ffmpeg tesseract poppler -y
pip install -U "yt-dlp[default]"
```

**VPS Debian/Ubuntu:**

```sh
sudo apt install -y ffmpeg tesseract-ocr tesseract-ocr-por poppler-utils pipx
pipx install "yt-dlp[default]"
pipx ensurepath
```

Na raiz do bot, para SMART: `npm install qrcode pdfkit` (em armazenamento compartilhado do Termux, acrescente `--no-bin-links`). Verifique `yt-dlp --version`, `ffmpeg -version`, `tesseract --version` e `pdftotext -v`. A pesquisa/download pode depender de atualizações do yt-dlp e de requisitos adicionais do YouTube.

### PERFORMANCE — reconexão

O loader otimizado, quando instalado, ignora eventos que não sejam `notify`, mensagens com mais de 60 segundos e duplicatas; cache de 5 minutos limitado a 20 mil registros. `DEBUG: true` em `src/loader.js` exibe contagens. Não é necessário apagar a sessão para aplicar a alteração. Mensagens legítimas atrasadas também podem ser descartadas; sincronização interna do Baileys ainda pode causar demora. Comandos de monitoramento adicionais não foram implementados; `+ping` original permanece disponível.

### Estado dos módulos

GAMES, CHAOS, BEYOND, SMART e MUSIC são extensões distribuídas separadamente; o catálogo descreve os pacotes disponíveis, não confirma que todos estejam instalados no repositório remoto. CINE SYSTEM e comandos adicionais de performance são propostas, não comandos disponíveis. Teste os módulos após instalar e mantenha cópias dos bancos de dados e da configuração; não publique tokens nem credenciais de sessão.

## Auto responder

O BOT・AETHAELメ possui um auto-responder embutido, edite o arquivo em `./database/auto-responder.json`:

```json
[
    {
        "match": "Oi",
        "answer": "Olá, tudo bem?"
    },
    {
        "match": "Tudo bem",
        "answer": "Estou bem, obrigado por perguntar"
    },
    {
        "match": "Qual seu nome",
        "answer": "Meu nome é BOT・AETHAELメ"
    }
]
```

## Onde fica o menu do bot?

O menu do bot fica dentro da pasta `src` no arquivo chamado `menu.js`

## Onde modifico a mensagem de boas vindas e quando alguém sai do grupo?

As mensagens ficam dentro da pasta `src` no arquivo chamado `messages.js`

## Diagrama de como os comandos funcionam

```mermaid
sequenceDiagram
    autonumber
    participant User as 👤 Usuário
    participant Bot as 🤖 BOT・AETHAELメ
    participant Cmd as 📂 Arquivo do Comando

    Note over User,Cmd: 🚀 QUANDO VOCÊ MANDA UM COMANDO

    %% ========== USUÁRIO ENVIA ==========
    rect rgb(230, 240, 255)
        Note over User,Bot: 1️⃣ Usuário envia comando
        User->>Bot: +menu
        Note over Bot: Bot recebe a mensagem
    end

    %% ========== BOT PROCESSA ==========
    rect rgb(240, 255, 240)
        Note over Bot: 2️⃣ Bot verifica e procura o comando
        
        Bot->>Bot: Verifica se o grupo está ativo
        Bot->>Bot: Verifica se o prefixo está correto (+)
        Bot->>Bot: Procura o comando "menu"
        
        Note over Bot: Busca em:<br/>📁 src/commands/owner/<br/>📁 src/commands/admin/<br/>📁 src/commands/member/
        
        Bot->>Bot: ✅ Encontrou: member+menu.js
        Bot->>Bot: Verifica se você tem permissão
        
        Note over Bot: Permissão baseada na pasta:<br/>• owner/ = só dono do bot<br/>• admin/ = admins do grupo<br/>• member/ = qualquer um
    end

    %% ========== COMANDO EXECUTA ==========
    rect rgb(255, 250, 230)
        Note over Bot,Cmd: 3️⃣ Executa o arquivo do comando
        
        Bot->>Cmd: Chama menu.js
        
        Note over Cmd: O arquivo menu.js recebe tudo pronto:<br/>• sendReply (enviar resposta)<br/>• sendImage (enviar imagem)<br/>• args (argumentos do comando)<br/>• e mais 50+ funções prontas!
        
        Cmd->>Cmd: Lógica do comando menu:
        Note over Cmd: 1. Carrega imagem do menu<br/>2. Monta o texto com comandos<br/>3. Envia imagem + texto
        
        Cmd->>Bot: sendImageFromFile(imagem, texto)
    end

    %% ========== RESPOSTA ==========
    rect rgb(230, 255, 230)
        Note over Bot,User: 4️⃣ Bot responde
        Bot->>User: 📱 Envia o menu
        Note over User: ✅ Você recebe a resposta!
    end
```

## Diagrama de como funcionam os middlewares (interceptadores) de recepção e saída

```mermaid
sequenceDiagram
    autonumber
    participant Admin as 👮 Admin
    participant Bot as 🤖 BOT・AETHAELメ
    participant User as 👤 Novo Membro

    Note over Admin,User: 🚀 QUANDO ALGUÉM ENTRA OU SAI DO GRUPO

    %% ========== ALGUÉM ENTRA ==========
    rect rgb(230, 240, 255)
        Note over Admin,User: ✅ Alguém entra no grupo
        
        Admin->>Bot: Adiciona @João ao grupo
        Bot->>Bot: Detecta que alguém entrou
        
        Bot->>Bot: Boas-vindas está ativada?<br/>(comando: +welcome 1)
        
        alt Boas-vindas ativada
            Bot->>Bot: Pega mensagem de boas-vindas
            Note over Bot: Substitui:<br/>@member → João<br/>@group → Nome do grupo
            Bot->>User: 👋 "Bem-vindo João ao grupo XYZ!"
            Note over User: ✅ Novo membro recebe mensagem
        else Boas-vindas desativada
            Note over Bot: ℹ️ Não faz nada
        end
    end

    %% ========== ALGUÉM SAI ==========
    rect rgb(240, 255, 240)
        Note over Admin,User: ❌ Alguém sai do grupo
        
        Admin->>Bot: Remove @Maria do grupo
        Bot->>Bot: Detecta que alguém saiu
        
        Bot->>Bot: Mensagem de saída está ativada?<br/>(comando: +exit 1)
        
        alt Mensagem de saída ativada
            Bot->>Bot: Pega mensagem de despedida
            Note over Bot: Substitui:<br/>@member → Maria<br/>@group → Nome do grupo
            Bot->>Admin: 👋 "Maria saiu do grupo XYZ"
            Note over Admin: ✅ Grupo recebe notificação
        else Mensagem de saída desativada
            Note over Bot: ℹ️ Não faz nada
        end
        
        Bot->>Bot: Limpa dados de Maria<br/>(se ela estava mutada, etc)
    end
```

## Custom Middleware - Personalize o bot sem modificar arquivos principais

O arquivo `src/middlewares/customMiddleware.js` permite adicionar lógica personalizada sem mexer nos arquivos core do bot.

### Quando usar?

- ✅ Adicionar comportamentos personalizados
- ✅ Criar logs customizados
- ✅ Implementar lógica específica por grupo
- ✅ Reagir a eventos automáticos

### Exemplos práticos

#### Exemplo 1: Reagir automaticamente a mensagens

```javascript
export async function customMiddleware({ socket, webMessage, type, commonFunctions }) {
  if (type === "message" && commonFunctions) {
    const { userMessageText } = commonFunctions;
    if (userMessageText?.toLowerCase() === "oi") {
      await socket.sendMessage(webMessage.key.remoteJid, {
        react: { text: "👋", key: webMessage.key }
      });
    }
  }
}
```

#### Exemplo 2: Log quando alguém entra no grupo

```javascript
export async function customMiddleware({ webMessage, type, action }) {
  if (type === "participant" && action === "add") {
    console.log("Novo membro:", webMessage.messageStubParameters[0]);
  }
}
```

#### Exemplo 3: Mensagem personalizada em grupo específico

```javascript
export async function customMiddleware({ type, action, commonFunctions }) {
  const grupoVIP = "120363123456789012@g.us";
  
  if (type === "participant" && action === "add" && commonFunctions?.remoteJid === grupoVIP) {
    const { sendReply } = commonFunctions;
    await sendReply("🎉 Bem-vindo ao grupo VIP!");
  }
}
```

#### Exemplo 4: Usar funções avançadas do bot

```javascript
export async function customMiddleware({ type, commonFunctions }) {
  if (type === "message" && commonFunctions) {
    const {
      sendReply,
      sendSuccessReply,
      args,
      userMessageText,
      isImage,
      downloadImage,
    } = commonFunctions;
    
    // Sua lógica personalizada aqui
  }
}
```

### Parâmetros disponíveis

| Parâmetro | Tipo | Descrição |
|-----------|------|----------|
| `socket` | Object | Socket do Baileys para enviar mensagens |
| `webMessage` | Object | Mensagem completa do WhatsApp |
| `type` | String | "message" ou "participant" |
| `commonFunctions` | Object/null | Todas as funções do bot (null para eventos de participantes) |
| `action` | String | "add" ou "remove" (apenas em eventos de participantes) |
| `data` | String | Dados do participante (apenas em eventos de participantes) |

## Estrutura de pastas

- 📁 .github ➔ _workflows de CI/CD e arquivo para o agente do copilot_
- 📁 assets ➔ _arquivos de mídia_
  - 📁 auth ➔ _arquivos da conexão do bot_
  - 📁 images ➔ _arquivos de imagem_
    - 📁 funny ➔ _gifs de comandos de diversão_
  - 📁 samples ➔ _arquivos de exemplo para testes_
  - 📁 temp ➔ _arquivos temporários_
- 📁 database ➔ _arquivos de dados_
- 📁 diagrams ➔ _diagramas de fluxos de dados e execução do Bot_
- 📁 node_modules ➔ _módulos do Node.js_
- 📁 scripts ➔ _scripts de apoio, incluindo o patch de botões e listas do Baileys_
- 📁 src ➔ _código fonte do bot (geralmente você mexerá mais aqui)_
  - 📁 @types ➔ _pasta onde fica as definições de tipos_
  - 📁 commands ➔ _pasta onde ficam os comandos_
    - 📁 admin ➔ _pasta onde ficam os comandos administrativos_
    - 📁 member ➔ _pasta onde ficam os comandos gerais (todos poderão utilizar)_
      - 📁 exemplos ➔ _pasta de exemplos apenas para exploração e reaproveitamento em comandos próprios_
    - 📁 owner ➔ _pasta onde ficam os comandos de dono (grupo e bot)_
    - 📝🤖-como-criar-comandos.js ➔ _arquivo de exemplo de como criar um comando_
  - 📁 errors ➔ _classes de erros usadas nos comandos_
  - 📁 middlewares ➔ _interceptadores de requisições_
  - 📁 services ➔ _serviços diversos_
  - 📁 test ➔ _testes_
  - 📁 utils ➔ _utilitários_
  - 📝 config.js ➔ _arquivo de configurações do bot_
  - 📝 connection.js ➔ _script de conexão do bot com a biblioteca Baileys_
  - 📝 index.js ➔ _script ponto de entrada do bot_
  - 📝 loader.js ➔ _script de carga de funções_
  - 📝 menu.js ➔ _menu do bot_
  - 📝 messages.js ➔ _arquivos de mensagens de boas vindas e saída_
  - 📝 test.js ➔ _script de testes_
- 📝 .gitignore ➔ _arquivo para não subir certas pastas no GitHub_
- 📝 ⚡-cases-estao-aqui.js ➔ _easter egg_
- 📝 AGENTS.md ➔ _arquivo de instruções para IA's_
- 📝 CLAUDE.md ➔ _arquivo de instruções para a IA Claude_
- 📝 GEMINI.md ➔ _arquivo de instruções para a IA Gemini_
- 📝 CONTRIBUTING.md ➔ _guia de contribuição_
- 📝 LICENSE ➔ _arquivo de licença_
- 📝 package-lock.json ➔ _arquivo de cache das dependências do bot_
- 📝 package.json ➔ _arquivo de definição das dependências do bot_
- 📝 README.md ➔ _esta documentação_
- 📝 reset-qr-auth.sh ➔ _arquivo para excluir as credenciais do bot_
- 📝 update.sh ➔ _arquivo de atualização do bot_

## Atualizar o bot

Execute `bash update.sh`

## Testes

Execute `npm run test:all`

## Erros comuns

### 📁 Operação negada ao extrair a pasta

O erro abaixo acontece quando é feito o download do arquivo ZIP direto no celular em algumas versões do apk ZArchiver e também de celulares sem root.

Para resolver, siga o [tutorial de instalação via git clone](#instalação-no-termux).

![erro comum 1](./assets/images/erro-comum-1.jpg)

### 🔄 Remoção dos arquivos de sessão e conectar novamente

Caso dê algum erro na conexão, digite o seguinte comando:

```sh
bash reset-qr-auth.sh
```

Depois, remova o dispositivo do WhatsApp indo nas configurações do WhatsApp em "dispositivos conectados" e repita
o procedimento de iniciar o bot com `npm start`.

### ⏱️ Erro `rate-overlimit` após muito tempo offline

Quando o bot fica muito tempo desligado (por exemplo, horas ou um dia inteiro), ao religar ele pode tentar processar muitas mensagens acumuladas de uma vez.
Isso pode disparar erro de `rate-overlimit` durante a sincronização.

![erro comum 3](./assets/images/erro-comum-3.png)

Se o erro persistir após aguardar o limite de requisições, considere reiniciar a autenticação do Baileys (isso remove a sessão atual):

```sh
bash reset-qr-auth.sh
```

Em seguida, conecte o número novamente no WhatsApp em "dispositivos conectados".

### 🔐 Permission denied (permissão negada) ao acessar `cd /sdcard`

![erro comum 2](./assets/images/erro-comum-2.png)

Abra o termux, digite `termux-setup-storage` e depois, aceite as permissões

### ⚙️ Você configura o token da Spider API, prefixo, etc e o bot não reconhece

Verifique se você não tem dois BOT・AETHAELメ's rodando no seu celular, muitas pessoas baixam o zip e seguem o tutorial, porém, **o tutorial não explica pelo zip, e sim, pelo git clone**.

Geralmente as pessoas que cometem esse erro, ficam com dois bots:

1. O primeiro dentro da `/sdcard`
2. O segundo na pasta `/storage/emulated/0/Download`, que no zip fica como `BOtT-AETHAEL-main`

Você deve apagar um dos bots e tanto configurar quanto executar **apenas um**

## Contribuindo com o projeto

O projeto personalizado é mantido por **AETHAEL**. Consulte o [repositório](https://github.com/aethaeljs/BOtT-AETHAEL) para acompanhar o código e as alterações. Modificações e forks devem respeitar a licença do projeto.

## Licença

[GPL-3.0](https://github.com/aethaeljs/BOtT-AETHAEL/blob/main/LICENSE)

Este projeto está licenciado sob a Licença Pública Geral GNU (GPL-3.0).
Isso significa que:

- Você pode usar este código como quiser, seja para projetos pessoais ou comerciais.
- Você pode modificar o código para adaptá-lo às suas necessidades.
- Você pode compartilhar ou vender o código, mesmo modificado, mas precisa:
  - Preservar os avisos de autoria, direitos autorais e licença aplicáveis.
  - Tornar o código modificado disponível sob a mesma licença GPL-3.0.

O que você não pode fazer:

- Ao distribuir versões modificadas abrangidas pela GPL-3.0, disponibilize o código-fonte correspondente sob a mesma licença. Modificações exclusivamente privadas não precisam ser publicadas.

Consulte o arquivo `LICENSE` para os termos completos.

## Personalização BOT・AETHAELメ

- Prefixo padrão: `+`.
- Nome do bot: `BOT・AETHAELメ`.
- Imagem principal do menu: `assets/images/aethael-bot.png`.
- Regras por grupo: `+regras`, `+regras definir <texto>`, `+regras apagar`. Somente o `OWNER_LID` configurado em `src/config.js` pode editar.
- Mensagem de entrada: `+welcome 1` para ativar e `+welcome-msg <texto>` para personalizar.
- Mensagem de saída: `+exit 1` para ativar e `+exit-msg <texto>` para personalizar.
- Use `@member` para mencionar a pessoa e `@group` para inserir o nome do grupo nas mensagens de entrada/saída. Use `+welcome-msg reset` ou `+exit-msg reset` para voltar ao padrão.
- Figurinhas: limite de 10 por pessoa por dia, global entre grupos, renovado à meia-noite de Brasília. O dono e pessoas autorizadas por `+sticker-liberar` ficam sem limite. Para retirar a autorização, use `+sticker-revogar`.
- Vídeos para figurinhas: até 60 segundos; o processamento mantém a proporção e usa bordas transparentes quando necessário.
- `+hidetag`: marca o grupo, identifica quem executou e apaga a mensagem original do comando.
- `+verdade`, `+desafio` e `+vddoudesafio`: banco com mais de 50 perguntas e mais de 50 desafios.

### Instalação rápida no Windows

1. Instale Node.js 24.x em https://nodejs.org/.
2. Extraia o ZIP e abra a pasta `BOT-AETHAEL`.
3. Execute `INSTALAR-DEPENDENCIAS.bat`.
4. Configure `OWNER_LID` e `BOT_LID` em `src/config.js`.
5. Instale FFmpeg e adicione a pasta `bin` ao PATH do Windows (necessário para converter mídias).
6. Execute `INICIAR-BOT.bat`.

Se o WhatsApp rejeitar um WebP animado longo ou muito pesado, o bot envia o vídeo original de até 60 segundos como vídeo comum, mantendo sua proporção. O instalador executa `npm ci` para instalar todas as dependências declaradas, incluindo Baileys.
