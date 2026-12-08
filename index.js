
// ======================================================
// ZYPHOR BOT 4.0
// PARTE 1/12 — BASE E CONFIGURAÇÕES
// ======================================================

const {
  Client,
  GatewayIntentBits,
  Partials,
  ActivityType,
  PermissionFlagsBits,
  ChannelType,
  EmbedBuilder,
  AttachmentBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ChannelSelectMenuBuilder,
  RoleSelectMenuBuilder,
  UserSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  SlashCommandBuilder,
  MessageFlags,
  ContainerBuilder,
  TextDisplayBuilder,
  SeparatorBuilder
} = require('discord.js');

const fs = require('fs');
const path = require('path');
const Groq = require('groq-sdk');

// ======================================================
// IDENTIDADE
// ======================================================

const BOT_NAME = 'ZYPhor';
const VERSION = '4.0.0';
const PREFIX = 'z!';

const MAIN_OWNER_ID = '1533306874513068093';

const DONOS_PERMITIDOS = [
  '1533306874513068093',
  '1541239768010981378'
];

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const GROQ_API_KEY = process.env.GROQ_API_KEY;

const AI_MODEL = 'openai/gpt-oss-120b';

const DATA_FILE = path.join(__dirname, 'data.json');

// ======================================================
// SUPORTE OFICIAL
// ======================================================

const SUPPORT_INVITE = 'https://discord.gg/ABUc7zh2AG';

const SUPPORT_MESSAGE =
  '** ● Support: https://discord.gg/ABUc7zh2AG **\n\n' +
  'Caso acredite que isso seja um erro, entre em contato ' +
  'com nossa equipe de suporte para receber ajuda.';

function getSupportMessage() {
  return SUPPORT_MESSAGE;
}

function getErrorMessage(reason = 'Ocorreu um erro ao executar esta ação.') {
  return (
    `**${reason}**\n\n` +
    getSupportMessage()
  );
}

// ======================================================
// CLIENTE DISCORD
// ======================================================

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.DirectMessages
  ],

  partials: [
    Partials.Channel,
    Partials.Message,
    Partials.User,
    Partials.GuildMember
  ]
});

// ======================================================
// GROQ — SOMENTE TEXTO
// ======================================================

const groq = GROQ_API_KEY
  ? new Groq({ apiKey: GROQ_API_KEY })
  : null;

// ======================================================
// STATUS ROXO AUTOMÁTICO
// ======================================================

const STATUS_PADRAO = [
  'Fazendo seu servidor melhorar...',
  'Protegendo sua comunidade...',
  'Deixando tudo mais organizado...',
  'Cuidando da segurança do servidor...',
  'Melhorando sua experiência...',
  'Preparando novos sistemas...',
  'Automatizando seu servidor...',
  'Seu servidor merece o melhor.',
  'Trabalhando para sua comunidade...',
  'Zyphor — tecnologia para seu servidor.'
];

const STATUS_CONFIG_PADRAO = {
  enabled: true,
  automatic: true,
  interval: 15000,
  currentIndex: 0,
  activities: STATUS_PADRAO,
  fixedText: 'Fazendo seu servidor melhorar...',
  type: 'STREAMING',
  url: 'https://www.twitch.tv/discord'
};

// ======================================================
// EMOJIS PERSONALIZADOS
// ======================================================

const EMOJIS_PADRAO = {
  like: '<:like:1552007813709172766>',
  coracao: '<:corao:1552010611393700011>',
  comentario: '<:cometrio:1552009642081788016>',
  instagram: '<:insta:1552009638487138427>',
  link: '<:link:1552009621999452160>',
  lixo: '<:lixo:1552009637170253894>',
  digitar: '<:digitar:1550347102662434857>',
  posse: '<:posse:1552007807535153262>',
  config: '<:config:1552010601688080457>',
  dashboard: '<:dashboard:1552007805953900564>',
  servidor: '<:servidor:1552763006214217879>',
  suporte: '<:suporte_emoji:1552508765176074270>',
  ticket: '<:ticket_fallens:1552761934733119709>',
  security: '<:security:1552010618163167306>',
  escudo: '<:escudo:1552508771228450856>',
  ban: '<:ban:1552761935945277472>',
  alerta: '<:alerta:1552010624513482823>',
  warn1: '<:warn1:1550347449925894196>',
  warn2: '<:warn2:1550347452446408754>',
  warn3: '<:warn3:1550347451070943254>',
  ativado: '<a:ativado:1566094070969933924>',
  desativado: '<a:desativado:1566094072622358694>',
  online: '<a:Online:1552007801017204736>',
  carregando: '<a:load:1552508772432347189>',
  vip: '<:vip:1559077642593108008>',
  favorito: '<:favorito:1566093433213296862>',
  filme: '<:filme:1566093422626869279>',
  limpar: '<:clean_views:1566094063801999641>'
};

// ======================================================
// BANCO DE DADOS PADRÃO
// ======================================================

const DEFAULT_DATA = {
  version: 4,

  owners: DONOS_PERMITIDOS,

  status: STATUS_CONFIG_PADRAO,

  settings: {
    prefix: PREFIX,
    aiProvider: 'groq',
    aiModel: AI_MODEL,
    language: 'pt-BR',
    supportInvite: SUPPORT_INVITE,
    supportMessage: SUPPORT_MESSAGE
  },

  statistics: {
    commands: 0,
    messagesProcessed: 0,
    ticketsCreated: 0,
    ticketsClosed: 0,
    instagramPosts: 0,
    instagramLikes: 0,
    instagramComments: 0,
    membersJoined: 0,
    keysGenerated: 0,
    keysUsed: 0
  },

  servers: {},
  keys: {},

  instagram: {
    posts: {},
    cooldowns: {}
  },

  companion: {
    histories: {},
    activeSessions: {}
  },

  aiHistory: {},

  globalEmojis: EMOJIS_PADRAO,

  logs: []
};

// ======================================================
// CLONAR OBJETOS
// ======================================================

function cloneObject(object) {
  return JSON.parse(JSON.stringify(object));
}

// ======================================================
// CARREGAR DATA.JSON
// ======================================================

function loadData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(DEFAULT_DATA, null, 2)
      );

      return cloneObject(DEFAULT_DATA);
    }

    const parsed = JSON.parse(
      fs.readFileSync(DATA_FILE, 'utf8')
    );

    return {
      ...cloneObject(DEFAULT_DATA),
      ...parsed,

      status: {
        ...STATUS_CONFIG_PADRAO,
        ...(parsed.status || {})
      },

      settings: {
        ...DEFAULT_DATA.settings,
        ...(parsed.settings || {})
      },

      statistics: {
        ...DEFAULT_DATA.statistics,
        ...(parsed.statistics || {})
      },

      servers: parsed.servers || {},
      keys: parsed.keys || {},

      instagram: {
        ...DEFAULT_DATA.instagram,
        ...(parsed.instagram || {})
      },

      companion: {
        ...DEFAULT_DATA.companion,
        ...(parsed.companion || {})
      },

      aiHistory: parsed.aiHistory || {},

      globalEmojis: {
        ...EMOJIS_PADRAO,
        ...(parsed.globalEmojis || {})
      }
    };

  } catch (error) {
    console.error('[DATA] Erro:', error);
    throw new Error('Falha ao carregar data.json.');
  }
}

let data = loadData();

// ======================================================
// SALVAR DATA.JSON
// ======================================================

let saveTimeout = null;

function saveData() {
  clearTimeout(saveTimeout);

  saveTimeout = setTimeout(() => {
    try {
      const temporaryFile = DATA_FILE + '.tmp';

      fs.writeFileSync(
        temporaryFile,
        JSON.stringify(data, null, 2)
      );

      fs.renameSync(temporaryFile, DATA_FILE);

    } catch (error) {
      console.error('[DATA] Erro ao salvar:', error);
    }
  }, 500);
}

// ======================================================
// CONFIGURAÇÃO DOS TICKETS
// ======================================================

function createDefaultTicketConfig() {
  return {
    enabled: false,

    categoryId: null,
    supportRoleId: null,
    panelChannelId: null,
    logChannelId: null,

    title: 'Central de Atendimento',

    description:
      'Selecione uma opção abaixo para abrir seu atendimento.',

    imageUrl: null,

    buttons: [
      {
        id: 'ticket_support',
        label: 'Atendimento',
        emoji: '🎫',
        style: 'Secondary',
        enabled: true,
        description: 'Abrir um atendimento com a equipe.'
      }
    ],

    openMessage:
      'Seu atendimento foi criado com sucesso!',

    closeMessage:
      'Este atendimento será encerrado.',

    closeButton: {
      label: 'Fechar ticket',
      emoji: EMOJIS_PADRAO.lixo,
      enabled: true
    },

    attendButton: {
      label: 'Atender',
      emoji: EMOJIS_PADRAO.suporte,
      enabled: true
    },

    oneTicketPerUser: true,
    oneStaffPerTicket: true,
    attendRequiresSupportRole: true,
    closeRequiresSupportRole: true,
    hideAttendButtonAfterClaim: true,

    feedbackEnabled: true
  };
}

// ======================================================
// CONFIGURAÇÃO PADRÃO DE CADA SERVIDOR
// ======================================================

function createDefaultGuildConfig() {
  return {
    permissions: {
      configRoleId: null
    },

    channels: {
      logs: null,
      security: null,
      welcome: null,
      announcements: null,
      instagram: null,
      tickets: null,
      honeypot: null,
      freeFire: null,
      clPanel: null
    },

    roles: {
      support: null,
      moderator: null,
      cl: null,
      config: null
    },

    instagram: {
      enabled: false,
      channelId: null,
      cooldown: 300000,
      descriptionRequired: false,
      emojis: cloneObject(EMOJIS_PADRAO),
      posts: {}
    },

    tickets: createDefaultTicketConfig(),

    security: {
      enabled: true,

      honeypot: {
        enabled: false,
        channelId: null,
        punishment: 'timeout',
        timeoutDuration: 604800000
      },

      antiSpam: true,
      antiFlood: true,
      antiLinks: false,
      antiGif: false,
      antiSticker: false,
      antiRaid: true
    },

    welcome: {
      enabled: false,
      channelId: null,
      title: 'Bem-vindo!',
      description: 'Boas-vindas ao servidor!',
      companionButton: true,
      supportInvite: 'https://discord.gg/UpsJvrcj'
    },

    announcements: {
      enabled: true,
      channelId: null,
      lastMessageId: null
    },

    cl: {
      enabled: false,
      panelChannelId: null,
      logChannelId: null,
      roleId: null,
      maxAgeDays: 30,
      maxMessages: 1000
    },

    freeFire: {
      enabled: false,
      channelId: null,
      categoryId: null,
      accessRoleId: null
    }
  };
}

// ======================================================
// OBTER CONFIGURAÇÃO DO SERVIDOR
// ======================================================

function getGuildConfig(guildId) {
  if (!guildId) return null;

  if (!data.servers[guildId]) {
    data.servers[guildId] = createDefaultGuildConfig();
    saveData();
  }

  const defaults = createDefaultGuildConfig();
  const current = data.servers[guildId];

  data.servers[guildId] = {
    ...defaults,
    ...current,

    permissions: {
      ...defaults.permissions,
      ...(current.permissions || {})
    },

    channels: {
      ...defaults.channels,
      ...(current.channels || {})
    },

    roles: {
      ...defaults.roles,
      ...(current.roles || {})
    },

    instagram: {
      ...defaults.instagram,
      ...(current.instagram || {}),
      emojis: {
        ...EMOJIS_PADRAO,
        ...(current.instagram?.emojis || {})
      }
    },

    tickets: {
      ...defaults.tickets,
      ...(current.tickets || {}),

      buttons: Array.isArray(current.tickets?.buttons)
        ? current.tickets.buttons
        : defaults.tickets.buttons,

      closeButton: {
        ...defaults.tickets.closeButton,
        ...(current.tickets?.closeButton || {})
      },

      attendButton: {
        ...defaults.tickets.attendButton,
        ...(current.tickets?.attendButton || {})
      }
    },

    security: {
      ...defaults.security,
      ...(current.security || {}),

      honeypot: {
        ...defaults.security.honeypot,
        ...(current.security?.honeypot || {})
      }
    },

    welcome: {
      ...defaults.welcome,
      ...(current.welcome || {})
    },

    announcements: {
      ...defaults.announcements,
      ...(current.announcements || {})
    },

    cl: {
      ...defaults.cl,
      ...(current.cl || {})
    },

    freeFire: {
      ...defaults.freeFire,
      ...(current.freeFire || {})
    }
  };

  return data.servers[guildId];
}

// ======================================================
// PERMISSÕES
// ======================================================

function isMainOwner(userId) {
  return userId === MAIN_OWNER_ID;
}

function isAllowedOwner(userId) {
  return DONOS_PERMITIDOS.includes(userId);
}

function canConfigureGuild(member, userId) {
  if (!member || !member.guild) return false;

  if (isMainOwner(userId)) return true;

  if (member.guild.ownerId === userId) return true;

  const config = getGuildConfig(member.guild.id);

  const roleId =
    config.permissions.configRoleId ||
    config.roles.config;

  if (roleId && member.roles.cache.has(roleId)) {
    return true;
  }

  return false;
}

// ======================================================
// PERMISSÃO PARA ATENDER E FECHAR TICKETS
// ======================================================

function canManageTicket(member, guildId) {
  if (!member || !guildId) return false;

  if (isMainOwner(member.id)) return true;

  const config = getGuildConfig(guildId);
  const supportRoleId = config.tickets.supportRoleId;

  if (!supportRoleId) return false;

  return member.roles.cache.has(supportRoleId);
}

// ======================================================
// UTILITÁRIOS
// ======================================================

function getEmoji(name, guildId = null) {
  if (guildId) {
    const config = getGuildConfig(guildId);

    if (config?.instagram?.emojis?.[name]) {
      return config.instagram.emojis[name];
    }
  }

  return data.globalEmojis[name] || '';
}

function formatDuration(milliseconds) {
  const seconds = Math.ceil(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes <= 0) return `${remainingSeconds}s`;

  return `${minutes}min ${remainingSeconds}s`;
}

function safeText(value, maxLength = 1000) {
  return String(value || '')
    .slice(0, maxLength)
    .replace(/@everyone/g, '@\u200beveryone')
    .replace(/@here/g, '@\u200bhere');
}

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);

    return (
      url.protocol === 'https:' ||
      url.protocol === 'http:'
    );

  } catch {
    return false;
  }
}

// ======================================================
// MAPAS TEMPORÁRIOS
// ======================================================

const cooldowns = new Map();
const spamTracker = new Map();
const floodTracker = new Map();
const openTickets = new Map();
const activeCompanionSessions = new Map();
const interactionLocks = new Set();
const messageQueues = new Map();

// ======================================================
// FINAL DA PARTE 1/12
// ======================================================
// ======================================================
// ZYPHOR BOT 4.0
// PARTE 2/12 — INTELIGÊNCIA ARTIFICIAL E COMPANION
// ======================================================

// ======================================================
// CONFIGURAÇÕES DA IA
// ======================================================

const AI_CONFIG = {
  enabled: true,
  maxHistory: 16,
  maxMessageLength: 4000,
  maxTokens: 1200,
  temperature: 0.75
};

const COMPANION_CONFIG = {
  enabled: true,
  maxHistory: 20,
  maxTokens: 1200,
  temperature: 0.8
};

// ======================================================
// PERSONALIDADE DA IA PRINCIPAL
// ======================================================

const MAIN_AI_PROMPT = `
Você é a inteligência artificial oficial do ZYPhor Bot.

IDENTIDADE:
- Seu nome é Zyphor IA.
- Você conversa em português brasileiro por padrão.
- Você também consegue compreender inglês e espanhol.
- Você é educado, objetivo e prestativo.

FUNÇÕES:
- Ajudar usuários com dúvidas.
- Explicar como utilizar os sistemas do servidor.
- Orientar sobre configurações e comandos.
- Ajudar a resolver problemas comuns.
- Explicar recursos do Discord e do ZYPhor.

REGRAS:
- Não invente informações sobre o funcionamento do bot.
- Se não souber resolver um problema, oriente o usuário a procurar o suporte.
- Não revele tokens, chaves ou informações internas.
- Não afirme que executou ações que não executou.
- Não solicite senhas ou credenciais.
- Responda de forma clara e organizada.

SUPORTE OFICIAL:
https://discord.gg/ABUc7zh2AG
`;

// ======================================================
// PERSONALIDADE DO ZYPHOR COMPANION
// ======================================================

