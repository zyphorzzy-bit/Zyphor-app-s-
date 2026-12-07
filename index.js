
// ============================================
// ZYPHOR BOT — PARTE 1/8
// BASE PRINCIPAL, IMPORTAÇÕES E CONFIGURAÇÕES
// ============================================

const {
  Client,
  GatewayIntentBits,
  Partials,
  Events,
  PermissionsBitField,
  ActivityType,
  ChannelType,
  MessageFlags,
  ContainerBuilder,
  TextDisplayBuilder,
  SeparatorBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ChannelSelectMenuBuilder,
  RoleSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  SlashCommandBuilder
} = require("discord.js");

const Groq = require("groq-sdk");
const fs = require("node:fs/promises");
const path = require("node:path");

// ============================================
// CONFIGURAÇÕES PRINCIPAIS
// ============================================

const BOT_NAME = "Zyphor";
const VERSION = "2.0.0";

const PREFIX = "z!";

const MAIN_OWNER_ID = "1533306874513068093";

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const GROQ_API_KEY = process.env.GROQ_API_KEY;

const AI_MODEL = "openai/gpt-oss-120b";

const STATUS_CONFIG = {
  enabled: true,
  type: ActivityType.Streaming,
  name: "Zyphor App's",
  url: "https://www.twitch.tv/discord"
};

// ============================================
// CLIENT DISCORD
// ============================================

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildPresences
  ],

  partials: [
    Partials.Channel,
    Partials.Message,
    Partials.User,
    Partials.GuildMember
  ]
});

// ============================================
// API GROQ
// ============================================

const groq = GROQ_API_KEY
  ? new Groq({ apiKey: GROQ_API_KEY })
  : null;

// ============================================
// CAMINHOS DOS ARQUIVOS
// ============================================

const ROOT = __dirname;

const DATA_FILE = path.join(ROOT, "data.json");

const STORAGE_DIR = path.join(ROOT, "storage");
const SERVERS_DIR = path.join(STORAGE_DIR, "servers");
const BACKUPS_DIR = path.join(STORAGE_DIR, "backups");

// ============================================
// DADOS EM MEMÓRIA
// ============================================

let globalData = null;

const guildConfigs = new Map();
const fileLocks = new Map();

const aiHistory = new Map();
const aiCooldowns = new Map();

const openTickets = new Map();
const warningCache = new Map();

const commandStats = {
  executed: 0,
  errors: 0
};

// ============================================
// UTILITÁRIOS
// ============================================

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function isMainOwner(userId) {
  return String(userId) === MAIN_OWNER_ID;
}

