
import {
  generateWAMessageFromContent,
  getMediaKeys,
  prepareWAMessageMedia,
  proto,
} from "baileys";

import {
  createCipheriv,
  createHash,
  createHmac,
  timingSafeEqual,
} from "node:crypto";

const FIELD_STICKER = 26;
const FIELD_STICKER_AUDIO = 26;
const FIELD_SOUND_WRAPPER = 134;
const FIELD_FUTURE_PROOF_MESSAGE = 1;
const SIDECAR_CHUNK = 64 * 1024;

export const SOUND_STICKER_BYTES = Symbol.for(
  "aethael.sound-sticker.wrapper",
);

function varint(value) {
  const bytes = [];

  do {
    let byte = value % 128;
    value = Math.floor(value / 128);

    if (value) byte |= 0x80;

    bytes.push(byte);
  } while (value);

  return Buffer.from(bytes);
}

function lengthField(field, payload) {
  return Buffer.concat([
    varint(field * 8 + 2),
    varint(payload.length),
    payload,
  ]);
}

function buildSoundStickerWrapper(sticker, audio) {
  const stickerBytes = Buffer.concat([
    proto.Message.StickerMessage.encode(sticker).finish(),
    lengthField(
      FIELD_STICKER_AUDIO,
      proto.Message.AudioMessage.encode(audio).finish(),
    ),
  ]);

  const innerMessage = lengthField(
    FIELD_STICKER,
    stickerBytes,
  );

  return lengthField(
    FIELD_FUTURE_PROOF_MESSAGE,
    innerMessage,
  );
}

let encoderInstalled = false;

export function installSoundStickerEncoder() {
  if (encoderInstalled) return;

  const original = proto.Message.encode;

  proto.Message.encode = function encode(message, writer) {
    const wrapper = message?.[SOUND_STICKER_BYTES];

    if (!wrapper) {
      return original.call(proto.Message, message, writer);
    }

    // Mantém stickerMessage visível para o Baileys identificar
    // o tipo de mídia, mas envia o envelope sonoro no protobuf.
    const { stickerMessage, ...rest } = message;

    const output = original.call(
      proto.Message,
      rest,
      writer,
    );

    output
      .uint32(FIELD_SOUND_WRAPPER * 8 + 2)
      .bytes(wrapper);

    return output;
  };

  encoderInstalled = true;
}

async function createStreamingSidecar(
  audio,
  mediaKey,
  fileEncSha256,
) {
  const { iv, cipherKey, macKey } = await getMediaKeys(
    Buffer.from(mediaKey),
    "audio",
  );

  if (!iv || !cipherKey || !macKey) {
    throw new Error("Não foi possível derivar as chaves do áudio.");
  }

  const cipher = createCipheriv(
    "aes-256-cbc",
    cipherKey,
    iv,
  );

  const encrypted = Buffer.concat([
    cipher.update(audio),
    cipher.final(),
  ]);

  const mac = createHmac("sha256", macKey)
    .update(iv)
    .update(encrypted)
    .digest()
    .subarray(0, 10);

  const hash = createHash("sha256")
    .update(encrypted)
    .update(mac)
    .digest();

  const expectedHash = Buffer.from(fileEncSha256);

  if (
    hash.length !== expectedHash.length ||
    !timingSafeEqual(hash, expectedHash)
  ) {
    throw new Error(
      "A validação criptográfica do áudio falhou.",
    );
  }

  const parts = [];

  for (
    let start = 0;
    start < encrypted.length;
    start += SIDECAR_CHUNK
  ) {
    const previous =
      start === 0
        ? iv
        : encrypted.subarray(start - 16, start);

    const chunk = encrypted.subarray(
      start,
      start + SIDECAR_CHUNK,
    );

    parts.push(
      createHmac("sha256", macKey)
        .update(previous)
        .update(chunk)
        .digest()
        .subarray(0, 10),
    );
  }

  return Buffer.concat(parts);
}

export async function sendSoundSticker(
  socket,
  jid,
  {
    sticker,
    audio,
    durationMs,
    quoted,
  },
) {
  if (!socket.user?.id) {
    throw new Error("O bot ainda não está conectado ao WhatsApp.");
  }

  const options = {
    upload: socket.waUploadToServer,
    mediaUploadTimeoutMs: 60_000,
  };

  // Prepara o WebP como figurinha.
  const visual = await prepareWAMessageMedia(
    {
      sticker,
      isAnimated: true,
      width: 512,
      height: 512,
    },
    options,
  );

  // Prepara o áudio como mídia Opus.
  const sound = await prepareWAMessageMedia(
    {
      audio,
      mimetype: "audio/ogg; codecs=opus",
      seconds: Math.max(1, Math.ceil(durationMs / 1000)),
    },
    options,
  );

  const audioMessage = sound.audioMessage;

  if (
    !visual.stickerMessage ||
    !audioMessage?.mediaKey ||
    !audioMessage?.fileEncSha256
  ) {
    throw new Error(
      "Não foi possível preparar a figurinha e o áudio.",
    );
  }

  audioMessage.streamingSidecar =
    await createStreamingSidecar(
      audio,
      audioMessage.mediaKey,
      audioMessage.fileEncSha256,
    );

  const message = generateWAMessageFromContent(
    jid,
    visual,
    {
      userJid: socket.user.id,
      quoted,
    },
  );

  const content = message.message;

  if (!content?.stickerMessage || !message.key?.id) {
    throw new Error("Não foi possível montar a mensagem sonora.");
  }

  content.stickerMessage.isAnimated = true;

  content[SOUND_STICKER_BYTES] =
    buildSoundStickerWrapper(
      content.stickerMessage,
      audioMessage,
    );

  installSoundStickerEncoder();

  await socket.relayMessage(
    jid,
    content,
    {
      messageId: message.key.id,
    },
  );

  return message.key.id;
}