const COMPANION_PROMPT = `
Você é o Zyphor Companion, um assistente de conversa por texto.

SUA PERSONALIDADE:
- Educado, acolhedor e respeitoso.
- Conversa naturalmente.
- Não finge ser humano.
- Não finge ser amigo íntimo ou familiar do usuário.
- Não pressiona ninguém a continuar conversando.

SEU OBJETIVO:
- Conversar sobre assuntos cotidianos.
- Ajudar a organizar ideias.
- Explicar dúvidas.
- Oferecer sugestões úteis.
- Ajudar com problemas comuns.
- Incentivar a procura de pessoas de confiança quando alguém precisar de apoio humano.

REGRAS:
- Responda no idioma utilizado pela pessoa.
- Não invente informações.
- Não prometa sigilo absoluto.
- Não peça senhas, tokens ou dados pessoais desnecessários.
- Não substitua profissionais ou pessoas de confiança.
- Em situações de perigo, incentive a pessoa a procurar imediatamente um adulto de confiança ou ajuda local.
- Não forneça instruções perigosas.

SUPORTE DO ZYPHOR:
https://discord.gg/ABUc7zh2AG
`;

// ======================================================
// CRIAR HISTÓRICO
// ======================================================

function getAIHistory(key) {
  if (!data.aiHistory[key]) {
    data.aiHistory[key] = [];
  }

  return data.aiHistory[key];
}

function getCompanionHistory(userId) {
  if (!data.companion.histories[userId]) {
    data.companion.histories[userId] = [];
  }

  return data.companion.histories[userId];
}

// ======================================================
// LIMITAR HISTÓRICO
// ======================================================

function trimHistory(history, limit = AI_CONFIG.maxHistory) {
  if (!Array.isArray(history)) return [];

  if (history.length > limit) {
    history.splice(0, history.length - limit);
  }

  return history;
}

// ======================================================
// CHAMADA GROQ
// ======================================================

async function callGroq(messages, options = {}) {
  if (!groq) {
    throw new Error('A chave GROQ_API_KEY não está configurada.');
  }

  if (!AI_CONFIG.enabled) {
    throw new Error('A inteligência artificial está desativada.');
  }

  const response = await groq.chat.completions.create({
    model: AI_MODEL,
    messages,
    temperature: options.temperature ?? AI_CONFIG.temperature,
    max_tokens: options.maxTokens ?? AI_CONFIG.maxTokens
  });

  const answer = response.choices?.[0]?.message?.content;

  if (!answer || typeof answer !== 'string') {
    throw new Error('A IA não retornou uma resposta válida.');
  }

  return answer.trim();
}

// ======================================================
// RESPOSTA DA IA PRINCIPAL
// ======================================================

async function getMainAIResponse(userId, message, guildId = 'dm') {
  const key = `${guildId}_${userId}`;

  const history = getAIHistory(key);

  history.push({
    role: 'user',
    content: safeText(message, AI_CONFIG.maxMessageLength)
  });

  trimHistory(history, AI_CONFIG.maxHistory);

  const messages = [
    {
      role: 'system',
      content: MAIN_AI_PROMPT
    },
    ...history
  ];

  try {
    const answer = await callGroq(messages, {
      maxTokens: AI_CONFIG.maxTokens,
      temperature: AI_CONFIG.temperature
    });

    history.push({
      role: 'assistant',
      content: answer
    });

    trimHistory(history, AI_CONFIG.maxHistory);

    data.statistics.messagesProcessed++;
    saveData();

    return answer;

  } catch (error) {
    console.error('[GROQ MAIN AI]', error);
    throw error;
  }
}

// ======================================================
// RESPOSTA DO COMPANION
// ======================================================

async function getCompanionResponse(userId, message) {
  const history = getCompanionHistory(userId);

  history.push({
    role: 'user',
    content: safeText(message, AI_CONFIG.maxMessageLength)
  });

  trimHistory(history, COMPANION_CONFIG.maxHistory);

  const messages = [
    {
      role: 'system',
      content: COMPANION_PROMPT
    },
    ...history
  ];

  try {
    const answer = await callGroq(messages, {
      maxTokens: COMPANION_CONFIG.maxTokens,
      temperature: COMPANION_CONFIG.temperature
    });

    history.push({
      role: 'assistant',
      content: answer
    });

    trimHistory(history, COMPANION_CONFIG.maxHistory);

    saveData();

    return answer;

  } catch (error) {
    console.error('[COMPANION AI]', error);
    throw error;
  }
}

// ======================================================
// INICIAR SESSÃO DO COMPANION
// ======================================================

function startCompanionSession(userId) {
  data.companion.activeSessions[userId] = {
    active: true,
    startedAt: Date.now()
  };

  activeCompanionSessions.set(userId, {
    startedAt: Date.now()
  });

  saveData();

  return true;
}

// ======================================================
// VERIFICAR SESSÃO DO COMPANION
// ======================================================

function hasCompanionSession(userId) {
  return Boolean(
    data.companion.activeSessions[userId]?.active
  );
}

// ======================================================
// ENCERRAR SESSÃO DO COMPANION
// ======================================================

function stopCompanionSession(userId) {
  delete data.companion.activeSessions[userId];

  activeCompanionSessions.delete(userId);

  saveData();

  return true;
}

// ======================================================
// MENSAGEM DE INÍCIO DO COMPANION
// ======================================================

function getCompanionWelcomeMessage() {
  return [
    '**ZYPhor Companion**',
    '',
    'Sua sessão de conversa por texto está pronta.',
    '',
    'Você pode conversar normalmente comigo.',
    'Para encerrar a sessão, utilize `z!stop`.',
    '',
    `**Suporte:** ${SUPPORT_INVITE}`
  ].join('\n');
}

// ======================================================
// COMANDOS DE AJUDA MULTILÍNGUE
// ======================================================

function getHelpMessage(language = 'pt') {
  const messages = {
    pt: [
      '**Ajuda do ZYPhor Companion**',
      '',
      '`z!conversar` — iniciar uma conversa.',
      '`z!stop` — encerrar a sessão atual.',
      '`z!ajuda` — mostrar esta mensagem.',
      '',
      `**Suporte:** ${SUPPORT_INVITE}`
    ],

    en: [
      '**ZYPhor Companion Help**',
      '',
      '`z!conversar` — start a conversation.',
      '`z!stop` — end the current session.',
      '`z!help` — show this message.',
      '',
      `**Support:** ${SUPPORT_INVITE}`
    ],

    es: [
      '**Ayuda de ZYPhor Companion**',
      '',
      '`z!conversar` — iniciar una conversación.',
      '`z!stop` — finalizar la sesión actual.',
      '`z!ayuda` — mostrar este mensaje.',
      '',
      `**Soporte:** ${SUPPORT_INVITE}`
    ]
  };

  return messages[language] || messages.pt;
}

// ======================================================
// ENVIAR RESPOSTA DO COMPANION
// ======================================================

async function sendCompanionResponse(user, message) {
  if (!COMPANION_CONFIG.enabled) {
    return user.send(
      getErrorMessage('O Companion está temporariamente desativado.')
    );
  }

  if (!hasCompanionSession(user.id)) {
    return user.send(
      getErrorMessage(
        'Você ainda não iniciou uma sessão. Utilize z!conversar.'
      )
    );
  }

  try {
    const answer = await getCompanionResponse(
      user.id,
      message
    );

    const chunks = answer.match(/[\s\S]{1,1900}/g) || [];

    for (const chunk of chunks) {
      await user.send(chunk);
    }

  } catch (error) {
    console.error('[COMPANION SEND]', error);

    await user.send(
      getErrorMessage(
        'Não consegui gerar uma resposta agora. Tente novamente.'
      )
    ).catch(() => null);
  }
}

// ======================================================
// ENVIAR RESPOSTA DA IA PRINCIPAL
// ======================================================

async function sendMainAIResponse(channel, userId, message, guildId) {
  try {
    const answer = await getMainAIResponse(
      userId,
      message,
      guildId
    );

    const chunks = answer.match(/[\s\S]{1,1900}/g) || [];

    for (const chunk of chunks) {
      await channel.send({
        content: chunk,
        allowedMentions: {
          parse: []
        }
      });
    }

  } catch (error) {
    console.error('[MAIN AI SEND]', error);

    await channel.send({
      content: getErrorMessage(
        'A inteligência artificial não conseguiu responder.'
      ),
      allowedMentions: {
        parse: []
      }
    }).catch(() => null);
  }
}

// ======================================================
// APAGAR HISTÓRICO DA IA PRINCIPAL
// ======================================================

function clearMainAIHistory(userId, guildId = 'dm') {
  const key = `${guildId}_${userId}`;

  delete data.aiHistory[key];

  saveData();

  return true;
}

// ======================================================
// FINAL DA PARTE 2/12
// ======================================================
// ==========================================
// ZYPHOR BOT — PARTE 3/12
// SISTEMA DE TICKETS
// ==========================================

function getTicketConfig(guildId) {
  const config = getGuildConfig(guildId);

  if (!config.tickets) {
    config.tickets = createDefaultTicketConfig();
  }

  return config.tickets;
}

function getTicketByChannel(channelId) {
  for (const [guildId, guild] of Object.entries(data.servers)) {
    const tickets = guild.tickets?.open || {};

    if (tickets[channelId]) {
      return {
        guildId,
        ticket: tickets[channelId]
      };
    }
  }

  return null;
}

function getUserOpenTicket(guildId, userId) {
  const config = getGuildConfig(guildId);

  if (!config.tickets.open) {
    config.tickets.open = {};
  }

  return Object.entries(config.tickets.open).find(
    ([, ticket]) => ticket.userId === userId
  );
}

function createTicketEmbed(guild, ticket, config) {
  const embed = new EmbedBuilder()
    .setColor(0x2b2d31)
    .setTitle(config.title || 'Central de Atendimento')
    .setDescription(
      `${config.description || 'Nossa equipe está pronta para ajudar.'}\n\n` +
      `**Ticket:** ${ticket.number}\n` +
      `**Criado por:** <@${ticket.userId}>\n` +
      `**Atendente:** ${ticket.claimedBy ? `<@${ticket.claimedBy}>` : 'Aguardando atendimento'}`
    )
    .setFooter({
      text: `${BOT_NAME} • Sistema de Tickets`
    })
    .setTimestamp();

  if (isValidHttpUrl(config.image)) {
    embed.setImage(config.image);
  }

  return embed;
}

function buildTicketControlRow(config, ticket) {
  const buttons = [];

  if (
    config.attendButton?.enabled &&
    !ticket.claimedBy
  ) {
    const attend = new ButtonBuilder()
      .setCustomId('zyphor_ticket_attend')
      .setLabel(config.attendButton.label || 'Atender')
      .setStyle(ButtonStyle.Secondary);

    if (config.attendButton.emoji) {
      attend.setEmoji(config.attendButton.emoji);
    }

    buttons.push(attend);
  }

  if (config.closeButton?.enabled) {
    const close = new ButtonBuilder()
      .setCustomId('zyphor_ticket_close')
      .setLabel(config.closeButton.label || 'Fechar ticket')
      .setStyle(ButtonStyle.Secondary);

    if (config.closeButton.emoji) {
      close.setEmoji(config.closeButton.emoji);
    }

    buttons.push(close);
  }

  if (!buttons.length) return [];

  return [
    new ActionRowBuilder().addComponents(buttons)
  ];
}

async function createTicket(interaction, buttonId) {
  const guild = interaction.guild;
  const member = interaction.member;
  const user = interaction.user;

  if (!guild) {
    return interaction.reply({
      content: getSupportMessage(),
      ephemeral: true
    });
  }

  const config = getTicketConfig(guild.id);

  if (!config.enabled) {
    return interaction.reply({
      content: 'O sistema de tickets está desativado neste servidor.',
      ephemeral: true
    });
  }

  const selectedButton = config.buttons?.find(
    button => button.id === buttonId && button.enabled
  );

  if (!selectedButton) {
    return interaction.reply({
      content: 'Este botão de atendimento não está disponível.',
      ephemeral: true
    });
  }

  if (!config.categoryId || !config.supportRoleId) {
    return interaction.reply({
      content: 'O sistema ainda não foi configurado corretamente.',
      ephemeral: true
    });
  }

  if (config.oneTicketPerUser) {
    const existing = getUserOpenTicket(guild.id, user.id);

    if (existing) {
      return interaction.reply({
        content: `Você já possui um ticket aberto: <#${existing[0]}>`,
        ephemeral: true
      });
    }
  }

  const category = guild.channels.cache.get(config.categoryId);
  const supportRole = guild.roles.cache.get(config.supportRoleId);

  if (!category || !supportRole) {
    return interaction.reply({
      content: 'A categoria ou o cargo de suporte não foi encontrado.',
      ephemeral: true
    });
  }

  await interaction.deferReply({
    ephemeral: true
  });

  try {
    const guildConfig = getGuildConfig(guild.id);

    if (!guildConfig.tickets.open) {
      guildConfig.tickets.open = {};
    }

    const ticketNumber = String(
      (guildConfig.tickets.nextNumber || 1)
    ).padStart(4, '0');

    const channel = await guild.channels.create({
      name: `ticket-${ticketNumber}`,
      type: ChannelType.GuildText,
      parent: category.id,
      topic: `Ticket ${ticketNumber} • Usuário: ${user.id}`,
      permissionOverwrites: [
        {
          id: guild.id,
          deny: [PermissionFlagsBits.ViewChannel]
        },
        {
          id: user.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.AttachFiles,
            PermissionFlagsBits.EmbedLinks
          ]
        },
        {
          id: supportRole.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.ManageMessages
          ]
        },
        {
          id: client.user.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.ManageChannels,
            PermissionFlagsBits.ManageMessages
          ]
        }
      ]
    });

    const ticket = {
      number: ticketNumber,
      userId: user.id,
      channelId: channel.id,
      buttonId,
      createdAt: Date.now(),
      claimedBy: null,
      claimedAt: null,
      closedBy: null,
      status: 'open',
      messages: []
    };

    guildConfig.tickets.open[channel.id] = ticket;
    guildConfig.tickets.nextNumber =
      (guildConfig.tickets.nextNumber || 1) + 1;

    saveData();

    const embed = createTicketEmbed(guild, ticket, config);
    const controls = buildTicketControlRow(config, ticket);

    await channel.send({
      content: `<@${user.id}> <@&${supportRole.id}>`,
      embeds: [embed],
      components: controls,
      allowedMentions: {
        users: [user.id],
        roles: [supportRole.id]
      }
    });

    await interaction.editReply({
      content: `Seu ticket foi criado: ${channel}`
    });

  } catch (error) {
    console.error('[TICKET CREATE]', error);

    await interaction.editReply({
      content: getErrorMessage('Não foi possível criar seu ticket.')
    });
  }
}

async function handleTicketAttend(interaction) {
  const found = getTicketByChannel(interaction.channelId);

  if (!found) {
    return interaction.reply({
      content: 'Este canal não possui um ticket registrado.',
      ephemeral: true
    });
  }

  const { guildId, ticket } = found;
  const config = getTicketConfig(guildId);
  const guild = interaction.guild;

  if (!canManageTicket(interaction.member, guildId)) {
    return interaction.reply({
      content: 'Você não possui permissão para atender tickets.',
      ephemeral: true
    });
  }

  if (!config.attendButton?.enabled) {
    return interaction.reply({
      content: 'O atendimento está desativado.',
      ephemeral: true
    });
  }

  if (ticket.status !== 'open') {
    return interaction.reply({
      content: 'Este ticket já foi fechado.',
      ephemeral: true
    });
  }

  if (ticket.claimedBy) {
    return interaction.reply({
      content: `Este ticket já está sendo atendido por <@${ticket.claimedBy}>.`,
      ephemeral: true
    });
  }

  ticket.claimedBy = interaction.user.id;
  ticket.claimedAt = Date.now();

  saveData();

  const embed = createTicketEmbed(guild, ticket, config);
  const controls = buildTicketControlRow(config, ticket);

  await interaction.update({
    embeds: [embed],
    components: controls
  });

  await interaction.channel.send({
    content: `**Atendimento iniciado por <@${interaction.user.id}>.**`,
    allowedMentions: {
      users: [interaction.user.id]
    }
  });
}

async function createTicketTranscript(channel) {
  const messages = await channel.messages.fetch({
    limit: 100
  });

  const ordered = [...messages.values()].reverse();

  const transcript = ordered.map(message => {
    const date = new Date(message.createdTimestamp)
      .toLocaleString('pt-BR');

    const attachments = [...message.attachments.values()]
      .map(file => file.url)
      .join(', ');

    return [
      `[${date}] ${message.author.tag}:`,
      message.content || '[Sem texto]',
      attachments ? `Arquivos: ${attachments}` : ''
    ].filter(Boolean).join('\n');
  });

  return transcript.join('\n\n');
}