function safeText(value, max = 1900) {
  return String(value ?? "")
    .replace(/@everyone/g, "@\u200beveryone")
    .replace(/@here/g, "@\u200bhere")
    .slice(0, max);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function randomId(length = 8) {
  return Array.from(
    { length },
    () => Math.floor(Math.random() * 16).toString(16)
  ).join("");
}

function getServerFile(guildId) {
  return path.join(SERVERS_DIR, `${guildId}.json`);
}

function getBackupFile(guildId) {
  return path.join(BACKUPS_DIR, `${guildId}.json`);
}

function hasPermission(member, permission) {
  try {
    return Boolean(member?.permissions?.has(permission));
  } catch {
    return false;
  }
}

function isBotOwner(userId) {
  return isMainOwner(userId);
}

// ============================================
// ESTRUTURA PADRÃO DO DATA.JSON
// ============================================

function createDefaultGlobalData() {
  return {
    version: VERSION,

    bot: {
      name: BOT_NAME,
      prefix: PREFIX,
      language: "pt-BR",
      aiModel: AI_MODEL
    },

    owners: [
      MAIN_OWNER_ID
    ],

    status: {
      enabled: true,
      type: "STREAMING",
      name: "Zyphor App's",
      url: "https://www.twitch.tv/discord",
      editableOnlyByOwner: true
    },

    statistics: {
      servers: 0,
      users: 0,
      commandsExecuted: 0
    },

    globalSettings: {
      maintenance: false,
      defaultCooldown: 5,
      defaultHistoryLimit: 12
    },

    servers: {},

    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

// ============================================
// ESTRUTURA PADRÃO DE CADA SERVIDOR
// ============================================

function createDefaultConfig(guildId) {
  return {
    version: VERSION,
    guildId,

    general: {
      prefix: PREFIX,
      language: "pt-BR"
    },

    permissions: {
      configRoles: [],
      adminRoles: [],
      moderatorRoles: [],
      staffRoles: [],
      protectedRoles: []
    },

    ai: {
      enabled: true,
      model: AI_MODEL,
      exclusiveChannel: null,
      mentionMode: true,
      internetSearch: false,
      publicPageLookup: false,
      allowedRoles: [],
      cooldown: 5,
      historyLimit: 12,

      systemPrompt:
        "Você é Zyphor, um assistente virtual útil, educado e objetivo. Responda no idioma utilizado pelo usuário. Nunca invente informações."
    },

    tickets: {
      enabled: false,
      panelChannel: null,
      category: null,
      logChannel: null,
      supportRoles: [],
      oneTicketPerUser: true,
      transcript: true,
      feedback: true,
      welcomeMessage: "Olá! Nossa equipe irá ajudar você."
    },

    help: {
      enabled: false,
      channel: null,
      supportRoles: [],
      aiEnabled: true
    },

    moderation: {
      enabled: false,
      logChannel: null,
      moderatorRoles: [],
      warningRoles: [],
      warningActions: [],
      protectedRoles: [],
      defaultTimeout: 604800000
    },

    security: {
      enabled: false,
      logChannel: null,

      honeypot: {
        enabled: false,
        channel: null
      },

      antiSpam: {
        enabled: false,
        limit: 5,
        interval: 7000
      },

      antiFlood: {
        enabled: false
      },

      antiLink: {
        enabled: false,
        allowedDomains: []
      },

      antiGif: {
        enabled: false
      },

      antiSticker: {
        enabled: false
      },

      antiRaid: {
        enabled: false
      },

      antiBot: {
        enabled: false
      },

      antiChannelDelete: {
        enabled: false
      }
    },

    autoRoles: {
      enabled: false,
      roles: []
    },

    welcome: {
      enabled: false,
      channel: null,
      message: "Bem-vindo(a), {user}!"
    },

    goodbye: {
      enabled: false,
      channel: null,
      message: "Até mais, {user}!"
    },

    terms: {
      enabled: false,
      channel: null,
      role: null
    },

    feed: {
      enabled: false,
      uploadChannel: null,
      logChannel: null
    },

    notifications: {
      enabled: false,
      channel: null
    },

    panels: {
      configMessage: null,
      configChannel: null
    },

    statistics: {
      enabled: false,
      channel: null
    },

    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

// ============================================
// PREPARAÇÃO DO ARMAZENAMENTO
// ============================================

async function prepareStorage() {
  await fs.mkdir(STORAGE_DIR, { recursive: true });
  await fs.mkdir(SERVERS_DIR, { recursive: true });
  await fs.mkdir(BACKUPS_DIR, { recursive: true });

  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(
      DATA_FILE,
      JSON.stringify(createDefaultGlobalData(), null, 2),
      "utf8"
    );
  }
}

// ============================================
// SALVAMENTO SEGURO DE JSON
// ============================================

async function writeJson(file, data) {
  const tempFile = `${file}.${randomId(6)}.tmp`;

  await fs.writeFile(
    tempFile,
    JSON.stringify(data, null, 2),
    "utf8"
  );

  await fs.rename(tempFile, file);
}

async function readJson(file, fallback = null) {
  try {
    const content = await fs.readFile(file, "utf8");
    return JSON.parse(content);
  } catch {
    return fallback;
  }
}

// ============================================
// CONTROLE DE ACESSO AOS ARQUIVOS
// ============================================

async function withFileLock(file, callback) {
  const previous = fileLocks.get(file) || Promise.resolve();

  let release;

  const current = new Promise(resolve => {
    release = resolve;
  });

  fileLocks.set(file, current);

  await previous;

  try {
    return await callback();
  } finally {
    release();

    if (fileLocks.get(file) === current) {
      fileLocks.delete(file);
    }
  }
}

// ============================================
// CARREGAR DADOS GLOBAIS
// ============================================

async function loadGlobalData() {
  const saved = await readJson(DATA_FILE, null);

  const defaults = createDefaultGlobalData();

  globalData = {
    ...defaults,
    ...(saved || {}),

    bot: {
      ...defaults.bot,
      ...(saved?.bot || {})
    },

    status: {
      ...defaults.status,
      ...(saved?.status || {})
    },

    statistics: {
      ...defaults.statistics,
      ...(saved?.statistics || {})
    },

    globalSettings: {
      ...defaults.globalSettings,
      ...(saved?.globalSettings || {})
    },

    owners: [MAIN_OWNER_ID],

    servers: saved?.servers || {}
  };

  await saveGlobalData();

  return globalData;
}

async function saveGlobalData() {
  if (!globalData) return;

  globalData.owners = [MAIN_OWNER_ID];
  globalData.updatedAt = new Date().toISOString();

  await withFileLock(DATA_FILE, async () => {
    await writeJson(DATA_FILE, globalData);
  });
}

// ============================================
// CARREGAR CONFIGURAÇÃO DO SERVIDOR
// ============================================

async function loadGuildConfig(guildId) {
  const file = getServerFile(guildId);

  const saved = await readJson(file, null);
  const defaults = createDefaultConfig(guildId);

  const config = {
    ...defaults,
    ...(saved || {}),

    general: {
      ...defaults.general,
      ...(saved?.general || {})
    },

    permissions: {
      ...defaults.permissions,
      ...(saved?.permissions || {})
    },

    ai: {
      ...defaults.ai,
      ...(saved?.ai || {})
    },

    tickets: {
      ...defaults.tickets,
      ...(saved?.tickets || {})
    },

    help: {
      ...defaults.help,
      ...(saved?.help || {})
    },

    moderation: {
      ...defaults.moderation,
      ...(saved?.moderation || {})
    },

    security: {
      ...defaults.security,
      ...(saved?.security || {}),

      honeypot: {
        ...defaults.security.honeypot,
        ...(saved?.security?.honeypot || {})
      },

      antiSpam: {
        ...defaults.security.antiSpam,
        ...(saved?.security?.antiSpam || {})
      },

      antiFlood: {
        ...defaults.security.antiFlood,
        ...(saved?.security?.antiFlood || {})
      },

      antiLink: {
        ...defaults.security.antiLink,
        ...(saved?.security?.antiLink || {})
      },

      antiGif: {
        ...defaults.security.antiGif,
        ...(saved?.security?.antiGif || {})
      },

      antiSticker: {
        ...defaults.security.antiSticker,
        ...(saved?.security?.antiSticker || {})
      },

      antiRaid: {
        ...defaults.security.antiRaid,
        ...(saved?.security?.antiRaid || {})
      },

      antiBot: {
        ...defaults.security.antiBot,
        ...(saved?.security?.antiBot || {})
      },

      antiChannelDelete: {
        ...defaults.security.antiChannelDelete,
        ...(saved?.security?.antiChannelDelete || {})
      }
    },

    autoRoles: {
      ...defaults.autoRoles,
      ...(saved?.autoRoles || {})
    },

    welcome: {
      ...defaults.welcome,
      ...(saved?.welcome || {})
    },

    goodbye: {
      ...defaults.goodbye,
      ...(saved?.goodbye || {})
    },

    terms: {
      ...defaults.terms,
      ...(saved?.terms || {})
    },

    feed: {
      ...defaults.feed,
      ...(saved?.feed || {})
    },

    notifications: {
      ...defaults.notifications,
      ...(saved?.notifications || {})
    },

    panels: {
      ...defaults.panels,
      ...(saved?.panels || {})
    },

    statistics: {
      ...defaults.statistics,
      ...(saved?.statistics || {})
    }
  };

  guildConfigs.set(guildId, config);

  await saveGuildConfig(guildId, config);

  return config;
}

async function saveGuildConfig(guildId, config) {
  config.updatedAt = new Date().toISOString();

  guildConfigs.set(guildId, config);

  const file = getServerFile(guildId);

  await withFileLock(file, async () => {
    await writeJson(file, config);
  });

  return config;
}

async function getGuildConfig(guildId) {
  if (guildConfigs.has(guildId)) {
    return guildConfigs.get(guildId);
  }

  return loadGuildConfig(guildId);
}

// ============================================
// FIM DA PARTE 1/8
// NÃO INICIAR O BOT AINDA
// ============================================
// ============================================
// ZYPHOR BOT — PARTE 2/8
// PERMISSÕES E INTELIGÊNCIA ARTIFICIAL
// ============================================

// ============================================
// PERMISSÕES E AUTORIZAÇÕES
// ============================================

function hasAnyRole(member, roles = []) {
  if (!member || !Array.isArray(roles)) return false;

  return roles.some(roleId =>
    member.roles?.cache?.has(roleId)
  );
}

function canConfigureEverything(userId) {
  return isMainOwner(userId);
}

function canManageConfig(member, config) {
  if (!member) return false;

  const userId = member.id;

  // Apenas o proprietário principal pode configurar
  // os sistemas globais do Zyphor.
  if (isMainOwner(userId)) return true;

  // Administradores podem administrar recursos
  // locais permitidos, sem acesso global.
  return (
    hasPermission(member, PermissionsBitField.Flags.Administrator) ||
    hasAnyRole(member, config.permissions.configRoles)
  );
}

function canModerate(member, config) {
  if (!member) return false;

  return (
    isMainOwner(member.id) ||
    hasPermission(member, PermissionsBitField.Flags.Administrator) ||
    hasAnyRole(member, config.permissions.moderatorRoles)
  );
}

function canManageTickets(member, config) {
  if (!member) return false;

  return (
    isMainOwner(member.id) ||
    hasPermission(member, PermissionsBitField.Flags.Administrator) ||
    hasAnyRole(member, config.tickets.supportRoles)
  );
}

// ============================================
// RESPOSTAS SEGURAS
// ============================================

async function replySafe(message, content) {
  try {
    return await message.reply({
      content: safeText(content),
      allowedMentions: {
        repliedUser: false,
        parse: []
      }
    });
  } catch (error) {
    console.error("[ZYPHOR] Erro ao responder:", error.message);
    return null;
  }
}

async function interactionError(interaction, content) {
  const payload = {
    content: safeText(content),
    ephemeral: true,
    allowedMentions: { parse: [] }
  };

  try {
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(payload);
    } else {
      await interaction.reply(payload);
    }
  } catch (error) {
    console.error("[ZYPHOR] Erro de interação:", error.message);
  }
}

// ============================================
// IDENTIFICAÇÃO DA IA
// ============================================

function isAIChannel(message, config) {
  return Boolean(
    config.ai.exclusiveChannel &&
    message.channel.id === config.ai.exclusiveChannel
  );
}

function isMentioningZyphor(message) {
  return message.mentions.users.has(client.user.id);
}

function canUseAI(member, config) {
  const roles = config.ai.allowedRoles || [];

  if (isMainOwner(member?.id)) return true;

  if (roles.length === 0) return true;

  return hasAnyRole(member, roles);
}

// ============================================
// HISTÓRICO DE CONVERSAS
// ============================================

function getAIHistory(key, limit = 12) {
  if (!aiHistory.has(key)) {
    aiHistory.set(key, []);
  }

  const history = aiHistory.get(key);

  return history.slice(-limit);
}

function addAIHistory(key, role, content, limit = 12) {
  if (!aiHistory.has(key)) {
    aiHistory.set(key, []);
  }

  const history = aiHistory.get(key);

  history.push({
    role,
    content: String(content).slice(0, 6000)
  });

  while (history.length > limit * 2) {
    history.shift();
  }
}

function clearAIHistory(key) {
  aiHistory.delete(key);
}

// ============================================
// COOLDOWN DA IA
// ============================================

function checkAICooldown(userId, seconds = 5) {
  const now = Date.now();
  const previous = aiCooldowns.get(userId) || 0;

  if (now - previous < seconds * 1000) {
    return false;
  }

  aiCooldowns.set(userId, now);

  return true;
}

// ============================================
// PROMPT PRINCIPAL DO ZYPHOR
// ============================================

function buildAISystemPrompt(config, message) {
  const customPrompt = config.ai.systemPrompt || "";

  return `
Você é o Zyphor, assistente virtual de um servidor Discord.

REGRAS:
- Responda no idioma do usuário.
- Seja educado, natural e objetivo.
- Ajude com dúvidas sobre aplicativos, sites e plataformas.
- Explique processos passo a passo quando necessário.
- Não invente links, informações ou resultados.
- Não diga que visitou um site se não houve consulta real.
- Não solicite senhas, códigos de autenticação ou dados secretos.
- Se não souber algo, seja transparente.
- Quando a situação exigir atendimento humano, recomende a equipe.

IDENTIDADE:
Nome: Zyphor
Servidor: ${message.guild?.name || "Não informado"}

INSTRUÇÕES PERSONALIZADAS:
${customPrompt}
`.trim();
}

// ============================================
// CONEXÃO COM A API GROQ
// ============================================

async function askZyphorAI(message, config) {
  if (!groq) {
    throw new Error(
      "A API Groq não está configurada. Verifique GROQ_API_KEY."
    );
  }

  const userId = message.author.id;
  const historyKey = `${message.guild.id}:${userId}`;

  const history = getAIHistory(
    historyKey,
    config.ai.historyLimit
  );

  const userContent = message.content
    .replace(/<@!?\d+>/g, "")
    .trim();

  if (!userContent) {
    return "Olá! Como posso ajudar?";
  }

  const messages = [
    {
      role: "system",
      content: buildAISystemPrompt(config, message)
    },

    ...history,

    {
      role: "user",
      content: userContent.slice(0, 6000)
    }
  ];

  const completion = await groq.chat.completions.create({
    model: config.ai.model || AI_MODEL,

    messages,

    temperature: 0.7,

    max_tokens: 1200
  });

  const response = completion.choices?.[0]?.message?.content;

  if (!response) {
    throw new Error("A Groq não retornou uma resposta.");
  }

  const answer = String(response).trim();

  addAIHistory(
    historyKey,
    "user",
    userContent,
    config.ai.historyLimit
  );

  addAIHistory(
    historyKey,
    "assistant",
    answer,
    config.ai.historyLimit
  );

  return answer;
}

// ============================================
// DIVISÃO DE RESPOSTAS GRANDES
// ============================================

function splitAIResponse(content, maxLength = 1900) {
  const text = String(content || "");
  const chunks = [];

  let remaining = text;

  while (remaining.length > maxLength) {
    let cut = remaining.lastIndexOf("\n", maxLength);

    if (cut < maxLength * 0.5) {
      cut = remaining.lastIndexOf(" ", maxLength);
    }

    if (cut < maxLength * 0.5) {
      cut = maxLength;
    }

    chunks.push(remaining.slice(0, cut));
    remaining = remaining.slice(cut).trimStart();
  }

  if (remaining.length) {
    chunks.push(remaining);
  }

  return chunks;
}

// ============================================
// ENVIAR RESPOSTA DA IA
// ============================================

async function sendAIResponse(message, response) {
  const chunks = splitAIResponse(response);

  if (!chunks.length) return;

  for (let index = 0; index < chunks.length; index++) {
    const content = chunks[index];

    if (index === 0) {
      await message.reply({
        content,
        allowedMentions: {
          repliedUser: false,
          parse: []
        }
      });
    } else {
      await message.channel.send({
        content,
        allowedMentions: {
          parse: []
        }
      });
    }
  }
}

// ============================================
// PROCESSAMENTO DE MENSAGENS DA IA
// ============================================

async function handleAIMessage(message) {
  if (!message.guild) return;
  if (message.author.bot) return;
  if (!client.user) return;

  const config = await getGuildConfig(message.guild.id);

  if (!config.ai.enabled) return;

  const exclusive = isAIChannel(message, config);
  const mentioned = isMentioningZyphor(message);

  // No canal exclusivo, responde às mensagens.
  // Nos demais canais, responde quando mencionado.
  if (!exclusive && !mentioned) return;

  if (!canUseAI(message.member, config)) {
    return;
  }

  const cooldown = Number(config.ai.cooldown || 5);

  if (!checkAICooldown(message.author.id, cooldown)) {
    return;
  }

  if (!groq) {
    return replySafe(
      message,
      "Minha API de inteligência artificial ainda não está configurada."
    );
  }

  try {
    await message.channel.sendTyping();

    const response = await askZyphorAI(message, config);

    await sendAIResponse(message, response);

  } catch (error) {
    console.error("[ZYPHOR IA]", error);

    await replySafe(
      message,
      "Tive um problema ao consultar minha inteligência artificial. Tente novamente daqui a pouco."
    );
  }
}

// ============================================
// COMANDOS DE IA
// ============================================

async function handleAICommand(message, args, config) {
  const subcommand = (args[0] || "").toLowerCase();

  if (subcommand === "limpar") {
    const key = `${message.guild.id}:${message.author.id}`;

    clearAIHistory(key);

    return replySafe(
      message,
      "Seu histórico de conversa com a IA foi limpo."
    );
  }

  if (subcommand === "status") {
    return replySafe(
      message,
      [
        "**Status da IA Zyphor**",
        `Ativada: ${config.ai.enabled ? "Sim" : "Não"}`,
        `Groq: ${groq ? "Conectada por configuração" : "API não configurada"}`,
        `Modelo: ${config.ai.model || AI_MODEL}`,
        `Canal exclusivo: ${config.ai.exclusiveChannel || "Não definido"}`,
        `Pesquisa na internet: ${config.ai.internetSearch ? "Ativada (integração ainda necessária)" : "Desativada"}`,
        `Consulta de páginas: ${config.ai.publicPageLookup ? "Ativada (integração ainda necessária)" : "Desativada"}`
      ].join("\n")
    );
  }

  return replySafe(
    message,
    "Use `z!ia status` ou `z!ia limpar`."
  );
}

// ============================================
// FIM DA PARTE 2/8
// ============================================
// ============================================
// ZYPHOR BOT — PARTE 3/8
// SEGURANÇA, HONEYPOT E PROTEÇÕES
// ============================================

// ============================================
// SISTEMA DE LOGS DE SEGURANÇA
// ============================================

async function sendSecurityLog(guild, config, content) {
  try {
    const channelId = config.security?.logChannel;

    if (!channelId) return;

    const channel = await guild.channels.fetch(channelId).catch(() => null);

    if (!channel || !channel.isTextBased()) return;

    await channel.send({
      content: safeText(content),
      allowedMentions: { parse: [] }
    });
  } catch (error) {
    console.error("[ZYPHOR SECURITY LOG]", error.message);
  }
}

// ============================================
// APAGAR MENSAGENS INDEVIDAS
// ============================================

async function deleteSecurityMessage(message) {
  try {
    if (message.deletable) {
      await message.delete();
      return true;
    }
  } catch (error) {
    console.error("[ZYPHOR DELETE]", error.message);
  }

  return false;
}

// ============================================
// SISTEMA HONEYPOT
// ============================================

async function handleHoneypot(message, config) {
  const honeypot = config.security?.honeypot;

  if (!honeypot?.enabled) return false;
  if (!honeypot.channel) return false;

  if (message.channel.id !== honeypot.channel) {
    return false;
  }

  if (message.author.bot) return true;

  const deleted = await deleteSecurityMessage(message);

  await sendSecurityLog(
    message.guild,
    config,
    [
      "**HONEYPOT — ALERTA**",
      `Usuário: ${message.author.tag} (${message.author.id})`,
      `Canal: <#${message.channel.id}>`,
      `Mensagem removida: ${deleted ? "Sim" : "Não"}`,
      `Horário: ${new Date().toLocaleString("pt-BR")}`
    ].join("\n")
  );

  return true;
}

// ============================================
// CONTROLE ANTI-SPAM
// ============================================

const spamTracker = new Map();

function registerSpamMessage(message, config) {
  const settings = config.security.antiSpam;

  const key = `${message.guild.id}:${message.author.id}`;
  const now = Date.now();

  const interval = Math.max(1000, Number(settings.interval) || 7000);
  const limit = Math.max(2, Number(settings.limit) || 5);

  const previous = spamTracker.get(key) || [];

  const recent = previous.filter(
    timestamp => now - timestamp < interval
  );

  recent.push(now);
  spamTracker.set(key, recent);

  return {
    detected: recent.length > limit,
    count: recent.length,
    limit
  };
}

// ============================================
// CONTROLE ANTI-FLOOD
// ============================================

const floodTracker = new Map();

function registerFloodMessage(message) {
  const key = `${message.guild.id}:${message.author.id}`;

  const now = Date.now();
  const previous = floodTracker.get(key) || [];

  const recent = previous.filter(
    timestamp => now - timestamp < 3000
  );

  recent.push(now);
  floodTracker.set(key, recent);

  return recent.length >= 4;
}

// ============================================
// DETECÇÃO DE LINKS
// ============================================

function containsLink(content) {
  return /(https?:\/\/|www\.|discord\.gg\/|discord\.com\/invite\/)/i.test(
    String(content || "")
  );
}

function isAllowedDomain(content, allowedDomains = []) {
  const links = String(content || "").match(
    /https?:\/\/[^\s]+/gi
  ) || [];

  if (!links.length) return false;

  try {
    return links.every(link => {
      const hostname = new URL(link).hostname.toLowerCase();

      return allowedDomains.some(domain => {
        const normalized = String(domain)
          .toLowerCase()
          .replace(/^https?:\/\//, "")
          .replace(/\/.*$/, "");

        return hostname === normalized ||
          hostname.endsWith(`.${normalized}`);
      });
    });
  } catch {
    return false;
  }
}

// ============================================
// ANTI-GIF E ANTI-STICKER
// ============================================

function containsGif(message) {
  const text = message.content || "";

  const gifLink =
    /tenor\.com\/view|giphy\.com\/gifs|\.gif(?:\?|$)/i.test(text);

  const gifAttachment = message.attachments.some(file =>
    file.name?.toLowerCase().endsWith(".gif")
  );

  return gifLink || gifAttachment;
}

function containsSticker(message) {
  return message.stickers?.size > 0;
}

// ============================================
// PROCESSAMENTO CENTRAL DE SEGURANÇA
// ============================================

async function handleSecurityMessage(message, config) {
  if (!message.guild) return false;
  if (message.author.bot) return false;

  const security = config.security;

  if (!security?.enabled) return false;

  // O Honeypot é verificado antes dos demais filtros.
  if (await handleHoneypot(message, config)) {
    return true;
  }

  const member = message.member;

  // Administradores e moderadores configurados
  // não são submetidos aos filtros automáticos.
  const exempt =
    hasPermission(member, PermissionsBitField.Flags.Administrator) ||
    hasAnyRole(member, config.permissions.moderatorRoles);

  if (exempt || isMainOwner(message.author.id)) {
    return false;
  }

  let reason = null;

  // ANTI-SPAM
  if (security.antiSpam?.enabled) {
    const result = registerSpamMessage(message, config);

    if (result.detected) {
      reason = "Anti-spam";
    }
  }

  // ANTI-FLOOD
  if (!reason && security.antiFlood?.enabled) {
    if (registerFloodMessage(message)) {
      reason = "Anti-flood";
    }
  }

  // ANTI-LINK
  if (!reason && security.antiLink?.enabled) {
    if (containsLink(message.content)) {
      const allowed = isAllowedDomain(
        message.content,
        security.antiLink.allowedDomains
      );

      if (!allowed) {
        reason = "Link não permitido";
      }
    }
  }

  // ANTI-GIF
  if (!reason && security.antiGif?.enabled) {
    if (containsGif(message)) {
      reason = "GIF não permitido";
    }
  }

  // ANTI-STICKER
  if (!reason && security.antiSticker?.enabled) {
    if (containsSticker(message)) {
      reason = "Sticker não permitido";
    }
  }

  if (!reason) return false;

  const deleted = await deleteSecurityMessage(message);

  await sendSecurityLog(
    message.guild,
    config,
    [
      "**ZYPHOR — PROTEÇÃO AUTOMÁTICA**",
      `Usuário: ${message.author.tag} (${message.author.id})`,
      `Canal: <#${message.channel.id}>`,
      `Motivo: ${reason}`,
      `Mensagem removida: ${deleted ? "Sim" : "Não"}`,
      `Horário: ${new Date().toLocaleString("pt-BR")}`
    ].join("\n")
  );

  return true;
}

// ============================================
// PROTEÇÃO CONTRA ENTRADA DE BOTS
// ============================================

async function handleBotJoin(member, config) {
  if (!config.security?.enabled) return;
  if (!config.security.antiBot?.enabled) return;
  if (!member.user.bot) return;

  const guild = member.guild;

  await sendSecurityLog(
    guild,
    config,
    [
      "**ZYPHOR — BOT DETECTADO**",
      `Bot: ${member.user.tag}`,
      `ID: ${member.id}`,
      "A entrada foi registrada para análise da equipe."
    ].join("\n")
  );
}

// ============================================
// PROTEÇÃO CONTRA EXCLUSÃO DE CANAIS
// ============================================

async function handleChannelDelete(channel) {
  if (!channel.guild) return;

  const config = await getGuildConfig(channel.guild.id);

  if (!config.security?.enabled) return;
  if (!config.security.antiChannelDelete?.enabled) return;

  await sendSecurityLog(
    channel.guild,
    config,
    [
      "**ZYPHOR — CANAL EXCLUÍDO**",
      `Canal: ${channel.name}`,
      `ID: ${channel.id}`,
      "A exclusão foi registrada para análise."
    ].join("\n")
  );
}

// ============================================
// DETECÇÃO DE ENTRADA EM MASSA
// ============================================

const joinTracker = new Map();

async function handleRaidJoin(member, config) {
  if (!config.security?.enabled) return;
  if (!config.security.antiRaid?.enabled) return;

  const guildId = member.guild.id;
  const now = Date.now();

  const previous = joinTracker.get(guildId) || [];

  const recent = previous.filter(
    timestamp => now - timestamp < 10000
  );

  recent.push(now);
  joinTracker.set(guildId, recent);

  if (recent.length >= 8) {
    await sendSecurityLog(
      member.guild,
      config,
      [
        "**ZYPHOR — POSSÍVEL RAID**",
        `Servidor: ${member.guild.name}`,
        `Entradas recentes: ${recent.length}`,
        "A equipe deve verificar a atividade."
      ].join("\n")
    );
  }
}

// ============================================
// LIMPEZA PERIÓDICA DOS REGISTROS
// ============================================

async function cleanSecurityTrackers() {
  const now = Date.now();

  for (const [key, values] of spamTracker) {
    const recent = values.filter(time => now - time < 30000);

    if (recent.length) {
      spamTracker.set(key, recent);
    } else {
      spamTracker.delete(key);
    }
  }

  for (const [key, values] of floodTracker) {
    const recent = values.filter(time => now - time < 10000);

    if (recent.length) {
      floodTracker.set(key, recent);
    } else {
      floodTracker.delete(key);
    }
  }

  for (const [key, values] of joinTracker) {
    const recent = values.filter(time => now - time < 30000);

    if (recent.length) {
      joinTracker.set(key, recent);
    } else {
      joinTracker.delete(key);
    }
  }
}

// ============================================
// FIM DA PARTE 3/8
// ============================================
// ============================================
// ZYPHOR BOT — PARTE 4/8
// MODERAÇÃO E ADVERTÊNCIAS
// ============================================

// ============================================
// VERIFICAÇÃO DE HIERARQUIA
// ============================================

function canModerateTarget(moderator, target) {
  if (!moderator || !target) return false;

  if (moderator.id === target.id) return false;

  if (target.id === MAIN_OWNER_ID) return false;

  if (moderator.guild.ownerId === target.id) return false;

  if (
    moderator.id !== moderator.guild.ownerId &&
    moderator.roles.highest.comparePositionTo(target.roles.highest) <= 0
  ) {
    return false;
  }

  return true;
}

// ============================================
// REGISTRO DE MODERAÇÃO
// ============================================

async function sendModerationLog(guild, config, content) {
  try {
    const channelId = config.moderation?.logChannel;

    if (!channelId) return;

    const channel = await guild.channels.fetch(channelId).catch(() => null);

    if (!channel?.isTextBased()) return;

    await channel.send({
      content: safeText(content),
      allowedMentions: { parse: [] }
    });
  } catch (error) {
    console.error("[ZYPHOR MODERATION LOG]", error.message);
  }
}

// ============================================
// LOCALIZAR MEMBRO
// ============================================

async function findGuildMember(guild, value) {
  const id = String(value || "").replace(/[<@!>]/g, "");

  if (!/^\d{17,20}$/.test(id)) return null;

  return guild.members.fetch(id).catch(() => null);
}

// ============================================
// ADVERTÊNCIAS
// ============================================

async function getWarnings(guildId, userId) {
  const file = getServerFile(guildId);

  const config = await getGuildConfig(guildId);

  if (!config.moderation.warnings) {
    config.moderation.warnings = {};
  }

  return config.moderation.warnings[userId] || [];
}

async function addWarning(guild, config, moderator, target, reason) {
  if (!config.moderation.warnings) {
    config.moderation.warnings = {};
  }

  if (!Array.isArray(config.moderation.warnings[target.id])) {
    config.moderation.warnings[target.id] = [];
  }

  const warning = {
    id: randomId(10),
    moderatorId: moderator.id,
    reason: safeText(reason || "Sem motivo informado", 500),
    createdAt: new Date().toISOString()
  };

  config.moderation.warnings[target.id].push(warning);

  await saveGuildConfig(guild.id, config);

  await sendModerationLog(
    guild,
    config,
    [
      "**ZYPHOR — ADVERTÊNCIA**",
      `Membro: ${target.user.tag} (${target.id})`,
      `Moderador: ${moderator.tag}`,
      `Motivo: ${warning.reason}`,
      `Total de advertências: ${config.moderation.warnings[target.id].length}`
    ].join("\n")
  );

  return config.moderation.warnings[target.id];
}

// ============================================
// REMOVER ADVERTÊNCIAS
// ============================================

async function removeWarning(guild, config, userId, warningId) {
  const warnings = config.moderation.warnings?.[userId];

  if (!Array.isArray(warnings)) return false;

  const index = warnings.findIndex(item => item.id === warningId);

  if (index === -1) return false;

  warnings.splice(index, 1);

  await saveGuildConfig(guild.id, config);

  return true;
}

// ============================================
// AÇÕES DE MODERAÇÃO
// ============================================

async function executeModerationAction({
  guild,
  moderator,
  target,
  action,
  reason,
  duration
}) {
  const config = await getGuildConfig(guild.id);

  if (!canModerate(moderator, config)) {
    return {
      success: false,
      message: "Você não possui permissão para moderar."
    };
  }

  if (!canModerateTarget(moderator, target)) {
    return {
      success: false,
      message: "Não é possível moderar esse membro devido à hierarquia."
    };
  }

  if (!hasPermission(guild.members.me, getRequiredPermission(action))) {
    return {
      success: false,
      message: "O Zyphor não possui a permissão necessária."
    };
  }

  const finalReason = safeText(
    `${reason || "Sem motivo informado"} | Moderador: ${moderator.user?.tag || moderator.id}`,
    450
  );

  try {
    if (action === "timeout") {
      const milliseconds = Math.min(
        Math.max(Number(duration) || 60000, 60000),
        2419200000
      );

      await target.timeout(milliseconds, finalReason);
    }

    else if (action === "kick") {
      await target.kick(finalReason);
    }

    else if (action === "ban") {
      await target.ban({
        reason: finalReason
      });
    }

    else {
      return {
        success: false,
        message: "Ação de moderação desconhecida."
      };
    }

    await sendModerationLog(
      guild,
      config,
      [
        `**ZYPHOR — ${action.toUpperCase()}**`,
        `Membro: ${target.user.tag} (${target.id})`,
        `Moderador: ${moderator.user?.tag || moderator.id}`,
        `Motivo: ${reason || "Não informado"}`,
        `Data: ${new Date().toLocaleString("pt-BR")}`
      ].join("\n")
    );

    return {
      success: true,
      message: `Ação ${action} executada com sucesso.`
    };

  } catch (error) {
    console.error("[ZYPHOR MODERATION]", error);

    return {
      success: false,
      message: "Não foi possível executar essa ação."
    };
  }
}

// ============================================
// PERMISSÕES EXIGIDAS POR AÇÃO
// ============================================

function getRequiredPermission(action) {
  const permissions = {
    timeout: PermissionsBitField.Flags.ModerateMembers,
    kick: PermissionsBitField.Flags.KickMembers,
    ban: PermissionsBitField.Flags.BanMembers
  };

  return permissions[action] || PermissionsBitField.Flags.Administrator;
}

// ============================================
// VERIFICAR ESCALONAMENTO DE ADVERTÊNCIAS
// ============================================

async function processWarningEscalation(guild, config, target) {
  const warnings = config.moderation.warnings?.[target.id] || [];

  const count = warnings.length;

  const rules = config.moderation.warningActions || [];

  const rule = rules
    .filter(item => Number(item.count) <= count)
    .sort((a, b) => Number(b.count) - Number(a.count))[0];

  if (!rule || !rule.action) return;

  // Ação automática não é executada sem uma regra válida
  // e uma configuração explícita.
  const action = rule.action;

  if (action === "timeout") {
    const duration = Math.min(
      Math.max(Number(rule.duration) || 60000, 60000),
      2419200000
    );

    await target.timeout(duration, "Escalonamento de advertências");
  }
}

// ============================================
// COMANDOS DE MODERAÇÃO
// ============================================

async function handleModerationCommand(message, args) {
  const config = await getGuildConfig(message.guild.id);

  if (!canModerate(message.member, config)) {
    return replySafe(message, "Você não possui permissão para usar a moderação.");
  }

  const action = (args.shift() || "").toLowerCase();

  if (action === "avisos") {
    const target = await findGuildMember(message.guild, args[0]);

    if (!target) {
      return replySafe(message, "Informe um membro válido.");
    }

    const warnings = await getWarnings(message.guild.id, target.id);

    return replySafe(
      message,
      `O membro possui **${warnings.length} advertência(s)**.`
    );
  }

  if (action === "warn") {
    const target = await findGuildMember(message.guild, args[0]);

    if (!target) {
      return replySafe(message, "Informe um membro válido.");
    }

    if (!canModerateTarget(message.member, target)) {
      return replySafe(message, "Você não pode advertir esse membro.");
    }

    const reason = args.slice(1).join(" ") || "Sem motivo informado";

    const warnings = await addWarning(
      message.guild,
      config,
      message.author,
      target,
      reason
    );

    await processWarningEscalation(
      message.guild,
      config,
      target
    ).catch(error => {
      console.error("[ZYPHOR ESCALATION]", error.message);
    });

    return replySafe(
      message,
      `Advertência registrada. Total: ${warnings.length}.`
    );
  }

  if (["ban", "kick", "timeout"].includes(action)) {
    const target = await findGuildMember(message.guild, args[0]);

    if (!target) {
      return replySafe(message, "Informe um membro válido.");
    }

    const reason = args.slice(1).join(" ") || "Sem motivo informado";

    const result = await executeModerationAction({
      guild: message.guild,
      moderator: message.member,
      target,
      action,
      reason,
      duration: config.moderation.defaultTimeout
    });

    return replySafe(message, result.message);
  }

  return replySafe(
    message,
    [
      "**Comandos de moderação**",
      "`z!mod warn @membro motivo`",
      "`z!mod avisos @membro`",
      "`z!mod ban @membro motivo`",
      "`z!mod kick @membro motivo`",
      "`z!mod timeout @membro motivo`"
    ].join("\n")
  );
}

// ============================================
// FIM DA PARTE 4/8
// ============================================
// ============================================
// ZYPHOR BOT — PARTE 5/8
// TICKETS E SISTEMA DE ATENDIMENTO
// ============================================

// ============================================
// LOCALIZAR CANAL DE TICKET DO USUÁRIO
// ============================================

async function findOpenTicket(guild, userId) {
  const config = await getGuildConfig(guild.id);

  const categoryId = config.tickets.category;

  const channels = guild.channels.cache.filter(channel => {
    return (
      channel.type === ChannelType.GuildText &&
      channel.topic?.includes(`zyphor_ticket:${userId}`)
    );
  });

  return channels.first() || null;
}

// ============================================
// GERAR NÚMERO DO TICKET
// ============================================

function generateTicketNumber(guildId) {
  const current = globalData?.servers?.[guildId]?.ticketCounter || 0;

  const next = current + 1;

  if (!globalData.servers[guildId]) {
    globalData.servers[guildId] = {};
  }

  globalData.servers[guildId].ticketCounter = next;

  return String(next).padStart(4, "0");
}

// ============================================
// SALVAR CONTADOR DE TICKETS
// ============================================

async function saveTicketCounter() {
  await saveGlobalData();
}

// ============================================
// REGISTRAR LOG DE TICKET
// ============================================

async function sendTicketLog(guild, config, content) {
  const channelId = config.tickets.logChannel;

  if (!channelId) return;

  const channel = await guild.channels.fetch(channelId).catch(() => null);

  if (!channel?.isTextBased()) return;

  await channel.send({
    content: safeText(content),
    allowedMentions: { parse: [] }
  });
}

// ============================================
// CRIAR PAINEL PÚBLICO DE TICKETS
// ============================================

function createTicketPanel() {
  const container = new ContainerBuilder();

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      [
        "# Atendimento Zyphor",
        "Precisa de ajuda? Abra um ticket e nossa equipe irá atender você.",
        "",
        "Clique no botão abaixo para iniciar um atendimento."
      ].join("\n")
    )
  );

  container.addSeparatorComponents(
    new SeparatorBuilder()
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("zyphor_ticket_open")
        .setLabel("Abrir atendimento")
        .setEmoji("🎫")
        .setStyle(ButtonStyle.Secondary)
    )
  );

  return container;
}

// ============================================
// CRIAR CANAL PRIVADO DO TICKET
// ============================================

async function createTicketChannel(guild, user, config) {
  const existing = await findOpenTicket(guild, user.id);

  if (existing) {
    return {
      success: false,
      channel: existing,
      message: "Você já possui um ticket aberto."
    };
  }

  const categoryId = config.tickets.category;

  if (categoryId) {
    const category = await guild.channels.fetch(categoryId).catch(() => null);

    if (!category || category.type !== ChannelType.GuildCategory) {
      return {
        success: false,
        message: "A categoria configurada para tickets não existe."
      };
    }
  }

  const number = generateTicketNumber(guild.id);

  await saveTicketCounter();

  const permissionOverwrites = [
    {
      id: guild.roles.everyone.id,
      deny: [PermissionsBitField.Flags.ViewChannel]
    },
    {
      id: user.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
        PermissionsBitField.Flags.AttachFiles
      ]
    },
    {
      id: client.user.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
        PermissionsBitField.Flags.ManageChannels,
        PermissionsBitField.Flags.ManageMessages
      ]
    }
  ];

  for (const roleId of config.tickets.supportRoles || []) {
    permissionOverwrites.push({
      id: roleId,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
        PermissionsBitField.Flags.AttachFiles
      ]
    });
  }

  const channel = await guild.channels.create({
    name: `ticket-${number}`,
    type: ChannelType.GuildText,
    parent: categoryId || undefined,
    topic: `zyphor_ticket:${user.id};number:${number}`,
    permissionOverwrites,
    reason: `Ticket aberto por ${user.tag}`
  });

  await channel.send({
    content: [
      `# Atendimento #${number}`,
      `Olá, <@${user.id}>! ${config.tickets.welcomeMessage}`,
      "",
      config.tickets.supportRoles.length
        ? config.tickets.supportRoles.map(id => `<@&${id}>`).join(" ")
        : "Nossa equipe irá atender você em breve."
    ].join("\n"),
    allowedMentions: {
      users: [user.id],
      roles: config.tickets.supportRoles
    }
  });

  await channel.send({
    components: [
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("zyphor_ticket_claim")
          .setLabel("Atender")
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId("zyphor_ticket_close")
          .setLabel("Fechar")
          .setStyle(ButtonStyle.Secondary)
      )
    ]
  });

  openTickets.set(`${guild.id}:${user.id}`, channel.id);

  await sendTicketLog(
    guild,
    config,
    `Ticket #${number} aberto por ${user.tag}: <#${channel.id}>`
  );

  return {
    success: true,
    channel,
    number,
    message: "Ticket criado com sucesso."
  };
}

// ============================================
// TRANSCRIÇÃO DO TICKET
// ============================================

async function createTicketTranscript(channel) {
  const messages = [];

  let lastId = null;

  for (let page = 0; page < 5; page++) {
    const batch = await channel.messages.fetch({
      limit: 100,
      ...(lastId ? { before: lastId } : {})
    }).catch(() => null);

    if (!batch?.size) break;

    messages.push(...batch.values());

    lastId = batch.last().id;

    if (batch.size < 100) break;
  }

  messages.sort((a, b) => a.createdTimestamp - b.createdTimestamp);

  const transcript = messages.map(message => {
    const date = new Date(message.createdTimestamp).toLocaleString("pt-BR");

    return [
      `[${date}]`,
      message.author.tag,
      message.content || "[Mensagem sem texto]"
    ].join(" ");
  }).join("\n");

  return transcript.slice(0, 45000);
}

// ============================================
// ENVIAR TRANSCRIÇÃO
// ============================================

async function sendTicketTranscript(channel, config, transcript) {
  const logChannelId = config.tickets.logChannel;

  if (!logChannelId) return;

  const logChannel = await channel.guild.channels
    .fetch(logChannelId)
    .catch(() => null);

  if (!logChannel?.isTextBased()) return;

  const attachment = Buffer.from(transcript || "Sem mensagens.", "utf8");

  await logChannel.send({
    content: `Transcrição do ticket ${channel.name}`,
    files: [
      {
        attachment,
        name: `${channel.name}.txt`
      }
    ]
  });
}