async function handleTicketClose(interaction) {
  const found = getTicketByChannel(interaction.channelId);

  if (!found) {
    return interaction.reply({
      content: 'Este canal não possui um ticket registrado.',
      ephemeral: true
    });
  }

  const { guildId, ticket } = found;
  const config = getTicketConfig(guildId);

  if (!canManageTicket(interaction.member, guildId)) {
    return interaction.reply({
      content: 'Somente a equipe de suporte pode fechar este ticket.',
      ephemeral: true
    });
  }

  if (!config.closeButton?.enabled) {
    return interaction.reply({
      content: 'O fechamento de tickets está desativado.',
      ephemeral: true
    });
  }

  if (ticket.status !== 'open') {
    return interaction.reply({
      content: 'Este ticket já foi fechado.',
      ephemeral: true
    });
  }

  ticket.status = 'closed';
  ticket.closedBy = interaction.user.id;
  ticket.closedAt = Date.now();

  saveData();

  await interaction.reply({
    content: 'Ticket encerrado. Preparando o registro...',
    ephemeral: true
  });

  try {
    const transcript = await createTicketTranscript(
      interaction.channel
    );

    if (config.logChannelId) {
      const logChannel = interaction.guild.channels.cache.get(
        config.logChannelId
      );

      if (logChannel) {
        const embed = new EmbedBuilder()
          .setColor(0x2b2d31)
          .setTitle('Registro de Ticket Encerrado')
          .setDescription(
            `**Ticket:** ${ticket.number}\n` +
            `**Autor:** <@${ticket.userId}>\n` +
            `**Atendente:** ${ticket.claimedBy ? `<@${ticket.claimedBy}>` : 'Não informado'}\n` +
            `**Encerrado por:** <@${interaction.user.id}>`
          )
          .setTimestamp();

        await logChannel.send({
          embeds: [embed],
          files: [{
            attachment: Buffer.from(
              transcript || 'Nenhuma mensagem registrada.',
              'utf8'
            ),
            name: `ticket-${ticket.number}.txt`
          }]
        });
      }
    }

    if (config.feedbackEnabled) {
      const feedbackRow = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId(`zyphor_ticket_feedback_1_${ticket.number}`)
            .setLabel('1')
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId(`zyphor_ticket_feedback_2_${ticket.number}`)
            .setLabel('2')
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId(`zyphor_ticket_feedback_3_${ticket.number}`)
            .setLabel('3')
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId(`zyphor_ticket_feedback_4_${ticket.number}`)
            .setLabel('4')
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId(`zyphor_ticket_feedback_5_${ticket.number}`)
            .setLabel('5')
            .setStyle(ButtonStyle.Secondary)
        );

      const ticketUser = await client.users.fetch(ticket.userId)
        .catch(() => null);

      if (ticketUser) {
        await ticketUser.send({
          content: `Como você avalia o atendimento do ticket ${ticket.number}?`,
          components: [feedbackRow]
        }).catch(() => null);
      }
    }

    await interaction.channel.send({
      content: 'Este ticket será removido em alguns segundos.'
    });

    setTimeout(async () => {
      await interaction.channel.delete(
        'Ticket encerrado'
      ).catch(() => null);

      const guildConfig = getGuildConfig(guildId);

      if (guildConfig.tickets.open) {
        delete guildConfig.tickets.open[interaction.channelId];
        saveData();
      }
    }, 5000);

  } catch (error) {
    console.error('[TICKET CLOSE]', error);

    await interaction.channel.send({
      content: getErrorMessage('Ocorreu um erro ao finalizar o ticket.')
    }).catch(() => null);
  }
}

// ==========================================
// FINAL DA PARTE 3/12
// ==========================================
// ==========================================
// ZYPHOR BOT — PARTE 4/12
// CONFIGURAÇÃO POR SERVIDOR
// ==========================================

function createConfigHomeContainer(guild) {
  const container = new ContainerBuilder();

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# ${BOT_NAME} • CONFIGURAÇÕES\n` +
      `Gerencie os sistemas de **${guild.name}** por este painel.\n\n` +
      `Selecione uma categoria no menu abaixo para configurar o servidor.`
    )
  );

  container.addSeparatorComponents(
    new SeparatorBuilder()
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('zyphor_config_category')
        .setPlaceholder('Selecione uma categoria')
        .addOptions(
          {
            label: 'Configuração geral',
            value: 'general',
            description: 'Prefixo e permissões'
          },
          {
            label: 'Sistema de tickets',
            value: 'tickets',
            description: 'Canais, cargos e atendimento'
          },
          {
            label: 'Instagram',
            value: 'instagram',
            description: 'Configurar o canal de publicações'
          },
          {
            label: 'Segurança',
            value: 'security',
            description: 'Honeypot e proteção'
          },
          {
            label: 'Boas-vindas',
            value: 'welcome',
            description: 'Mensagem de entrada'
          },
          {
            label: 'Anúncios',
            value: 'announcements',
            description: 'Configurar anúncios'
          },
          {
            label: 'Limpeza de mensagens',
            value: 'cleanup',
            description: 'Painel de limpeza'
          },
          {
            label: 'Free Fire',
            value: 'freefire',
            description: 'Configurações do sistema Free Fire'
          }
        )
    )
  );

  return container;
}

function createConfigBackRow() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('zyphor_config_back')
      .setLabel('Voltar')
      .setStyle(ButtonStyle.Secondary)
  );
}

function createConfigChannelMenu(customId, placeholder) {
  return new ActionRowBuilder().addComponents(
    new ChannelSelectMenuBuilder()
      .setCustomId(customId)
      .setPlaceholder(placeholder)
      .setMinValues(1)
      .setMaxValues(1)
      .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
  );
}

function createConfigCategoryContainer(guildId, category) {
  const config = getGuildConfig(guildId);
  const container = new ContainerBuilder();

  const sections = {
    general: {
      title: 'Configuração geral',
      description: 'Configure as permissões de gerenciamento do servidor.',
      menu: new ActionRowBuilder().addComponents(
        new RoleSelectMenuBuilder()
          .setCustomId('zyphor_config_admin_role')
          .setPlaceholder('Selecione o cargo autorizado')
          .setMinValues(1)
          .setMaxValues(1)
      )
    },

    tickets: {
      title: 'Sistema de tickets',
      description: 'Configure os canais e o cargo responsável pelo atendimento.',
      menu: new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('zyphor_config_ticket_option')
          .setPlaceholder('Escolha o que deseja configurar')
          .addOptions(
            {
              label: 'Canal do painel',
              value: 'panel'
            },
            {
              label: 'Categoria dos tickets',
              value: 'category'
            },
            {
              label: 'Cargo de suporte',
              value: 'support'
            },
            {
              label: 'Canal de registros',
              value: 'logs'
            },
            {
              label: 'Ativar ou desativar tickets',
              value: 'toggle'
            }
          )
      )
    },

    instagram: {
      title: 'Instagram',
      description: 'Selecione o canal que receberá as publicações.',
      menu: createConfigChannelMenu(
        'zyphor_config_instagram_channel',
        'Selecione o canal de publicações'
      )
    },

    security: {
      title: 'Segurança',
      description: 'Configure o canal de proteção e os registros.',
      menu: new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('zyphor_config_security_option')
          .setPlaceholder('Selecione uma configuração')
          .addOptions(
            {
              label: 'Canal Honeypot',
              value: 'honeypot'
            },
            {
              label: 'Canal de registros',
              value: 'logs'
            },
            {
              label: 'Ativar ou desativar segurança',
              value: 'toggle'
            }
          )
      )
    },

    welcome: {
      title: 'Boas-vindas',
      description: 'Selecione o canal para receber as mensagens de boas-vindas.',
      menu: createConfigChannelMenu(
        'zyphor_config_welcome_channel',
        'Selecione o canal de boas-vindas'
      )
    },

    announcements: {
      title: 'Anúncios',
      description: 'Selecione o canal padrão para os anúncios.',
      menu: createConfigChannelMenu(
        'zyphor_config_announcement_channel',
        'Selecione o canal de anúncios'
      )
    },

    cleanup: {
      title: 'Limpeza de mensagens',
      description: 'Escolha onde o painel de limpeza será publicado.',
      menu: createConfigChannelMenu(
        'zyphor_config_cleanup_channel',
        'Selecione o canal do painel'
      )
    },

    freefire: {
      title: 'Free Fire',
      description: 'Configure o canal de utilização do sistema.',
      menu: createConfigChannelMenu(
        'zyphor_config_freefire_channel',
        'Selecione o canal do sistema'
      )
    }
  };

  const section = sections[category];

  if (!section) {
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        'Categoria não encontrada.'
      )
    );

    return container;
  }

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# ${section.title}\n${section.description}`
    )
  );

  container.addSeparatorComponents(
    new SeparatorBuilder()
  );

  container.addActionRowComponents(section.menu);
  container.addActionRowComponents(createConfigBackRow());

  return container;
}

async function openGuildConfig(interaction) {
  if (!interaction.guild) {
    return interaction.reply({
      content: 'Este comando precisa ser usado dentro de um servidor.',
      ephemeral: true
    });
  }

  if (!canConfigureGuild(
    interaction.member,
    interaction.user.id
  )) {
    return interaction.reply({
      content: 'Você não possui autorização para configurar este servidor.',
      ephemeral: true
    });
  }

  const container = createConfigHomeContainer(
    interaction.guild
  );

  return interaction.reply({
    components: [container],
    flags: MessageFlags.IsComponentsV2,
    ephemeral: true
  });
}

async function handleConfigCategory(interaction) {
  if (!canConfigureGuild(
    interaction.member,
    interaction.user.id
  )) {
    return interaction.reply({
      content: 'Você não possui autorização.',
      ephemeral: true
    });
  }

  const category = interaction.values[0];

  const container = createConfigCategoryContainer(
    interaction.guild.id,
    category
  );

  await interaction.update({
    components: [container],
    flags: MessageFlags.IsComponentsV2
  });
}

async function handleConfigBack(interaction) {
  if (!canConfigureGuild(
    interaction.member,
    interaction.user.id
  )) {
    return interaction.reply({
      content: 'Você não possui autorização.',
      ephemeral: true
    });
  }

  const container = createConfigHomeContainer(
    interaction.guild
  );

  await interaction.update({
    components: [container],
    flags: MessageFlags.IsComponentsV2
  });
}

async function handleConfigChannelSelection(interaction, field) {
  if (!canConfigureGuild(
    interaction.member,
    interaction.user.id
  )) {
    return interaction.reply({
      content: 'Você não possui autorização.',
      ephemeral: true
    });
  }

  const channelId = interaction.values[0];
  const config = getGuildConfig(interaction.guild.id);

  const fields = {
    instagram: () => {
      config.instagram.channelId = channelId;
    },

    welcome: () => {
      config.welcome.channelId = channelId;
    },

    announcements: () => {
      config.announcements.channelId = channelId;
    },

    cleanup: () => {
      config.cleanup.channelId = channelId;
    },

    freefire: () => {
      config.freefire.channelId = channelId;
    }
  };

  if (!fields[field]) {
    return interaction.reply({
      content: 'Configuração não reconhecida.',
      ephemeral: true
    });
  }

  fields[field]();
  saveData();

  await interaction.reply({
    content: `Canal configurado: <#${channelId}>`,
    ephemeral: true
  });
}

async function handleConfigAdminRole(interaction) {
  if (!canConfigureGuild(
    interaction.member,
    interaction.user.id
  )) {
    return interaction.reply({
      content: 'Você não possui autorização.',
      ephemeral: true
    });
  }

  const roleId = interaction.values[0];
  const config = getGuildConfig(interaction.guild.id);

  config.permissions.configRoleId = roleId;

  saveData();

  await interaction.reply({
    content: `Cargo de configuração atualizado: <@&${roleId}>`,
    ephemeral: true
  });
}

async function handleTicketConfigOption(interaction) {
  if (!canConfigureGuild(
    interaction.member,
    interaction.user.id
  )) {
    return interaction.reply({
      content: 'Você não possui autorização.',
      ephemeral: true
    });
  }

  const option = interaction.values[0];
  const config = getTicketConfig(interaction.guild.id);

  if (option === 'toggle') {
    config.enabled = !config.enabled;
    saveData();

    return interaction.reply({
      content: `Sistema de tickets ${config.enabled ? 'ativado' : 'desativado'}.`,
      ephemeral: true
    });
  }

  const menu = new ChannelSelectMenuBuilder()
    .setCustomId(`zyphor_ticket_channel_${option}`)
    .setPlaceholder('Selecione o canal ou categoria')
    .setMinValues(1)
    .setMaxValues(1);

  if (option === 'category') {
    menu.addChannelTypes(ChannelType.GuildCategory);
  } else {
    menu.addChannelTypes(
      ChannelType.GuildText,
      ChannelType.GuildAnnouncement
    );
  }

  const row = new ActionRowBuilder().addComponents(menu);

  await interaction.reply({
    content: 'Selecione a opção desejada abaixo.',
    components: [row],
    ephemeral: true
  });
}

async function handleTicketConfigChannel(interaction, option) {
  if (!canConfigureGuild(
    interaction.member,
    interaction.user.id
  )) {
    return interaction.reply({
      content: 'Você não possui autorização.',
      ephemeral: true
    });
  }

  const channelId = interaction.values[0];
  const config = getTicketConfig(interaction.guild.id);

  if (option === 'category') {
    config.categoryId = channelId;
  } else if (option === 'panel') {
    config.panelChannelId = channelId;
  } else if (option === 'logs') {
    config.logChannelId = channelId;
  }

  saveData();

  await interaction.reply({
    content: 'Configuração atualizada com sucesso.',
    ephemeral: true
  });
}

async function handleTicketSupportRole(interaction) {
  if (!canConfigureGuild(
    interaction.member,
    interaction.user.id
  )) {
    return interaction.reply({
      content: 'Você não possui autorização.',
      ephemeral: true
    });
  }

  const roleId = interaction.values[0];
  const config = getTicketConfig(interaction.guild.id);

  config.supportRoleId = roleId;

  saveData();

  await interaction.reply({
    content: `Cargo de suporte atualizado: <@&${roleId}>`,
    ephemeral: true
  });
}

// ==========================================
// FINAL DA PARTE 4/12
// ==========================================
// ==========================================
// ZYPHOR BOT — PARTE 5/12
// SISTEMA DE PUBLICAÇÕES
// ==========================================

const INSTAGRAM_CONFIG = {
  enabled: true,
  maxAttachments: 10,
  maxDescription: 2000,
  cooldown: 5000
};

function getInstagramConfig(guildId) {
  const config = getGuildConfig(guildId);

  if (!config.instagram) {
    config.instagram = {
      enabled: true,
      channelId: null
    };
  }

  return config.instagram;
}

function getInstagramPosts() {
  if (!data.instagram.posts) {
    data.instagram.posts = {};
  }

  return data.instagram.posts;
}

function createInstagramPostId() {
  return `zy_${Date.now()}_${Math.floor(Math.random() * 9999)}`;
}

function getMediaType(attachment) {
  const type = attachment.contentType || '';

  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'video';

  return null;
}

function getPostEmbed(post) {
  const embed = new EmbedBuilder()
    .setColor(0x2b2d31)
    .setAuthor({
      name: post.authorTag,
      iconURL: post.authorAvatar
    })
    .setDescription(
      `${post.description || 'Sem descrição.'}\n\n` +
      `Publicação de <@${post.authorId}>`
    )
    .addFields(
      {
        name: 'Curtidas',
        value: String(post.likes.length),
        inline: true
      },
      {
        name: 'Comentários',
        value: String(post.comments.length),
        inline: true
      }
    )
    .setFooter({
      text: `${BOT_NAME} • Publicações`
    })
    .setTimestamp(post.createdAt);

  const firstMedia = post.media?.[0];

  if (firstMedia?.type === 'image') {
    embed.setImage(firstMedia.url);
  }

  return embed;
}

function getInstagramButtons(post) {
  const emojis = data.globalEmojis || EMOJIS_PADRAO;

  const likeButton = new ButtonBuilder()
    .setCustomId(`zyphor_instagram_like_${post.id}`)
    .setLabel(String(post.likes.length))
    .setStyle(ButtonStyle.Secondary);

  if (emojis.like) {
    likeButton.setEmoji(emojis.like);
  }

  const commentButton = new ButtonBuilder()
    .setCustomId(`zyphor_instagram_comment_${post.id}`)
    .setLabel('Comentar')
    .setStyle(ButtonStyle.Secondary);

  if (emojis.comentario) {
    commentButton.setEmoji(emojis.comentario);
  }

  const detailsButton = new ButtonBuilder()
    .setCustomId(`zyphor_instagram_details_${post.id}`)
    .setLabel('Interações')
    .setStyle(ButtonStyle.Secondary);

  const shareButton = new ButtonBuilder()
    .setCustomId(`zyphor_instagram_share_${post.id}`)
    .setLabel('Compartilhar')
    .setStyle(ButtonStyle.Secondary);

  const rows = [
    new ActionRowBuilder().addComponents(
      likeButton,
      commentButton,
      detailsButton,
      shareButton
    )
  ];

  return rows;
}

function getInstagramCooldownKey(guildId, userId) {
  return `instagram_${guildId}_${userId}`;
}