// ============================================
// FECHAR TICKET
// ============================================

async function closeTicket(channel, moderator) {
  const config = await getGuildConfig(channel.guild.id);

  if (!canManageTickets(moderator, config)) {
    return {
      success: false,
      message: "Somente a equipe de suporte pode fechar este ticket."
    };
  }

  const ownerMatch = channel.topic?.match(/zyphor_ticket:(\d+)/);

  if (!ownerMatch) {
    return {
      success: false,
      message: "Este canal não é um ticket válido."
    };
  }

  const ownerId = ownerMatch[1];

  try {
    if (config.tickets.transcript) {
      const transcript = await createTicketTranscript(channel);

      await sendTicketTranscript(channel, config, transcript);
    }

    await sendTicketLog(
      channel.guild,
      config,
      `Ticket ${channel.name} fechado por ${moderator.user?.tag || moderator.id}.`
    );

    openTickets.delete(`${channel.guild.id}:${ownerId}`);

    await channel.delete(
      `Ticket fechado por ${moderator.user?.tag || moderator.id}`
    );

    return {
      success: true,
      message: "Ticket fechado."
    };

  } catch (error) {
    console.error("[ZYPHOR TICKET CLOSE]", error);

    return {
      success: false,
      message: "Não foi possível fechar o ticket."
    };
  }
}

// ============================================
// IDENTIFICAR DONO DO TICKET
// ============================================

function getTicketOwnerId(channel) {
  const match = channel.topic?.match(/zyphor_ticket:(\d+)/);

  return match ? match[1] : null;
}

// ============================================
// ATENDER TICKET
// ============================================

async function claimTicket(channel, moderator) {
  const config = await getGuildConfig(channel.guild.id);

  if (!canManageTickets(moderator, config)) {
    return {
      success: false,
      message: "Você não faz parte da equipe de suporte."
    };
  }

  const ownerId = getTicketOwnerId(channel);

  if (!ownerId) {
    return {
      success: false,
      message: "Ticket inválido."
    };
  }

  await channel.send({
    content: `O atendimento foi assumido por <@${moderator.id}>.`,
    allowedMentions: {
      users: [moderator.id]
    }
  });

  await sendTicketLog(
    channel.guild,
    config,
    `Ticket ${channel.name} assumido por ${moderator.user?.tag || moderator.id}.`
  );

  return {
    success: true,
    message: "Você assumiu este atendimento."
  };
}

// ============================================
// FIM DA PARTE 5/8
// ============================================
// ============================================
// PARTE 6/8 — MEMBROS, CARGOS, TERMOS E AJUDA
// ============================================

// ---------- CARGOS AUTOMÁTICOS ----------

async function applyAutoRoles(member) {
  try {
    const config = await getGuildConfig(member.guild.id);
    const settings = config.autoRoles;

    if (!settings?.enabled || !Array.isArray(settings.roles)) return;

    const validRoles = settings.roles.filter(roleId =>
      member.guild.roles.cache.has(roleId)
    );

    if (!validRoles.length) return;

    const botMember = member.guild.members.me;

    if (!botMember?.permissions.has(PermissionsBitField.Flags.ManageRoles)) {
      return;
    }

    for (const roleId of validRoles) {
      const role = member.guild.roles.cache.get(roleId);

      if (!role || role.managed || role.position >= botMember.roles.highest.position) {
        continue;
      }

      if (!member.roles.cache.has(roleId)) {
        await member.roles.add(roleId, "Cargo automático do Zyphor");
      }
    }
  } catch (error) {
    console.error("[AUTO ROLES]", error);
  }
}

// ---------- BOAS-VINDAS ----------

async function sendWelcomeMessage(member) {
  try {
    const config = await getGuildConfig(member.guild.id);
    const settings = config.welcome;

    if (!settings?.enabled || !settings.channelId) return;

    const channel = await member.guild.channels
      .fetch(settings.channelId)
      .catch(() => null);

    if (!channel?.isTextBased()) return;

    const welcomeText = safeText(
      settings.message ||
      `Seja bem-vindo(a), {user}! Você é o membro número {count}.`,
      1500
    )
      .replaceAll("{user}", `<@${member.id}>`)
      .replaceAll("{server}", member.guild.name)
      .replaceAll("{count}", String(member.guild.memberCount))
      .replaceAll("{username}", member.user.username);

    const container = new ContainerBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          `# Bem-vindo(a) ao ${member.guild.name}\n\n${welcomeText}`
        )
      );

    await channel.send({
      components: [container],
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: {
        users: [member.id],
        parse: []
      }
    });
  } catch (error) {
    console.error("[WELCOME]", error);
  }
}

// ---------- SAÍDA DE MEMBROS ----------

async function sendGoodbyeMessage(member) {
  try {
    const config = await getGuildConfig(member.guild.id);
    const settings = config.goodbye;

    if (!settings?.enabled || !settings.channelId) return;

    const channel = await member.guild.channels
      .fetch(settings.channelId)
      .catch(() => null);

    if (!channel?.isTextBased()) return;

    const goodbyeText = safeText(
      settings.message || "{username} saiu do servidor.",
      1500
    )
      .replaceAll("{user}", member.user.username)
      .replaceAll("{username}", member.user.username)
      .replaceAll("{server}", member.guild.name)
      .replaceAll("{count}", String(member.guild.memberCount));

    const container = new ContainerBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          `# Até mais!\n\n${goodbyeText}`
        )
      );

    await channel.send({
      components: [container],
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: { parse: [] }
    });
  } catch (error) {
    console.error("[GOODBYE]", error);
  }
}

// ---------- ENTRADA COMPLETA ----------

async function handleMemberJoin(member) {
  try {
    await applyAutoRoles(member);
    await sendWelcomeMessage(member);
    await handleRaidJoin(member);
  } catch (error) {
    console.error("[MEMBER JOIN]", error);
  }
}

// ---------- PAINEL DE TERMOS ----------

function createTermsPanel() {
  const container = new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        "# Termos do servidor\n\n" +
        "Leia as regras e os termos definidos pela equipe antes de continuar.\n\n" +
        "Ao clicar em **Aceitar**, você confirma que leu e concorda em seguir as regras deste servidor."
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder()
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("zyphor_terms_accept")
          .setLabel("Aceitar termos")
          .setStyle(ButtonStyle.Secondary)
      )
    );

  return {
    components: [container],
    flags: MessageFlags.IsComponentsV2
  };
}

// Envia o painel de termos para um canal configurado.
async function publishTermsPanel(guild) {
  try {
    const config = await getGuildConfig(guild.id);
    const settings = config.terms;

    if (!settings?.enabled || !settings.channelId) return false;

    const channel = await guild.channels
      .fetch(settings.channelId)
      .catch(() => null);

    if (!channel?.isTextBased()) return false;

    await channel.send(createTermsPanel());
    return true;
  } catch (error) {
    console.error("[TERMS PANEL]", error);
    return false;
  }
}

// ---------- ACEITAÇÃO DOS TERMOS ----------

async function handleTermsInteraction(interaction) {
  if (interaction.customId !== "zyphor_terms_accept") return false;

  try {
    if (!interaction.guild || !interaction.member) {
      await replySafe(interaction, {
        content: "Esse botão só funciona dentro de um servidor."
      });
      return true;
    }

    const config = await getGuildConfig(interaction.guild.id);
    const settings = config.terms;

    if (!settings?.enabled) {
      await replySafe(interaction, {
        content: "A aceitação de termos não está ativada neste servidor."
      });
      return true;
    }

    const roleId = settings.roleId;

    if (!roleId) {
      await replySafe(interaction, {
        content: "A equipe ainda não configurou o cargo de aceitação."
      });
      return true;
    }

    const role = await interaction.guild.roles
      .fetch(roleId)
      .catch(() => null);

    if (!role) {
      await replySafe(interaction, {
        content: "O cargo configurado não foi encontrado."
      });
      return true;
    }

    const member = await interaction.guild.members
      .fetch(interaction.user.id)
      .catch(() => null);

    if (!member) {
      await replySafe(interaction, {
        content: "Não consegui encontrar sua conta neste servidor."
      });
      return true;
    }

    const botMember = interaction.guild.members.me;

    if (
      !botMember?.permissions.has(PermissionsBitField.Flags.ManageRoles) ||
      role.managed ||
      role.position >= botMember.roles.highest.position
    ) {
      await replySafe(interaction, {
        content: "Não consigo entregar esse cargo. A equipe precisa verificar a hierarquia de cargos do bot."
      });
      return true;
    }

    if (member.roles.cache.has(role.id)) {
      await replySafe(interaction, {
        content: "Você já aceitou os termos."
      });
      return true;
    }

    await member.roles.add(role, "Aceitou os termos do servidor");

    await replySafe(interaction, {
      content: "Você aceitou os termos e recebeu o cargo!"
    });

    return true;
  } catch (error) {
    console.error("[TERMS ACCEPT]", error);

    await interactionError(interaction);
    return true;
  }
}