async function publishInstagramPost(message) {
  const guild = message.guild;
  const config = getInstagramConfig(guild.id);

  if (!config.enabled || !config.channelId) return;

  if (message.channel.id !== config.channelId) return;

  const attachments = [...message.attachments.values()]
    .filter(file => getMediaType(file));

  if (!attachments.length) {
    await message.delete().catch(() => null);
    return;
  }

  if (attachments.length > INSTAGRAM_CONFIG.maxAttachments) {
    await message.delete().catch(() => null);

    return message.author.send(
      'Sua publicação ultrapassou o limite de arquivos permitido.'
    ).catch(() => null);
  }

  const cooldownKey = getInstagramCooldownKey(
    guild.id,
    message.author.id
  );

  const lastPost = cooldowns.get(cooldownKey) || 0;

  if (Date.now() - lastPost < INSTAGRAM_CONFIG.cooldown) {
    await message.delete().catch(() => null);

    return message.author.send(
      'Aguarde um pouco antes de publicar novamente.'
    ).catch(() => null);
  }

  const postChannel = guild.channels.cache.get(
    config.channelId
  );

  if (!postChannel || !postChannel.isTextBased()) return;

  const postId = createInstagramPostId();

  const media = attachments.map(file => ({
    name: file.name,
    url: file.url,
    type: getMediaType(file),
    contentType: file.contentType || null,
    size: file.size
  }));

  const post = {
    id: postId,
    guildId: guild.id,
    channelId: postChannel.id,
    authorId: message.author.id,
    authorTag: message.author.tag,
    authorAvatar: message.author.displayAvatarURL(),
    description: safeText(message.content).slice(
      0,
      INSTAGRAM_CONFIG.maxDescription
    ),
    media,
    likes: [],
    comments: [],
    createdAt: Date.now(),
    messageId: null,
    instagramUrl: null,
    tiktokUrl: null
  };

  try {
    const embed = getPostEmbed(post);

    const components = getInstagramButtons(post);

    const published = await postChannel.send({
      content: `Publicação de <@${post.authorId}>`,
      embeds: [embed],
      components,
      allowedMentions: {
        users: [post.authorId]
      }
    });

    post.messageId = published.id;

    getInstagramPosts()[postId] = post;

    cooldowns.set(cooldownKey, Date.now());

    saveData();

    await message.delete().catch(() => null);

  } catch (error) {
    console.error('[INSTAGRAM PUBLISH]', error);

    await message.author.send(
      getErrorMessage('Não foi possível publicar seu conteúdo.')
    ).catch(() => null);
  }
}

function findInstagramPost(postId) {
  return getInstagramPosts()[postId] || null;
}

async function refreshInstagramPost(post, interaction) {
  const channel = interaction.guild?.channels.cache.get(
    post.channelId
  );

  if (!channel) return;

  const message = await channel.messages.fetch(
    post.messageId
  ).catch(() => null);

  if (!message) return;

  await message.edit({
    embeds: [getPostEmbed(post)],
    components: getInstagramButtons(post)
  }).catch(() => null);
}

async function handleInstagramLike(interaction, postId) {
  const post = findInstagramPost(postId);

  if (!post) {
    return interaction.reply({
      content: 'Esta publicação não existe mais.',
      ephemeral: true
    });
  }

  if (post.likes.includes(interaction.user.id)) {
    post.likes = post.likes.filter(
      id => id !== interaction.user.id
    );
  } else {
    post.likes.push(interaction.user.id);
  }

  saveData();

  await interaction.update({
    embeds: [getPostEmbed(post)],
    components: getInstagramButtons(post)
  });
}

async function handleInstagramComment(interaction, postId) {
  const post = findInstagramPost(postId);

  if (!post) {
    return interaction.reply({
      content: 'Publicação não encontrada.',
      ephemeral: true
    });
  }

  const modal = new ModalBuilder()
    .setCustomId(`zyphor_instagram_comment_modal_${postId}`)
    .setTitle('Adicionar comentário');

  const input = new TextInputBuilder()
    .setCustomId('zyphor_comment_text')
    .setLabel('Seu comentário')
    .setPlaceholder('Escreva seu comentário...')
    .setStyle(TextInputStyle.Paragraph)
    .setMaxLength(1000)
    .setRequired(true);

  modal.addComponents(
    new ActionRowBuilder().addComponents(input)
  );

  await interaction.showModal(modal);
}

async function handleInstagramCommentModal(interaction, postId) {
  const post = findInstagramPost(postId);

  if (!post) {
    return interaction.reply({
      content: 'Esta publicação não existe mais.',
      ephemeral: true
    });
  }

  const content = safeText(
    interaction.fields.getTextInputValue('zyphor_comment_text')
  ).slice(0, 1000);

  if (!content.trim()) {
    return interaction.reply({
      content: 'O comentário não pode estar vazio.',
      ephemeral: true
    });
  }

  post.comments.push({
    userId: interaction.user.id,
    username: interaction.user.tag,
    content,
    createdAt: Date.now()
  });

  saveData();

  await interaction.reply({
    content: 'Comentário publicado.',
    ephemeral: true
  });

  await refreshInstagramPost(post, interaction);
}

async function handleInstagramDetails(interaction, postId) {
  const post = findInstagramPost(postId);

  if (!post) {
    return interaction.reply({
      content: 'Publicação não encontrada.',
      ephemeral: true
    });
  }

  const likes = post.likes.length
    ? post.likes.map(id => `<@${id}>`).join('\n')
    : 'Ainda não existem curtidas.';

  const comments = post.comments.length
    ? post.comments.slice(-10).map(comment =>
      `**${safeText(comment.username)}:** ${safeText(comment.content)}`
    ).join('\n\n')
    : 'Ainda não existem comentários.';

  await interaction.reply({
    content:
      `**Curtidas:**\n${likes}\n\n` +
      `**Comentários recentes:**\n${comments}`,
    ephemeral: true,
    allowedMentions: {
      parse: []
    }
  });
}

async function handleInstagramShare(interaction, postId) {
  const post = findInstagramPost(postId);

  if (!post) {
    return interaction.reply({
      content: 'Publicação não encontrada.',
      ephemeral: true
    });
  }

  await interaction.reply({
    content:
      `**Publicação de <@${post.authorId}>**\n` +
      `https://discord.com/channels/${post.guildId}/${post.channelId}/${post.messageId}`,
    ephemeral: true,
    allowedMentions: {
      parse: []
    }
  });
}

function createInstagramProfileRow(userId) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`zyphor_instagram_profile_${userId}`)
      .setLabel('Meu perfil')
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId(`zyphor_instagram_edit_${userId}`)
      .setLabel('Editar publicação')
      .setStyle(ButtonStyle.Secondary)
  );
}

async function handleInstagramDelete(interaction, postId) {
  const post = findInstagramPost(postId);

  if (!post) {
    return interaction.reply({
      content: 'Publicação não encontrada.',
      ephemeral: true
    });
  }

  const isAuthor = post.authorId === interaction.user.id;
  const isOwner = isMainOwner(interaction.user.id);

  if (!isAuthor && !isOwner) {
    return interaction.reply({
      content: 'Somente o autor da publicação pode removê-la.',
      ephemeral: true
    });
  }

  const channel = interaction.guild?.channels.cache.get(
    post.channelId
  );

  if (channel) {
    const published = await channel.messages.fetch(
      post.messageId
    ).catch(() => null);

    if (published) {
      await published.delete().catch(() => null);
    }
  }

  delete getInstagramPosts()[postId];

  saveData();

  await interaction.reply({
    content: 'Publicação removida.',
    ephemeral: true
  });
}

// ==========================================
// FINAL DA PARTE 5/12
// ==========================================
// ==========================================
// ZYPHOR BOT — PARTE 6/12
// PAINEL DO DONO PRINCIPAL
// ==========================================

function isGlobalOwner(userId) {
  return userId === MAIN_OWNER_ID;
}

function createOwnerPanel() {
  const container = new ContainerBuilder();

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# ${BOT_NAME} • PAINEL GLOBAL\n` +
      `Central de gerenciamento do bot.\n\n` +
      `**Versão:** ${VERSION}\n` +
      `**Servidores:** ${client.guilds.cache.size}\n` +
      `**Usuários:** ${client.guilds.cache.reduce((total, guild) => total + (guild.memberCount || 0), 0)}\n` +
      `**Status automático:** ${data.status.enabled ? 'Ativado' : 'Desativado'}`
    )
  );

  container.addSeparatorComponents(
    new SeparatorBuilder()
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('zyphor_owner_menu')
        .setPlaceholder('Selecione uma área')
        .addOptions(
          {
            label: 'Estatísticas',
            value: 'stats'
          },
          {
            label: 'Servidores',
            value: 'servers'
          },
          {
            label: 'Status roxo',
            value: 'status'
          },
          {
            label: 'Emojis personalizados',
            value: 'emojis'
          },
          {
            label: 'Chaves Free Fire',
            value: 'keys'
          }
        )
    )
  );

  return container;
}

function createOwnerBackRow() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('zyphor_owner_back')
      .setLabel('Voltar')
      .setStyle(ButtonStyle.Secondary)
  );
}

function createOwnerStatsContainer() {
  const stats = data.stats || {};

  const container = new ContainerBuilder();

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# Estatísticas globais\n\n` +
      `**Servidores:** ${client.guilds.cache.size}\n` +
      `**Usuários:** ${client.guilds.cache.reduce((total, guild) => total + (guild.memberCount || 0), 0)}\n` +
      `**Mensagens processadas:** ${stats.messages || 0}\n` +
      `**Comandos utilizados:** ${stats.commands || 0}\n` +
      `**Respostas da IA:** ${stats.aiResponses || 0}\n` +
      `**Tickets criados:** ${stats.ticketsCreated || 0}\n` +
      `**Publicações:** ${Object.keys(getInstagramPosts()).length}\n` +
      `**Chaves geradas:** ${Object.keys(data.keys || {}).length}`
    )
  );

  container.addActionRowComponents(createOwnerBackRow());

  return container;
}

function createOwnerServersContainer() {
  const container = new ContainerBuilder();

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# Servidores conectados\n` +
      `Selecione um servidor para consultar suas informações.`
    )
  );

  const guilds = [...client.guilds.cache.values()].slice(0, 25);

  if (guilds.length) {
    container.addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('zyphor_owner_server')
          .setPlaceholder('Selecionar servidor')
          .addOptions(
            guilds.map(guild => ({
              label: guild.name.slice(0, 100),
              description: `${guild.memberCount || 0} membros`,
              value: guild.id
            }))
          )
      )
    );
  }

  container.addActionRowComponents(createOwnerBackRow());

  return container;
}

function createOwnerServerDetails(guild) {
  const container = new ContainerBuilder();

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# ${guild.name}\n\n` +
      `**ID:** ${guild.id}\n` +
      `**Membros:** ${guild.memberCount || 0}\n` +
      `**Dono:** <@${guild.ownerId}>\n` +
      `**Criado em:** <t:${Math.floor(guild.createdTimestamp / 1000)}:D>`
    )
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`zyphor_owner_invite_${guild.id}`)
        .setLabel('Criar convite')
        .setStyle(ButtonStyle.Secondary),

      new ButtonBuilder()
        .setCustomId(`zyphor_owner_leave_${guild.id}`)
        .setLabel('Sair do servidor')
        .setStyle(ButtonStyle.Secondary)
    )
  );

  container.addActionRowComponents(createOwnerBackRow());

  return container;
}

function createOwnerStatusContainer() {
  const status = data.status;

  const container = new ContainerBuilder();

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# Status roxo automático\n\n` +
      `**Ativado:** ${status.enabled ? 'Sim' : 'Não'}\n` +
      `**Rotação automática:** ${status.automatic ? 'Sim' : 'Não'}\n` +
      `**Intervalo:** ${status.interval / 1000} segundos\n` +
      `**Tipo:** Streaming\n\n` +
      `**Texto atual:** ${status.activities[status.currentIndex] || status.fixedText}`
    )
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('zyphor_owner_status_toggle')
        .setLabel(status.enabled ? 'Desativar status' : 'Ativar status')
        .setStyle(ButtonStyle.Secondary),

      new ButtonBuilder()
        .setCustomId('zyphor_owner_status_rotation')
        .setLabel(status.automatic ? 'Desativar rotação' : 'Ativar rotação')
        .setStyle(ButtonStyle.Secondary)
    )
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('zyphor_owner_status_edit')
        .setLabel('Editar mensagens')
        .setStyle(ButtonStyle.Secondary)
    )
  );

  container.addActionRowComponents(createOwnerBackRow());

  return container;
}

function createOwnerEmojiContainer() {
  const container = new ContainerBuilder();

  const emojiList = Object.entries(data.globalEmojis || {})
    .slice(0, 20)
    .map(([name, emoji]) => `**${name}:** ${emoji}`)
    .join('\n');

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# Emojis personalizados\n\n` +
      `${emojiList || 'Nenhum emoji configurado.'}\n\n` +
      `Use o botão abaixo para alterar um emoji.`
    )
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('zyphor_owner_emoji_edit')
        .setLabel('Editar emoji')
        .setStyle(ButtonStyle.Secondary)
    )
  );

  container.addActionRowComponents(createOwnerBackRow());

  return container;
}

async function openOwnerPanel(message) {
  if (!isGlobalOwner(message.author.id)) {
    return message.reply({
      content: 'Você não possui autorização para acessar este painel.'
    });
  }

  const container = createOwnerPanel();

  await message.author.send({
    components: [container],
    flags: MessageFlags.IsComponentsV2
  }).then(() => {
    message.reply({
      content: 'O painel global foi enviado para sua DM.'
    });
  }).catch(() => {
    message.reply({
      content: getErrorMessage('Não foi possível enviar o painel na DM.')
    });
  });
}

async function handleOwnerMenu(interaction) {
  if (!isGlobalOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Acesso não autorizado.',
      ephemeral: true
    });
  }

  const selected = interaction.values[0];

  const containers = {
    stats: createOwnerStatsContainer(),
    servers: createOwnerServersContainer(),
    status: createOwnerStatusContainer(),
    emojis: createOwnerEmojiContainer()
  };

  if (selected === 'keys') {
    return interaction.reply({
      content: 'O gerenciamento de chaves será conectado ao sistema Free Fire.',
      ephemeral: true
    });
  }

  const container = containers[selected];

  if (!container) {
    return interaction.reply({
      content: 'Categoria não encontrada.',
      ephemeral: true
    });
  }

  await interaction.update({
    components: [container],
    flags: MessageFlags.IsComponentsV2
  });
}

async function handleOwnerBack(interaction) {
  if (!isGlobalOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Acesso não autorizado.',
      ephemeral: true
    });
  }

  await interaction.update({
    components: [createOwnerPanel()],
    flags: MessageFlags.IsComponentsV2
  });
}

async function handleOwnerServerSelection(interaction) {
  if (!isGlobalOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Acesso não autorizado.',
      ephemeral: true
    });
  }

  const guild = client.guilds.cache.get(
    interaction.values[0]
  );

  if (!guild) {
    return interaction.reply({
      content: 'Servidor não encontrado.',
      ephemeral: true
    });
  }

  await interaction.update({
    components: [createOwnerServerDetails(guild)],
    flags: MessageFlags.IsComponentsV2
  });
}

async function handleOwnerInvite(interaction, guildId) {
  if (!isGlobalOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Acesso não autorizado.',
      ephemeral: true
    });
  }

  const guild = client.guilds.cache.get(guildId);

  if (!guild) {
    return interaction.reply({
      content: 'Servidor não encontrado.',
      ephemeral: true
    });
  }

  const channel = guild.channels.cache.find(
    channel =>
      channel.type === ChannelType.GuildText &&
      channel.permissionsFor(client.user).has(
        PermissionFlagsBits.CreateInstantInvite
      )
  );

  if (!channel) {
    return interaction.reply({
      content: 'Não encontrei um canal onde o bot possa criar convites.',
      ephemeral: true
    });
  }

  const invite = await channel.createInvite({
    maxAge: 3600,
    maxUses: 1,
    unique: true,
    reason: 'Convite solicitado pelo dono principal do bot'
  });

  await interaction.reply({
    content: `Convite temporário: ${invite.url}`,
    ephemeral: true
  });
}

async function handleOwnerLeaveConfirmation(interaction, guildId) {
  if (!isGlobalOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Acesso não autorizado.',
      ephemeral: true
    });
  }

  const guild = client.guilds.cache.get(guildId);

  if (!guild) {
    return interaction.reply({
      content: 'Servidor não encontrado.',
      ephemeral: true
    });
  }

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`zyphor_owner_leave_confirm_${guildId}`)
      .setLabel('Confirmar saída')
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId('zyphor_owner_leave_cancel')
      .setLabel('Cancelar')
      .setStyle(ButtonStyle.Secondary)
  );

  await interaction.reply({
    content: `Confirma que deseja remover o bot de **${guild.name}**?`,
    components: [row],
    ephemeral: true
  });
}

async function handleOwnerLeaveConfirm(interaction, guildId) {
  if (!isGlobalOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Acesso não autorizado.',
      ephemeral: true
    });
  }

  const guild = client.guilds.cache.get(guildId);

  if (!guild) {
    return interaction.update({
      content: 'Servidor não encontrado.',
      components: []
    });
  }

  await interaction.update({
    content: 'Saindo do servidor...',
    components: []
  });

  await guild.leave();
}