// ---------- SISTEMA DE AJUDA ----------

async function sendHelpMessage(message) {
  try {
    const config = await getGuildConfig(message.guild.id);
    const settings = config.help;

    if (!settings?.enabled) return false;

    if (
      settings.channelId &&
      message.channel.id !== settings.channelId
    ) {
      return false;
    }

    const helpText =
      "# Central de ajuda — Zyphor\n\n" +
      "**Comandos gerais**\n" +
      "`z!ajuda` — Mostra esta central\n" +
      "`z!ping` — Verifica a resposta do bot\n\n" +
      "**Inteligência artificial**\n" +
      "`z!ia status` — Verifica o sistema de IA\n" +
      "`z!ia limpar` — Limpa seu histórico de conversa\n\n" +
      "**Tickets**\n" +
      "Use o painel de tickets disponibilizado pela equipe para abrir um atendimento.\n\n" +
      "**Precisa de mais ajuda?**\n" +
      "Explique o que está acontecendo e a equipe poderá orientar você.";

    const container = new ContainerBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(helpText)
      );

    await message.reply({
      components: [container],
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: { repliedUser: false }
    });

    return true;
  } catch (error) {
    console.error("[HELP]", error);
    return false;
  }
}

// ---------- FEEDBACK APÓS FECHAR TICKET ----------

async function sendTicketFeedbackDM(userId, guildName, ticketNumber) {
  try {
    const user = await client.users.fetch(userId).catch(() => null);

    if (!user) return false;

    const container = new ContainerBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          "# Atendimento encerrado\n\n" +
          `Seu ticket **#${ticketNumber}** no servidor **${safeText(guildName, 100)}** foi encerrado.\n\n` +
          "A equipe agradece por entrar em contato com o suporte.\n\n" +
          "Se quiser, você pode responder esta mensagem contando como foi seu atendimento."
        )
      );

    await user.send({
      components: [container],
      flags: MessageFlags.IsComponentsV2
    });

    return true;
  } catch (error) {
    console.error("[TICKET FEEDBACK DM]", error);
    return false;
  }
}

// ---------- NOTIFICAÇÕES CONFIGURADAS ----------

async function sendZyphorNotification(guild, content) {
  try {
    const config = await getGuildConfig(guild.id);
    const settings = config.notifications;

    if (!settings?.enabled || !settings.channelId) return false;

    const channel = await guild.channels
      .fetch(settings.channelId)
      .catch(() => null);

    if (!channel?.isTextBased()) return false;

    const container = new ContainerBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          `# Notificação do Zyphor\n\n${safeText(content, 1800)}`
        )
      );

    await channel.send({
      components: [container],
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: { parse: [] }
    });

    return true;
  } catch (error) {
    console.error("[NOTIFICATION]", error);
    return false;
  }
}

// ---------- COMANDO DE AJUDA E PING ----------

async function handleUtilityCommand(message) {
  const args = message.content.trim().split(/\s+/);
  const command = (args[0] || "").toLowerCase();

  if (command === `${PREFIX}ajuda` || command === `${PREFIX}help`) {
    await sendHelpMessage(message);
    return true;
  }

  if (command === `${PREFIX}ping`) {
    const latency = client.ws.ping;

    const container = new ContainerBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          "# Zyphor — Conexão\n\n" +
          `**Latência:** ${latency}ms\n` +
          `**Estado:** ${client.ws.status === 0 ? "Conectado" : "Reconectando"}`
        )
      );

    await message.reply({
      components: [container],
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: { repliedUser: false }
    });

    return true;
  }

  return false;
}
// ============================================
// PARTE 7/8 — PAINEL DE CONFIGURAÇÃO
// ============================================

// ---------- CATEGORIAS DO CONFIG ----------

const CONFIG_CATEGORIES = {
  geral: {
    label: "Geral",
    description: "Configurações gerais do Zyphor"
  },
  ia: {
    label: "Inteligência Artificial",
    description: "Canal e funcionamento da IA"
  },
  tickets: {
    label: "Tickets",
    description: "Atendimento e suporte"
  },
  seguranca: {
    label: "Segurança",
    description: "Honeypot e proteção do servidor"
  },
  boasvindas: {
    label: "Boas-vindas",
    description: "Mensagens de entrada e saída"
  },
  termos: {
    label: "Termos",
    description: "Aceitação de regras"
  },
  cargos: {
    label: "Cargos automáticos",
    description: "Cargos entregues aos novos membros"
  },
  ajuda: {
    label: "Ajuda",
    description: "Central de ajuda"
  },
  notificacoes: {
    label: "Notificações",
    description: "Canal de notificações"
  }
};

// ---------- CRIAR MENU DE CATEGORIAS ----------

function createConfigCategoryMenu(selected = "geral") {
  const menu = new StringSelectMenuBuilder()
    .setCustomId("zyphor_config_category")
    .setPlaceholder("Selecione uma categoria")
    .addOptions(
      Object.entries(CONFIG_CATEGORIES).map(([value, item]) => ({
        label: item.label,
        description: item.description,
        value,
        default: value === selected
      }))
    );

  return new ActionRowBuilder().addComponents(menu);
}

// ---------- CRIAR SELETOR DE CANAL ----------

function createConfigChannelMenu(category, placeholder = "Selecione um canal") {
  return new ActionRowBuilder().addComponents(
    new ChannelSelectMenuBuilder()
      .setCustomId(`zyphor_config_channel:${category}`)
      .setPlaceholder(placeholder)
      .setChannelTypes(ChannelType.GuildText)
      .setMinValues(1)
      .setMaxValues(1)
  );
}

// ---------- CRIAR SELETOR DE CATEGORIA DE TICKET ----------

function createTicketCategoryMenu() {
  return new ActionRowBuilder().addComponents(
    new ChannelSelectMenuBuilder()
      .setCustomId("zyphor_config_ticket_category")
      .setPlaceholder("Selecione a categoria dos tickets")
      .setChannelTypes(ChannelType.GuildCategory)
      .setMinValues(1)
      .setMaxValues(1)
  );
}

// ---------- CRIAR SELETOR DE CARGOS ----------

function createConfigRoleMenu(customId, placeholder, multiple = false) {
  return new ActionRowBuilder().addComponents(
    new RoleSelectMenuBuilder()
      .setCustomId(customId)
      .setPlaceholder(placeholder)
      .setMinValues(multiple ? 0 : 1)
      .setMaxValues(multiple ? 10 : 1)
  );
}

// ---------- BOTÕES DE ATIVAÇÃO ----------

function createConfigToggleButton(label, customId, enabled) {
  return new ButtonBuilder()
    .setCustomId(customId)
    .setLabel(`${label}: ${enabled ? "Ativado" : "Desativado"}`)
    .setStyle(ButtonStyle.Secondary);
}

// ---------- PAINEL PRINCIPAL ----------