function createOwnerStatusEditModal() {
  const modal = new ModalBuilder()
    .setCustomId('zyphor_owner_status_modal')
    .setTitle('Editar status automático');

  const input = new TextInputBuilder()
    .setCustomId('zyphor_status_messages')
    .setLabel('Mensagens separadas por |')
    .setPlaceholder('Protegendo servidores... | Melhorando sua comunidade...')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setMaxLength(1500);

  modal.addComponents(
    new ActionRowBuilder().addComponents(input)
  );

  return modal;
}

async function handleOwnerStatusEdit(interaction) {
  if (!isGlobalOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Acesso não autorizado.',
      ephemeral: true
    });
  }

  const messages = interaction.fields
    .getTextInputValue('zyphor_status_messages')
    .split('|')
    .map(text => text.trim())
    .filter(Boolean)
    .slice(0, 20);

  if (!messages.length) {
    return interaction.reply({
      content: 'Informe pelo menos uma mensagem.',
      ephemeral: true
    });
  }

  data.status.activities = messages;
  data.status.currentIndex = 0;

  saveData();

  await interaction.reply({
    content: 'Mensagens do status atualizadas.',
    ephemeral: true
  });
}

async function handleOwnerStatusToggle(interaction) {
  if (!isGlobalOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Acesso não autorizado.',
      ephemeral: true
    });
  }

  data.status.enabled = !data.status.enabled;
  saveData();

  await interaction.update({
    components: [createOwnerStatusContainer()],
    flags: MessageFlags.IsComponentsV2
  });
}

async function handleOwnerStatusRotation(interaction) {
  if (!isGlobalOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Acesso não autorizado.',
      ephemeral: true
    });
  }

  data.status.automatic = !data.status.automatic;
  saveData();

  await interaction.update({
    components: [createOwnerStatusContainer()],
    flags: MessageFlags.IsComponentsV2
  });
}

async function handleOwnerEmojiEdit(interaction) {
  if (!isGlobalOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Acesso não autorizado.',
      ephemeral: true
    });
  }

  const modal = new ModalBuilder()
    .setCustomId('zyphor_owner_emoji_modal')
    .setTitle('Editar emoji personalizado');

  const nameInput = new TextInputBuilder()
    .setCustomId('zyphor_emoji_name')
    .setLabel('Nome da configuração')
    .setPlaceholder('like, comentario, suporte...')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(40);

  const emojiInput = new TextInputBuilder()
    .setCustomId('zyphor_emoji_value')
    .setLabel('Emoji ou ID personalizado')
    .setPlaceholder('<:nome:123456789012345678>')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(100);

  modal.addComponents(
    new ActionRowBuilder().addComponents(nameInput),
    new ActionRowBuilder().addComponents(emojiInput)
  );

  await interaction.showModal(modal);
}

async function handleOwnerEmojiModal(interaction) {
  if (!isGlobalOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Acesso não autorizado.',
      ephemeral: true
    });
  }

  const name = interaction.fields
    .getTextInputValue('zyphor_emoji_name')
    .trim()
    .toLowerCase();

  const emoji = interaction.fields
    .getTextInputValue('zyphor_emoji_value')
    .trim();

  if (!/^[a-z0-9_]{2,40}$/.test(name)) {
    return interaction.reply({
      content: 'Nome inválido. Use letras, números e underline.',
      ephemeral: true
    });
  }

  if (
    !/^(<a?:[a-zA-Z0-9_]+:\d{17,20}>|\d{17,20}|[\p{Extended_Pictographic}])$/u.test(emoji)
  ) {
    return interaction.reply({
      content: 'O emoji informado não é válido.',
      ephemeral: true
    });
  }

  data.globalEmojis[name] = emoji;

  saveData();

  await interaction.reply({
    content: `Emoji **${name}** atualizado.`,
    ephemeral: true
  });
}

// ==========================================
// FINAL DA PARTE 6/12
// ==========================================
// ==========================================
// ZYPHOR BOT — PARTE 7/12
// SISTEMA DE CHAVES FREE FIRE
// ==========================================

const FREEFIRE_CONFIG = {
  enabled: true,
  sessionDuration: 30 * 60 * 1000,
  maxFavorites: 20
};

function getFreeFireConfig(guildId) {
  const config = getGuildConfig(guildId);

  if (!config.freefire) {
    config.freefire = {
      enabled: true,
      channelId: null,
      sessions: {},
      favorites: {}
    };
  }

  if (!config.freefire.sessions) {
    config.freefire.sessions = {};
  }

  if (!config.freefire.favorites) {
    config.freefire.favorites = {};
  }

  return config.freefire;
}

function generateFreeFireKey() {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  let key = 'ZYFF-';

  for (let i = 0; i < 4; i++) {
    key += characters[Math.floor(Math.random() * characters.length)];
  }

  key += '-';

  for (let i = 0; i < 4; i++) {
    key += characters[Math.floor(Math.random() * characters.length)];
  }

  return key;
}

function createFreeFireKey() {
  let key;

  do {
    key = generateFreeFireKey();
  } while (data.keys[key]);

  data.keys[key] = {
    key,
    createdAt: Date.now(),
    createdBy: MAIN_OWNER_ID,
    used: false,
    usedBy: null,
    usedAt: null,
    guildId: null,
    sessionId: null
  };

  saveData();

  return key;
}

function getFreeFireKey(key) {
  return data.keys[key.toUpperCase()] || null;
}

async function generateFreeFireKeys(interaction, amount = 1) {
  if (!isGlobalOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Somente o dono principal pode gerar chaves.',
      ephemeral: true
    });
  }

  const quantity = Math.max(
    1,
    Math.min(Number(amount) || 1, 10)
  );

  const generated = [];

  for (let i = 0; i < quantity; i++) {
    generated.push(createFreeFireKey());
  }

  await interaction.reply({
    content:
      `**Chaves geradas:**\n` +
      generated.map(key => `\`${key}\``).join('\n'),
    ephemeral: true
  });
}

async function useFreeFireKey(message, keyInput) {
  const key = String(keyInput || '')
    .trim()
    .toUpperCase();

  const keyData = getFreeFireKey(key);

  if (!keyData) {
    return message.reply({
      content: 'Essa chave não existe.'
    });
  }

  if (keyData.used) {
    return message.reply({
      content: 'Essa chave já foi utilizada e não pode ser reutilizada.'
    });
  }

  if (message.guild) {
    return message.reply({
      content: 'Por segurança, utilize sua chave na DM do bot.'
    });
  }

  const guildId = keyData.guildId || null;

  if (!guildId) {
    return message.reply({
      content: 'Essa chave ainda não está vinculada a um servidor. Solicite uma chave válida ao suporte.'
    });
  }

  const guild = client.guilds.cache.get(guildId);

  if (!guild) {
    return message.reply({
      content: getErrorMessage('Servidor de utilização não encontrado.')
    });
  }

  const config = getFreeFireConfig(guildId);

  if (!config.enabled || !config.channelId) {
    return message.reply({
      content: 'O sistema Free Fire não está configurado neste servidor.'
    });
  }

  const sessionId = `ff_${Date.now()}_${message.author.id}`;

  keyData.used = true;
  keyData.usedBy = message.author.id;
  keyData.usedAt = Date.now();
  keyData.sessionId = sessionId;

  config.sessions[sessionId] = {
    userId: message.author.id,
    startedAt: Date.now(),
    expiresAt: Date.now() + FREEFIRE_CONFIG.sessionDuration,
    status: 'active',
    favorites: []
  };

  saveData();

  await message.reply({
    content:
      'Sua chave foi validada e consumida permanentemente.\n' +
      'A sessão Free Fire está sendo preparada.'
  });

  await openFreeFireSession(
    message.author,
    guild,
    sessionId
  );
}

function createFreeFirePanel(sessionId) {
  const container = new ContainerBuilder();

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# Free Fire • Painel pessoal\n\n` +
      `Configure informações gerais de HUD e sensibilidade.\n` +
      `Escolha uma das opções abaixo.`
    )
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId(`zyphor_ff_menu_${sessionId}`)
        .setPlaceholder('Selecione uma categoria')
        .addOptions(
          {
            label: 'Sensibilidade',
            value: 'sensitivity'
          },
          {
            label: 'HUD',
            value: 'hud'
          },
          {
            label: 'Aparelho',
            value: 'device'
          },
          {
            label: 'Jogadores e referências',
            value: 'players'
          },
          {
            label: 'Favoritos',
            value: 'favorites'
          },
          {
            label: 'Assistente Free Fire',
            value: 'assistant'
          }
        )
    )
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`zyphor_ff_finish_${sessionId}`)
        .setLabel('Finalizar sessão')
        .setStyle(ButtonStyle.Secondary)
    )
  );

  return container;
}

async function openFreeFireSession(user, guild, sessionId) {
  try {
    const container = createFreeFirePanel(sessionId);

    const dm = await user.createDM();

    await dm.send({
      content: `Sessão iniciada para **${guild.name}**.`,
      components: [container],
      flags: MessageFlags.IsComponentsV2
    });

    const guildConfig = getFreeFireConfig(guild.id);

    const session = guildConfig.sessions[sessionId];

    if (session) {
      session.dmChannelId = dm.id;
      saveData();
    }

  } catch (error) {
    console.error('[FREE FIRE SESSION]', error);

    await user.send(
      getErrorMessage('Não foi possível abrir seu painel privado.')
    ).catch(() => null);
  }
}

function getFreeFireSession(sessionId) {
  for (const [guildId, guildData] of Object.entries(data.servers)) {
    const session = guildData.freefire?.sessions?.[sessionId];

    if (session) {
      return {
        guildId,
        session
      };
    }
  }

  return null;
}

function isFreeFireSessionOwner(interaction, sessionId) {
  const result = getFreeFireSession(sessionId);

  if (!result) return false;

  return result.session.userId === interaction.user.id;
}

async function handleFreeFireMenu(interaction, sessionId) {
  const result = getFreeFireSession(sessionId);

  if (!result || !isFreeFireSessionOwner(interaction, sessionId)) {
    return interaction.reply({
      content: 'Esta sessão não pertence a você.',
      ephemeral: true
    });
  }

  if (result.session.status !== 'active') {
    return interaction.reply({
      content: 'Esta sessão não está mais ativa.',
      ephemeral: true
    });
  }

  if (Date.now() > result.session.expiresAt) {
    result.session.status = 'expired';
    saveData();

    return interaction.reply({
      content: 'Sua sessão expirou.',
      ephemeral: true
    });
  }

  const selected = interaction.values[0];

  const descriptions = {
    sensitivity:
      'Sensibilidade é uma preferência pessoal. As configurações devem ser ajustadas gradualmente dentro das opções permitidas pelo jogo.',

    hud:
      'O HUD permite organizar os controles na tela. Experimente uma disposição confortável e use apenas configurações disponíveis no próprio jogo.',

    device:
      'Informe a marca e o modelo do seu aparelho para receber orientações gerais de compatibilidade e desempenho.',

    players:
      'Você pode consultar referências públicas de jogadores, desde que os dados e suas fontes sejam verificados.',

    favorites:
      'Aqui ficam suas configurações e referências favoritas.',

    assistant:
      'O assistente Free Fire pode responder perguntas sobre configurações, controles e recursos oficiais do jogo.'
  };

  await interaction.reply({
    content: descriptions[selected] || 'Categoria não encontrada.',
    ephemeral: true
  });
}

async function handleFreeFireFinish(interaction, sessionId) {
  const result = getFreeFireSession(sessionId);

  if (!result || !isFreeFireSessionOwner(interaction, sessionId)) {
    return interaction.reply({
      content: 'Esta sessão não pertence a você.',
      ephemeral: true
    });
  }

  result.session.status = 'finished';
  result.session.finishedAt = Date.now();

  saveData();

  await interaction.update({
    content: 'Sua sessão Free Fire foi finalizada.',
    components: []
  });
}

async function addFreeFireFavorite(userId, guildId, item) {
  const config = getFreeFireConfig(guildId);

  if (!config.favorites[userId]) {
    config.favorites[userId] = [];
  }

  const favorites = config.favorites[userId];

  if (favorites.length >= FREEFIRE_CONFIG.maxFavorites) {
    return false;
  }

  favorites.push({
    item: safeText(item).slice(0, 300),
    createdAt: Date.now()
  });

  saveData();

  return true;
}

async function getFreeFireFavorites(userId, guildId) {
  const config = getFreeFireConfig(guildId);

  return config.favorites[userId] || [];
}

function createFreeFireKeyModal() {
  const modal = new ModalBuilder()
    .setCustomId('zyphor_ff_generate_modal')
    .setTitle('Gerar chaves Free Fire');

  const input = new TextInputBuilder()
    .setCustomId('zyphor_ff_amount')
    .setLabel('Quantidade de chaves')
    .setPlaceholder('1 até 10')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(2);

  modal.addComponents(
    new ActionRowBuilder().addComponents(input)
  );

  return modal;
}

// ==========================================
// FINAL DA PARTE 7/12
// ==========================================
// ==========================================
// ZYPHOR BOT — PARTE 8/12
// SISTEMA CL • LIMPEZA DE MENSAGENS
// ==========================================

function getCleanupConfig(guildId) {
  const config = getGuildConfig(guildId);

  if (!config.cleanup) {
    config.cleanup = {
      enabled: true,
      channelId: null,
      logChannelId: null,
      panelMessageId: null,
      panelChannelId: null
    };
  }

  return config.cleanup;
}

function canUseCleanup(member, guildId) {
  if (!member) return false;

  if (isMainOwner(member.id)) return true;

  const guild = getGuildConfig(guildId);
  const roleId = guild.permissions?.configRoleId;

  if (member.guild?.ownerId === member.id) return true;

  if (
    roleId &&
    member.roles?.cache?.has(roleId)
  ) {
    return true;
  }

  return member.permissions?.has(
    PermissionFlagsBits.ManageMessages
  ) || false;
}

function createCleanupPanel() {
  const container = new ContainerBuilder();

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# ${BOT_NAME} • LIMPEZA DE MENSAGENS\n` +
      `Painel administrativo de limpeza.\n\n` +
      `Selecione o tipo de limpeza que deseja executar.`
    )
  );

  container.addSeparatorComponents(
    new SeparatorBuilder()
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('zyphor_cleanup_mode')
        .setPlaceholder('Selecione o modo de limpeza')
        .addOptions(
          {
            label: 'Limpeza geral',
            value: 'general',
            description: 'Apagar mensagens de vários usuários'
          },
          {
            label: 'Limpeza por usuário',
            value: 'user',
            description: 'Apagar mensagens de uma pessoa específica'
          }
        )
    )
  );

  return container;
}

async function publishCleanupPanel(interaction) {
  if (!canUseCleanup(interaction.member, interaction.guild.id)) {
    return interaction.reply({
      content: 'Você não tem permissão para publicar este painel.',
      ephemeral: true
    });
  }

  const config = getCleanupConfig(interaction.guild.id);

  const channel = config.channelId
    ? interaction.guild.channels.cache.get(config.channelId)
    : interaction.channel;

  if (!channel || !channel.isTextBased()) {
    return interaction.reply({
      content: 'Configure um canal válido para o painel CL.',
      ephemeral: true
    });
  }

  const panel = await channel.send({
    components: [createCleanupPanel()],
    flags: MessageFlags.IsComponentsV2
  });

  config.panelMessageId = panel.id;
  config.panelChannelId = channel.id;

  saveData();

  await interaction.reply({
    content: `Painel CL publicado em ${channel}.`,
    ephemeral: true
  });
}

function getCleanupPending() {
  if (!data.cleanupPending) {
    data.cleanupPending = {};
  }

  return data.cleanupPending;
}

async function handleCleanupMode(interaction) {
  if (!canUseCleanup(interaction.member, interaction.guild.id)) {
    return interaction.reply({
      content: 'Você não tem autorização para utilizar a limpeza.',
      ephemeral: true
    });
  }

  const mode = interaction.values[0];

  const pendingId = `${interaction.guild.id}_${interaction.user.id}`;

  const pending = {
    guildId: interaction.guild.id,
    userId: interaction.user.id,
    mode,
    channelId: null,
    targetUserId: null,
    quantity: 0,
    createdAt: Date.now()
  };

  getCleanupPending()[pendingId] = pending;

  saveData();

  const channelMenu = new ChannelSelectMenuBuilder()
    .setCustomId('zyphor_cleanup_channel')
    .setPlaceholder('Selecione o canal')
    .setMinValues(1)
    .setMaxValues(1)
    .addChannelTypes(ChannelType.GuildText);

  await interaction.reply({
    content: 'Selecione o canal onde deseja realizar a limpeza.',
    components: [
      new ActionRowBuilder().addComponents(channelMenu)
    ],
    ephemeral: true
  });
}

async function handleCleanupChannel(interaction) {
  if (!canUseCleanup(interaction.member, interaction.guild.id)) {
    return interaction.reply({
      content: 'Você não tem autorização.',
      ephemeral: true
    });
  }

  const pendingId = `${interaction.guild.id}_${interaction.user.id}`;
  const pending = getCleanupPending()[pendingId];

  if (!pending) {
    return interaction.reply({
      content: 'Sua solicitação expirou. Abra o painel novamente.',
      ephemeral: true
    });
  }

  pending.channelId = interaction.values[0];

  if (pending.mode === 'user') {
    const userMenu = new UserSelectMenuBuilder()
      .setCustomId('zyphor_cleanup_user')
      .setPlaceholder('Selecione o usuário')
      .setMinValues(1)
      .setMaxValues(1);

    return interaction.update({
      content: 'Agora selecione o usuário cujas mensagens deseja apagar.',
      components: [
        new ActionRowBuilder().addComponents(userMenu)
      ]
    });
  }

  const modal = new ModalBuilder()
    .setCustomId('zyphor_cleanup_quantity_modal')
    .setTitle('Quantidade de mensagens');

  const quantityInput = new TextInputBuilder()
    .setCustomId('zyphor_cleanup_quantity')
    .setLabel('Quantidade (1 até 1000)')
    .setPlaceholder('Exemplo: 100')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(4);

  modal.addComponents(
    new ActionRowBuilder().addComponents(quantityInput)
  );

  await interaction.showModal(modal);
}

async function handleCleanupUser(interaction) {
  if (!canUseCleanup(interaction.member, interaction.guild.id)) {
    return interaction.reply({
      content: 'Você não tem autorização.',
      ephemeral: true
    });
  }

  const pendingId = `${interaction.guild.id}_${interaction.user.id}`;
  const pending = getCleanupPending()[pendingId];

  if (!pending) {
    return interaction.reply({
      content: 'Solicitação expirada.',
      ephemeral: true
    });
  }

  pending.targetUserId = interaction.values[0];

  const modal = new ModalBuilder()
    .setCustomId('zyphor_cleanup_quantity_modal')
    .setTitle('Quantidade de mensagens');

  const quantityInput = new TextInputBuilder()
    .setCustomId('zyphor_cleanup_quantity')
    .setLabel('Quantidade (1 até 1000)')
    .setPlaceholder('Exemplo: 100')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(4);

  modal.addComponents(
    new ActionRowBuilder().addComponents(quantityInput)
  );

  await interaction.showModal(modal);
}

async function handleCleanupQuantity(interaction) {
  if (!canUseCleanup(interaction.member, interaction.guild.id)) {
    return interaction.reply({
      content: 'Você não tem autorização.',
      ephemeral: true
    });
  }

  const pendingId = `${interaction.guild.id}_${interaction.user.id}`;
  const pending = getCleanupPending()[pendingId];

  if (!pending) {
    return interaction.reply({
      content: 'Solicitação expirada.',
      ephemeral: true
    });
  }

  const quantity = Number(
    interaction.fields.getTextInputValue(
      'zyphor_cleanup_quantity'
    )
  );

  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 1000
  ) {
    return interaction.reply({
      content: 'Informe um número inteiro entre 1 e 1000.',
      ephemeral: true
    });
  }

  pending.quantity = quantity;

  saveData();

  const channel = interaction.guild.channels.cache.get(
    pending.channelId
  );

  if (!channel || !channel.isTextBased()) {
    delete getCleanupPending()[pendingId];

    return interaction.reply({
      content: 'Canal inválido.',
      ephemeral: true
    });
  }

  const target = pending.targetUserId
    ? `<@${pending.targetUserId}>`
    : 'Todos os usuários';

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('zyphor_cleanup_confirm')
      .setLabel('Confirmar limpeza')
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId('zyphor_cleanup_cancel')
      .setLabel('Cancelar')
      .setStyle(ButtonStyle.Secondary)
  );

  await interaction.reply({
    content:
      `**Confirme a operação:**\n\n` +
      `**Canal:** ${channel}\n` +
      `**Modo:** ${pending.mode === 'user' ? 'Por usuário' : 'Geral'}\n` +
      `**Alvo:** ${target}\n` +
      `**Quantidade máxima:** ${quantity}\n\n` +
      `Mensagens mais antigas que 14 dias serão excluídas individualmente quando possível. Mensagens com mais de 30 dias não serão removidas.`,
    components: [row],
    ephemeral: true
  });
}

async function executeCleanup(interaction) {
  if (!canUseCleanup(interaction.member, interaction.guild.id)) {
    return interaction.reply({
      content: 'Você não tem autorização.',
      ephemeral: true
    });
  }

  const pendingId = `${interaction.guild.id}_${interaction.user.id}`;
  const pending = getCleanupPending()[pendingId];

  if (!pending) {
    return interaction.reply({
      content: 'Solicitação expirada.',
      ephemeral: true
    });
  }

  await interaction.update({
    content: 'Executando limpeza...',
    components: []
  });

  const channel = interaction.guild.channels.cache.get(
    pending.channelId
  );

  if (!channel || !channel.isTextBased()) {
    delete getCleanupPending()[pendingId];
    saveData();

    return;
  }

  let deleted = 0;
  let skipped = 0;
  let remaining = pending.quantity;
  let beforeId;

  const cutoff14Days = Date.now() - 14 * 24 * 60 * 60 * 1000;
  const cutoff30Days = Date.now() - 30 * 24 * 60 * 60 * 1000;

  try {
    while (remaining > 0) {
      const batch = await channel.messages.fetch({
        limit: Math.min(100, remaining),
        ...(beforeId ? { before: beforeId } : {})
      });

      if (!batch.size) break;

      beforeId = batch.last().id;

      const candidates = [...batch.values()].filter(message => {
        if (message.id === pending.panelMessageId) return false;

        if (
          channel.id === getCleanupConfig(interaction.guild.id).panelChannelId &&
          message.id === getCleanupConfig(interaction.guild.id).panelMessageId
        ) {
          return false;
        }

        if (
          pending.targetUserId &&
          message.author.id !== pending.targetUserId
        ) {
          return false;
        }

        if (message.createdTimestamp < cutoff30Days) {
          skipped++;
          return false;
        }

        return true;
      }).slice(0, remaining);

      if (!candidates.length) {
        if (batch.size < Math.min(100, remaining)) break;
        continue;
      }

      const recent = candidates.filter(
        message => message.createdTimestamp >= cutoff14Days
      );

      const old = candidates.filter(
        message => message.createdTimestamp < cutoff14Days
      );

      if (recent.length) {
        const result = await channel.bulkDelete(
          recent.map(message => message.id),
          true
        );

        deleted += result.size;
        skipped += recent.length - result.size;
      }

      for (const message of old) {
        await message.delete().then(() => {
          deleted++;
        }).catch(() => {
          skipped++;
        });
      }

      remaining -= candidates.length;

      if (batch.size < Math.min(100, remaining + candidates.length)) {
        break;
      }
    }

    const config = getCleanupConfig(interaction.guild.id);

    if (config.logChannelId) {
      const logChannel = interaction.guild.channels.cache.get(
        config.logChannelId
      );

      if (logChannel) {
        await logChannel.send({
          embeds: [
            new EmbedBuilder()
              .setColor(0x2b2d31)
              .setTitle('Registro de limpeza CL')
              .setDescription(
                `**Responsável:** <@${interaction.user.id}>\n` +
                `**Canal:** <#${pending.channelId}>\n` +
                `**Modo:** ${pending.mode}\n` +
                `**Removidas:** ${deleted}\n` +
                `**Ignoradas:** ${skipped}`
              )
              .setTimestamp()
          ]
        });
      }
    }

    await interaction.editReply({
      content:
        `**Limpeza concluída.**\n` +
        `Mensagens removidas: ${deleted}\n` +
        `Mensagens ignoradas: ${skipped}`
    });

  } catch (error) {
    console.error('[CLEANUP]', error);

    await interaction.editReply({
      content: getErrorMessage('Não foi possível concluir a limpeza.')
    }).catch(() => null);

  } finally {
    delete getCleanupPending()[pendingId];
    saveData();
  }
}

async function cancelCleanup(interaction) {
  if (!canUseCleanup(interaction.member, interaction.guild.id)) {
    return interaction.reply({
      content: 'Você não tem autorização.',
      ephemeral: true
    });
  }

  const pendingId = `${interaction.guild.id}_${interaction.user.id}`;

  delete getCleanupPending()[pendingId];

  saveData();

  await interaction.update({
    content: 'Operação cancelada.',
    components: []
  });
}

// ==========================================
// FINAL DA PARTE 8/12
// ==========================================
// ==========================================
// ZYPHOR BOT — PARTE 9/12
// ZYPHOR COMPANION
// ==========================================

const COMPANION_COOLDOWNS = new Map();

function getCompanionCooldown(userId) {
  return COMPANION_COOLDOWNS.get(userId) || 0;
}

function setCompanionCooldown(userId) {
  COMPANION_COOLDOWNS.set(userId, Date.now());
}

function isCompanionOnCooldown(userId) {
  return Date.now() - getCompanionCooldown(userId) < 2500;
}

function getCompanionGuildConfig(guildId) {
  const config = getGuildConfig(guildId);

  if (!config.companion) {
    config.companion = {
      enabled: true,
      welcomeEnabled: true,
      welcomeChannelId: null,
      welcomeMessage:
        'Bem-vindo ao servidor! Conheça o Zyphor Companion e seus recursos.'
    };
  }

  return config.companion;
}

function createCompanionInfoContainer() {
  const container = new ContainerBuilder();

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# ${BOT_NAME} • COMPANION\n\n` +
      `Seu assistente de conversação por texto.\n\n` +
      `**Recursos:**\n` +
      `- Conversas em vários idiomas\n` +
      `- Ajuda com dúvidas e tecnologia\n` +
      `- Histórico separado da IA de suporte\n` +
      `- Sessão privada por DM\n\n` +
      `Use \`z!conversar\` para começar e \`z!stop\` para encerrar.`
    )
  );

  container.addSeparatorComponents(
    new SeparatorBuilder()
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('zyphor_companion_start')
        .setLabel('Iniciar conversa')
        .setStyle(ButtonStyle.Secondary),

      new ButtonBuilder()
        .setCustomId('zyphor_companion_help')
        .setLabel('Ajuda')
        .setStyle(ButtonStyle.Secondary)
    )
  );

  return container;
}

async function startCompanionCommand(message) {
  if (!COMPANION_CONFIG.enabled) {
    return message.reply({
      content: 'O Companion está temporariamente desativado.'
    });
  }

  if (!groq) {
    return message.reply({
      content: getErrorMessage('A inteligência artificial não está configurada.')
    });
  }

  if (hasCompanionSession(message.author.id)) {
    return message.reply({
      content: 'Você já possui uma sessão ativa. Continue pela DM ou use `z!stop`.'
    });
  }

  const started = startCompanionSession(message.author.id);

  if (!started) {
    return message.reply({
      content: 'Não foi possível iniciar sua sessão.'
    });
  }

  try {
    const dm = await message.author.createDM();

    const container = createCompanionInfoContainer();

    await dm.send({
      content: getCompanionWelcomeMessage(),
      components: [container],
      flags: MessageFlags.IsComponentsV2
    });

    if (message.guild) {
      await message.reply({
        content: 'Enviei as informações do Companion para sua DM.'
      });
    }

  } catch (error) {
    console.error('[COMPANION START]', error);

    stopCompanionSession(message.author.id);

    await message.reply({
      content: getErrorMessage('Não consegui abrir sua DM. Verifique suas configurações de privacidade.')
    }).catch(() => null);
  }
}

async function stopCompanionCommand(message) {
  if (!hasCompanionSession(message.author.id)) {
    return message.reply({
      content: 'Você não possui uma sessão ativa.'
    });
  }

  stopCompanionSession(message.author.id);

  return message.reply({
    content:
      'Sua sessão foi encerrada.\n' +
      'Seu histórico não foi apagado.'
  });
}

async function handleCompanionStartButton(interaction) {
  if (hasCompanionSession(interaction.user.id)) {
    return interaction.reply({
      content: 'Você já possui uma sessão ativa.',
      ephemeral: true
    });
  }

  if (!groq) {
    return interaction.reply({
      content: getErrorMessage('A inteligência artificial não está configurada.'),
      ephemeral: true
    });
  }

  startCompanionSession(interaction.user.id);

  await interaction.reply({
    content: getCompanionWelcomeMessage(),
    ephemeral: true
  });
}

async function handleCompanionHelp(interaction) {
  const help = getHelpMessage('pt');

  await interaction.reply({
    content: help,
    ephemeral: true
  });
}

async function handleCompanionDM(message) {
  if (message.author.bot) return;

  if (message.content.startsWith(PREFIX)) return;

  if (!hasCompanionSession(message.author.id)) return;

  if (!COMPANION_CONFIG.enabled || !groq) {
    return message.reply({
      content: getErrorMessage('O Companion está indisponível no momento.')
    });
  }

  if (isCompanionOnCooldown(message.author.id)) {
    return message.reply({
      content: 'Aguarde um instante antes de enviar outra mensagem.'
    });
  }

  const content = message.content.trim();

  if (!content) return;

  if (content.length > 4000) {
    return message.reply({
      content: 'Sua mensagem ultrapassou o limite permitido.'
    });
  }

  setCompanionCooldown(message.author.id);

  try {
    await message.channel.sendTyping();

    const response = await getCompanionResponse(
      message.author.id,
      content
    );

    const chunks = response.match(/[\s\S]{1,1900}/g) || [];

    for (const chunk of chunks) {
      await message.reply({
        content: chunk,
        allowedMentions: {
          parse: []
        }
      });
    }

  } catch (error) {
    console.error('[COMPANION MESSAGE]', error);

    await message.reply({
      content: getErrorMessage('Não consegui responder agora.')
    }).catch(() => null);
  }
}

async function handleCompanionWelcome(guild, member) {
  const config = getCompanionGuildConfig(guild.id);

  if (!config.enabled || !config.welcomeEnabled) return;

  const channel = config.welcomeChannelId
    ? guild.channels.cache.get(config.welcomeChannelId)
    : null;

  if (!channel || !channel.isTextBased()) return;

  const welcome = String(config.welcomeMessage || '')
    .replaceAll('{user}', `<@${member.id}>`)
    .replaceAll('{server}', guild.name)
    .replaceAll('{count}', String(guild.memberCount));

  const container = new ContainerBuilder();

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# Bem-vindo!\n\n${safeText(welcome)}`
    )
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('zyphor_companion_info')
        .setLabel('Conhecer Companion')
        .setStyle(ButtonStyle.Secondary)
    )
  );

  await channel.send({
    content: `<@${member.id}>`,
    components: [container],
    flags: MessageFlags.IsComponentsV2,
    allowedMentions: {
      users: [member.id]
    }
  }).catch(error => {
    console.error('[WELCOME]', error);
  });
}

async function handleCompanionInfo(interaction) {
  await interaction.reply({
    components: [createCompanionInfoContainer()],
    flags: MessageFlags.IsComponentsV2,
    ephemeral: true
  });
}

function createCompanionWelcomeModal() {
  const modal = new ModalBuilder()
    .setCustomId('zyphor_companion_welcome_modal')
    .setTitle('Editar boas-vindas');

  const input = new TextInputBuilder()
    .setCustomId('zyphor_companion_welcome_text')
    .setLabel('Mensagem de boas-vindas')
    .setPlaceholder('Bem-vindo {user} ao {server}!')
    .setStyle(TextInputStyle.Paragraph)
    .setMaxLength(1500)
    .setRequired(true);

  modal.addComponents(
    new ActionRowBuilder().addComponents(input)
  );

  return modal;
}

async function handleCompanionWelcomeEdit(interaction) {
  if (!canConfigureGuild(
    interaction.member,
    interaction.user.id
  )) {
    return interaction.reply({
      content: 'Você não tem autorização para editar as boas-vindas.',
      ephemeral: true
    });
  }

  const modal = createCompanionWelcomeModal();

  await interaction.showModal(modal);
}

async function handleCompanionWelcomeModal(interaction) {
  if (!canConfigureGuild(
    interaction.member,
    interaction.user.id
  )) {
    return interaction.reply({
      content: 'Você não tem autorização.',
      ephemeral: true
    });
  }

  const config = getCompanionGuildConfig(interaction.guild.id);

  config.welcomeMessage = safeText(
    interaction.fields.getTextInputValue(
      'zyphor_companion_welcome_text'
    )
  ).slice(0, 1500);

  saveData();

  await interaction.reply({
    content: 'Mensagem de boas-vindas atualizada.',
    ephemeral: true
  });
}

function createCompanionLanguageButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('zyphor_companion_lang_pt')
      .setLabel('Português')
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId('zyphor_companion_lang_en')
      .setLabel('English')
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId('zyphor_companion_lang_es')
      .setLabel('Español')
      .setStyle(ButtonStyle.Secondary)
  );
}