function createConfigPanel(guild, selected = "geral", config = null) {
  const container = new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `# Zyphor — Configurações\n` +
        `**Servidor:** ${safeText(guild.name, 100)}\n\n` +
        `Selecione uma categoria no menu abaixo para configurar os sistemas.\n\n` +
        `**Categoria atual:** ${CONFIG_CATEGORIES[selected]?.label || "Geral"}`
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder()
    );

  const rows = [
    createConfigCategoryMenu(selected)
  ];

  const settings = config || null;

  if (settings) {
    if (selected === "geral") {
      container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          "**Configurações gerais**\n" +
          "O painel permite configurar os sistemas do servidor.\n" +
          "Somente o proprietário autorizado pode alterar estas opções."
        )
      );
    }

    if (selected === "ia") {
      container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          "## Inteligência Artificial\n" +
          `**Estado:** ${settings.ai.enabled ? "Ativada" : "Desativada"}\n` +
          `**Canal:** ${settings.ai.channelId ? `<#${settings.ai.channelId}>` : "Não configurado"}\n\n` +
          "Escolha o canal exclusivo da IA ou altere seu estado."
        )
      );

      rows.push(
        new ActionRowBuilder().addComponents(
          createConfigToggleButton(
            "IA",
            "zyphor_config_toggle:ai.enabled",
            settings.ai.enabled
          )
        )
      );

      rows.push(createConfigChannelMenu("ai", "Canal exclusivo da IA"));
    }

    if (selected === "tickets") {
      container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          "## Tickets\n" +
          `**Estado:** ${settings.tickets.enabled ? "Ativados" : "Desativados"}\n` +
          `**Categoria:** ${settings.tickets.categoryId ? `<#${settings.tickets.categoryId}>` : "Não configurada"}\n` +
          `**Logs:** ${settings.tickets.logChannelId ? `<#${settings.tickets.logChannelId}>` : "Não configurado"}\n` +
          `**Equipe:** ${settings.tickets.supportRoles?.length ? settings.tickets.supportRoles.map(id => `<@&${id}>`).join(", ") : "Não configurada"}`
        )
      );

      rows.push(
        new ActionRowBuilder().addComponents(
          createConfigToggleButton(
            "Tickets",
            "zyphor_config_toggle:tickets.enabled",
            settings.tickets.enabled
          )
        )
      );

      rows.push(createTicketCategoryMenu());
      rows.push(createConfigChannelMenu("ticket_logs", "Canal de logs dos tickets"));
      rows.push(createConfigRoleMenu("zyphor_config_ticket_roles", "Cargos de suporte", true));
    }

    if (selected === "seguranca") {
      container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          "## Segurança\n" +
          `**Proteção geral:** ${settings.security.enabled ? "Ativada" : "Desativada"}\n` +
          `**Honeypot:** ${settings.security.honeypot?.enabled ? "Ativado" : "Desativado"}\n` +
          `**Canal Honeypot:** ${settings.security.honeypot?.channelId ? `<#${settings.security.honeypot.channelId}>` : "Não configurado"}\n` +
          `**Anti-spam:** ${settings.security.antiSpam?.enabled ? "Ativado" : "Desativado"}\n` +
          `**Anti-link:** ${settings.security.antiLink?.enabled ? "Ativado" : "Desativado"}`
        )
      );

      rows.push(
        new ActionRowBuilder().addComponents(
          createConfigToggleButton(
            "Segurança",
            "zyphor_config_toggle:security.enabled",
            settings.security.enabled
          )
        )
      );

      rows.push(
        new ActionRowBuilder().addComponents(
          createConfigToggleButton(
            "Honeypot",
            "zyphor_config_toggle:honeypot.enabled",
            settings.security.honeypot?.enabled || false
          )
        )
      );

      rows.push(createConfigChannelMenu("honeypot", "Canal Honeypot"));
      rows.push(createConfigChannelMenu("security_logs", "Canal de logs de segurança"));
    }

    if (selected === "boasvindas") {
      container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          "## Boas-vindas e saída\n" +
          `**Boas-vindas:** ${settings.welcome.enabled ? "Ativadas" : "Desativadas"}\n` +
          `**Canal:** ${settings.welcome.channelId ? `<#${settings.welcome.channelId}>` : "Não configurado"}\n` +
          `**Saída:** ${settings.goodbye.enabled ? "Ativada" : "Desativada"}\n` +
          `**Canal de saída:** ${settings.goodbye.channelId ? `<#${settings.goodbye.channelId}>` : "Não configurado"}`
        )
      );

      rows.push(
        new ActionRowBuilder().addComponents(
          createConfigToggleButton(
            "Boas-vindas",
            "zyphor_config_toggle:welcome.enabled",
            settings.welcome.enabled
          ),
          createConfigToggleButton(
            "Saída",
            "zyphor_config_toggle:goodbye.enabled",
            settings.goodbye.enabled
          )
        )
      );

      rows.push(createConfigChannelMenu("welcome", "Canal de boas-vindas"));
      rows.push(createConfigChannelMenu("goodbye", "Canal de saída"));
    }

    if (selected === "termos") {
      container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          "## Aceitação de termos\n" +
          `**Estado:** ${settings.terms.enabled ? "Ativada" : "Desativada"}\n` +
          `**Canal:** ${settings.terms.channelId ? `<#${settings.terms.channelId}>` : "Não configurado"}\n` +
          `**Cargo:** ${settings.terms.roleId ? `<@&${settings.terms.roleId}>` : "Não configurado"}\n\n` +
          "Depois de configurar, use o comando `/termos` para publicar o painel."
        )
      );

      rows.push(
        new ActionRowBuilder().addComponents(
          createConfigToggleButton(
            "Termos",
            "zyphor_config_toggle:terms.enabled",
            settings.terms.enabled
          )
        )
      );

      rows.push(createConfigChannelMenu("terms", "Canal dos termos"));
      rows.push(createConfigRoleMenu("zyphor_config_terms_role", "Cargo após aceitar"));
    }

    if (selected === "cargos") {
      container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          "## Cargos automáticos\n" +
          `**Estado:** ${settings.autoRoles.enabled ? "Ativado" : "Desativado"}\n` +
          `**Cargos:** ${settings.autoRoles.roles?.length ? settings.autoRoles.roles.map(id => `<@&${id}>`).join(", ") : "Nenhum cargo selecionado"}`
        )
      );

      rows.push(
        new ActionRowBuilder().addComponents(
          createConfigToggleButton(
            "Cargos automáticos",
            "zyphor_config_toggle:autoRoles.enabled",
            settings.autoRoles.enabled
          )
        )
      );

      rows.push(
        createConfigRoleMenu(
          "zyphor_config_auto_roles",
          "Selecione os cargos automáticos",
          true
        )
      );
    }

    if (selected === "ajuda") {
      container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          "## Central de ajuda\n" +
          `**Estado:** ${settings.help.enabled ? "Ativada" : "Desativada"}\n` +
          `**Canal:** ${settings.help.channelId ? `<#${settings.help.channelId}>` : "Todos os canais"}`
        )
      );

      rows.push(
        new ActionRowBuilder().addComponents(
          createConfigToggleButton(
            "Ajuda",
            "zyphor_config_toggle:help.enabled",
            settings.help.enabled
          )
        )
      );

      rows.push(createConfigChannelMenu("help", "Canal da central de ajuda"));
    }

    if (selected === "notificacoes") {
      container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          "## Notificações\n" +
          `**Estado:** ${settings.notifications.enabled ? "Ativadas" : "Desativadas"}\n` +
          `**Canal:** ${settings.notifications.channelId ? `<#${settings.notifications.channelId}>` : "Não configurado"}`
        )
      );

      rows.push(
        new ActionRowBuilder().addComponents(
          createConfigToggleButton(
            "Notificações",
            "zyphor_config_toggle:notifications.enabled",
            settings.notifications.enabled
          )
        )
      );

      rows.push(createConfigChannelMenu("notifications", "Canal de notificações"));
    }
  }

  for (const row of rows) {
    container.addActionRowComponents(row);
  }

  return {
    components: [container],
    flags: MessageFlags.IsComponentsV2
  };
}

// ---------- ABRIR CONFIG ----------

async function openConfigPanel(interaction) {
  if (!isMainOwner(interaction.user.id)) {
    await replySafe(interaction, {
      content: "Você não tem autorização para configurar o Zyphor."
    });
    return;
  }

  if (!interaction.guild) {
    await replySafe(interaction, {
      content: "Use este comando dentro de um servidor."
    });
    return;
  }

  const config = await getGuildConfig(interaction.guild.id);

  await replySafe(interaction, {
    ...createConfigPanel(interaction.guild, "geral", config)
  });
}

// ---------- ALTERAR CONFIGURAÇÃO ----------

async function setConfigValue(guildId, path, value) {
  const config = await getGuildConfig(guildId);
  const parts = path.split(".");
  let current = config;

  for (let index = 0; index < parts.length - 1; index++) {
    if (!current[parts[index]] || typeof current[parts[index]] !== "object") {
      current[parts[index]] = {};
    }

    current = current[parts[index]];
  }

  current[parts[parts.length - 1]] = value;

  await saveGuildConfig(guildId, config);

  return config;
}

// ---------- ROTEAMENTO DAS SELEÇÕES ----------

async function handleConfigInteraction(interaction) {
  const customId = interaction.customId || "";

  if (!customId.startsWith("zyphor_config_") &&
      !customId.startsWith("zyphor_terms_")) {
    return false;
  }

  if (!isMainOwner(interaction.user.id)) {
    await replySafe(interaction, {
      content: "Somente o proprietário autorizado pode alterar estas configurações."
    });
    return true;
  }

  if (!interaction.guild) {
    await replySafe(interaction, {
      content: "Essa configuração só funciona dentro de um servidor."
    });
    return true;
  }

  try {
    const guildId = interaction.guild.id;

    if (customId === "zyphor_config_category") {
      const selected = interaction.values[0];

      const config = await getGuildConfig(guildId);

      await interaction.update(
        createConfigPanel(interaction.guild, selected, config)
      );

      return true;
    }

    if (customId.startsWith("zyphor_config_toggle:")) {
      const path = customId.split(":")[1];

      const config = await getGuildConfig(guildId);

      let currentValue = false;

      if (path === "honeypot.enabled") {
        currentValue = Boolean(config.security.honeypot?.enabled);
        config.security.honeypot ||= {};
        config.security.honeypot.enabled = !currentValue;
      } else {
        const parts = path.split(".");
        let current = config;

        for (const part of parts) {
          current = current?.[part];
        }

        currentValue = Boolean(current);

        let parent = config;

        for (let index = 0; index < parts.length - 1; index++) {
          parent = parent[parts[index]];
        }

        parent[parts[parts.length - 1]] = !currentValue;
      }

      await saveGuildConfig(guildId, config);

      const selected = "geral";
      const menu = interaction.message.components?.[0];

      const selectedCategory =
        menu?.components?.[0]?.data?.options?.find(option => option.default)?.value ||
        selected;

      await interaction.update(
        createConfigPanel(interaction.guild, selectedCategory, config)
      );

      return true;
    }

    if (customId.startsWith("zyphor_config_channel:")) {
      const category = customId.split(":")[1];
      const channelId = interaction.values[0];

      const paths = {
        ai: "ai.channelId",
        ticket_logs: "tickets.logChannelId",
        honeypot: "security.honeypot.channelId",
        security_logs: "security.logChannelId",
        welcome: "welcome.channelId",
        goodbye: "goodbye.channelId",
        terms: "terms.channelId",
        help: "help.channelId",
        notifications: "notifications.channelId"
      };

      const path = paths[category];

      if (!path) {
        await replySafe(interaction, {
          content: "Essa opção de canal não é válida."
        });
        return true;
      }

      const config = await setConfigValue(guildId, path, channelId);

      const selected = {
        ai: "ia",
        ticket_logs: "tickets",
        honeypot: "seguranca",
        security_logs: "seguranca",
        welcome: "boasvindas",
        goodbye: "boasvindas",
        terms: "termos",
        help: "ajuda",
        notifications: "notificacoes"
      }[category];

      await interaction.update(
        createConfigPanel(interaction.guild, selected, config)
      );

      return true;
    }

    if (customId === "zyphor_config_ticket_category") {
      const config = await setConfigValue(
        guildId,
        "tickets.categoryId",
        interaction.values[0]
      );

      await interaction.update(
        createConfigPanel(interaction.guild, "tickets", config)
      );

      return true;
    }

    if (customId === "zyphor_config_ticket_roles") {
      const config = await setConfigValue(
        guildId,
        "tickets.supportRoles",
        interaction.values
      );

      await interaction.update(
        createConfigPanel(interaction.guild, "tickets", config)
      );

      return true;
    }

    if (customId === "zyphor_config_terms_role") {
      const config = await setConfigValue(
        guildId,
        "terms.roleId",
        interaction.values[0]
      );

      await interaction.update(
        createConfigPanel(interaction.guild, "termos", config)
      );

      return true;
    }

    if (customId === "zyphor_config_auto_roles") {
      const config = await setConfigValue(
        guildId,
        "autoRoles.roles",
        interaction.values
      );

      await interaction.update(
        createConfigPanel(interaction.guild, "cargos", config)
      );

      return true;
    }

    return false;
  } catch (error) {
    console.error("[CONFIG INTERACTION]", error);

    await interactionError(interaction);
    return true;
  }
}

// ---------- COMANDOS SLASH ----------

const slashCommands = [
  new SlashCommandBuilder()
    .setName("config")
    .setDescription("Abre o painel de configurações do Zyphor"),

  new SlashCommandBuilder()
    .setName("termos")
    .setDescription("Publica o painel de aceitação de termos"),

  new SlashCommandBuilder()
    .setName("ticket-painel")
    .setDescription("Publica o painel de abertura de tickets")
];

// ---------- EXECUTAR COMANDOS SLASH ----------