async function handleCompanionLanguage(interaction, language) {
  const validLanguages = ['pt', 'en', 'es'];

  if (!validLanguages.includes(language)) {
    return interaction.reply({
      content: 'Idioma não reconhecido.',
      ephemeral: true
    });
  }

  const messages = {
    pt: 'Idioma selecionado: Português.',
    en: 'Language selected: English.',
    es: 'Idioma seleccionado: Español.'
  };

  await interaction.reply({
    content: messages[language],
    ephemeral: true
  });
}

// ==========================================
// FINAL DA PARTE 9/12
// ==========================================
// ==========================================
// ZYPHOR BOT — PARTE 10/12
// SEGURANÇA • HONEYPOT • MODERAÇÃO
// ==========================================

const SECURITY_CONFIG = {
  spamLimit: 6,
  spamWindow: 8000,
  floodLimit: 5,
  floodWindow: 5000,
  defaultTimeout: 604800000
};

function getSecurityConfig(guildId) {
  const config = getGuildConfig(guildId);

  if (!config.security) {
    config.security = {
      enabled: true,
      honeypot: {
        enabled: false,
        channelId: null,
        punishment: 'timeout',
        duration: SECURITY_CONFIG.defaultTimeout
      },
      logChannelId: null,
      antiSpam: true,
      antiFlood: true,
      antiLink: false,
      antiBadWords: false,
      antiGif: false,
      antiSticker: false,
      antiRaid: true,
      antiBot: false,
      protectedRoleIds: [],
      blockedWords: [],
      allowedLinks: [],
      warningThresholds: {
        first: 'timeout',
        second: 'kick',
        third: 'ban'
      }
    };
  }

  return config.security;
}

async function sendSecurityLog(guild, title, description) {
  const config = getSecurityConfig(guild.id);

  if (!config.logChannelId) return;

  const channel = guild.channels.cache.get(
    config.logChannelId
  );

  if (!channel || !channel.isTextBased()) return;

  const embed = new EmbedBuilder()
    .setColor(0x2b2d31)
    .setTitle(title)
    .setDescription(description)
    .setTimestamp();

  await channel.send({
    embeds: [embed],
    allowedMentions: {
      parse: []
    }
  }).catch(error => {
    console.error('[SECURITY LOG]', error);
  });
}

function getMemberWarnings(guildId, userId) {
  const guild = getGuildConfig(guildId);

  if (!guild.warnings) {
    guild.warnings = {};
  }

  if (!guild.warnings[userId]) {
    guild.warnings[userId] = [];
  }

  return guild.warnings[userId];
}

function addMemberWarning(guildId, userId, moderatorId, reason) {
  const warnings = getMemberWarnings(guildId, userId);

  const warning = {
    id: `warn_${Date.now()}`,
    moderatorId,
    reason: safeText(reason || 'Sem motivo informado'),
    createdAt: Date.now()
  };

  warnings.push(warning);

  saveData();

  return warnings.length;
}

async function executeConfiguredPunishment(
  member,
  punishment,
  reason,
  duration = SECURITY_CONFIG.defaultTimeout
) {
  if (!member || !member.manageable) return false;

  try {
    if (punishment === 'timeout') {
      await member.timeout(
        Math.min(duration, 28 * 24 * 60 * 60 * 1000),
        reason
      );

      return true;
    }

    if (punishment === 'kick') {
      await member.kick(reason);
      return true;
    }

    if (punishment === 'ban') {
      await member.ban({
        reason,
        deleteMessageSeconds: 0
      });

      return true;
    }

    return false;

  } catch (error) {
    console.error('[PUNISHMENT]', error);
    return false;
  }
}

async function handleHoneypotMessage(message) {
  const config = getSecurityConfig(message.guild.id);

  if (!config.enabled || !config.honeypot.enabled) return false;

  if (message.channel.id !== config.honeypot.channelId) {
    return false;
  }

  await message.delete().catch(() => null);

  const reason = 'Mensagem enviada no canal Honeypot.';

  const member = await message.guild.members.fetch(
    message.author.id
  ).catch(() => null);

  if (member && !member.permissions.has(
    PermissionFlagsBits.Administrator
  )) {
    await executeConfiguredPunishment(
      member,
      config.honeypot.punishment,
      reason,
      config.honeypot.duration
    );
  }

  await sendSecurityLog(
    message.guild,
    'Honeypot acionado',
    `**Usuário:** <@${message.author.id}>\n` +
    `**Canal:** <#${message.channel.id}>\n` +
    `**Ação configurada:** ${config.honeypot.punishment}`
  );

  return true;
}

function checkMessageSpam(message) {
  const now = Date.now();
  const key = `${message.guild.id}_${message.author.id}`;

  const previous = spamTracker.get(key) || [];

  const recent = previous.filter(
    timestamp => now - timestamp < SECURITY_CONFIG.spamWindow
  );

  recent.push(now);

  spamTracker.set(key, recent);

  return recent.length >= SECURITY_CONFIG.spamLimit;
}

function checkMessageFlood(message) {
  const now = Date.now();
  const key = `${message.guild.id}_${message.author.id}`;

  const previous = floodTracker.get(key) || [];

  const recent = previous.filter(
    timestamp => now - timestamp < SECURITY_CONFIG.floodWindow
  );

  recent.push(now);

  floodTracker.set(key, recent);

  return recent.length >= SECURITY_CONFIG.floodLimit;
}

function containsBlockedWord(message, config) {
  const content = message.content.toLowerCase();

  return (config.blockedWords || []).some(word => {
    const normalized = String(word).toLowerCase().trim();

    return normalized && content.includes(normalized);
  });
}

function containsUnauthorizedLink(message, config) {
  const links = message.content.match(
    /https?:\/\/[^\s]+/gi
  ) || [];

  if (!links.length) return false;

  return links.some(link => {
    try {
      const hostname = new URL(link).hostname.toLowerCase();

      return !(config.allowedLinks || []).some(allowed => {
        const domain = String(allowed)
          .toLowerCase()
          .replace(/^https?:\/\//, '')
          .split('/')[0];

        return hostname === domain ||
          hostname.endsWith(`.${domain}`);
      });

    } catch {
      return true;
    }
  });
}

async function handleSecurityMessage(message) {
  if (!message.guild || message.author.bot) return false;

  const config = getSecurityConfig(message.guild.id);

  if (!config.enabled) return false;

  const member = message.member;

  if (!member) return false;

  if (
    member.permissions.has(PermissionFlagsBits.Administrator) ||
    isMainOwner(message.author.id)
  ) {
    return false;
  }

  if (await handleHoneypotMessage(message)) {
    return true;
  }

  let reason = null;

  if (config.antiSpam && checkMessageSpam(message)) {
    reason = 'Anti-spam: excesso de mensagens.';
  }

  if (config.antiFlood && checkMessageFlood(message)) {
    reason = 'Anti-flood: mensagens enviadas rapidamente.';
  }

  if (
    config.antiLink &&
    containsUnauthorizedLink(message, config)
  ) {
    reason = 'Anti-link: link não autorizado.';
  }

  if (
    config.antiBadWords &&
    containsBlockedWord(message, config)
  ) {
    reason = 'Filtro de palavras bloqueadas.';
  }

  if (
    config.antiGif &&
    message.attachments.some(file =>
      file.contentType?.includes('gif')
    )
  ) {
    reason = 'GIFs não permitidos neste servidor.';
  }

  if (
    config.antiSticker &&
    message.stickers.size > 0
  ) {
    reason = 'Figurinhas não permitidas neste servidor.';
  }

  if (!reason) return false;

  await message.delete().catch(() => null);

  const duration = SECURITY_CONFIG.defaultTimeout;

  const punished = await executeConfiguredPunishment(
    member,
    'timeout',
    reason,
    duration
  );

  await sendSecurityLog(
    message.guild,
    'Proteção automática acionada',
    `**Usuário:** <@${message.author.id}>\n` +
    `**Motivo:** ${reason}\n` +
    `**Timeout aplicado:** ${punished ? 'Sim' : 'Não'}`
  );

  return true;
}

async function checkProtectedModerationTarget(
  interaction,
  target
) {
  if (!target) return 'Usuário não encontrado.';

  if (target.id === interaction.user.id) {
    return 'Você não pode aplicar essa ação em si mesmo.';
  }

  if (target.id === client.user.id) {
    return 'Você não pode moderar o próprio bot.';
  }

  if (target.id === interaction.guild.ownerId) {
    return 'O dono do servidor está protegido.';
  }

  if (isMainOwner(target.id)) {
    return 'Este usuário está protegido.';
  }

  const config = getSecurityConfig(interaction.guild.id);

  if (
    config.protectedRoleIds?.some(roleId =>
      target.roles.cache.has(roleId)
    )
  ) {
    return 'Este usuário possui um cargo protegido.';
  }

  if (
    target.roles.highest.position >=
    interaction.guild.members.me.roles.highest.position
  ) {
    return 'A hierarquia de cargos impede esta ação.';
  }

  if (
    interaction.member.roles.highest.position <=
    target.roles.highest.position &&
    interaction.user.id !== interaction.guild.ownerId &&
    !isMainOwner(interaction.user.id)
  ) {
    return 'Você não pode moderar alguém com cargo igual ou superior ao seu.';
  }

  return null;
}

async function warnMember(interaction, target, reason) {
  if (!interaction.memberPermissions.has(
    PermissionFlagsBits.ModerateMembers
  ) && !isMainOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Você não possui permissão para advertir usuários.',
      ephemeral: true
    });
  }

  const protection = await checkProtectedModerationTarget(
    interaction,
    target
  );

  if (protection) {
    return interaction.reply({
      content: protection,
      ephemeral: true
    });
  }

  const total = addMemberWarning(
    interaction.guild.id,
    target.id,
    interaction.user.id,
    reason
  );

  const config = getSecurityConfig(interaction.guild.id);

  const action = total >= 3
    ? config.warningThresholds.third
    : total === 2
      ? config.warningThresholds.second
      : config.warningThresholds.first;

  let punishmentMessage = 'Nenhuma punição automática aplicada.';

  if (action && action !== 'none') {
    const success = await executeConfiguredPunishment(
      target,
      action,
      `Acúmulo de advertências: ${reason}`
    );

    punishmentMessage = success
      ? `Punição aplicada: ${action}.`
      : `Não foi possível aplicar: ${action}.`;
  }

  await sendSecurityLog(
    interaction.guild,
    'Advertência registrada',
    `**Usuário:** <@${target.id}>\n` +
    `**Moderador:** <@${interaction.user.id}>\n` +
    `**Motivo:** ${safeText(reason)}\n` +
    `**Total:** ${total}\n` +
    `**Resultado:** ${punishmentMessage}`
  );

  await interaction.reply({
    content:
      `Advertência registrada para <@${target.id}>.\n` +
      `Total de advertências: ${total}.\n` +
      punishmentMessage,
    ephemeral: true
  });
}

async function moderateMember(
  interaction,
  target,
  action,
  reason,
  duration
) {
  const permissionMap = {
    timeout: PermissionFlagsBits.ModerateMembers,
    kick: PermissionFlagsBits.KickMembers,
    ban: PermissionFlagsBits.BanMembers
  };

  const permission = permissionMap[action];

  if (
    !permission ||
    (
      !interaction.memberPermissions.has(permission) &&
      !isMainOwner(interaction.user.id)
    )
  ) {
    return interaction.reply({
      content: 'Você não possui permissão para esta ação.',
      ephemeral: true
    });
  }

  const protection = await checkProtectedModerationTarget(
    interaction,
    target
  );

  if (protection) {
    return interaction.reply({
      content: protection,
      ephemeral: true
    });
  }

  const success = await executeConfiguredPunishment(
    target,
    action,
    reason,
    duration
  );

  if (!success) {
    return interaction.reply({
      content: getErrorMessage('Não foi possível executar a moderação.')
    });
  }

  await sendSecurityLog(
    interaction.guild,
    `Moderação: ${action}`,
    `**Usuário:** <@${target.id}>\n` +
    `**Moderador:** <@${interaction.user.id}>\n` +
    `**Motivo:** ${safeText(reason)}`
  );

  await interaction.reply({
    content: `Ação **${action}** aplicada em <@${target.id}>.`,
    ephemeral: true
  });
}

async function handlePrefixBan(message, args) {
  if (!message.guild) return;

  if (
    !message.member.permissions.has(PermissionFlagsBits.BanMembers) &&
    !isMainOwner(message.author.id)
  ) {
    return message.reply({
      content: 'Você não possui permissão para banir usuários.'
    });
  }

  const targetId = args[0]?.replace(/[<@!>]/g, '');

  if (!targetId) {
    return message.reply({
      content: 'Uso correto: `z!ban @usuário motivo`'
    });
  }

  const target = await message.guild.members.fetch(
    targetId
  ).catch(() => null);

  if (!target) {
    return message.reply({
      content: 'Não encontrei esse membro.'
    });
  }

  const protection = await checkProtectedModerationTarget(
    {
      user: message.author,
      guild: message.guild,
      member: message.member
    },
    target
  );

  if (protection) {
    return message.reply({
      content: protection
    });
  }

  const reason = args.slice(1).join(' ') ||
    'Sem motivo informado';

  try {
    await target.send(
      `Você recebeu uma punição no servidor **${message.guild.name}**.\n` +
      `**Motivo:** ${safeText(reason)}\n\n` +
      `Caso acredite que isso seja um erro, entre em contato com o suporte:\n` +
      SUPPORT_INVITE
    ).catch(() => null);

    await target.ban({
      reason: `${message.author.tag}: ${reason}`,
      deleteMessageSeconds: 0
    });

    await sendSecurityLog(
      message.guild,
      'Banimento realizado',
      `**Usuário:** ${target.user.tag}\n` +
      `**Moderador:** <@${message.author.id}>\n` +
      `**Motivo:** ${safeText(reason)}`
    );

    await message.reply({
      content: `O usuário **${target.user.tag}** foi banido.`
    });

  } catch (error) {
    console.error('[PREFIX BAN]', error);

    await message.reply({
      content: getErrorMessage('Não foi possível banir este usuário.')
    });
  }
}

async function handleGuildMemberJoin(member) {
  const config = getSecurityConfig(member.guild.id);

  if (!config.enabled || !config.antiRaid) return;

  const key = `join_${member.guild.id}`;
  const now = Date.now();

  const recent = (spamTracker.get(key) || [])
    .filter(timestamp => now - timestamp < 10000);

  recent.push(now);
  spamTracker.set(key, recent);

  if (recent.length >= 15) {
    await sendSecurityLog(
      member.guild,
      'Possível entrada em massa',
      `O servidor recebeu ${recent.length} entradas em um intervalo curto.`
    );
  }

  if (config.antiBot && member.user.bot) {
    await member.kick('Bots não autorizados.').catch(() => null);

    await sendSecurityLog(
      member.guild,
      'Bot bloqueado',
      `Entrada de bot bloqueada: ${member.user.tag}`
    );
  }
}

async function createModerationReasonModal(targetId, action) {
  const modal = new ModalBuilder()
    .setCustomId(`zyphor_mod_reason_${action}_${targetId}`)
    .setTitle(`Motivo: ${action}`);

  const input = new TextInputBuilder()
    .setCustomId('zyphor_mod_reason')
    .setLabel('Informe o motivo')
    .setPlaceholder('Motivo da ação...')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setMaxLength(1000);

  modal.addComponents(
    new ActionRowBuilder().addComponents(input)
  );

  return modal;
}

// ==========================================
// FINAL DA PARTE 10/12
// ==========================================
 // ==========================================
 // ZYPHOR BOT — PARTE 11/12
 // COMANDOS • EVENTOS • INTERAÇÕES
 // ==========================================

const COMMAND_PREFIX = PREFIX;

const slashCommands = [
  new SlashCommandBuilder()
    .setName('config')
    .setDescription('Configurar o ZYPhor neste servidor.'),

  new SlashCommandBuilder()
    .setName('moderacao')
    .setDescription('Abrir os recursos de moderação.'),

  new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Abrir um ticket de suporte.'),

  new SlashCommandBuilder()
    .setName('ajuda')
    .setDescription('Ver os comandos e recursos do ZYPhor.'),

  new SlashCommandBuilder()
    .setName('avisar')
    .setDescription('Advertir um membro.')
    .addUserOption(option =>
      option.setName('usuario')
        .setDescription('Membro que receberá a advertência.')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo da advertência.')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Aplicar timeout em um membro.')
    .addUserOption(option =>
      option.setName('usuario')
        .setDescription('Membro que receberá timeout.')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('minutos')
        .setDescription('Duração em minutos.')
        .setMinValue(1)
        .setMaxValue(40320)
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo da ação.')
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Expulsar um membro.')
    .addUserOption(option =>
      option.setName('usuario')
        .setDescription('Membro que será expulso.')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo da ação.')
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Banir um membro.')
    .addUserOption(option =>
      option.setName('usuario')
        .setDescription('Membro que será banido.')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo da ação.')
        .setRequired(false)
    )
];

async function registerSlashCommands() {
  try {
    if (!client.application) return;

    await client.application.commands.set(
      slashCommands.map(command => command.toJSON())
    );

    console.log('[COMMANDS] Comandos registrados.');
  } catch (error) {
    console.error('[COMMANDS REGISTER]', error);
  }
}

function createHelpContainer() {
  const container = new ContainerBuilder();

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# ${BOT_NAME} • CENTRAL DE AJUDA\n\n` +
      `**Configuração**\n` +
      `\`/config\` — Configurar o bot no servidor.\n\n` +
      `**Atendimento**\n` +
      `\`/ticket\` — Abrir um ticket.\n\n` +
      `**Companion**\n` +
      `\`z!conversar\` — Iniciar uma conversa privada.\n` +
      `\`z!stop\` — Encerrar a sessão.\n\n` +
      `**Moderação**\n` +
      `\`/avisar\`, \`/timeout\`, \`/kick\`, \`/ban\`\n` +
      `\`z!ban @usuário motivo\`\n\n` +
      `**Proprietário principal**\n` +
      `\`z!painel\` — Painel global do ZYPhor.`
    )
  );

  return container;
}

async function handleSlashCommand(interaction) {
  const command = interaction.commandName;

  if (command === 'config') {
    if (!interaction.guild) {
      return interaction.reply({
        content: 'Este comando só funciona dentro de um servidor.',
        ephemeral: true
      });
    }

    return openGuildConfig(interaction);
  }

  if (command === 'moderacao') {
    if (!interaction.guild) {
      return interaction.reply({
        content: 'Este comando só funciona em servidores.',
        ephemeral: true
      });
    }

    if (
      !interaction.memberPermissions.has(
        PermissionFlagsBits.ModerateMembers
      ) &&
      !isMainOwner(interaction.user.id)
    ) {
      return interaction.reply({
        content: 'Você não possui permissão para abrir a moderação.',
        ephemeral: true
      });
    }

    const container = new ContainerBuilder();

    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `# MODERAÇÃO • ${BOT_NAME}\n\n` +
        `Use os comandos de moderação disponíveis:\n` +
        `- \`/avisar\`\n` +
        `- \`/timeout\`\n` +
        `- \`/kick\`\n` +
        `- \`/ban\`\n\n` +
        `As ações são registradas no canal de logs configurado.`
      )
    );

    return interaction.reply({
      components: [container],
      flags: MessageFlags.IsComponentsV2,
      ephemeral: true
    });
  }

  if (command === 'ticket') {
    if (!interaction.guild) {
      return interaction.reply({
        content: 'Este comando só funciona em servidores.',
        ephemeral: true
      });
    }

    return createTicket(interaction);
  }

  if (command === 'ajuda') {
    return interaction.reply({
      components: [createHelpContainer()],
      flags: MessageFlags.IsComponentsV2,
      ephemeral: true
    });
  }

  if (command === 'avisar') {
    const user = interaction.options.getUser('usuario');
    const target = await interaction.guild.members.fetch(user.id)
      .catch(() => null);

    if (!target) {
      return interaction.reply({
        content: 'Não encontrei esse membro no servidor.',
        ephemeral: true
      });
    }

    return warnMember(
      interaction,
      target,
      interaction.options.getString('motivo')
    );
  }

  if (command === 'timeout') {
    const user = interaction.options.getUser('usuario');
    const target = await interaction.guild.members.fetch(user.id)
      .catch(() => null);

    if (!target) {
      return interaction.reply({
        content: 'Não encontrei esse membro.',
        ephemeral: true
      });
    }

    const minutes = interaction.options.getInteger('minutos');
    const reason = interaction.options.getString('motivo') ||
      'Sem motivo informado';

    return moderateMember(
      interaction,
      target,
      'timeout',
      reason,
      minutes * 60 * 1000
    );
  }

  if (command === 'kick' || command === 'ban') {
    const user = interaction.options.getUser('usuario');
    const target = await interaction.guild.members.fetch(user.id)
      .catch(() => null);

    if (!target) {
      return interaction.reply({
        content: 'Não encontrei esse membro.',
        ephemeral: true
      });
    }

    const reason = interaction.options.getString('motivo') ||
      'Sem motivo informado';

    return moderateMember(
      interaction,
      target,
      command,
      reason
    );
  }
}

async function handleButtonInteraction(interaction) {
  const id = interaction.customId;

  // COMPANION
  if (id === 'zyphor_companion_start') {
    return handleCompanionStartButton(interaction);
  }

  if (id === 'zyphor_companion_help') {
    return handleCompanionHelp(interaction);
  }

  if (id === 'zyphor_companion_info') {
    return handleCompanionInfo(interaction);
  }

  if (id.startsWith('zyphor_companion_lang_')) {
    return handleCompanionLanguage(
      interaction,
      id.replace('zyphor_companion_lang_', '')
    );
  }

  // TICKETS
  if (id.startsWith('ticket_open_')) {
    const buttonId = id.replace('ticket_open_', '');

    return createTicket(interaction, buttonId);
  }

  if (id.startsWith('ticket_attend_')) {
    const channelId = id.replace('ticket_attend_', '');

    return handleTicketAttend(interaction, channelId);
  }

  if (id.startsWith('ticket_close_')) {
    const channelId = id.replace('ticket_close_', '');

    return handleTicketClose(interaction, channelId);
  }

  // INSTAGRAM
  if (id.startsWith('instagram_like_')) {
    return handleInstagramLike(interaction);
  }

  if (id.startsWith('instagram_comment_')) {
    return handleInstagramComment(interaction);
  }

  if (id.startsWith('instagram_details_')) {
    return handleInstagramDetails(interaction);
  }

  if (id.startsWith('instagram_share_')) {
    return handleInstagramShare(interaction);
  }

  if (id.startsWith('instagram_delete_')) {
    return handleInstagramDelete(interaction);
  }

  // CONFIGURAÇÃO
  if (id === 'zyphor_config_back') {
    return handleConfigBack(interaction);
  }

  if (id.startsWith('zyphor_config_category_')) {
    return handleConfigCategory(
      interaction,
      id.replace('zyphor_config_category_', '')
    );
  }

  // PAINEL DO PROPRIETÁRIO
  if (id === 'zyphor_owner_back') {
    return handleOwnerBack(interaction);
  }

  if (id.startsWith('zyphor_owner_menu_')) {
    return handleOwnerMenu(
      interaction,
      id.replace('zyphor_owner_menu_', '')
    );
  }

  if (id === 'zyphor_owner_status_toggle') {
    return handleOwnerStatusToggle(interaction);
  }

  if (id === 'zyphor_owner_status_rotation') {
    return handleOwnerStatusRotation(interaction);
  }

  if (id === 'zyphor_owner_invite') {
    return handleOwnerInvite(interaction);
  }

  if (id === 'zyphor_owner_leave_confirm') {
    return handleOwnerLeaveConfirm(interaction);
  }

  // FREE FIRE
  if (id.startsWith('freefire_')) {
    return handleFreeFireMenu(interaction);
  }

  if (id === 'freefire_finish') {
    return handleFreeFireFinish(interaction);
  }

  // LIMPEZA CL
  if (id.startsWith('cleanup_')) {
    return handleCleanupMode(interaction);
  }
}

async function handleSelectInteraction(interaction) {
  const id = interaction.customId;

  if (id === 'zyphor_config_channel') {
    return handleConfigChannelSelection(interaction);
  }

  if (id === 'zyphor_config_admin_role') {
    return handleConfigAdminRole(interaction);
  }

  if (id.startsWith('zyphor_ticket_config_')) {
    return handleTicketConfigOption(interaction);
  }

  if (id === 'zyphor_ticket_channel') {
    return handleTicketConfigChannel(interaction);
  }

  if (id === 'zyphor_ticket_support_role') {
    return handleTicketSupportRole(interaction);
  }

  if (id === 'zyphor_owner_server_select') {
    return handleOwnerServerSelection(interaction);
  }

  if (id === 'cleanup_channel_select') {
    return handleCleanupChannel(interaction);
  }

  if (id === 'cleanup_user_select') {
    return handleCleanupUser(interaction);
  }

  if (id === 'cleanup_quantity_select') {
    return handleCleanupQuantity(interaction);
  }
}

async function handleModalInteraction(interaction) {
  const id = interaction.customId;

  if (id === 'zyphor_owner_status_modal') {
    return handleOwnerStatusEdit(interaction);
  }

  if (id === 'zyphor_owner_emoji_modal') {
    return handleOwnerEmojiModal(interaction);
  }

  if (id === 'zyphor_companion_welcome_modal') {
    return handleCompanionWelcomeModal(interaction);
  }

  if (id === 'instagram_comment_modal') {
    return handleInstagramCommentModal(interaction);
  }

  if (id === 'cleanup_quantity_modal') {
    return handleCleanupQuantity(interaction);
  }

  if (id.startsWith('zyphor_mod_reason_')) {
    const parts = id.split('_');
    const action = parts[parts.length - 2];
    const targetId = parts[parts.length - 1];

    const target = await interaction.guild.members.fetch(targetId)
      .catch(() => null);

    if (!target) {
      return interaction.reply({
        content: 'Membro não encontrado.',
        ephemeral: true
      });
    }

    const reason = interaction.fields.getTextInputValue(
      'zyphor_mod_reason'
    );

    return moderateMember(
      interaction,
      target,
      action,
      reason
    );
  }
}

async function handleInteraction(interaction) {
  try {
    if (interaction.isChatInputCommand()) {
      return await handleSlashCommand(interaction);
    }

    if (interaction.isButton()) {
      return await handleButtonInteraction(interaction);
    }

    if (interaction.isStringSelectMenu() ||
        interaction.isChannelSelectMenu() ||
        interaction.isRoleSelectMenu() ||
        interaction.isUserSelectMenu()) {
      return await handleSelectInteraction(interaction);
    }

    if (interaction.isModalSubmit()) {
      return await handleModalInteraction(interaction);
    }

  } catch (error) {
    console.error('[INTERACTION ERROR]', error);

    const response = {
      content: getErrorMessage('Ocorreu um erro ao executar esta interação.'),
      ephemeral: true
    };

    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(response).catch(() => null);
    } else {
      await interaction.reply(response).catch(() => null);
    }
  }
}

async function handlePrefixCommand(message) {
  if (!message.guild || message.author.bot) return;

  if (!message.content.startsWith(COMMAND_PREFIX)) return;

  const args = message.content
    .slice(COMMAND_PREFIX.length)
    .trim()
    .split(/\s+/);

  const command = (args.shift() || '').toLowerCase();

  if (command === 'conversar') {
    return startCompanionCommand(message);
  }

  if (command === 'stop') {
    return stopCompanionCommand(message);
  }

  if (command === 'ban') {
    return handlePrefixBan(message, args);
  }

  if (command === 'painel') {
    if (!isMainOwner(message.author.id)) {
      return message.reply({
        content: 'Você não possui acesso ao painel global.'
      });
    }

    return openOwnerPanel(message);
  }

  if (command === 'ajuda') {
    return message.reply({
      components: [createHelpContainer()],
      flags: MessageFlags.IsComponentsV2
    });
  }
}

async function handleIncomingMessage(message) {
  if (!message || message.author.bot) return;

  if (message.guild) {
    const config = getGuildConfig(message.guild.id);

    // Canal de upload do Instagram
    if (
      config.instagram?.enabled &&
      config.instagram?.channelId &&
      message.channel.id === config.instagram.channelId
    ) {
      if (message.attachments.size > 0) {
        await publishInstagramPost(message);
        return;
      }

      await message.delete().catch(() => null);
      return;
    }

    // Segurança automática
    const blocked = await handleSecurityMessage(message);

    if (blocked) return;

    // Comandos por prefixo
    await handlePrefixCommand(message);

    // IA principal
    if (
      config.ai?.enabled &&
      config.ai?.channelId &&
      message.channel.id === config.ai.channelId
    ) {
      await sendMainAIResponse(
        message.channel,
        message.author.id,
        message.content,
        message.guild.id
      );

      return;
    }

    return;
  }

  // Companion em DM
  await handleCompanionDM(message);
}

client.on('interactionCreate', handleInteraction);

client.on('messageCreate', async message => {
  try {
    await handleIncomingMessage(message);
  } catch (error) {
    console.error('[MESSAGE HANDLER]', error);

    if (message.channel?.isTextBased()) {
      await message.reply({
        content: getErrorMessage('Não consegui processar esta mensagem.')
      }).catch(() => null);
    }
  }
});

client.on('guildMemberAdd', async member => {
  try {
    await handleGuildMemberJoin(member);
    await handleCompanionWelcome(member.guild, member);
  } catch (error) {
    console.error('[MEMBER JOIN]', error);
  }
});

// ==========================================
// FINAL DA PARTE 11/12
// ==========================================
// ==========================================
// ZYPHOR BOT — PARTE 12/12
// INICIALIZAÇÃO • STATUS • FINALIZAÇÃO
// ==========================================

let zyphorStatusInterval = null;

function getStatusRotationList() {
  const config = data.status || STATUS_CONFIG_PADRAO;

  const activities =
    config.activities ||
    STATUS_PADRAO.activities ||
    [];

  if (!Array.isArray(activities) || activities.length === 0) {
    return [
      '/config • ZYPhor',
      'Central de Atendimento',
      'Proteção de Servidores',
      'ZYPhor • Sistemas'
    ];
  }

  return activities.map(activity => {
    if (typeof activity === 'string') return activity;
    return activity.name || activity.text || 'ZYPhor • Sistemas';
  });
}

function updateZyphorPresence() {
  if (!client.user) return;

  const config = data.status || STATUS_CONFIG_PADRAO;

  if (config.enabled === false) {
    client.user.setPresence({
      status: 'online',
      activities: []
    });
    return;
  }

  const activities = getStatusRotationList();

  let index = Number(config.currentIndex || 0);

  if (index < 0 || index >= activities.length) {
    index = 0;
  }

  const activityText = config.automatic === false
    ? (config.fixedText || activities[0])
    : activities[index];

  client.user.setPresence({
    status: 'online',
    activities: [
      {
        name: activityText,
        type: ActivityType.Streaming,
        url: 'https://www.twitch.tv/discord'
      }
    ]
  });

  if (config.automatic !== false) {
    config.currentIndex = (index + 1) % activities.length;
    saveData();
  }
}

function startZyphorStatusRotation() {
  if (zyphorStatusInterval) {
    clearInterval(zyphorStatusInterval);
  }

  updateZyphorPresence();

  const config = data.status || STATUS_CONFIG_PADRAO;

  const interval = Math.max(
    15000,
    Number(config.interval || 15000)
  );

  zyphorStatusInterval = setInterval(() => {
    try {
      updateZyphorPresence();
    } catch (error) {
      console.error('[STATUS ROTATION]', error);
    }
  }, interval);
}

// ==========================================
// INICIALIZAÇÃO
// ==========================================

async function initializeZyphor() {
  console.log('================================');
  console.log('       ZYPHOR BOT ONLINE');
  console.log('================================');
  console.log('Nome:', client.user.tag);
  console.log('ID:', client.user.id);
  console.log('Servidores:', client.guilds.cache.size);
  console.log('Versão:', VERSION);
  console.log('Prefixo:', PREFIX);
  console.log(
    'IA:',
    GROQ_API_KEY ? 'Configurada' : 'Sem API configurada'
  );
  console.log('================================');

  try {
    await registerSlashCommands();
  } catch (error) {
    console.error('[SLASH COMMANDS]', error);
  }

  startZyphorStatusRotation();
  saveData();
}

// Discord.js: evento atualizado
client.once('clientReady', async () => {
  try {
    await initializeZyphor();
  } catch (error) {
    console.error('[INITIALIZATION ERROR]', error);
  }
});

// ==========================================
// VERIFICAÇÃO DAS VARIÁVEIS
// ==========================================

function validateZyphorEnvironment() {
  const missing = [];

  if (!DISCORD_TOKEN) {
    missing.push('DISCORD_TOKEN');
  }

  if (!GROQ_API_KEY) {
    console.warn(
      '[WARNING] GROQ_API_KEY não configurada. A IA ficará indisponível.'
    );
  }

  if (missing.length > 0) {
    console.error(
      '[ENVIRONMENT ERROR] Variáveis ausentes:',
      missing.join(', ')
    );

    return false;
  }

  return true;
}

// ==========================================
// TRATAMENTO DE ERROS
// ==========================================

process.on('unhandledRejection', error => {
  console.error('[UNHANDLED REJECTION]', error);
});

process.on('uncaughtException', error => {
  console.error('[UNCAUGHT EXCEPTION]', error);
});

// ==========================================
// INICIAR BOT
// ==========================================

if (validateZyphorEnvironment()) {
  client.login(DISCORD_TOKEN).catch(error => {
    console.error('[LOGIN ERROR]', error);
  });
}

// ==========================================
// FIM DO INDEX.JS — ZYPHOR BOT 4.0.0
// ==========================================