async function handleSlashCommand(interaction) {
  if (!interaction.isChatInputCommand()) return false;

  if (interaction.commandName === "config") {
    await openConfigPanel(interaction);
    return true;
  }

  if (interaction.commandName === "termos") {
    if (!isMainOwner(interaction.user.id)) {
      await replySafe(interaction, {
        content: "Você não tem autorização para publicar este painel."
      });
      return true;
    }

    const result = await publishTermsPanel(interaction.guild);

    await replySafe(interaction, {
      content: result
        ? "Painel de termos publicado!"
        : "Não consegui publicar. Confira se os termos estão ativados e se o canal foi configurado."
    });

    return true;
  }

  if (interaction.commandName === "ticket-painel") {
    if (!isMainOwner(interaction.user.id)) {
      await replySafe(interaction, {
        content: "Você não tem autorização para publicar o painel de tickets."
      });
      return true;
    }

    const config = await getGuildConfig(interaction.guild.id);

    if (!config.tickets.enabled) {
      await replySafe(interaction, {
        content: "Ative os tickets no painel `/config` primeiro."
      });
      return true;
    }

    const channelId = config.tickets.panelChannelId;

    if (!channelId) {
      await replySafe(interaction, {
        content: "Configure o canal do painel de tickets primeiro."
      });
      return true;
    }

    const channel = await interaction.guild.channels
      .fetch(channelId)
      .catch(() => null);

    if (!channel?.isTextBased()) {
      await replySafe(interaction, {
        content: "O canal do painel não foi encontrado."
      });
      return true;
    }

    await channel.send(createTicketPanel());

    await replySafe(interaction, {
      content: "Painel de tickets publicado!"
    });

    return true;
  }

  return false;
}
 // ============================================
 // PARTE 8/8 — EVENTOS E INICIALIZAÇÃO
 // ============================================

 // ---------- PRESENÇA DO ZYPHOR ----------

 async function applyZyphorPresence() {
   try {
     if (!client.user) return;

     const status = globalData.status || {};

     if (status.enabled === false) {
       client.user.setPresence({
         status: "online",
         activities: []
       });
       return;
     }

     client.user.setPresence({
       status: "online",
       activities: [{
         name: status.name || STATUS_CONFIG.name,
         type: ActivityType.Streaming,
         url: status.url || STATUS_CONFIG.url
       }]
     });
   } catch (error) {
     console.error("[PRESENCE]", error);
   }
 }

 // ---------- CONFIGURAÇÃO DO STATUS ----------

 async function handleStatusCommand(message) {
   const args = message.content.trim().split(/\s+/);

   if (args[0]?.toLowerCase() !== `${PREFIX}status`) {
     return false;
   }

   if (!isMainOwner(message.author.id)) {
     await message.reply({
       content: "Você não tem autorização para alterar o status do Zyphor."
     });
     return true;
   }

   const action = (args[1] || "").toLowerCase();

   if (action === "on" || action === "ligar") {
     globalData.status.enabled = true;
     await saveGlobalData();
     await applyZyphorPresence();
     await message.reply("Status do Zyphor ativado.");
     return true;
   }

   if (action === "off" || action === "desligar") {
     globalData.status.enabled = false;
     await saveGlobalData();
     await applyZyphorPresence();
     await message.reply("Status do Zyphor desativado.");
     return true;
   }

   if (action === "nome") {
     const name = args.slice(2).join(" ").trim();

     if (!name || name.length > 100) {
       await message.reply("Informe um nome com até 100 caracteres.");
       return true;
     }

     globalData.status.name = name;
     globalData.status.enabled = true;

     await saveGlobalData();
     await applyZyphorPresence();

     await message.reply("Nome do status atualizado.");
     return true;
   }

   await message.reply(
     "**Comandos de status**\n" +
     "`z!status on` — Ativar\n" +
     "`z!status off` — Desativar\n" +
     "`z!status nome Novo nome` — Alterar nome"
   );

   return true;
 }

 // ---------- BOTÃO DE ABRIR TICKET ----------

 async function handleTicketOpenButton(interaction) {
   if (interaction.customId !== "zyphor_ticket_open") return false;

   try {
     if (!interaction.guild) {
       await replySafe(interaction, {
         content: "Abra um ticket dentro de um servidor."
       });
       return true;
     }

     const config = await getGuildConfig(interaction.guild.id);

     if (!config.tickets.enabled) {
       await replySafe(interaction, {
         content: "Os tickets estão desativados neste servidor."
       });
       return true;
     }

     await interaction.deferReply({
       flags: MessageFlags.Ephemeral
     });

     const ticket = await createTicketChannel(
       interaction.guild,
       interaction.user
     );

     if (!ticket) {
       await interaction.editReply({
         content: "Não consegui criar seu ticket. Confira as permissões e a configuração."
       });
       return true;
     }

     const channel = ticket.channel || ticket;

     if (!channel?.id) {
       await interaction.editReply({
         content: "Não consegui confirmar a criação do canal."
       });
       return true;
     }

     await interaction.editReply({
       content: `Seu atendimento foi criado: <#${channel.id}>`
     });

     return true;
   } catch (error) {
     console.error("[TICKET OPEN BUTTON]", error);

     if (interaction.deferred || interaction.replied) {
       await interaction.editReply({
         content: "Ocorreu um erro ao abrir seu ticket."
       }).catch(() => {});
     } else {
       await interactionError(interaction);
     }

     return true;
   }
 }

 // ---------- BOTÕES DE ATENDIMENTO ----------

 async function handleTicketActionButton(interaction) {
   const customId = interaction.customId || "";

   if (
     !customId.startsWith("zyphor_ticket_claim") &&
     !customId.startsWith("zyphor_ticket_close")
   ) return false;

   try {
     if (!interaction.guild || !interaction.channel) {
       await replySafe(interaction, {
         content: "Esse botão só funciona dentro de um ticket."
       });
       return true;
     }

     if (customId.startsWith("zyphor_ticket_claim")) {
       const result = await claimTicket(
         interaction.channel,
         interaction.user.id
       );

       await replySafe(interaction, {
         content: result === false
           ? "Não foi possível assumir este atendimento."
           : "Atendimento assumido."
       });

       return true;
     }

     if (customId.startsWith("zyphor_ticket_close")) {
       const topic = interaction.channel.topic || "";
       const ownerMatch = topic.match(/zyphor_ticket:(\d+)/);
       const numberMatch = topic.match(/number:(\d+)/);

       const ownerId = ownerMatch?.[1];
       const ticketNumber = numberMatch?.[1] || "0000";

       await interaction.deferReply({
         flags: MessageFlags.Ephemeral
       });

       const closed = await closeTicket(
         interaction.channel,
         interaction.user.id
       );

       if (closed === false) {
         await interaction.editReply({
           content: "Não foi possível fechar este ticket."
         });
         return true;
       }

       if (ownerId) {
         await sendTicketFeedbackDM(
           ownerId,
           interaction.guild.name,
           ticketNumber
         );
       }

       await interaction.editReply({
         content: "Solicitação de encerramento processada."
       });

       return true;
     }

     return false;
   } catch (error) {
     console.error("[TICKET ACTION]", error);

     if (interaction.deferred || interaction.replied) {
       await interaction.editReply({
         content: "Ocorreu um erro ao processar o ticket."
       }).catch(() => {});
     } else {
       await interactionError(interaction);
     }

     return true;
   }
 }

 // ---------- EVENTO DE MENSAGENS ----------

 async function handleIncomingMessage(message) {
   if (!message.guild || message.author.bot) return;

   try {
     const deleted = await handleSecurityMessage(message);
     if (deleted) return;

     if (await handleAIMessage(message)) return;

     if (!message.content.startsWith(PREFIX)) return;

     if (await handleStatusCommand(message)) return;
     if (await handleUtilityCommand(message)) return;
     if (await handleModerationCommand(message)) return;
     if (await handleAICommand(message)) return;

   } catch (error) {
     console.error("[MESSAGE HANDLER]", error);
   }
 }

 // ---------- EVENTO DE INTERAÇÕES ----------

 async function handleAllInteractions(interaction) {
   try {
     if (interaction.isChatInputCommand()) {
       if (await handleSlashCommand(interaction)) return;
     }

     if (interaction.isStringSelectMenu()) {
       if (await handleConfigInteraction(interaction)) return;
     }

     if (interaction.isChannelSelectMenu()) {
       if (await handleConfigInteraction(interaction)) return;
     }

     if (interaction.isRoleSelectMenu()) {
       if (await handleConfigInteraction(interaction)) return;
     }

     if (interaction.isButton()) {
       if (await handleTermsInteraction(interaction)) return;
       if (await handleConfigInteraction(interaction)) return;
       if (await handleTicketOpenButton(interaction)) return;
       if (await handleTicketActionButton(interaction)) return;
     }
   } catch (error) {
     console.error("[INTERACTION HANDLER]", error);
     await interactionError(interaction);
   }
 }

 // ---------- REGISTRO SLASH ----------

 async function registerSlashCommands() {
   try {
     if (!client.application) return;

     await client.application.commands.set(
       slashCommands.map(command => command.toJSON())
     );

     console.log("[SLASH] Comandos registrados.");
   } catch (error) {
     console.error("[SLASH REGISTER]", error);
   }
 }

 // ---------- MANUTENÇÃO ----------

 function startMaintenance() {
   setInterval(() => {
     try {
       cleanSecurityTrackers();
     } catch (error) {
       console.error("[MAINTENANCE]", error);
     }
   }, 60_000);
 }

 // ---------- EVENTOS DO CLIENT ----------

 client.on(Events.MessageCreate, handleIncomingMessage);
 client.on(Events.InteractionCreate, handleAllInteractions);

 client.on(Events.GuildMemberAdd, async member => {
   await handleMemberJoin(member);
   await handleBotJoin(member);
 });

 client.on(Events.GuildMemberRemove, sendGoodbyeMessage);
 client.on(Events.ChannelDelete, handleChannelDelete);

 // ---------- ERROS ----------

 client.on(Events.Error, error => {
   console.error("[DISCORD CLIENT]", error);
 });

 process.on("unhandledRejection", error => {
   console.error("[UNHANDLED REJECTION]", error);
 });

 process.on("uncaughtException", error => {
   console.error("[UNCAUGHT EXCEPTION]", error);
 });

 // ---------- INICIALIZAÇÃO ----------

 async function startZyphor() {
   try {
     console.log("================================");
     console.log("Iniciando Zyphor...");
     console.log(`Versão: ${VERSION}`);
     console.log("================================");

     if (!DISCORD_TOKEN) {
       throw new Error("DISCORD_TOKEN não configurada.");
     }

     await prepareStorage();
     await loadGlobalData();

     if (!GROQ_API_KEY) {
       console.warn("[IA] GROQ_API_KEY não configurada.");
     }

     await client.login(DISCORD_TOKEN);
     startMaintenance();

   } catch (error) {
     console.error("[STARTUP]", error);
     process.exit(1);
   }
 }

 client.once(Events.ClientReady, async () => {
   console.log(`[ONLINE] ${client.user.tag}`);

   await registerSlashCommands();
   await applyZyphorPresence();

   console.log("[ZYPHOR] Inicialização concluída.");
 });

 startZyphor();
