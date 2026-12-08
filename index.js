
const {
  Client,
  GatewayIntentBits,
  Partials,
  ActivityType,
  PermissionFlagsBits,
  ChannelType,
  MessageFlags,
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
  ContainerBuilder,
  TextDisplayBuilder,
  SeparatorBuilder
} = require('discord.js');

const fs = require('fs');
const path = require('path');
const Groq = require('groq-sdk');

// ==========================================
// IDENTIDADE DO ZYPHOR
// ==========================================

const BOT_NAME = 'ZYPhor';
const VERSION = '4.0.0';
const PREFIX = 'z!';

const MAIN_OWNER_ID = '1533306874513068093';

// Somente este ID possui acesso global.
const DONOS_PERMITIDOS = [MAIN_OWNER_ID];

// ==========================================
// VARIÁVEIS DE AMBIENTE
// ==========================================

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const GROQ_API_KEY = process.env.GROQ_API_KEY;

const AI_MODEL = 'openai/gpt-oss-120b';

const SUPPORT_INVITE = 'https://discord.gg/ABUc7zh2AG';

const SUPPORT_MESSAGE =
  `** ● Support: ${SUPPORT_INVITE} **\n\n` +
  'Caso acredite que isso seja um erro, entre em contato com nossa equipe de suporte.';

// ==========================================
// ARQUIVOS
// ==========================================

const DATA_FILE = path.join(__dirname, 'data.json');

// ==========================================
// CLIENT DISCORD
// ==========================================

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

// ==========================================
// GROQ
// ==========================================

const groq = GROQ_API_KEY
  ? new Groq({ apiKey: GROQ_API_KEY })
  : null;

// ==========================================
// EMOJIS PERSONALIZADOS
// ==========================================

const EMOJIS_PADRAO = {
  config: '<:config:1552010601688080457>',
  ticket: '🎫',
  suporte: '<:suporte:1552009642081788016>',
  atender: '<:atender:1552007807535153262>',
  fechar: '<:lixo:1552009637170253894>',
  instagram: '<:instagram:1552009638487138427>',
  curtir: '<:curtir:1552007813709172766>',
  comentario: '<:comentario:1552009642081788016>',
  link: '<:link:1552009621999452160>',
  perfil: '<:perfil:1552007807535153262>',
  alerta: '<:alerta:1552010624513482823>',
  sucesso: '<:sucesso:1550347102662434857>'
};

// ==========================================
// STATUS AUTOMÁTICO
// ==========================================

const STATUS_PADRAO = [
  '/config • ZYPhor',
  'Central de Atendimento',
  'Proteção de Servidores',
  'Sistemas Inteligentes',
  'ZYPhor • Comunidade',
  'ZYPhor • Tecnologia'
];

const STATUS_CONFIG_PADRAO = {
  enabled: true,
  automatic: true,
  interval: 15000,
  currentIndex: 0,
  fixedText: 'ZYPhor • Sistemas',
  type: 'STREAMING',
  url: 'https://www.twitch.tv/discord',
  activities: STATUS_PADRAO
};

// ==========================================
// CONFIGURAÇÃO PADRÃO DE TICKETS
// ==========================================

function createDefaultTicketConfig() {
  return {
    enabled: false,
    categoryId: null,
    supportRoleId: null,
    panelChannelId: null,
    logChannelId: null,

    title: 'Central de Atendimento',
    description: 'Clique no botão abaixo para abrir seu atendimento.',
    image: null,

    oneTicketPerUser: true,
    oneStaffPerTicket: true,
    attendRequiresSupportRole: true,
    closeRequiresSupportRole: true,
    hideAttendButtonAfterClaim: true,

    feedbackEnabled: true,
    aiEnabled: true,
    aiOnlyWhenRequested: true,

    buttons: [
      {
        id: 'ticket_support',
        label: 'Abrir atendimento',
        emoji: '🎫',
        style: 'Secondary',
        enabled: true
      }
    ]
  };
}

// ==========================================
// CONFIGURAÇÃO PADRÃO DE SEGURANÇA
// ==========================================

function createDefaultSecurityConfig() {
  return {
    enabled: false,
    logChannelId: null,

    antiSpam: true,
    antiFlood: true,
    antiInvite: false,
    antiLinks: false,
    antiRaid: false,
    antiBadWords: false,
    antiMassMention: true,

    honeypot: {
      enabled: false,
      channelId: null
    },

    timeoutDuration: 604800000
  };
}

// ==========================================
// CONFIGURAÇÃO PADRÃO DO SERVIDOR
// ==========================================

function createDefaultGuildConfig() {
  return {
    enabled: true,

    prefix: PREFIX,

    permissions: {
      adminRoleId: null,
      moderatorRoleId: null,
      supportRoleId: null
    },

    channels: {
      logs: null,
      welcome: null,
      announcements: null,
      instagram: null,
      cleanup: null
    },

    tickets: createDefaultTicketConfig(),
    security: createDefaultSecurityConfig(),

    welcome: {
      enabled: false,
      channelId: null,
      message: 'Bem-vindo(a) ao servidor!'
    },

    announcements: {
      enabled: false,
      channelId: null
    },

    instagram: {
      enabled: false,
      channelId: null
    },

    freeFire: {
      enabled: false,
      keys: {}
    },

    cleanup: {
      enabled: false,
      channelId: null
    }
  };
}

// ==========================================
// BANCO JSON LOCAL
// ==========================================

const DEFAULT_DATA = {
  version: 4,

  owners: [
    MAIN_OWNER_ID
  ],

  status: STATUS_CONFIG_PADRAO,

  settings: {
    prefix: PREFIX,
    aiProvider: 'groq',
    aiModel: AI_MODEL,
    language: 'pt-BR',
    supportInvite: SUPPORT_INVITE,
    supportMessage: SUPPORT_MESSAGE
  },

  stats: {
    commands: 0,
    tickets: 0,
    messages: 0,
    warnings: 0,
    instagramPosts: 0
  },

  servers: {},
  keys: {},
  logs: {},

  instagram: {
    posts: {},
    likes: {},
    comments: {},
    profiles: {}
  },

  companion: {
    histories: {},
    sessions: {},
    cooldowns: {},
    welcomeMessages: {}
  },

  aiHistory: {},
  emojis: EMOJIS_PADRAO
};

// ==========================================
// UTILITÁRIOS
// ==========================================

function cloneObject(object) {
  return JSON.parse(JSON.stringify(object));
}

function loadData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(DEFAULT_DATA, null, 2),
        'utf8'
      );

      return cloneObject(DEFAULT_DATA);
    }

    const saved = JSON.parse(
      fs.readFileSync(DATA_FILE, 'utf8')
    );

    const merged = {
      ...cloneObject(DEFAULT_DATA),
      ...saved
    };

    // Impede que outro ID seja proprietário global.
    merged.owners = [MAIN_OWNER_ID];

    merged.settings = {
      ...DEFAULT_DATA.settings,
      ...(saved.settings || {})
    };

    merged.status = {
      ...cloneObject(STATUS_CONFIG_PADRAO),
      ...(saved.status || {})
    };

    merged.stats = {
      ...DEFAULT_DATA.stats,
      ...(saved.stats || {})
    };

    merged.servers ||= {};
    merged.keys ||= {};
    merged.logs ||= {};
    merged.instagram ||= cloneObject(DEFAULT_DATA.instagram);
    merged.companion ||= cloneObject(DEFAULT_DATA.companion);
    merged.aiHistory ||= {};
    merged.emojis = {
      ...EMOJIS_PADRAO,
      ...(saved.emojis || {})
    };

    return merged;
  } catch (error) {
    console.error('[DATA] Erro ao carregar data.json:', error);
    return cloneObject(DEFAULT_DATA);
  }
}

let data = loadData();

function saveData() {
  try {
    data.owners = [MAIN_OWNER_ID];

    const temporaryFile = `${DATA_FILE}.tmp`;

    fs.writeFileSync(
      temporaryFile,
      JSON.stringify(data, null, 2),
      'utf8'
    );

    fs.renameSync(temporaryFile, DATA_FILE);
  } catch (error) {
    console.error('[DATA] Erro ao salvar:', error);
  }
}

// ==========================================
// PERMISSÕES
// ==========================================

function isMainOwner(userId) {
  return userId === MAIN_OWNER_ID;
}

function isAllowedOwner(userId) {
  return isMainOwner(userId);
}

function canConfigureGuild(member, userId) {
  if (isMainOwner(userId)) return true;

  if (!member) return false;

  if (member.permissions.has(PermissionFlagsBits.Administrator)) {
    return true;
  }

  const config = getGuildConfig(member.guild.id);
  const roleId = config.permissions.adminRoleId;

  return Boolean(roleId && member.roles.cache.has(roleId));
}

function canManageTicket(member, config) {
  if (!member) return false;

  if (isMainOwner(member.id)) return true;

  if (member.permissions.has(PermissionFlagsBits.Administrator)) {
    return true;
  }

  const roleId = config.supportRoleId;

  return Boolean(roleId && member.roles.cache.has(roleId));
}

// ==========================================
// CONFIGURAÇÃO POR SERVIDOR
// ==========================================

function getGuildConfig(guildId) {
  if (!data.servers[guildId]) {
    data.servers[guildId] = createDefaultGuildConfig();
    saveData();
  }

  const current = data.servers[guildId];

  current.tickets ||= createDefaultTicketConfig();
  current.security ||= createDefaultSecurityConfig();
  current.permissions ||= {};
  current.channels ||= {};

  return current;
}

// ==========================================
// OUTROS UTILITÁRIOS
// ==========================================

function getEmoji(name) {
  return data.emojis?.[name] || EMOJIS_PADRAO[name] || '';
}

function safeText(value, maxLength = 1800) {
  return String(value ?? '')
    .replace(/@everyone/g, '@\u200beveryone')
    .replace(/@here/g, '@\u200bhere')
    .slice(0, maxLength);
}

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function getSupportMessage() {
  return SUPPORT_MESSAGE;
}

function getErrorMessage(reason) {
  return `${safeText(reason, 500)}\n\n${SUPPORT_MESSAGE}`;
}

// ==========================================
// CONTROLES INTERNOS
// ==========================================

const cooldowns = new Map();
const spamTracker = new Map();
const floodTracker = new Map();
const openTickets = new Map();
const activeCompanionSessions = new Map();
const interactionLocks = new Set();
const messageQueues = new Map();

console.log(`[${BOT_NAME}] Base ${VERSION} carregada.`);
// ==========================================
// PARTE 2 — INTELIGÊNCIA ARTIFICIAL GROQ
// ==========================================

// Configurações da IA
const AI_CONFIG = {
  enabled: true,
  provider: 'groq',
  model: AI_MODEL,
  maxTokens: 1200,
  temperature: 0.7,
  maxHistory: 16,
  cooldown: 3000
};

// Personalidade da IA
const AI_SYSTEM_PROMPT = `
Você é a inteligência artificial oficial do ZYPhor Bot.

IDENTIDADE:
- Nome: ZYPhor AI
- Idioma principal: português brasileiro.
- Personalidade: educada, inteligente, objetiva e amigável.
- Responda de maneira natural.
- Não diga que executou ações que não executou.
- Não invente informações sobre o servidor.
- Se não souber algo, seja transparente.

SUPORTE:
- Ajude os membros com dúvidas.
- Explique funções do ZYPhor.
- Oriente os usuários sobre tickets e comandos.
- Quando necessário, recomende o suporte oficial:
${SUPPORT_INVITE}

SEGURANÇA:
- Não solicite senhas ou tokens.
- Não revele chaves de API.
- Não revele configurações privadas.
- Não afirme possuir permissões administrativas.
`;

// ==========================================
// HISTÓRICO DA IA
// ==========================================

function getAIHistory(userId, guildId = 'dm') {
  const key = `${guildId}_${userId}`;

  if (!data.aiHistory[key]) {
    data.aiHistory[key] = [];
  }

  return data.aiHistory[key];
}

function clearAIHistory(userId, guildId = 'dm') {
  const key = `${guildId}_${userId}`;

  data.aiHistory[key] = [];
  saveData();

  return true;
}

function addAIHistory(userId, guildId, role, content) {
  const history = getAIHistory(userId, guildId);

  history.push({
    role,
    content: safeText(content, 5000),
    timestamp: Date.now()
  });

  while (history.length > AI_CONFIG.maxHistory) {
    history.shift();
  }

  saveData();
}

// ==========================================
// CONTROLE DE COOLDOWN
// ==========================================

function checkAICooldown(userId) {
  const now = Date.now();
  const last = cooldowns.get(`ai_${userId}`) || 0;

  if (now - last < AI_CONFIG.cooldown) {
    return false;
  }

  cooldowns.set(`ai_${userId}`, now);
  return true;
}

// ==========================================
// CHAMADA À API GROQ
// ==========================================

async function askGroq(userId, question, guildId = 'dm') {
  if (!groq) {
    throw new Error(
      'A API Groq não está configurada no servidor de hospedagem.'
    );
  }

  const cleanQuestion = safeText(question, 3500).trim();

  if (!cleanQuestion) {
    throw new Error('A mensagem está vazia.');
  }

  const history = getAIHistory(userId, guildId);

  const messages = [
    {
      role: 'system',
      content: AI_SYSTEM_PROMPT
    },

    ...history.map(item => ({
      role: item.role,
      content: item.content
    })),

    {
      role: 'user',
      content: cleanQuestion
    }
  ];

  const response = await groq.chat.completions.create({
    model: AI_CONFIG.model,
    messages,
    temperature: AI_CONFIG.temperature,
    max_tokens: AI_CONFIG.maxTokens
  });

  const answer =
    response.choices?.[0]?.message?.content?.trim();

  if (!answer) {
    throw new Error('A IA não retornou uma resposta.');
  }

  addAIHistory(userId, guildId, 'user', cleanQuestion);
  addAIHistory(userId, guildId, 'assistant', answer);

  return answer;
}

// ==========================================
// COMPONENTES V2 — RESPOSTAS DA IA
// ==========================================

function createAIContainer(title, description) {
  const container = new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `## ${title}\n${description}`
      )
    );

  return container;
}

function createAIChatPanel() {
  const container = new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# ZYPhor AI',
          'Converse diretamente com a inteligência artificial.',
          '',
          `${getEmoji('suporte')} Tire dúvidas, peça explicações e receba ajuda.`,
          '',
          '**Comandos disponíveis:**',
          '`z!ia pergunta` — conversar com a IA',
          '`z!ia limpar` — limpar seu histórico',
          '`z!ia ajuda` — ver informações'
        ].join('\n')
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder()
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('zyphor_ai_clear')
          .setLabel('Limpar conversa')
          .setEmoji(getEmoji('lixo'))
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId('zyphor_ai_info')
          .setLabel('Informações')
          .setEmoji(getEmoji('suporte'))
          .setStyle(ButtonStyle.Secondary)
      )
    );

  return container;
}

// ==========================================
// ENVIO DE RESPOSTA EM COMPONENTS V2
// ==========================================

async function sendAIResponse(target, answer, options = {}) {
  const safeAnswer = safeText(answer, 3800);

  const container = new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `## ${options.title || 'ZYPhor AI'}\n\n${safeAnswer}`
      )
    );

  return target.send({
    flags: MessageFlags.IsComponentsV2,
    components: [container],
    allowedMentions: {
      parse: []
    }
  });
}

// ==========================================
// CHAT EXCLUSIVO DA IA
// ==========================================

async function handleAICommand(message, args) {
  const action = args.join(' ').trim();

  if (!action || action.toLowerCase() === 'ajuda') {
    return message.reply({
      flags: MessageFlags.IsComponentsV2,
      components: [createAIChatPanel()],
      allowedMentions: {
        parse: []
      }
    });
  }

  if (action.toLowerCase() === 'limpar') {
    clearAIHistory(message.author.id, 'dm');

    return sendAIResponse(
      message.channel,
      'Seu histórico de conversa com a IA foi limpo.'
    );
  }

  if (!AI_CONFIG.enabled) {
    return sendAIResponse(
      message.channel,
      'A inteligência artificial está temporariamente desativada.'
    );
  }

  if (!checkAICooldown(message.author.id)) {
    return sendAIResponse(
      message.channel,
      'Aguarde alguns segundos antes de enviar outra pergunta.'
    );
  }

  const loading = await sendAIResponse(
    message.channel,
    'Estou analisando sua mensagem...'
  );

  try {
    const answer = await askGroq(
      message.author.id,
      action,
      message.guild?.id || 'dm'
    );

    await loading.edit({
      components: [
        new ContainerBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              `## ${getEmoji('sucesso')} ZYPhor AI\n\n${safeText(answer, 3800)}`
            )
          )
      ]
    });
  } catch (error) {
    console.error('[AI] Erro:', error);

    await loading.edit({
      components: [
        new ContainerBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              `## ${getEmoji('alerta')} Erro na IA\n\n${getErrorMessage(error.message)}`
            )
          )
      ]
    });
  }
}

// ==========================================
// CHAT DE IA POR MENSAGEM DIRETA
// ==========================================

async function handleAIPrivateMessage(message) {
  if (message.author.bot || message.guild) return false;

  const content = message.content.trim();

  if (!content || content.startsWith(PREFIX)) {
    return false;
  }

  if (!AI_CONFIG.enabled) {
    return false;
  }

  if (!checkAICooldown(message.author.id)) {
    await sendAIResponse(
      message.channel,
      'Aguarde um instante antes de mandar outra mensagem.'
    );

    return true;
  }

  const loading = await sendAIResponse(
    message.channel,
    'Estou preparando sua resposta...'
  );

  try {
    const answer = await askGroq(
      message.author.id,
      content,
      'dm'
    );

    await loading.edit({
      components: [
        new ContainerBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              `## ZYPhor AI\n\n${safeText(answer, 3800)}`
            )
          )
      ]
    });
  } catch (error) {
    console.error('[AI DM] Erro:', error);

    await loading.edit({
      components: [
        new ContainerBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              `## ${getEmoji('alerta')} Não consegui responder\n\n${getErrorMessage(error.message)}`
            )
          )
      ]
    });
  }

  return true;
}

// ==========================================
// INFORMAÇÕES DA IA
// ==========================================

function createAIInfoContainer() {
  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# Sobre a ZYPhor AI',
          '',
          '**Provedor:** Groq',
          `**Modelo:** ${AI_CONFIG.model}`,
          '**Histórico:** Ativado',
          '**Conversas:** Privadas por usuário',
          '',
          'A IA pode ajudar com dúvidas, explicações e orientações.',
          '',
          `**Suporte:** ${SUPPORT_INVITE}`
        ].join('\n')
      )
    );
}

// ==========================================
// FINAL DA PARTE 2
// ==========================================

console.log('[ZYPhor AI] Sistema de IA preparado.');
// ==========================================
// PARTE 3 — SISTEMA COMPLETO DE TICKETS
// ==========================================

// ==========================================
// LOCALIZAR TICKET DO MEMBRO
// ==========================================

function findMemberTicket(guildId, userId) {
  const guild = client.guilds.cache.get(guildId);
  if (!guild) return null;

  const config = getGuildConfig(guildId);

  return guild.channels.cache.find(channel =>
    channel.type === ChannelType.GuildText &&
    channel.topic?.includes(`zyphor-ticket:${userId}`)
  ) || null;
}

// ==========================================
// CRIAR IDENTIFICADOR DO TICKET
// ==========================================

function generateTicketNumber(guildId) {
  const key = `ticket_${guildId}`;

  if (!data.stats[key]) {
    data.stats[key] = 0;
  }

  data.stats[key]++;

  saveData();

  return String(data.stats[key]).padStart(4, '0');
}

// ==========================================
// PAINEL PÚBLICO DE TICKETS
// ==========================================

function createTicketPanel(config) {
  const ticketConfig = config.tickets;

  const container = new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `# ${ticketConfig.title || 'Central de Atendimento'}`,
          '',
          ticketConfig.description ||
            'Clique abaixo para abrir um atendimento.',
          '',
          `${getEmoji('suporte')} Nossa equipe estará disponível para ajudar.`,
          '',
          '**Atendimento organizado e privado.**'
        ].join('\n')
      )
    );

  if (ticketConfig.image && isValidHttpUrl(ticketConfig.image)) {
    container.addMediaGalleryComponents(gallery =>
      gallery.addItems(item =>
        item.setURL(ticketConfig.image)
      )
    );
  }

  const enabledButtons = (ticketConfig.buttons || [])
    .filter(button => button.enabled);

  if (enabledButtons.length) {
    const row = new ActionRowBuilder();

    for (const button of enabledButtons.slice(0, 5)) {
      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`zyphor_ticket_open:${button.id}`)
          .setLabel(button.label || 'Abrir ticket')
          .setEmoji(button.emoji || '🎫')
          .setStyle(ButtonStyle.Secondary)
      );
    }

    container.addActionRowComponents(row);
  }

  return container;
}

// ==========================================
// PAINEL INTERNO DO TICKET
// ==========================================

function createTicketControlPanel(ticketData, config) {
  const ticketConfig = config.tickets;

  const container = new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# Atendimento ZYPhor',
          '',
          `**Número:** #${ticketData.number}`,
          `**Membro:** <@${ticketData.userId}>`,
          `**Atendente:** ${ticketData.claimedBy ? `<@${ticketData.claimedBy}>` : 'Aguardando atendente'}`,
          '',
          'Nossa equipe poderá atender você por este canal.',
          ticketConfig.aiEnabled
            ? 'A IA também pode ajudar quando você pedir.'
            : ''
        ].filter(Boolean).join('\n')
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder()
    );

  const row = new ActionRowBuilder();

  if (!ticketData.claimedBy) {
    row.addComponents(
      new ButtonBuilder()
        .setCustomId('zyphor_ticket_claim')
        .setLabel('Atender')
        .setEmoji(getEmoji('atender'))
        .setStyle(ButtonStyle.Secondary)
    );
  }

  if (ticketConfig.aiEnabled) {
    row.addComponents(
      new ButtonBuilder()
        .setCustomId('zyphor_ticket_ai')
        .setLabel('Ajuda da IA')
        .setEmoji(getEmoji('suporte'))
        .setStyle(ButtonStyle.Secondary)
    );
  }

  row.addComponents(
    new ButtonBuilder()
      .setCustomId('zyphor_ticket_close')
      .setLabel('Fechar')
      .setEmoji(getEmoji('fechar'))
      .setStyle(ButtonStyle.Secondary)
  );

  container.addActionRowComponents(row);

  return container;
}

// ==========================================
// CRIAR TICKET
// ==========================================

async function createTicket(interaction) {
  const guild = interaction.guild;
  const member = interaction.member;

  if (!guild || !member) return;

  const config = getGuildConfig(guild.id);
  const ticketConfig = config.tickets;

  if (!ticketConfig.enabled) {
    return interaction.reply({
      content: 'O sistema de tickets está desativado.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (ticketConfig.oneTicketPerUser) {
    const existing = findMemberTicket(guild.id, member.id);

    if (existing) {
      return interaction.reply({
        content: `Você já possui um atendimento aberto: ${existing}`,
        flags: MessageFlags.Ephemeral
      });
    }
  }

  if (interactionLocks.has(`ticket_${member.id}`)) {
    return interaction.reply({
      content: 'Seu atendimento já está sendo criado.',
      flags: MessageFlags.Ephemeral
    });
  }

  interactionLocks.add(`ticket_${member.id}`);

  try {
    const number = generateTicketNumber(guild.id);

    const permissionOverwrites = [
      {
        id: guild.roles.everyone.id,
        deny: [PermissionFlagsBits.ViewChannel]
      },
      {
        id: member.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.AttachFiles
        ]
      },
      {
        id: client.user.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.ManageChannels
        ]
      }
    ];

    if (ticketConfig.supportRoleId) {
      permissionOverwrites.push({
        id: ticketConfig.supportRoleId,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory
        ]
      });
    }

    const channel = await guild.channels.create({
      name: `ticket-${number}`,
      type: ChannelType.GuildText,
      parent: ticketConfig.categoryId || undefined,
      topic: `zyphor-ticket:${member.id};number:${number}`,
      permissionOverwrites,
      reason: `Ticket aberto por ${member.user?.tag || member.id}`
    });

    const ticketData = {
      number,
      userId: member.id,
      guildId: guild.id,
      channelId: channel.id,
      claimedBy: null,
      openedAt: Date.now(),
      closed: false
    };

    openTickets.set(channel.id, ticketData);

    const panel = createTicketControlPanel(
      ticketData,
      config
    );

    const supportMention = ticketConfig.supportRoleId
      ? `<@&${ticketConfig.supportRoleId}>`
      : '';

    await channel.send({
      content: `${member} ${supportMention}`.trim(),
      allowedMentions: {
        users: [member.id],
        roles: ticketConfig.supportRoleId
          ? [ticketConfig.supportRoleId]
          : []
      }
    });

    await channel.send({
      flags: MessageFlags.IsComponentsV2,
      components: [panel],
      allowedMentions: {
        parse: []
      }
    });

    data.stats.tickets++;
    saveData();

    return interaction.reply({
      content: `Seu atendimento foi criado: ${channel}`,
      flags: MessageFlags.Ephemeral
    });
  } catch (error) {
    console.error('[TICKET] Erro ao criar:', error);

    return interaction.reply({
      content: getErrorMessage('Não foi possível criar seu ticket.'),
      flags: MessageFlags.Ephemeral
    });
  } finally {
    interactionLocks.delete(`ticket_${member.id}`);
  }
}

// ==========================================
// RECUPERAR DADOS DE UM TICKET
// ==========================================

function getTicketData(channel) {
  if (!channel?.guild) return null;

  const cached = openTickets.get(channel.id);
  if (cached) return cached;

  const match = channel.topic?.match(
    /zyphor-ticket:(\d+);number:(\d+)/
  );

  if (!match) return null;

  const ticketData = {
    number: match[2],
    userId: match[1],
    guildId: channel.guild.id,
    channelId: channel.id,
    claimedBy: null,
    openedAt: Date.now(),
    closed: false
  };

  openTickets.set(channel.id, ticketData);

  return ticketData;
}

// ==========================================
// ATENDER TICKET
// ==========================================

async function handleTicketAttend(interaction) {
  const ticketData = getTicketData(interaction.channel);

  if (!ticketData) {
    return interaction.reply({
      content: 'Este canal não é um ticket válido.',
      flags: MessageFlags.Ephemeral
    });
  }

  const config = getGuildConfig(interaction.guild.id);
  const ticketConfig = config.tickets;

  if (!canManageTicket(interaction.member, ticketConfig)) {
    return interaction.reply({
      content: 'Você não possui o cargo autorizado para atender.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (ticketData.claimedBy) {
    return interaction.reply({
      content: `Este ticket já está sendo atendido por <@${ticketData.claimedBy}>.`,
      flags: MessageFlags.Ephemeral
    });
  }

  ticketData.claimedBy = interaction.user.id;
  openTickets.set(interaction.channel.id, ticketData);

  await interaction.reply({
    content: `Você assumiu o atendimento #${ticketData.number}.`,
    flags: MessageFlags.Ephemeral
  });

  const newPanel = createTicketControlPanel(
    ticketData,
    config
  );

  await interaction.channel.send({
    flags: MessageFlags.IsComponentsV2,
    components: [newPanel],
    allowedMentions: {
      parse: []
    }
  });
}

// ==========================================
// TRANSCRIÇÃO DO TICKET
// ==========================================

async function createTicketTranscript(channel) {
  const messages = await channel.messages.fetch({
    limit: 100
  });

  const ordered = [...messages.values()].reverse();

  const transcript = ordered.map(message => {
    const date = new Date(message.createdTimestamp)
      .toLocaleString('pt-BR');

    const content = message.content || '[Mensagem sem texto]';

    return `[${date}] ${message.author.tag}: ${content}`;
  });

  return Buffer.from(
    transcript.join('\n'),
    'utf8'
  );
}

// ==========================================
// FECHAR TICKET
// ==========================================

async function handleTicketClose(interaction) {
  const channel = interaction.channel;
  const ticketData = getTicketData(channel);

  if (!ticketData) {
    return interaction.reply({
      content: 'Este canal não é um ticket válido.',
      flags: MessageFlags.Ephemeral
    });
  }

  const config = getGuildConfig(interaction.guild.id);
  const ticketConfig = config.tickets;

  if (!canManageTicket(interaction.member, ticketConfig)) {
    return interaction.reply({
      content: 'Somente a equipe autorizada pode fechar este ticket.',
      flags: MessageFlags.Ephemeral
    });
  }

  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  try {
    const transcript = await createTicketTranscript(channel);

    const attachment = new AttachmentBuilder(
      transcript,
      {
        name: `ticket-${ticketData.number}.txt`
      }
    );

    const logChannel = ticketConfig.logChannelId
      ? interaction.guild.channels.cache.get(
          ticketConfig.logChannelId
        )
      : null;

    if (logChannel) {
      await logChannel.send({
        content: `Ticket #${ticketData.number} fechado por ${interaction.user.tag}.`,
        files: [attachment]
      });
    }

    if (ticketConfig.feedbackEnabled) {
      try {
        const user = await client.users.fetch(
          ticketData.userId
        );

        await user.send({
          flags: MessageFlags.IsComponentsV2,
          components: [
            new ContainerBuilder()
              .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                  `## Atendimento encerrado\nSeu ticket #${ticketData.number} foi encerrado. Obrigado por entrar em contato com o ZYPhor!`
                )
              )
          ]
        });
      } catch (error) {
        console.log('[TICKET] Não foi possível enviar feedback por DM.');
      }
    }

    openTickets.delete(channel.id);

    await interaction.editReply({
      content: 'Ticket registrado e encerrado.'
    });

    await channel.delete(
      `Ticket #${ticketData.number} fechado por ${interaction.user.tag}`
    );
  } catch (error) {
    console.error('[TICKET] Erro ao fechar:', error);

    await interaction.editReply({
      content: getErrorMessage('Não foi possível fechar o ticket.')
    });
  }
}

// ==========================================
// IA DENTRO DO TICKET
// ==========================================

async function handleTicketAI(interaction) {
  const ticketData = getTicketData(interaction.channel);

  if (!ticketData) {
    return interaction.reply({
      content: 'Este canal não é um ticket válido.',
      flags: MessageFlags.Ephemeral
    });
  }

  const config = getGuildConfig(interaction.guild.id);
  const ticketConfig = config.tickets;

  if (!ticketConfig.aiEnabled) {
    return interaction.reply({
      content: 'A IA está desativada nos tickets deste servidor.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (
    interaction.user.id !== ticketData.userId &&
    !canManageTicket(interaction.member, ticketConfig)
  ) {
    return interaction.reply({
      content: 'Você não pode solicitar a IA neste ticket.',
      flags: MessageFlags.Ephemeral
    });
  }

  await interaction.reply({
    content: 'Envie sua pergunta em uma mensagem neste canal começando com `!ia`.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// PROCESSAR PEDIDO DE IA NO TICKET
// ==========================================

async function handleTicketAIMessage(message) {
  if (!message.guild || message.author.bot) return false;

  const ticketData = getTicketData(message.channel);
  if (!ticketData) return false;

  const config = getGuildConfig(message.guild.id);
  const ticketConfig = config.tickets;

  if (!ticketConfig.aiEnabled) return false;

  if (ticketConfig.aiOnlyWhenRequested) {
    const requested =
      message.content.toLowerCase().startsWith('!ia ') ||
      message.mentions.has(client.user);

    if (!requested) return false;
  }

  if (!message.content.trim()) return false;

  const question = message.content
    .replace(`<@${client.user.id}>`, '')
    .replace(`<@!${client.user.id}>`, '')
    .replace(/^!ia\s*/i, '')
    .trim();

  if (!question) return false;

  try {
    const answer = await askGroq(
      message.author.id,
      question,
      `ticket_${message.channel.id}`
    );

    await sendAIResponse(
      message.channel,
      answer,
      { title: 'ZYPhor AI • Ajuda no ticket' }
    );
  } catch (error) {
    console.error('[TICKET AI] Erro:', error);

    await sendAIResponse(
      message.channel,
      getErrorMessage('Não consegui responder agora.')
    );
  }

  return true;
}

// ==========================================
// FINAL DA PARTE 3
// ==========================================

console.log('[ZYPhor] Sistema de tickets preparado.');
// ==========================================
// PARTE 4 — SISTEMA DE CONFIGURAÇÃO
// ==========================================

// ==========================================
// PAINEL PRINCIPAL
// ==========================================

function createGuildConfigPanel(guild, config) {
  const container = new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# ZYPhor • Configurações',
          '',
          `**Servidor:** ${safeText(guild.name, 100)}`,
          `**Prefixo:** \`${config.prefix || PREFIX}\``,
          '',
          'Configure os sistemas do ZYPhor usando os menus abaixo.',
          '',
          `${getEmoji('config')} **Painel de gerenciamento**`,
          '',
          `**Tickets:** ${config.tickets.enabled ? 'Ativado' : 'Desativado'}`,
          `**Segurança:** ${config.security.enabled ? 'Ativada' : 'Desativada'}`,
          `**Instagram:** ${config.instagram.enabled ? 'Ativado' : 'Desativado'}`,
          `**Boas-vindas:** ${config.welcome.enabled ? 'Ativadas' : 'Desativadas'}`
        ].join('\n')
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder()
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('zyphor_config_menu')
          .setPlaceholder('Selecione uma categoria')
          .addOptions(
            {
              label: 'Canais',
              value: 'channels',
              description: 'Configurar canais do servidor'
            },
            {
              label: 'Cargos',
              value: 'roles',
              description: 'Configurar cargos autorizados'
            },
            {
              label: 'Tickets',
              value: 'tickets',
              description: 'Configurar o atendimento'
            },
            {
              label: 'Segurança',
              value: 'security',
              description: 'Configurar proteção do servidor'
            },
            {
              label: 'Boas-vindas',
              value: 'welcome',
              description: 'Configurar mensagens de entrada'
            },
            {
              label: 'Instagram',
              value: 'instagram',
              description: 'Configurar publicações'
            },
            {
              label: 'Anúncios',
              value: 'announcements',
              description: 'Configurar anúncios'
            },
            {
              label: 'Limpeza CL',
              value: 'cleanup',
              description: 'Configurar limpeza automática'
            },
            {
              label: 'Free Fire',
              value: 'freefire',
              description: 'Gerenciar chaves'
            }
          )
      )
    );

  return container;
}

// ==========================================
// PAINEL DE SELEÇÃO DE CANAIS
// ==========================================

function createChannelConfigPanel() {
  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# Configuração de canais',
          '',
          'Selecione abaixo o canal que deseja configurar.',
          'A seleção será salva somente neste servidor.'
        ].join('\n')
      )
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ChannelSelectMenuBuilder()
          .setCustomId('zyphor_select_log_channel')
          .setPlaceholder('Selecionar canal de logs')
          .setChannelTypes(ChannelType.GuildText)
      )
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ChannelSelectMenuBuilder()
          .setCustomId('zyphor_select_welcome_channel')
          .setPlaceholder('Selecionar canal de boas-vindas')
          .setChannelTypes(ChannelType.GuildText)
      )
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ChannelSelectMenuBuilder()
          .setCustomId('zyphor_select_announcement_channel')
          .setPlaceholder('Selecionar canal de anúncios')
          .setChannelTypes(ChannelType.GuildText)
      )
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ChannelSelectMenuBuilder()
          .setCustomId('zyphor_select_instagram_channel')
          .setPlaceholder('Selecionar canal do Instagram')
          .setChannelTypes(ChannelType.GuildText)
      )
    );
}

// ==========================================
// PAINEL DE SELEÇÃO DE CARGOS
// ==========================================

function createRoleConfigPanel() {
  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# Configuração de cargos',
          '',
          'Selecione os cargos autorizados para cada sistema.'
        ].join('\n')
      )
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new RoleSelectMenuBuilder()
          .setCustomId('zyphor_select_admin_role')
          .setPlaceholder('Selecionar cargo administrador')
          .setMinValues(0)
          .setMaxValues(1)
      )
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new RoleSelectMenuBuilder()
          .setCustomId('zyphor_select_moderator_role')
          .setPlaceholder('Selecionar cargo moderador')
          .setMinValues(0)
          .setMaxValues(1)
      )
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new RoleSelectMenuBuilder()
          .setCustomId('zyphor_select_support_role')
          .setPlaceholder('Selecionar cargo suporte')
          .setMinValues(0)
          .setMaxValues(1)
      )
    );
}

// ==========================================
// ABRIR CONFIGURAÇÃO
// ==========================================

async function openGuildConfig(interaction) {
  if (!interaction.guild) {
    return interaction.reply({
      content: 'Este painel só pode ser usado dentro de um servidor.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (!canConfigureGuild(interaction.member, interaction.user.id)) {
    return interaction.reply({
      content: 'Você não possui permissão para configurar o ZYPhor neste servidor.',
      flags: MessageFlags.Ephemeral
    });
  }

  const config = getGuildConfig(interaction.guild.id);

  return interaction.reply({
    flags: MessageFlags.IsComponentsV2,
    components: [
      createGuildConfigPanel(interaction.guild, config)
    ],
    allowedMentions: {
      parse: []
    }
  });
}

// ==========================================
// VALIDAR PERMISSÃO DE CONFIGURAÇÃO
// ==========================================

function validateConfigPermission(interaction) {
  if (!interaction.guild) return false;

  return canConfigureGuild(
    interaction.member,
    interaction.user.id
  );
}

// ==========================================
// SELEÇÃO DE CATEGORIA
// ==========================================

async function handleConfigCategory(interaction) {
  if (!validateConfigPermission(interaction)) {
    return interaction.reply({
      content: 'Você não possui permissão para alterar essas configurações.',
      flags: MessageFlags.Ephemeral
    });
  }

  const selected = interaction.values[0];

  const panels = {
    channels: createChannelConfigPanel,
    roles: createRoleConfigPanel
  };

  if (panels[selected]) {
    return interaction.reply({
      flags: MessageFlags.IsComponentsV2,
      components: [panels[selected]()],
      allowedMentions: {
        parse: []
      }
    });
  }

  const descriptions = {
    tickets: 'Acesse as opções de tickets para configurar o atendimento.',
    security: 'Configure a proteção e os registros de segurança.',
    welcome: 'Configure as mensagens de boas-vindas.',
    instagram: 'Configure o sistema de publicações.',
    announcements: 'Configure o canal de anúncios.',
    cleanup: 'Configure a limpeza automática.',
    freefire: 'Gerencie as configurações do Free Fire.'
  };

  return interaction.reply({
    content: descriptions[selected] || 'Categoria não encontrada.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// SALVAR SELEÇÃO DE CANAL
// ==========================================

async function handleConfigChannelSelection(interaction) {
  if (!validateConfigPermission(interaction)) {
    return interaction.reply({
      content: 'Você não possui permissão.',
      flags: MessageFlags.Ephemeral
    });
  }

  const channelId = interaction.values[0] || null;
  const config = getGuildConfig(interaction.guild.id);
  const customId = interaction.customId;

  const destinations = {
    zyphor_select_log_channel: 'logs',
    zyphor_select_welcome_channel: 'welcome',
    zyphor_select_announcement_channel: 'announcements',
    zyphor_select_instagram_channel: 'instagram'
  };

  const destination = destinations[customId];

  if (!destination) {
    return interaction.reply({
      content: 'Seleção de canal desconhecida.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (destination === 'logs') {
    config.channels.logs = channelId;
  } else if (destination === 'welcome') {
    config.welcome.channelId = channelId;
    config.channels.welcome = channelId;
  } else if (destination === 'announcements') {
    config.announcements.channelId = channelId;
    config.channels.announcements = channelId;
  } else if (destination === 'instagram') {
    config.instagram.channelId = channelId;
    config.channels.instagram = channelId;
  }

  saveData();

  return interaction.reply({
    content: 'Canal configurado com sucesso.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// SALVAR SELEÇÃO DE CARGOS
// ==========================================

async function handleConfigAdminRole(interaction) {
  if (!validateConfigPermission(interaction)) {
    return interaction.reply({
      content: 'Você não possui permissão.',
      flags: MessageFlags.Ephemeral
    });
  }

  const roleId = interaction.values[0] || null;
  const config = getGuildConfig(interaction.guild.id);

  const destinations = {
    zyphor_select_admin_role: 'adminRoleId',
    zyphor_select_moderator_role: 'moderatorRoleId',
    zyphor_select_support_role: 'supportRoleId'
  };

  const destination = destinations[interaction.customId];

  if (!destination) {
    return interaction.reply({
      content: 'Seleção de cargo desconhecida.',
      flags: MessageFlags.Ephemeral
    });
  }

  config.permissions[destination] = roleId;

  if (destination === 'supportRoleId') {
    config.permissions.supportRoleId = roleId;
    config.tickets.supportRoleId = roleId;
  }

  saveData();

  return interaction.reply({
    content: 'Cargo configurado com sucesso.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// PAINEL DE TICKETS NA CONFIGURAÇÃO
// ==========================================

function createTicketConfigPanel(config) {
  const ticket = config.tickets;

  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# Configuração de tickets',
          '',
          `**Sistema:** ${ticket.enabled ? 'Ativado' : 'Desativado'}`,
          `**Cargo de suporte:** ${ticket.supportRoleId ? `<@&${ticket.supportRoleId}>` : 'Não configurado'}`,
          `**Categoria:** ${ticket.categoryId ? `<#${ticket.categoryId}>` : 'Não configurada'}`,
          `**Canal do painel:** ${ticket.panelChannelId ? `<#${ticket.panelChannelId}>` : 'Não configurado'}`,
          `**Canal de logs:** ${ticket.logChannelId ? `<#${ticket.logChannelId}>` : 'Não configurado'}`,
          `**IA nos tickets:** ${ticket.aiEnabled ? 'Ativada' : 'Desativada'}`
        ].join('\n')
      )
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('zyphor_ticket_config_menu')
          .setPlaceholder('Configurar tickets')
          .addOptions(
            {
              label: 'Ativar tickets',
              value: 'enable'
            },
            {
              label: 'Desativar tickets',
              value: 'disable'
            },
            {
              label: 'Ativar IA nos tickets',
              value: 'ai_enable'
            },
            {
              label: 'Desativar IA nos tickets',
              value: 'ai_disable'
            },
            {
              label: 'Selecionar categoria',
              value: 'category'
            },
            {
              label: 'Selecionar canal do painel',
              value: 'panel'
            },
            {
              label: 'Selecionar canal de logs',
              value: 'logs'
            }
          )
      )
    );
}

// ==========================================
// SELETORES DE CANAIS DE TICKETS
// ==========================================

function createTicketChannelPanel(type) {
  const settings = {
    category: {
      label: 'Selecionar categoria dos tickets',
      customId: 'zyphor_ticket_category_select',
      types: [ChannelType.GuildCategory]
    },
    panel: {
      label: 'Selecionar canal do painel',
      customId: 'zyphor_ticket_panel_select',
      types: [ChannelType.GuildText]
    },
    logs: {
      label: 'Selecionar canal de logs',
      customId: 'zyphor_ticket_logs_select',
      types: [ChannelType.GuildText]
    }
  };

  const setting = settings[type];
  if (!setting) return null;

  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `# ${setting.label}\nSelecione o local desejado.`
      )
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ChannelSelectMenuBuilder()
          .setCustomId(setting.customId)
          .setPlaceholder(setting.label)
          .setChannelTypes(...setting.types)
      )
    );
}

// ==========================================
// ALTERAR CONFIGURAÇÕES DE TICKETS
// ==========================================

async function handleTicketConfigOption(interaction) {
  if (!validateConfigPermission(interaction)) {
    return interaction.reply({
      content: 'Você não possui permissão.',
      flags: MessageFlags.Ephemeral
    });
  }

  const config = getGuildConfig(interaction.guild.id);
  const ticket = config.tickets;
  const option = interaction.values[0];

  if (option === 'enable') ticket.enabled = true;
  if (option === 'disable') ticket.enabled = false;
  if (option === 'ai_enable') ticket.aiEnabled = true;
  if (option === 'ai_disable') ticket.aiEnabled = false;

  if (['category', 'panel', 'logs'].includes(option)) {
    return interaction.reply({
      flags: MessageFlags.IsComponentsV2,
      components: [createTicketChannelPanel(option)]
    });
  }

  saveData();

  return interaction.reply({
    content: 'Configuração de tickets atualizada.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// SALVAR CANAIS DE TICKETS
// ==========================================

async function handleTicketChannelSelection(interaction) {
  if (!validateConfigPermission(interaction)) {
    return interaction.reply({
      content: 'Você não possui permissão.',
      flags: MessageFlags.Ephemeral
    });
  }

  const config = getGuildConfig(interaction.guild.id);
  const channelId = interaction.values[0] || null;

  switch (interaction.customId) {
    case 'zyphor_ticket_category_select':
      config.tickets.categoryId = channelId;
      break;

    case 'zyphor_ticket_panel_select':
      config.tickets.panelChannelId = channelId;
      break;

    case 'zyphor_ticket_logs_select':
      config.tickets.logChannelId = channelId;
      break;

    default:
      return interaction.reply({
        content: 'Seleção não reconhecida.',
        flags: MessageFlags.Ephemeral
      });
  }

  saveData();

  return interaction.reply({
    content: 'Configuração de canal de ticket salva.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// PUBLICAR PAINEL DE TICKETS
// ==========================================

async function publishTicketPanel(interaction) {
  const config = getGuildConfig(interaction.guild.id);
  const ticket = config.tickets;

  if (!ticket.enabled) {
    return interaction.reply({
      content: 'Ative os tickets antes de publicar o painel.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (!ticket.panelChannelId) {
    return interaction.reply({
      content: 'Configure o canal do painel primeiro.',
      flags: MessageFlags.Ephemeral
    });
  }

  const channel = interaction.guild.channels.cache.get(
    ticket.panelChannelId
  );

  if (!channel?.isTextBased()) {
    return interaction.reply({
      content: 'O canal configurado não está disponível.',
      flags: MessageFlags.Ephemeral
    });
  }

  await channel.send({
    flags: MessageFlags.IsComponentsV2,
    components: [
      createTicketPanel(config)
    ],
    allowedMentions: {
      parse: []
    }
  });

  return interaction.reply({
    content: 'Painel de tickets publicado.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// FINAL DA PARTE 4
// ==========================================

console.log('[ZYPhor] Sistema de configuração preparado.');
// ==========================================
// PARTE 5 — SEGURANÇA E AUTOMAÇÃO
// ==========================================

// ==========================================
// REGISTRO DE SEGURANÇA
// ==========================================

async function sendSecurityLog(guild, title, description) {
  try {
    const config = getGuildConfig(guild.id);
    const channelId = config.security.logChannelId ||
      config.channels.logs;

    if (!channelId) return;

    const channel = guild.channels.cache.get(channelId);
    if (!channel?.isTextBased()) return;

    const container = new ContainerBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          `## ${title}\n${safeText(description, 3000)}`
        )
      );

    await channel.send({
      flags: MessageFlags.IsComponentsV2,
      components: [container],
      allowedMentions: { parse: [] }
    });
  } catch (error) {
    console.error('[SECURITY LOG]', error);
  }
}

// ==========================================
// CONTROLE DE SPAM
// ==========================================

function detectSpam(message) {
  const key = `${message.guild.id}_${message.author.id}`;
  const now = Date.now();

  const record = spamTracker.get(key) || {
    messages: [],
    lastContent: '',
    repetitions: 0
  };

  record.messages = record.messages.filter(
    timestamp => now - timestamp < 7000
  );

  record.messages.push(now);

  if (message.content === record.lastContent) {
    record.repetitions++;
  } else {
    record.repetitions = 1;
  }

  record.lastContent = message.content;
  spamTracker.set(key, record);

  return (
    record.messages.length >= 6 ||
    record.repetitions >= 4
  );
}

// ==========================================
// CONTROLE DE FLOOD
// ==========================================

function detectFlood(message) {
  const key = `${message.guild.id}_${message.author.id}`;
  const now = Date.now();

  const record = floodTracker.get(key) || [];

  const recent = record.filter(
    timestamp => now - timestamp < 3000
  );

  recent.push(now);
  floodTracker.set(key, recent);

  return recent.length >= 5;
}

// ==========================================
// DETECTAR CONVITES
// ==========================================

function containsDiscordInvite(content) {
  return /(?:https?:\/\/)?(?:www\.)?(?:discord\.gg|discord(?:app)?\.com\/invite)\/[a-z0-9-]+/i.test(
    content
  );
}

// ==========================================
// DETECTAR LINKS
// ==========================================

function containsExternalLink(content) {
  return /https?:\/\/[^\s]+/i.test(content);
}

// ==========================================
// DETECTAR MENÇÕES EM MASSA
// ==========================================

function hasMassMention(message) {
  return (
    message.mentions.everyone ||
    message.mentions.users.size >= 5 ||
    message.mentions.roles.size >= 5
  );
}

// ==========================================
// APLICAR TIMEOUT DE SEGURANÇA
// ==========================================

async function applySecurityTimeout(member, reason, duration) {
  if (!member?.moderatable) return false;

  try {
    await member.timeout(
      duration || 60000,
      safeText(reason, 400)
    );

    return true;
  } catch (error) {
    console.error('[SECURITY TIMEOUT]', error);
    return false;
  }
}

// ==========================================
// HONEYPOT
// ==========================================

async function handleHoneypot(message, config) {
  const honeypot = config.security.honeypot;

  if (!honeypot?.enabled) return false;
  if (message.channel.id !== honeypot.channelId) return false;

  try {
    if (message.deletable) {
      await message.delete();
    }

    await sendSecurityLog(
      message.guild,
      'Honeypot acionado',
      `Um membro enviou uma mensagem no canal protegido.\nMembro: ${message.author.tag} (${message.author.id})`
    );

    return true;
  } catch (error) {
    console.error('[HONEYPOT]', error);
    return true;
  }
}

// ==========================================
// PROTEÇÃO CONTRA LINKS E CONVITES
// ==========================================

async function handleLinkProtection(message, config) {
  const security = config.security;

  const inviteDetected =
    security.antiInvite &&
    containsDiscordInvite(message.content);

  const linkDetected =
    security.antiLinks &&
    containsExternalLink(message.content);

  if (!inviteDetected && !linkDetected) {
    return false;
  }

  try {
    if (message.deletable) {
      await message.delete();
    }

    await sendSecurityLog(
      message.guild,
      'Link bloqueado',
      `Membro: ${message.author.tag}\nCanal: #${message.channel.name}\nMotivo: convite ou link não permitido.`
    );

    return true;
  } catch (error) {
    console.error('[LINK PROTECTION]', error);
    return true;
  }
}

// ==========================================
// PROTEÇÃO CONTRA MENÇÕES EM MASSA
// ==========================================

async function handleMassMentionProtection(message, config) {
  if (!config.security.antiMassMention) return false;
  if (!hasMassMention(message)) return false;

  try {
    if (message.deletable) {
      await message.delete();
    }

    await sendSecurityLog(
      message.guild,
      'Menções em massa bloqueadas',
      `Membro: ${message.author.tag}\nID: ${message.author.id}`
    );

    return true;
  } catch (error) {
    console.error('[MASS MENTION]', error);
    return true;
  }
}

// ==========================================
// SISTEMA ANTI-SPAM
// ==========================================

async function handleAntiSpam(message, config) {
  if (!config.security.antiSpam) return false;
  if (!detectSpam(message)) return false;

  try {
    if (message.deletable) {
      await message.delete();
    }

    const member = await message.guild.members.fetch(
      message.author.id
    ).catch(() => null);

    const duration = Math.min(
      config.security.timeoutDuration || 60000,
      604800000
    );

    if (member) {
      await applySecurityTimeout(
        member,
        'Anti-spam automático do ZYPhor',
        duration
      );
    }

    await sendSecurityLog(
      message.guild,
      'Anti-spam acionado',
      `Membro: ${message.author.tag}\nAção: mensagem removida e timeout solicitado.`
    );

    return true;
  } catch (error) {
    console.error('[ANTI-SPAM]', error);
    return true;
  }
}

// ==========================================
// SISTEMA ANTI-FLOOD
// ==========================================

async function handleAntiFlood(message, config) {
  if (!config.security.antiFlood) return false;
  if (!detectFlood(message)) return false;

  try {
    if (message.deletable) {
      await message.delete();
    }

    const member = await message.guild.members.fetch(
      message.author.id
    ).catch(() => null);

    if (member) {
      await applySecurityTimeout(
        member,
        'Anti-flood automático do ZYPhor',
        30000
      );
    }

    await sendSecurityLog(
      message.guild,
      'Anti-flood acionado',
      `Membro: ${message.author.tag}\nAção: mensagem removida e timeout solicitado.`
    );

    return true;
  } catch (error) {
    console.error('[ANTI-FLOOD]', error);
    return true;
  }
}

// ==========================================
// DETECÇÃO DE RAID
// ==========================================

async function handleRaidDetection(member) {
  const config = getGuildConfig(member.guild.id);

  if (!config.security.antiRaid) return;

  const key = `raid_${member.guild.id}`;
  const now = Date.now();

  const joins = spamTracker.get(key) || [];

  const recent = joins.filter(
    timestamp => now - timestamp < 15000
  );

  recent.push(now);
  spamTracker.set(key, recent);

  if (recent.length >= 10) {
    await sendSecurityLog(
      member.guild,
      'Possível raid detectado',
      `${recent.length} membros entraram em um intervalo curto. Verifique a atividade do servidor.`
    );
  }
}

// ==========================================
// PROCESSADOR PRINCIPAL DE SEGURANÇA
// ==========================================

async function handleSecurityMessage(message) {
  if (!message.guild || message.author.bot) return false;

  const config = getGuildConfig(message.guild.id);

  if (!config.security.enabled) return false;

  const member = message.member;

  if (
    member?.permissions.has(
      PermissionFlagsBits.Administrator
    )
  ) {
    return false;
  }

  // Honeypot
  if (await handleHoneypot(message, config)) {
    return true;
  }

  // Links e convites
  if (await handleLinkProtection(message, config)) {
    return true;
  }

  // Menções em massa
  if (await handleMassMentionProtection(message, config)) {
    return true;
  }

  // Anti-spam
  if (await handleAntiSpam(message, config)) {
    return true;
  }

  // Anti-flood
  if (await handleAntiFlood(message, config)) {
    return true;
  }

  return false;
}

// ==========================================
// CONFIGURAÇÃO DE SEGURANÇA
// ==========================================

function createSecurityPanel(config) {
  const security = config.security;

  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# ZYPhor • Segurança',
          '',
          `**Sistema:** ${security.enabled ? 'Ativado' : 'Desativado'}`,
          `**Anti-spam:** ${security.antiSpam ? 'Ativado' : 'Desativado'}`,
          `**Anti-flood:** ${security.antiFlood ? 'Ativado' : 'Desativado'}`,
          `**Anti-convite:** ${security.antiInvite ? 'Ativado' : 'Desativado'}`,
          `**Anti-links:** ${security.antiLinks ? 'Ativado' : 'Desativado'}`,
          `**Anti-raid:** ${security.antiRaid ? 'Ativado' : 'Desativado'}`,
          `**Honeypot:** ${security.honeypot.enabled ? 'Ativado' : 'Desativado'}`
        ].join('\n')
      )
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('zyphor_security_config')
          .setPlaceholder('Configurar segurança')
          .addOptions(
            {
              label: 'Ativar segurança',
              value: 'enable'
            },
            {
              label: 'Desativar segurança',
              value: 'disable'
            },
            {
              label: 'Anti-spam',
              value: 'antispam'
            },
            {
              label: 'Anti-flood',
              value: 'antiflood'
            },
            {
              label: 'Anti-convite',
              value: 'antiinvite'
            },
            {
              label: 'Anti-links',
              value: 'antilinks'
            },
            {
              label: 'Anti-raid',
              value: 'antiraid'
            },
            {
              label: 'Honeypot',
              value: 'honeypot'
            }
          )
      )
    );
}

// ==========================================
// PROCESSAR CONFIGURAÇÃO DE SEGURANÇA
// ==========================================

async function handleSecurityConfig(interaction) {
  if (!validateConfigPermission(interaction)) {
    return interaction.reply({
      content: 'Você não possui permissão.',
      flags: MessageFlags.Ephemeral
    });
  }

  const config = getGuildConfig(interaction.guild.id);
  const security = config.security;

  const option = interaction.values[0];

  switch (option) {
    case 'enable':
      security.enabled = true;
      break;

    case 'disable':
      security.enabled = false;
      break;

    case 'antispam':
      security.antiSpam = !security.antiSpam;
      break;

    case 'antiflood':
      security.antiFlood = !security.antiFlood;
      break;

    case 'antiinvite':
      security.antiInvite = !security.antiInvite;
      break;

    case 'antilinks':
      security.antiLinks = !security.antiLinks;
      break;

    case 'antiraid':
      security.antiRaid = !security.antiRaid;
      break;

    case 'honeypot':
      security.honeypot.enabled =
        !security.honeypot.enabled;
      break;
  }

  saveData();

  return interaction.reply({
    content: 'Configuração de segurança atualizada.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// FINAL DA PARTE 5
// ==========================================

console.log('[ZYPhor] Sistema de segurança preparado.');
// ==========================================
// PARTE 6 — SISTEMA DE MODERAÇÃO
// ==========================================

// ==========================================
// VERIFICAR PERMISSÕES DE MODERAÇÃO
// ==========================================

function canModerate(member, userId) {
  if (!member) return false;

  if (isMainOwner(userId)) return true;

  if (member.permissions.has(PermissionFlagsBits.Administrator)) {
    return true;
  }

  const config = getGuildConfig(member.guild.id);
  const moderatorRoleId = config.permissions.moderatorRoleId;
  const adminRoleId = config.permissions.adminRoleId;

  return Boolean(
    (moderatorRoleId && member.roles.cache.has(moderatorRoleId)) ||
    (adminRoleId && member.roles.cache.has(adminRoleId))
  );
}

// ==========================================
// VERIFICAR ALVO DA MODERAÇÃO
// ==========================================

async function checkModerationTarget(interaction, target) {
  if (!target) {
    return 'Membro não encontrado.';
  }

  if (target.id === interaction.user.id) {
    return 'Você não pode aplicar essa ação em si mesmo.';
  }

  if (target.id === interaction.guild.ownerId) {
    return 'Não é possível moderar o proprietário do servidor.';
  }

  if (target.id === client.user.id) {
    return 'Não posso aplicar essa ação em mim mesmo.';
  }

  const executor = interaction.member;

  if (
    !isMainOwner(interaction.user.id) &&
    !executor.permissions.has(PermissionFlagsBits.Administrator) &&
    executor.roles.highest.position <= target.roles.highest.position
  ) {
    return 'Seu cargo precisa estar acima do cargo do membro.';
  }

  if (
    interaction.guild.members.me.roles.highest.position <=
    target.roles.highest.position
  ) {
    return 'O cargo do bot precisa estar acima do cargo do membro.';
  }

  return null;
}

// ==========================================
// REGISTRAR AVISO
// ==========================================

async function warnMember(interaction, target, reason) {
  if (!canModerate(interaction.member, interaction.user.id)) {
    return interaction.reply({
      content: 'Você não tem permissão para aplicar avisos.',
      flags: MessageFlags.Ephemeral
    });
  }

  const validation = await checkModerationTarget(
    interaction,
    target
  );

  if (validation) {
    return interaction.reply({
      content: validation,
      flags: MessageFlags.Ephemeral
    });
  }

  const guildId = interaction.guild.id;

  if (!data.warnings) data.warnings = {};
  if (!data.warnings[guildId]) data.warnings[guildId] = {};
  if (!data.warnings[guildId][target.id]) {
    data.warnings[guildId][target.id] = [];
  }

  const warning = {
    id: `warn_${Date.now()}`,
    moderatorId: interaction.user.id,
    reason: safeText(reason || 'Sem motivo informado', 500),
    timestamp: Date.now()
  };

  data.warnings[guildId][target.id].push(warning);
  data.stats.warnings++;

  saveData();

  try {
    await target.send({
      flags: MessageFlags.IsComponentsV2,
      components: [
        new ContainerBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              [
                '# Aviso recebido',
                '',
                `**Servidor:** ${safeText(interaction.guild.name, 100)}`,
                `**Motivo:** ${warning.reason}`,
                `**Moderador:** ${interaction.user.tag}`
              ].join('\n')
            )
          )
      ]
    });
  } catch {
    // DM pode estar bloqueada.
  }

  await sendSecurityLog(
    interaction.guild,
    'Membro advertido',
    `Membro: ${target.user.tag}\nModerador: ${interaction.user.tag}\nMotivo: ${warning.reason}`
  );

  return interaction.reply({
    content: `Aviso registrado para ${target}. Total: ${data.warnings[guildId][target.id].length}.`,
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// CONSULTAR AVISOS
// ==========================================

function getMemberWarnings(guildId, userId) {
  return data.warnings?.[guildId]?.[userId] || [];
}

// ==========================================
// REMOVER AVISO
// ==========================================

async function removeMemberWarning(interaction, target, warningId) {
  if (!canModerate(interaction.member, interaction.user.id)) {
    return interaction.reply({
      content: 'Você não tem permissão.',
      flags: MessageFlags.Ephemeral
    });
  }

  const warnings = data.warnings?.[interaction.guild.id]?.[target.id];

  if (!warnings?.length) {
    return interaction.reply({
      content: 'Este membro não possui avisos.',
      flags: MessageFlags.Ephemeral
    });
  }

  const index = warnings.findIndex(
    warning => warning.id === warningId
  );

  if (index === -1) {
    return interaction.reply({
      content: 'Aviso não encontrado.',
      flags: MessageFlags.Ephemeral
    });
  }

  warnings.splice(index, 1);
  saveData();

  return interaction.reply({
    content: 'Aviso removido.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// TIMEOUT
// ==========================================

async function moderateMember(interaction, target, duration, reason) {
  if (!canModerate(interaction.member, interaction.user.id)) {
    return interaction.reply({
      content: 'Você não tem permissão para aplicar timeout.',
      flags: MessageFlags.Ephemeral
    });
  }

  const validation = await checkModerationTarget(
    interaction,
    target
  );

  if (validation) {
    return interaction.reply({
      content: validation,
      flags: MessageFlags.Ephemeral
    });
  }

  const milliseconds = Math.min(
    Math.max(Number(duration) || 60000, 1000),
    2419200000
  );

  try {
    await target.timeout(
      milliseconds,
      safeText(reason || 'Sem motivo informado', 500)
    );

    await sendSecurityLog(
      interaction.guild,
      'Timeout aplicado',
      `Membro: ${target.user.tag}\nModerador: ${interaction.user.tag}\nDuração: ${formatDuration(milliseconds)}\nMotivo: ${safeText(reason || 'Sem motivo', 500)}`
    );

    return interaction.reply({
      content: `Timeout aplicado em ${target} por ${formatDuration(milliseconds)}.`,
      flags: MessageFlags.Ephemeral
    });
  } catch (error) {
    console.error('[MODERATION TIMEOUT]', error);

    return interaction.reply({
      content: getErrorMessage('Não foi possível aplicar o timeout.'),
      flags: MessageFlags.Ephemeral
    });
  }
}

// ==========================================
// KICK
// ==========================================

async function kickMember(interaction, target, reason) {
  if (!canModerate(interaction.member, interaction.user.id)) {
    return interaction.reply({
      content: 'Você não tem permissão para expulsar membros.',
      flags: MessageFlags.Ephemeral
    });
  }

  const validation = await checkModerationTarget(
    interaction,
    target
  );

  if (validation) {
    return interaction.reply({
      content: validation,
      flags: MessageFlags.Ephemeral
    });
  }

  try {
    await target.send({
      flags: MessageFlags.IsComponentsV2,
      components: [
        new ContainerBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              [
                '# Expulsão do servidor',
                '',
                `**Servidor:** ${safeText(interaction.guild.name, 100)}`,
                `**Motivo:** ${safeText(reason || 'Sem motivo informado', 500)}`
              ].join('\n')
            )
          )
      ]
    }).catch(() => null);

    await target.kick(
      safeText(reason || 'Sem motivo informado', 500)
    );

    await sendSecurityLog(
      interaction.guild,
      'Membro expulso',
      `Membro: ${target.user.tag}\nModerador: ${interaction.user.tag}\nMotivo: ${safeText(reason || 'Sem motivo', 500)}`
    );

    return interaction.reply({
      content: `${target.user.tag} foi expulso do servidor.`,
      flags: MessageFlags.Ephemeral
    });
  } catch (error) {
    console.error('[MODERATION KICK]', error);

    return interaction.reply({
      content: getErrorMessage('Não foi possível expulsar o membro.'),
      flags: MessageFlags.Ephemeral
    });
  }
}

// ==========================================
// BAN
// ==========================================

async function banMember(interaction, target, reason, deleteMessageSeconds = 0) {
  if (!canModerate(interaction.member, interaction.user.id)) {
    return interaction.reply({
      content: 'Você não tem permissão para banir membros.',
      flags: MessageFlags.Ephemeral
    });
  }

  const validation = await checkModerationTarget(
    interaction,
    target
  );

  if (validation) {
    return interaction.reply({
      content: validation,
      flags: MessageFlags.Ephemeral
    });
  }

  try {
    await target.send({
      flags: MessageFlags.IsComponentsV2,
      components: [
        new ContainerBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              [
                '# Banimento',
                '',
                `**Servidor:** ${safeText(interaction.guild.name, 100)}`,
                `**Motivo:** ${safeText(reason || 'Sem motivo informado', 500)}`,
                '',
                `**Suporte:** ${SUPPORT_INVITE}`
              ].join('\n')
            )
          )
      ]
    }).catch(() => null);

    await interaction.guild.members.ban(target.id, {
      reason: safeText(reason || 'Sem motivo informado', 500),
      deleteMessageSeconds: Math.min(
        Math.max(Number(deleteMessageSeconds) || 0, 0),
        604800
      )
    });

    await sendSecurityLog(
      interaction.guild,
      'Membro banido',
      `Membro: ${target.user.tag}\nModerador: ${interaction.user.tag}\nMotivo: ${safeText(reason || 'Sem motivo', 500)}`
    );

    return interaction.reply({
      content: `${target.user.tag} foi banido do servidor.`,
      flags: MessageFlags.Ephemeral
    });
  } catch (error) {
    console.error('[MODERATION BAN]', error);

    return interaction.reply({
      content: getErrorMessage('Não foi possível banir o membro.'),
      flags: MessageFlags.Ephemeral
    });
  }
}

// ==========================================
// COMANDO DE PREFIXO BAN
// ==========================================

async function handlePrefixBan(message, args) {
  if (!message.guild || !message.member) return;

  if (!canModerate(message.member, message.author.id)) {
    return message.reply({
      content: 'Você não tem permissão para usar este comando.'
    });
  }

  const targetId = args.shift()?.replace(/[<@!>]/g, '');

  if (!targetId) {
    return message.reply({
      content: 'Uso correto: `z!ban @membro motivo`'
    });
  }

  const target = await message.guild.members.fetch(
    targetId
  ).catch(() => null);

  if (!target) {
    return message.reply({
      content: 'Membro não encontrado.'
    });
  }

  const reason = args.join(' ') || 'Sem motivo informado';

  const validation = await checkModerationTarget(
    {
      user: message.author,
      guild: message.guild,
      member: message.member
    },
    target
  );

  if (validation) {
    return message.reply({
      content: validation
    });
  }

  try {
    await target.send({
      flags: MessageFlags.IsComponentsV2,
      components: [
        new ContainerBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              `# Banimento\n**Servidor:** ${safeText(message.guild.name, 100)}\n**Motivo:** ${safeText(reason, 500)}\n\n**Suporte:** ${SUPPORT_INVITE}`
            )
          )
      ]
    }).catch(() => null);

    await target.ban({
      reason: safeText(reason, 500)
    });

    await sendSecurityLog(
      message.guild,
      'Banimento por prefixo',
      `Membro: ${target.user.tag}\nModerador: ${message.author.tag}\nMotivo: ${safeText(reason, 500)}`
    );

    return message.reply({
      content: `${target.user.tag} foi banido.`
    });
  } catch (error) {
    console.error('[PREFIX BAN]', error);

    return message.reply({
      content: getErrorMessage('Não foi possível concluir o banimento.')
    });
  }
}

// ==========================================
// PAINEL DE MODERAÇÃO
// ==========================================

function createModerationPanel(guild) {
  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# ZYPhor • Moderação',
          '',
          `**Servidor:** ${safeText(guild.name, 100)}`,
          '',
          'Use os comandos de barra para moderar membros.',
          '',
          '`/avisar` — registrar aviso',
          '`/timeout` — aplicar timeout',
          '`/kick` — expulsar membro',
          '`/ban` — banir membro'
        ].join('\n')
      )
    );
}

// ==========================================
// FORMATAÇÃO DE DURAÇÃO
// ==========================================

function formatDuration(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);

  if (seconds < 60) return `${seconds}s`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}min`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;

  const days = Math.floor(hours / 24);
  return `${days}d`;
}

// ==========================================
// FINAL DA PARTE 6
// ==========================================

console.log('[ZYPhor] Sistema de moderação preparado.');
// ==========================================
// PARTE 7 — SISTEMA INSTAGRAM
// ==========================================

// ==========================================
// OBTER PUBLICAÇÕES
// ==========================================

function getInstagramPosts(guildId) {
  if (!data.instagram) data.instagram = {};
  if (!data.instagram[guildId]) data.instagram[guildId] = [];

  return data.instagram[guildId];
}

function findInstagramPost(guildId, postId) {
  return getInstagramPosts(guildId).find(
    post => post.id === postId
  );
}

// ==========================================
// CRIAR IDENTIFICADOR
// ==========================================

function createInstagramPostId() {
  return `zyphor_${Date.now()}_${Math.floor(Math.random() * 9999)}`;
}

// ==========================================
// VALIDAR ARQUIVO
// ==========================================

function isValidInstagramAttachment(attachment) {
  if (!attachment) return false;

  const imageTypes = [
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'video/quicktime'
  ];

  return imageTypes.includes(attachment.contentType);
}

// ==========================================
// CRIAR PUBLICAÇÃO
// ==========================================

async function createInstagramPost(message) {
  if (!message.guild || message.author.bot) return;

  const config = getGuildConfig(message.guild.id);
  const instagram = config.instagram;

  if (!instagram.enabled || !instagram.uploadChannelId) return;
  if (message.channel.id !== instagram.uploadChannelId) return;

  const attachment = message.attachments.find(
    item => isValidInstagramAttachment(item)
  );

  if (!attachment) {
    await message.delete().catch(() => null);
    return;
  }

  const post = {
    id: createInstagramPostId(),
    guildId: message.guild.id,
    authorId: message.author.id,
    authorTag: message.author.tag,
    mediaUrl: attachment.url,
    mediaName: attachment.name || 'publicacao',
    mediaType: attachment.contentType,
    description: safeText(message.content || '', 1000),
    likes: [],
    comments: [],
    createdAt: Date.now(),
    originalMessageId: message.id
  };

  const posts = getInstagramPosts(message.guild.id);
  posts.push(post);

  // Limite de segurança para o arquivo de dados.
  if (posts.length > 500) {
    posts.splice(0, posts.length - 500);
  }

  saveData();

  const destinationId = instagram.feedChannelId || instagram.uploadChannelId;
  const destination = message.guild.channels.cache.get(destinationId);

  if (!destination || !destination.isTextBased()) {
    return message.reply({
      content: 'Canal de publicações não configurado.'
    }).catch(() => null);
  }

  const published = await publishInstagramPost(destination, post);

  if (published) {
    post.messageId = published.id;
    post.feedChannelId = destination.id;
    saveData();
  }

  await message.delete().catch(() => null);
}

// ==========================================
// PAINEL DA PUBLICAÇÃO
// ==========================================

function createInstagramPostContainer(post) {
  const likes = post.likes?.length || 0;
  const comments = post.comments?.length || 0;

  const container = new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `# Publicação de ${safeText(post.authorTag, 80)}`,
          '',
          post.description || '*Sem descrição*',
          '',
          `**Curtidas:** ${likes}`,
          `**Comentários:** ${comments}`,
          '',
          `**Publicado:** <t:${Math.floor(post.createdAt / 1000)}:R>`
        ].join('\n')
      )
    );

  if (post.mediaType?.startsWith('image/')) {
    container.addMediaGalleryComponents(gallery => {
      gallery.addItems(item =>
        item
          .setURL(post.mediaUrl)
          .setDescription('Imagem da publicação')
      );
    });
  } else if (post.mediaUrl) {
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `[Assistir ao vídeo](${post.mediaUrl})`
      )
    );
  }

  container.addActionRowComponents(row => {
    row.addComponents(
      new ButtonBuilder()
        .setCustomId(`insta_like:${post.id}`)
        .setLabel('Curtir')
        .setEmoji(getEmoji('curtir'))
        .setStyle(ButtonStyle.Secondary),

      new ButtonBuilder()
        .setCustomId(`insta_comments:${post.id}`)
        .setLabel('Comentários')
        .setEmoji(getEmoji('comentario'))
        .setStyle(ButtonStyle.Secondary),

      new ButtonBuilder()
        .setCustomId(`insta_share:${post.id}`)
        .setLabel('Compartilhar')
        .setEmoji(getEmoji('link'))
        .setStyle(ButtonStyle.Secondary)
    );
  });

  container.addActionRowComponents(row => {
    row.addComponents(
      new ButtonBuilder()
        .setCustomId(`insta_likers:${post.id}`)
        .setLabel('Curtiram')
        .setEmoji(getEmoji('perfil'))
        .setStyle(ButtonStyle.Secondary),

      new ButtonBuilder()
        .setCustomId(`insta_delete:${post.id}`)
        .setLabel('Excluir')
        .setEmoji(getEmoji('fechar'))
        .setStyle(ButtonStyle.Secondary)
    );
  });

  return container;
}

// ==========================================
// PUBLICAR NO CANAL
// ==========================================

async function publishInstagramPost(channel, post) {
  try {
    return await channel.send({
      flags: MessageFlags.IsComponentsV2,
      components: [createInstagramPostContainer(post)]
    });
  } catch (error) {
    console.error('[INSTAGRAM PUBLISH]', error);
    return null;
  }
}

// ==========================================
// CURTIR PUBLICAÇÃO
// ==========================================

async function handleInstagramLike(interaction, postId) {
  const post = findInstagramPost(
    interaction.guild.id,
    postId
  );

  if (!post) {
    return interaction.reply({
      content: 'Publicação não encontrada.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (!post.likes) post.likes = [];

  const index = post.likes.indexOf(interaction.user.id);

  if (index >= 0) {
    post.likes.splice(index, 1);
  } else {
    post.likes.push(interaction.user.id);
  }

  saveData();

  await interaction.update({
    flags: MessageFlags.IsComponentsV2,
    components: [createInstagramPostContainer(post)]
  });
}

// ==========================================
// VER QUEM CURTIU
// ==========================================

async function handleInstagramLikers(interaction, postId) {
  const post = findInstagramPost(
    interaction.guild.id,
    postId
  );

  if (!post) {
    return interaction.reply({
      content: 'Publicação não encontrada.',
      flags: MessageFlags.Ephemeral
    });
  }

  const users = post.likes || [];

  const description = users.length
    ? users.map(id => `• <@${id}>`).join('\n')
    : 'Ninguém curtiu ainda.';

  return interaction.reply({
    flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    components: [
      new ContainerBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `# Curtidas\n\n${description}`
          )
        )
    ]
  });
}

// ==========================================
// MODAL DE COMENTÁRIO
// ==========================================

function createInstagramCommentModal(postId) {
  const modal = new ModalBuilder()
    .setCustomId(`insta_comment_modal:${postId}`)
    .setTitle('Comentar publicação');

  const input = new TextInputBuilder()
    .setCustomId('comment_text')
    .setLabel('Seu comentário')
    .setStyle(TextInputStyle.Paragraph)
    .setMaxLength(500)
    .setRequired(true)
    .setPlaceholder('Escreva seu comentário...');

  modal.addComponents(
    new ActionRowBuilder().addComponents(input)
  );

  return modal;
}

async function handleInstagramComments(interaction, postId) {
  const post = findInstagramPost(
    interaction.guild.id,
    postId
  );

  if (!post) {
    return interaction.reply({
      content: 'Publicação não encontrada.',
      flags: MessageFlags.Ephemeral
    });
  }

  return interaction.showModal(
    createInstagramCommentModal(postId)
  );
}

// ==========================================
// SALVAR COMENTÁRIO
// ==========================================

async function handleInstagramCommentSubmit(interaction, postId) {
  const post = findInstagramPost(
    interaction.guild.id,
    postId
  );

  if (!post) {
    return interaction.reply({
      content: 'Publicação não encontrada.',
      flags: MessageFlags.Ephemeral
    });
  }

  const comment = safeText(
    interaction.fields.getTextInputValue('comment_text'),
    500
  );

  if (!post.comments) post.comments = [];

  post.comments.push({
    userId: interaction.user.id,
    username: interaction.user.tag,
    text: comment,
    createdAt: Date.now()
  });

  saveData();

  return interaction.reply({
    content: 'Comentário publicado com sucesso.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// COMPARTILHAR PUBLICAÇÃO
// ==========================================

async function handleInstagramShare(interaction, postId) {
  const post = findInstagramPost(
    interaction.guild.id,
    postId
  );

  if (!post) {
    return interaction.reply({
      content: 'Publicação não encontrada.',
      flags: MessageFlags.Ephemeral
    });
  }

  return interaction.reply({
    content: `Publicação de <@${post.authorId}>:\n${post.mediaUrl}`,
    allowedMentions: { users: [] },
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// EXCLUIR PUBLICAÇÃO
// ==========================================

async function handleInstagramDelete(interaction, postId) {
  const posts = getInstagramPosts(interaction.guild.id);
  const index = posts.findIndex(post => post.id === postId);

  if (index === -1) {
    return interaction.reply({
      content: 'Publicação não encontrada.',
      flags: MessageFlags.Ephemeral
    });
  }

  const post = posts[index];

  if (post.authorId !== interaction.user.id &&
      !canModerate(interaction.member, interaction.user.id)) {
    return interaction.reply({
      content: 'Somente o autor ou a moderação pode excluir esta publicação.',
      flags: MessageFlags.Ephemeral
    });
  }

  posts.splice(index, 1);
  saveData();

  const feedChannel = interaction.guild.channels.cache.get(
    post.feedChannelId
  );

  if (feedChannel && post.messageId) {
    const feedMessage = await feedChannel.messages.fetch(
      post.messageId
    ).catch(() => null);

    if (feedMessage) {
      await feedMessage.delete().catch(() => null);
    }
  }

  return interaction.reply({
    content: 'Publicação excluída.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// PAINEL DE PERFIL INSTAGRAM
// ==========================================

function createInstagramProfilePanel(userId, guildId) {
  const posts = getInstagramPosts(guildId).filter(
    post => post.authorId === userId
  );

  const latest = posts.slice(-10).reverse();

  const description = latest.length
    ? latest.map((post, index) =>
        `${index + 1}. ${post.description || 'Publicação sem descrição'} — <t:${Math.floor(post.createdAt / 1000)}:R>`
      ).join('\n')
    : 'Você ainda não possui publicações.';

  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# Meu perfil • ZYPhor',
          '',
          `**Publicações:** ${posts.length}`,
          '',
          description,
          '',
          'Envie uma imagem ou vídeo no canal de publicações configurado para criar uma nova publicação.'
        ].join('\n')
      )
    );
}

// ==========================================
// CONFIGURAÇÃO DO INSTAGRAM
// ==========================================

function createInstagramConfigPanel(config) {
  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# Instagram • Configuração',
          '',
          `**Sistema:** ${config.instagram.enabled ? 'Ativado' : 'Desativado'}`,
          `**Canal de envio:** ${config.instagram.uploadChannelId ? `<#${config.instagram.uploadChannelId}>` : 'Não configurado'}`,
          `**Canal do feed:** ${config.instagram.feedChannelId ? `<#${config.instagram.feedChannelId}>` : 'Mesmo canal de envio'}`,
          '',
          'Configure os canais pelo menu de configuração do servidor.'
        ].join('\n')
      )
    );
}

// ==========================================
// FINAL DA PARTE 7
// ==========================================

console.log('[ZYPhor] Sistema Instagram preparado.');
// ==========================================
// PARTE 8 — BOAS-VINDAS E ANÚNCIOS
// ==========================================

// ==========================================
// CONFIGURAÇÃO DE BOAS-VINDAS
// ==========================================

function getWelcomeConfig(guildId) {
  const config = getGuildConfig(guildId);

  if (!config.welcome) {
    config.welcome = {
      enabled: false,
      channelId: null,
      message: 'Bem-vindo(a), {user}! Você é o membro número {count}!',
      goodbyeEnabled: false,
      goodbyeChannelId: null,
      goodbyeMessage: '{username} saiu do servidor.',
      autoRoleId: null
    };
  }

  return config.welcome;
}

// ==========================================
// SUBSTITUIR VARIÁVEIS
// ==========================================

function formatWelcomeMessage(template, member) {
  return String(template || '')
    .replaceAll('{user}', `<@${member.id}>`)
    .replaceAll('{username}', safeText(member.user.username, 80))
    .replaceAll('{server}', safeText(member.guild.name, 100))
    .replaceAll('{count}', String(member.guild.memberCount))
    .replaceAll('{id}', member.id);
}

// ==========================================
// ENVIAR BOAS-VINDAS
// ==========================================

async function handleMemberJoin(member) {
  if (!member || member.user.bot) return;

  const config = getWelcomeConfig(member.guild.id);

  if (!config.enabled || !config.channelId) return;

  const channel = member.guild.channels.cache.get(
    config.channelId
  );

  if (!channel || !channel.isTextBased()) return;

  const message = formatWelcomeMessage(
    config.message,
    member
  );

  const container = new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# Bem-vindo(a) ao servidor!',
          '',
          message,
          '',
          `**Membros:** ${member.guild.memberCount}`,
          `**Conta criada:** <t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`
        ].join('\n')
      )
    );

  try {
    await channel.send({
      flags: MessageFlags.IsComponentsV2,
      components: [container]
    });
  } catch (error) {
    console.error('[WELCOME SEND]', error);
  }

  if (config.autoRoleId) {
    const role = member.guild.roles.cache.get(
      config.autoRoleId
    );

    if (role && role.editable) {
      await member.roles.add(
        role,
        'Cargo automático de entrada do ZYPhor'
      ).catch(error => {
        console.error('[WELCOME ROLE]', error);
      });
    }
  }
}

// ==========================================
// ENVIAR MENSAGEM DE SAÍDA
// ==========================================

async function handleMemberLeave(member) {
  if (!member || member.user.bot) return;

  const config = getWelcomeConfig(member.guild.id);

  if (!config.goodbyeEnabled || !config.goodbyeChannelId) {
    return;
  }

  const channel = member.guild.channels.cache.get(
    config.goodbyeChannelId
  );

  if (!channel || !channel.isTextBased()) return;

  const message = formatWelcomeMessage(
    config.goodbyeMessage,
    member
  );

  try {
    await channel.send({
      flags: MessageFlags.IsComponentsV2,
      components: [
        new ContainerBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              [
                '# Membro saiu',
                '',
                message,
                '',
                `**Membros restantes:** ${member.guild.memberCount}`
              ].join('\n')
            )
          )
      ]
    });
  } catch (error) {
    console.error('[GOODBYE SEND]', error);
  }
}

// ==========================================
// PAINEL DE BOAS-VINDAS
// ==========================================

function createWelcomePanel(config) {
  const welcome = config.welcome;

  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# ZYPhor • Boas-vindas',
          '',
          `**Sistema:** ${welcome.enabled ? 'Ativado' : 'Desativado'}`,
          `**Canal de entrada:** ${welcome.channelId ? `<#${welcome.channelId}>` : 'Não configurado'}`,
          `**Mensagem:** ${safeText(welcome.message, 500)}`,
          '',
          `**Mensagem de saída:** ${welcome.goodbyeEnabled ? 'Ativada' : 'Desativada'}`,
          `**Canal de saída:** ${welcome.goodbyeChannelId ? `<#${welcome.goodbyeChannelId}>` : 'Não configurado'}`,
          '',
          `**Cargo automático:** ${welcome.autoRoleId ? `<@&${welcome.autoRoleId}>` : 'Nenhum'}`,
          '',
          '**Variáveis disponíveis:**',
          '`{user}` — menciona o membro',
          '`{username}` — nome do membro',
          '`{server}` — nome do servidor',
          '`{count}` — quantidade de membros',
          '`{id}` — ID do membro'
        ].join('\n')
      )
    )
    .addActionRowComponents(row => {
      row.addComponents(
        new ButtonBuilder()
          .setCustomId('welcome_toggle')
          .setLabel(welcome.enabled ? 'Desativar entrada' : 'Ativar entrada')
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId('goodbye_toggle')
          .setLabel(welcome.goodbyeEnabled ? 'Desativar saída' : 'Ativar saída')
          .setStyle(ButtonStyle.Secondary)
      );
    });
}

// ==========================================
// MODAL DE MENSAGEM DE BOAS-VINDAS
// ==========================================

function createWelcomeMessageModal() {
  const modal = new ModalBuilder()
    .setCustomId('welcome_message_modal')
    .setTitle('Mensagem de boas-vindas');

  const input = new TextInputBuilder()
    .setCustomId('welcome_message')
    .setLabel('Mensagem personalizada')
    .setStyle(TextInputStyle.Paragraph)
    .setMaxLength(1500)
    .setRequired(true)
    .setValue(
      'Bem-vindo(a), {user}! Você é o membro número {count}!'
    );

  modal.addComponents(
    new ActionRowBuilder().addComponents(input)
  );

  return modal;
}

// ==========================================
// SALVAR MENSAGEM DE BOAS-VINDAS
// ==========================================

async function handleWelcomeMessageSubmit(interaction) {
  if (!validateConfigPermission(interaction)) {
    return interaction.reply({
      content: 'Você não tem permissão para configurar este servidor.',
      flags: MessageFlags.Ephemeral
    });
  }

  const config = getWelcomeConfig(interaction.guild.id);

  config.message = safeText(
    interaction.fields.getTextInputValue('welcome_message'),
    1500
  );

  saveData();

  return interaction.reply({
    content: 'Mensagem de boas-vindas atualizada.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// SISTEMA DE ANÚNCIOS
// ==========================================

function getAnnouncementConfig(guildId) {
  const config = getGuildConfig(guildId);

  if (!config.announcements) {
    config.announcements = {
      enabled: true,
      channelId: null,
      lastAnnouncement: null
    };
  }

  return config.announcements;
}

// ==========================================
// CRIAR PAINEL DE ANÚNCIO
// ==========================================

function createAnnouncementContainer(title, description, author) {
  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `# ${safeText(title, 150)}`,
          '',
          safeText(description, 3500),
          '',
          `**Publicado por:** ${safeText(author, 100)}`,
          `**Data:** <t:${Math.floor(Date.now() / 1000)}:F>`,
          '',
          '— ZYPhor'
        ].join('\n')
      )
    );
}

// ==========================================
// PUBLICAR ANÚNCIO
// ==========================================

async function publishAnnouncement(interaction, title, description) {
  if (!interaction.guild) {
    return interaction.reply({
      content: 'Este comando só pode ser usado em um servidor.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (!canConfigureGuild(interaction.member, interaction.user.id)) {
    return interaction.reply({
      content: 'Você não tem permissão para publicar anúncios.',
      flags: MessageFlags.Ephemeral
    });
  }

  const config = getAnnouncementConfig(interaction.guild.id);

  if (!config.enabled || !config.channelId) {
    return interaction.reply({
      content: 'Configure e ative o canal de anúncios primeiro.',
      flags: MessageFlags.Ephemeral
    });
  }

  const channel = interaction.guild.channels.cache.get(
    config.channelId
  );

  if (!channel || !channel.isTextBased()) {
    return interaction.reply({
      content: 'O canal de anúncios não está disponível.',
      flags: MessageFlags.Ephemeral
    });
  }

  try {
    const announcement = await channel.send({
      flags: MessageFlags.IsComponentsV2,
      components: [
        createAnnouncementContainer(
          title,
          description,
          interaction.user.tag
        )
      ]
    });

    config.lastAnnouncement = {
      messageId: announcement.id,
      channelId: channel.id,
      authorId: interaction.user.id,
      createdAt: Date.now()
    };

    saveData();

    return interaction.reply({
      content: `Anúncio publicado em ${channel}.`,
      flags: MessageFlags.Ephemeral
    });
  } catch (error) {
    console.error('[ANNOUNCEMENT]', error);

    return interaction.reply({
      content: getErrorMessage('Não foi possível publicar o anúncio.'),
      flags: MessageFlags.Ephemeral
    });
  }
}

// ==========================================
// MODAL DE ANÚNCIO
// ==========================================

function createAnnouncementModal() {
  const modal = new ModalBuilder()
    .setCustomId('announcement_modal')
    .setTitle('Criar anúncio');

  const titleInput = new TextInputBuilder()
    .setCustomId('announcement_title')
    .setLabel('Título')
    .setStyle(TextInputStyle.Short)
    .setMaxLength(150)
    .setRequired(true);

  const descriptionInput = new TextInputBuilder()
    .setCustomId('announcement_description')
    .setLabel('Mensagem')
    .setStyle(TextInputStyle.Paragraph)
    .setMaxLength(3500)
    .setRequired(true);

  modal.addComponents(
    new ActionRowBuilder().addComponents(titleInput),
    new ActionRowBuilder().addComponents(descriptionInput)
  );

  return modal;
}

// ==========================================
// RECEBER ANÚNCIO DO MODAL
// ==========================================

async function handleAnnouncementSubmit(interaction) {
  const title = interaction.fields.getTextInputValue(
    'announcement_title'
  );

  const description = interaction.fields.getTextInputValue(
    'announcement_description'
  );

  return publishAnnouncement(
    interaction,
    title,
    description
  );
}

// ==========================================
// PAINEL DE ANÚNCIOS
// ==========================================

function createAnnouncementPanel(config) {
  const announcement = config.announcements;

  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# ZYPhor • Anúncios',
          '',
          `**Sistema:** ${announcement.enabled ? 'Ativado' : 'Desativado'}`,
          `**Canal:** ${announcement.channelId ? `<#${announcement.channelId}>` : 'Não configurado'}`,
          '',
          'Os anúncios serão enviados no canal selecionado.',
          '',
          'Use o painel de criação para preparar uma nova publicação.'
        ].join('\n')
      )
    )
    .addActionRowComponents(row => {
      row.addComponents(
        new ButtonBuilder()
          .setCustomId('announcement_create')
          .setLabel('Criar anúncio')
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId('announcement_toggle')
          .setLabel(announcement.enabled ? 'Desativar' : 'Ativar')
          .setStyle(ButtonStyle.Secondary)
      );
    });
}

// ==========================================
// FINAL DA PARTE 8
// ==========================================

console.log('[ZYPhor] Boas-vindas e anúncios preparados.');
// ==========================================
// PARTE 9 — FREE FIRE, LIMPEZA E COMPANION
// ==========================================

// ==========================================
// FREE FIRE — CONFIGURAÇÃO
// ==========================================

function getFreeFireConfig(guildId) {
  const config = getGuildConfig(guildId);

  if (!config.freeFire) {
    config.freeFire = {
      enabled: false,
      channelId: null,
      registrationEnabled: true,
      players: {},
      teams: {}
    };
  }

  return config.freeFire;
}

// ==========================================
// FREE FIRE — PERFIL DO JOGADOR
// ==========================================

function getFreeFirePlayer(guildId, userId) {
  const config = getFreeFireConfig(guildId);

  return config.players[userId] || null;
}

function createFreeFireProfile(guildId, userId, nickname, gameId) {
  const config = getFreeFireConfig(guildId);

  config.players[userId] = {
    userId,
    nickname: safeText(nickname, 32),
    gameId: safeText(gameId, 32),
    registeredAt: Date.now(),
    wins: 0,
    matches: 0,
    points: 0
  };

  saveData();

  return config.players[userId];
}

// ==========================================
// FREE FIRE — MODAL DE CADASTRO
// ==========================================

function createFreeFireRegisterModal() {
  const modal = new ModalBuilder()
    .setCustomId('ff_register_modal')
    .setTitle('Cadastro Free Fire');

  const nickname = new TextInputBuilder()
    .setCustomId('ff_nickname')
    .setLabel('Nick no jogo')
    .setStyle(TextInputStyle.Short)
    .setMaxLength(32)
    .setRequired(true);

  const gameId = new TextInputBuilder()
    .setCustomId('ff_game_id')
    .setLabel('ID do jogador')
    .setStyle(TextInputStyle.Short)
    .setMaxLength(32)
    .setRequired(true);

  modal.addComponents(
    new ActionRowBuilder().addComponents(nickname),
    new ActionRowBuilder().addComponents(gameId)
  );

  return modal;
}

// ==========================================
// FREE FIRE — SALVAR CADASTRO
// ==========================================

async function handleFreeFireRegister(interaction) {
  const config = getFreeFireConfig(interaction.guild.id);

  if (!config.enabled || !config.registrationEnabled) {
    return interaction.reply({
      content: 'O cadastro Free Fire está desativado.',
      flags: MessageFlags.Ephemeral
    });
  }

  const nickname = interaction.fields.getTextInputValue(
    'ff_nickname'
  );

  const gameId = interaction.fields.getTextInputValue(
    'ff_game_id'
  );

  if (!/^[a-zA-Z0-9_. -]{2,32}$/.test(nickname)) {
    return interaction.reply({
      content: 'Nick inválido. Use de 2 a 32 caracteres.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (!/^[0-9]{5,20}$/.test(gameId)) {
    return interaction.reply({
      content: 'O ID precisa conter apenas números.',
      flags: MessageFlags.Ephemeral
    });
  }

  const duplicate = Object.values(config.players).find(
    player =>
      player.gameId === gameId &&
      player.userId !== interaction.user.id
  );

  if (duplicate) {
    return interaction.reply({
      content: 'Este ID já está cadastrado por outro membro.',
      flags: MessageFlags.Ephemeral
    });
  }

  createFreeFireProfile(
    interaction.guild.id,
    interaction.user.id,
    nickname,
    gameId
  );

  return interaction.reply({
    content: 'Seu perfil Free Fire foi cadastrado.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// FREE FIRE — PAINEL
// ==========================================

function createFreeFirePanel(guildId) {
  const config = getFreeFireConfig(guildId);
  const playerCount = Object.keys(config.players).length;

  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# ZYPhor • Free Fire',
          '',
          `**Sistema:** ${config.enabled ? 'Ativado' : 'Desativado'}`,
          `**Jogadores cadastrados:** ${playerCount}`,
          '',
          'Cadastre seu perfil para participar das atividades da comunidade.',
          '',
          'O cadastro é opcional e não exige senha ou acesso à sua conta do jogo.'
        ].join('\n')
      )
    )
    .addActionRowComponents(row => {
      row.addComponents(
        new ButtonBuilder()
          .setCustomId('ff_register')
          .setLabel('Cadastrar perfil')
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId('ff_profile')
          .setLabel('Meu perfil')
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId('ff_ranking')
          .setLabel('Ranking')
          .setStyle(ButtonStyle.Secondary)
      );
    });
}

// ==========================================
// FREE FIRE — PERFIL
// ==========================================

async function handleFreeFireProfile(interaction) {
  const player = getFreeFirePlayer(
    interaction.guild.id,
    interaction.user.id
  );

  if (!player) {
    return interaction.reply({
      content: 'Você ainda não cadastrou seu perfil.',
      flags: MessageFlags.Ephemeral
    });
  }

  return interaction.reply({
    flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    components: [
      new ContainerBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            [
              '# Meu perfil Free Fire',
              '',
              `**Nick:** ${player.nickname}`,
              `**ID:** ${player.gameId}`,
              `**Partidas:** ${player.matches}`,
              `**Vitórias:** ${player.wins}`,
              `**Pontos:** ${player.points}`
            ].join('\n')
          )
        )
    ]
  });
}

// ==========================================
// FREE FIRE — RANKING
// ==========================================

async function handleFreeFireRanking(interaction) {
  const config = getFreeFireConfig(interaction.guild.id);

  const ranking = Object.values(config.players)
    .sort((a, b) => b.points - a.points)
    .slice(0, 10);

  const description = ranking.length
    ? ranking.map((player, index) =>
        `**${index + 1}.** ${safeText(player.nickname, 32)} — ${player.points} pontos`
      ).join('\n')
    : 'Ainda não existem jogadores cadastrados.';

  return interaction.reply({
    flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    components: [
      new ContainerBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `# Ranking Free Fire\n\n${description}`
          )
        )
    ]
  });
}

// ==========================================
// LIMPEZA AUTOMÁTICA — CONFIGURAÇÃO
// ==========================================

function getCleanupConfig(guildId) {
  const config = getGuildConfig(guildId);

  if (!config.cleanup) {
    config.cleanup = {
      enabled: false,
      channelId: null,
      delay: 300000,
      deleteBotMessages: false
    };
  }

  return config.cleanup;
}

// ==========================================
// LIMPEZA AUTOMÁTICA — MENSAGENS
// ==========================================

async function handleCleanupMessage(message) {
  if (!message.guild || message.author.bot) return;

  const config = getCleanupConfig(message.guild.id);

  if (!config.enabled || !config.channelId) return;
  if (message.channel.id !== config.channelId) return;

  const delay = Math.min(
    Math.max(Number(config.delay) || 300000, 10000),
    604800000
  );

  const messageId = message.id;

  setTimeout(async () => {
    const channel = message.guild.channels.cache.get(
      message.channel.id
    );

    if (!channel || !channel.isTextBased()) return;

    const oldMessage = await channel.messages.fetch(
      messageId
    ).catch(() => null);

    if (oldMessage) {
      await oldMessage.delete().catch(() => null);
    }
  }, delay);
}

// ==========================================
// LIMPEZA — PAINEL
// ==========================================

function createCleanupPanel(config) {
  const cleanup = config.cleanup;

  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# ZYPhor • Limpeza automática',
          '',
          `**Sistema:** ${cleanup.enabled ? 'Ativado' : 'Desativado'}`,
          `**Canal:** ${cleanup.channelId ? `<#${cleanup.channelId}>` : 'Não configurado'}`,
          `**Intervalo:** ${formatDuration(cleanup.delay)}`,
          '',
          'As mensagens enviadas no canal selecionado serão removidas após o intervalo configurado.'
        ].join('\n')
      )
    );
}

// ==========================================
// COMPANION — SESSÕES
// ==========================================

function getCompanionSession(userId) {
  return activeCompanionSessions.get(userId) || null;
}

function createCompanionSession(userId) {
  const session = {
    userId,
    startedAt: Date.now(),
    messages: 0,
    active: true
  };

  activeCompanionSessions.set(userId, session);

  return session;
}

function endCompanionSession(userId) {
  const session = getCompanionSession(userId);

  if (!session) return false;

  session.active = false;
  activeCompanionSessions.delete(userId);

  return true;
}

// ==========================================
// COMPANION — PAINEL
// ==========================================

function createCompanionPanel(userId) {
  const session = getCompanionSession(userId);

  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# ZYPhor • Companion',
          '',
          'Um espaço de conversa com a inteligência artificial.',
          '',
          `**Sessão:** ${session ? 'Ativa' : 'Inativa'}`,
          `**Mensagens nesta sessão:** ${session?.messages || 0}`,
          '',
          'A conversa utiliza a API Groq configurada no bot.',
          'Não envie senhas, códigos privados ou dados pessoais.'
        ].join('\n')
      )
    )
    .addActionRowComponents(row => {
      row.addComponents(
        new ButtonBuilder()
          .setCustomId('companion_start')
          .setLabel('Iniciar conversa')
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId('companion_end')
          .setLabel('Encerrar conversa')
          .setStyle(ButtonStyle.Secondary)
      );
    });
}

// ==========================================
// COMPANION — INICIAR
// ==========================================

async function handleCompanionStart(interaction) {
  if (!groq) {
    return interaction.reply({
      content: 'A inteligência artificial não está configurada. Verifique a variável GROQ_API_KEY.',
      flags: MessageFlags.Ephemeral
    });
  }

  createCompanionSession(interaction.user.id);

  return interaction.reply({
    flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    components: [
      createCompanionPanel(interaction.user.id)
    ]
  });
}

// ==========================================
// COMPANION — ENCERRAR
// ==========================================

async function handleCompanionEnd(interaction) {
  const ended = endCompanionSession(interaction.user.id);

  return interaction.reply({
    content: ended
      ? 'Sua sessão Companion foi encerrada.'
      : 'Você não possui uma sessão ativa.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// COMPANION — RESPOSTA DA IA
// ==========================================

async function handleCompanionMessage(message) {
  if (!message.guild || message.author.bot) return;

  const session = getCompanionSession(message.author.id);

  if (!session || !session.active) return;

  if (message.content.startsWith(PREFIX)) return;

  session.messages++;

  try {
    const answer = await askGroq(
      `companion_${message.author.id}`,
      message.content,
      message.guild.id
    );

    const container = new ContainerBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          `# ZYPhor • Companion\n\n${safeText(answer, 3800)}`
        )
      );

    await message.reply({
      flags: MessageFlags.IsComponentsV2,
      components: [container],
      allowedMentions: {
        repliedUser: false
      }
    });
  } catch (error) {
    console.error('[COMPANION AI]', error);

    await message.reply({
      content: 'Não consegui responder agora. Tente novamente em alguns instantes.',
      allowedMentions: {
        repliedUser: false
      }
    }).catch(() => null);
  }
}

// ==========================================
// FINAL DA PARTE 9
// ==========================================

console.log('[ZYPhor] Free Fire, limpeza e Companion preparados.');
// ==========================================
// PARTE 10 — SLASH COMMANDS E STATUS
// ==========================================

// ==========================================
// REGISTRO DOS COMANDOS
// ==========================================

const slashCommands = [

  new SlashCommandBuilder()
    .setName('config')
    .setDescription('Abrir configuração do servidor'),

  new SlashCommandBuilder()
    .setName('ia')
    .setDescription('Conversar com a inteligência artificial')
    .addStringOption(option =>
      option
        .setName('mensagem')
        .setDescription('O que você deseja perguntar?')
        .setRequired(true)
        .setMaxLength(2000)
    ),

  new SlashCommandBuilder()
    .setName('avisar')
    .setDescription('Aplicar aviso em um membro')
    .addUserOption(option =>
      option
        .setName('membro')
        .setDescription('Membro que receberá o aviso')
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName('motivo')
        .setDescription('Motivo do aviso')
        .setRequired(false)
        .setMaxLength(500)
    ),

  new SlashCommandBuilder()
    .setName('avisos')
    .setDescription('Consultar avisos de um membro')
    .addUserOption(option =>
      option
        .setName('membro')
        .setDescription('Membro para consultar')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Aplicar timeout em um membro')
    .addUserOption(option =>
      option
        .setName('membro')
        .setDescription('Membro que receberá timeout')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option
        .setName('minutos')
        .setDescription('Duração em minutos')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(40320)
    )
    .addStringOption(option =>
      option
        .setName('motivo')
        .setDescription('Motivo')
        .setRequired(false)
        .setMaxLength(500)
    ),

  new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Expulsar um membro')
    .addUserOption(option =>
      option
        .setName('membro')
        .setDescription('Membro que será expulso')
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName('motivo')
        .setDescription('Motivo')
        .setRequired(false)
        .setMaxLength(500)
    ),

  new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Banir um membro')
    .addUserOption(option =>
      option
        .setName('membro')
        .setDescription('Membro que será banido')
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName('motivo')
        .setDescription('Motivo')
        .setRequired(false)
        .setMaxLength(500)
    ),

  new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Abrir um ticket de suporte'),

  new SlashCommandBuilder()
    .setName('instagram')
    .setDescription('Abrir seu painel de publicações'),

  new SlashCommandBuilder()
    .setName('freefire')
    .setDescription('Abrir o painel Free Fire'),

  new SlashCommandBuilder()
    .setName('companion')
    .setDescription('Abrir o Companion'),

  new SlashCommandBuilder()
    .setName('anuncio')
    .setDescription('Criar um anúncio')
    .addStringOption(option =>
      option
        .setName('titulo')
        .setDescription('Título do anúncio')
        .setRequired(true)
        .setMaxLength(150)
    )
    .addStringOption(option =>
      option
        .setName('mensagem')
        .setDescription('Texto do anúncio')
        .setRequired(true)
        .setMaxLength(3500)
    ),

  new SlashCommandBuilder()
    .setName('moderacao')
    .setDescription('Abrir o painel de moderação'),

  new SlashCommandBuilder()
    .setName('status')
    .setDescription('Gerenciar o status do ZYPhor')
];

// ==========================================
// PUBLICAR COMANDOS
// ==========================================

async function registerSlashCommands() {
  if (!client.application) return;

  try {
    await client.application.commands.set(
      slashCommands.map(command => command.toJSON())
    );

    console.log(
      `[ZYPhor] ${slashCommands.length} comandos registrados.`
    );
  } catch (error) {
    console.error('[SLASH REGISTER]', error);
  }
}

// ==========================================
// STATUS AUTOMÁTICO
// ==========================================

let statusInterval = null;
let statusIndex = 0;

const DEFAULT_STATUS_LIST = [
  '/config • ZYPhor',
  'Central de Atendimento',
  'Proteção de Servidores',
  'Sistemas Inteligentes',
  'ZYPhor • Comunidade',
  'ZYPhor • Tecnologia'
];

function getStatusList() {
  const custom = data.status?.activities;

  if (Array.isArray(custom) && custom.length) {
    return custom;
  }

  return DEFAULT_STATUS_LIST;
}

async function applyBotStatus() {
  if (!client.user) return;

  const activities = getStatusList();

  if (!activities.length) return;

  const current = activities[
    statusIndex % activities.length
  ];

  try {
    client.user.setPresence({
      activities: [
        {
          name: current,
          type: ActivityType.Streaming,
          url: 'https://www.twitch.tv/discord'
        }
      ],
      status: 'online'
    });

    statusIndex++;
  } catch (error) {
    console.error('[STATUS]', error);
  }
}

function startAutomaticStatus() {
  if (statusInterval) {
    clearInterval(statusInterval);
  }

  statusIndex = 0;

  applyBotStatus();

  statusInterval = setInterval(
    applyBotStatus,
    data.status?.interval || 15000
  );
}

// ==========================================
// PAINEL DE STATUS DO DONO
// ==========================================

function createOwnerStatusPanel() {
  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          '# ZYPhor • Status global',
          '',
          '**Modo:** Streaming',
          '**Cor:** Roxo',
          '**Rotação:** Automática',
          '',
          'Somente o proprietário principal pode alterar o status global.',
          '',
          '**Atividades atuais:**',
          getStatusList().map((item, index) =>
            `${index + 1}. ${safeText(item, 100)}`
          ).join('\n')
        ].join('\n')
      )
    )
    .addActionRowComponents(row => {
      row.addComponents(
        new ButtonBuilder()
          .setCustomId('owner_status_add')
          .setLabel('Adicionar atividade')
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId('owner_status_reset')
          .setLabel('Restaurar padrão')
          .setStyle(ButtonStyle.Secondary)
      );
    });
}

// ==========================================
// MODAL PARA NOVO STATUS
// ==========================================

function createStatusModal() {
  const modal = new ModalBuilder()
    .setCustomId('owner_status_modal')
    .setTitle('Adicionar atividade');

  const input = new TextInputBuilder()
    .setCustomId('status_text')
    .setLabel('Texto da atividade')
    .setStyle(TextInputStyle.Short)
    .setMaxLength(100)
    .setRequired(true);

  modal.addComponents(
    new ActionRowBuilder().addComponents(input)
  );

  return modal;
}

// ==========================================
// SALVAR NOVO STATUS
// ==========================================

async function handleStatusSubmit(interaction) {
  if (!isMainOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Somente o proprietário principal pode alterar o status.',
      flags: MessageFlags.Ephemeral
    });
  }

  const activity = safeText(
    interaction.fields.getTextInputValue('status_text'),
    100
  );

  if (!activity) {
    return interaction.reply({
      content: 'Digite um texto válido.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (!Array.isArray(data.status.activities)) {
    data.status.activities = [...DEFAULT_STATUS_LIST];
  }

  data.status.activities.push(activity);

  saveData();
  startAutomaticStatus();

  return interaction.reply({
    content: 'Atividade adicionada ao rodízio de status.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// RESTAURAR STATUS PADRÃO
// ==========================================

async function handleStatusReset(interaction) {
  if (!isMainOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Somente o proprietário principal pode alterar o status.',
      flags: MessageFlags.Ephemeral
    });
  }

  data.status.activities = [...DEFAULT_STATUS_LIST];

  saveData();
  startAutomaticStatus();

  return interaction.reply({
    content: 'Status padrão restaurado.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// COMANDO /STATUS
// ==========================================

async function handleStatusCommand(interaction) {
  if (!isMainOwner(interaction.user.id)) {
    return interaction.reply({
      content: 'Este painel é exclusivo do proprietário principal.',
      flags: MessageFlags.Ephemeral
    });
  }

  return interaction.reply({
    flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    components: [createOwnerStatusPanel()]
  });
}

// ==========================================
// COMANDO /AVISOS
// ==========================================

async function handleWarningsCommand(interaction) {
  if (!canModerate(interaction.member, interaction.user.id)) {
    return interaction.reply({
      content: 'Você não tem permissão para consultar avisos.',
      flags: MessageFlags.Ephemeral
    });
  }

  const target = interaction.options.getUser('membro');

  const warnings = getMemberWarnings(
    interaction.guild.id,
    target.id
  );

  const description = warnings.length
    ? warnings.map((warning, index) =>
        `**${index + 1}.** ${safeText(warning.reason, 300)}\nModerador: <@${warning.moderatorId}>`
      ).join('\n\n')
    : 'Este membro não possui avisos.';

  return interaction.reply({
    flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    components: [
      new ContainerBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `# Avisos de ${safeText(target.tag, 80)}\n\n${description}`
          )
        )
    ]
  });
}

// ==========================================
// FINAL DA PARTE 10
// ==========================================

console.log('[ZYPhor] Comandos e status preparados.');
// ==========================================
// PARTE 11 — INTEGRAÇÃO PRINCIPAL
// ==========================================

// ==========================================
// RESPOSTA SEGURA PARA INTERAÇÕES
// ==========================================

async function safeInteractionError(interaction, error) {
  console.error('[INTERACTION ERROR]', error);

  const message = getErrorMessage(
    'Ocorreu um erro ao executar esta ação.'
  );

  try {
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({
        content: message,
        flags: MessageFlags.Ephemeral
      });
    } else {
      await interaction.reply({
        content: message,
        flags: MessageFlags.Ephemeral
      });
    }
  } catch (replyError) {
    console.error('[INTERACTION ERROR REPLY]', replyError);
  }
}

// ==========================================
// COMANDOS DE IA
// ==========================================

async function handleSlashAI(interaction) {
  const question = interaction.options.getString('mensagem');

  if (!groq) {
    return interaction.reply({
      content: 'A IA não está configurada. Verifique GROQ_API_KEY na hospedagem.',
      flags: MessageFlags.Ephemeral
    });
  }

  await interaction.deferReply();

  try {
    const answer = await askGroq(
      interaction.user.id,
      question,
      interaction.guildId || 'dm'
    );

    await interaction.editReply({
      flags: MessageFlags.IsComponentsV2,
      components: [createAIContainer(answer)]
    });
  } catch (error) {
    console.error('[SLASH AI]', error);

    await interaction.editReply({
      content: 'Não consegui responder agora. Tente novamente.'
    });
  }
}

// ==========================================
// COMANDO /INSTAGRAM
// ==========================================

async function handleInstagramCommand(interaction) {
  const config = getGuildConfig(interaction.guild.id);

  return interaction.reply({
    flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    components: [
      createInstagramProfilePanel(
        interaction.user.id,
        interaction.guild.id
      )
    ]
  });
}

// ==========================================
// COMANDO /FREEFIRE
// ==========================================

async function handleFreeFireCommand(interaction) {
  const config = getFreeFireConfig(interaction.guild.id);

  if (!config.enabled) {
    return interaction.reply({
      content: 'O sistema Free Fire está desativado neste servidor.',
      flags: MessageFlags.Ephemeral
    });
  }

  return interaction.reply({
    flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    components: [createFreeFirePanel(interaction.guild.id)]
  });
}

// ==========================================
// COMANDO /COMPANION
// ==========================================

async function handleCompanionCommand(interaction) {
  return interaction.reply({
    flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    components: [createCompanionPanel(interaction.user.id)]
  });
}

// ==========================================
// COMANDO /MODERACAO
// ==========================================

async function handleModerationCommand(interaction) {
  if (!canModerate(interaction.member, interaction.user.id)) {
    return interaction.reply({
      content: 'Você não tem permissão para abrir o painel.',
      flags: MessageFlags.Ephemeral
    });
  }

  return interaction.reply({
    flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    components: [createModerationPanel(interaction.guild)]
  });
}

// ==========================================
// ROTEADOR DE SLASH COMMANDS
// ==========================================

async function handleSlashCommand(interaction) {
  if (!interaction.isChatInputCommand()) return;

  const command = interaction.commandName;

  switch (command) {
    case 'config':
      return openGuildConfig(interaction);

    case 'ia':
      return handleSlashAI(interaction);

    case 'avisar': {
      const targetUser = interaction.options.getUser('membro');
      const target = await interaction.guild.members.fetch(
        targetUser.id
      ).catch(() => null);

      if (!target) {
        return interaction.reply({
          content: 'Membro não encontrado.',
          flags: MessageFlags.Ephemeral
        });
      }

      return warnMember(
        interaction,
        target,
        interaction.options.getString('motivo')
      );
    }

    case 'avisos':
      return handleWarningsCommand(interaction);

    case 'timeout': {
      const targetUser = interaction.options.getUser('membro');
      const target = await interaction.guild.members.fetch(
        targetUser.id
      ).catch(() => null);

      if (!target) {
        return interaction.reply({
          content: 'Membro não encontrado.',
          flags: MessageFlags.Ephemeral
        });
      }

      const minutes = interaction.options.getInteger('minutos');

      return moderateMember(
        interaction,
        target,
        minutes * 60000,
        interaction.options.getString('motivo')
      );
    }

    case 'kick': {
      const targetUser = interaction.options.getUser('membro');
      const target = await interaction.guild.members.fetch(
        targetUser.id
      ).catch(() => null);

      if (!target) {
        return interaction.reply({
          content: 'Membro não encontrado.',
          flags: MessageFlags.Ephemeral
        });
      }

      return kickMember(
        interaction,
        target,
        interaction.options.getString('motivo')
      );
    }

    case 'ban': {
      const targetUser = interaction.options.getUser('membro');
      const target = await interaction.guild.members.fetch(
        targetUser.id
      ).catch(() => null);

      if (!target) {
        return interaction.reply({
          content: 'Membro não encontrado.',
          flags: MessageFlags.Ephemeral
        });
      }

      return banMember(
        interaction,
        target,
        interaction.options.getString('motivo')
      );
    }

    case 'ticket':
      return createTicket(interaction);

    case 'instagram':
      return handleInstagramCommand(interaction);

    case 'freefire':
      return handleFreeFireCommand(interaction);

    case 'companion':
      return handleCompanionCommand(interaction);

    case 'anuncio':
      return publishAnnouncement(
        interaction,
        interaction.options.getString('titulo'),
        interaction.options.getString('mensagem')
      );

    case 'moderacao':
      return handleModerationCommand(interaction);

    case 'status':
      return handleStatusCommand(interaction);

    default:
      return interaction.reply({
        content: 'Comando não reconhecido.',
        flags: MessageFlags.Ephemeral
      });
  }
}

// ==========================================
// ROTEADOR DE BOTÕES
// ==========================================

async function handleButtonInteraction(interaction) {
  const customId = interaction.customId;

  // TICKETS
  if (customId === 'ticket_open') {
    return createTicket(interaction);
  }

  if (customId.startsWith('ticket_attend:')) {
    return handleTicketAttend(
      interaction,
      customId.split(':')[1]
    );
  }

  if (customId.startsWith('ticket_close:')) {
    return handleTicketClose(
      interaction,
      customId.split(':')[1]
    );
  }

  if (customId.startsWith('ticket_ai:')) {
    return handleTicketAI(interaction);
  }

  // INSTAGRAM
  if (customId.startsWith('insta_like:')) {
    return handleInstagramLike(
      interaction,
      customId.split(':')[1]
    );
  }

  if (customId.startsWith('insta_comments:')) {
    return handleInstagramComments(
      interaction,
      customId.split(':')[1]
    );
  }

  if (customId.startsWith('insta_likers:')) {
    return handleInstagramLikers(
      interaction,
      customId.split(':')[1]
    );
  }

  if (customId.startsWith('insta_share:')) {
    return handleInstagramShare(
      interaction,
      customId.split(':')[1]
    );
  }

  if (customId.startsWith('insta_delete:')) {
    return handleInstagramDelete(
      interaction,
      customId.split(':')[1]
    );
  }

  // FREE FIRE
  if (customId === 'ff_register') {
    return interaction.showModal(
      createFreeFireRegisterModal()
    );
  }

  if (customId === 'ff_profile') {
    return handleFreeFireProfile(interaction);
  }

  if (customId === 'ff_ranking') {
    return handleFreeFireRanking(interaction);
  }

  // COMPANION
  if (customId === 'companion_start') {
    return handleCompanionStart(interaction);
  }

  if (customId === 'companion_end') {
    return handleCompanionEnd(interaction);
  }

  // BOAS-VINDAS
  if (customId === 'welcome_toggle') {
    if (!validateConfigPermission(interaction)) {
      return interaction.reply({
        content: 'Você não tem permissão.',
        flags: MessageFlags.Ephemeral
      });
    }

    const config = getWelcomeConfig(interaction.guild.id);
    config.enabled = !config.enabled;
    saveData();

    return interaction.update({
      flags: MessageFlags.IsComponentsV2,
      components: [createWelcomePanel(getGuildConfig(interaction.guild.id))]
    });
  }

  if (customId === 'goodbye_toggle') {
    if (!validateConfigPermission(interaction)) {
      return interaction.reply({
        content: 'Você não tem permissão.',
        flags: MessageFlags.Ephemeral
      });
    }

    const config = getWelcomeConfig(interaction.guild.id);
    config.goodbyeEnabled = !config.goodbyeEnabled;
    saveData();

    return interaction.update({
      flags: MessageFlags.IsComponentsV2,
      components: [createWelcomePanel(getGuildConfig(interaction.guild.id))]
    });
  }

  // ANÚNCIOS
  if (customId === 'announcement_create') {
    if (!validateConfigPermission(interaction)) {
      return interaction.reply({
        content: 'Você não tem permissão.',
        flags: MessageFlags.Ephemeral
      });
    }

    return interaction.showModal(createAnnouncementModal());
  }

  if (customId === 'announcement_toggle') {
    if (!validateConfigPermission(interaction)) {
      return interaction.reply({
        content: 'Você não tem permissão.',
        flags: MessageFlags.Ephemeral
      });
    }

    const config = getAnnouncementConfig(interaction.guild.id);
    config.enabled = !config.enabled;
    saveData();

    return interaction.update({
      flags: MessageFlags.IsComponentsV2,
      components: [createAnnouncementPanel(getGuildConfig(interaction.guild.id))]
    });
  }

  // STATUS DO PROPRIETÁRIO
  if (customId === 'owner_status_add') {
    if (!isMainOwner(interaction.user.id)) {
      return interaction.reply({
        content: 'Acesso exclusivo do proprietário principal.',
        flags: MessageFlags.Ephemeral
      });
    }

    return interaction.showModal(createStatusModal());
  }

  if (customId === 'owner_status_reset') {
    return handleStatusReset(interaction);
  }

  // CONFIGURAÇÃO DE SEGURANÇA
  if (customId.startsWith('security_toggle:')) {
    return handleSecurityConfig(
      interaction,
      customId.split(':')[1]
    );
  }

  // CONFIGURAÇÃO DE TICKETS
  if (customId.startsWith('ticket_config:')) {
    return handleTicketConfigOption(
      interaction,
      customId.split(':')[1]
    );
  }

  // CONFIGURAÇÃO GERAL
  if (customId.startsWith('config_category:')) {
    return handleConfigCategory(
      interaction,
      customId.split(':')[1]
    );
  }
}

// ==========================================
// ROTEADOR DE SELECT MENUS
// ==========================================

async function handleSelectMenuInteraction(interaction) {
  const customId = interaction.customId;

  if (customId === 'config_channels_select') {
    return handleConfigChannelSelection(interaction);
  }

  if (customId === 'config_roles_select') {
    return handleConfigAdminRole(interaction);
  }

  if (customId.startsWith('ticket_channel:')) {
    return handleTicketChannelSelection(
      interaction,
      customId.split(':')[1]
    );
  }

  if (customId.startsWith('ticket_config_select:')) {
    return handleTicketConfigOption(
      interaction,
      interaction.values[0]
    );
  }
}

// ==========================================
// ROTEADOR DE MODAIS
// ==========================================

async function handleModalInteraction(interaction) {
  const customId = interaction.customId;

  if (customId === 'ff_register_modal') {
    return handleFreeFireRegister(interaction);
  }

  if (customId.startsWith('insta_comment_modal:')) {
    return handleInstagramCommentSubmit(
      interaction,
      customId.split(':')[1]
    );
  }

  if (customId === 'welcome_message_modal') {
    return handleWelcomeMessageSubmit(interaction);
  }

  if (customId === 'announcement_modal') {
    return handleAnnouncementSubmit(interaction);
  }

  if (customId === 'owner_status_modal') {
    return handleStatusSubmit(interaction);
  }
}

// ==========================================
// EVENTO DE INTERAÇÕES
// ==========================================

client.on('interactionCreate', async interaction => {
  try {
    if (interaction.isChatInputCommand()) {
      return await handleSlashCommand(interaction);
    }

    if (interaction.isButton()) {
      return await handleButtonInteraction(interaction);
    }

    if (interaction.isStringSelectMenu()) {
      return await handleSelectMenuInteraction(interaction);
    }

    if (
      interaction.isChannelSelectMenu() ||
      interaction.isRoleSelectMenu()
    ) {
      return await handleSelectMenuInteraction(interaction);
    }

    if (interaction.isModalSubmit()) {
      return await handleModalInteraction(interaction);
    }
  } catch (error) {
    await safeInteractionError(interaction, error);
  }
});

// ==========================================
// EVENTOS DE MEMBROS
// ==========================================

client.on('guildMemberAdd', async member => {
  try {
    await handleMemberJoin(member);
    await handleRaidDetection(member);
  } catch (error) {
    console.error('[MEMBER JOIN]', error);
  }
});

client.on('guildMemberRemove', async member => {
  try {
    await handleMemberLeave(member);
  } catch (error) {
    console.error('[MEMBER LEAVE]', error);
  }
});

// ==========================================
// EVENTO DE MENSAGENS
// ==========================================

client.on('messageCreate', async message => {
  try {
    if (message.author.bot) return;

    if (!message.guild) {
      await handleAIPrivateMessage(message);
      return;
    }

    await handleSecurityMessage(message);

    // Se a mensagem foi removida pela proteção, parar.
    if (!message.guild.channels.cache.has(message.channel.id)) return;

    await handleTicketAIMessage(message);
    await handleCompanionMessage(message);
    await createInstagramPost(message);
    await handleCleanupMessage(message);

    if (!message.content.startsWith(PREFIX)) return;

    const args = message.content
      .slice(PREFIX.length)
      .trim()
      .split(/\s+/);

    const command = args.shift()?.toLowerCase();

    if (command === 'ban') {
      return handlePrefixBan(message, args);
    }

    if (command === 'ia') {
      return handleAICommand(
        message,
        args.join(' ')
      );
    }
  } catch (error) {
    console.error('[MESSAGE CREATE]', error);
  }
});

// ==========================================
// EVENTO READY
// ==========================================

client.once('ready', async () => {
  console.log('================================');
  console.log(`${BOT_NAME} ${VERSION}`);
  console.log(`Conectado como ${client.user.tag}`);
  console.log(`Servidores: ${client.guilds.cache.size}`);
  console.log('================================');

  await registerSlashCommands();

  startAutomaticStatus();
});

// ==========================================
// FINAL DA PARTE 11
// ==========================================

console.log('[ZYPhor] Integração principal preparada.');
// ==========================================
// PARTE 12 — FINALIZAÇÃO E INICIALIZAÇÃO
// ==========================================

// ==========================================
// COMPLETAR CONFIGURAÇÕES DOS SERVIDORES
// ==========================================

function ensureGuildStructure(guildId) {
  const config = getGuildConfig(guildId);

  if (!config.permissions) {
    config.permissions = {
      adminRoleId: null,
      moderatorRoleId: null,
      supportRoleId: null
    };
  }

  if (!config.channels) {
    config.channels = {
      logs: null,
      welcome: null,
      announcements: null,
      instagram: null
    };
  }

  if (!config.tickets) {
    config.tickets = {
      enabled: false,
      categoryId: null,
      panelChannelId: null,
      logChannelId: null,
      supportRoleId: null,
      oneTicketPerUser: true,
      oneStaffPerTicket: true,
      attendRequiresSupportRole: true,
      closeRequiresSupportRole: true,
      hideAttendButtonAfterClaim: true,
      feedbackEnabled: true,
      aiEnabled: true,
      aiOnlyWhenRequested: true,
      buttons: []
    };
  }

  if (!config.security) {
    config.security = {
      enabled: false,
      logChannelId: null,
      antiSpam: true,
      antiFlood: true,
      antiInvite: false,
      antiLinks: false,
      antiRaid: false,
      antiBadWords: false,
      antiMassMention: true,
      honeypot: {
        enabled: false,
        channelId: null
      },
      timeoutDuration: 604800000
    };
  }

  if (!config.welcome) {
    config.welcome = {
      enabled: false,
      channelId: null,
      message: 'Bem-vindo(a), {user}!',
      goodbyeEnabled: false,
      goodbyeChannelId: null,
      goodbyeMessage: '{username} saiu do servidor.',
      autoRoleId: null
    };
  }

  if (!config.announcements) {
    config.announcements = {
      enabled: true,
      channelId: null,
      lastAnnouncement: null
    };
  }

  if (!config.instagram) {
    config.instagram = {
      enabled: false,
      uploadChannelId: null,
      feedChannelId: null
    };
  }

  if (!config.freeFire) {
    config.freeFire = {
      enabled: false,
      channelId: null,
      registrationEnabled: true,
      players: {},
      teams: {}
    };
  }

  if (!config.cleanup) {
    config.cleanup = {
      enabled: false,
      channelId: null,
      delay: 300000,
      deleteBotMessages: false
    };
  }

  return config;
}

// ==========================================
// COMPLETAR DADOS GERAIS
// ==========================================

function ensureDataStructure() {
  if (!data.servers) data.servers = {};
  if (!data.warnings) data.warnings = {};
  if (!data.instagram) data.instagram = {};
  if (!data.aiHistory) data.aiHistory = {};
  if (!data.stats) data.stats = {};
  if (!data.status) data.status = {};

  if (!Array.isArray(data.status.activities)) {
    data.status.activities = [...DEFAULT_STATUS_LIST];
  }

  if (!data.status.interval) {
    data.status.interval = 15000;
  }

  // Somente o proprietário principal possui poderes globais.
  data.owners = [MAIN_OWNER_ID];

  for (const guildId of Object.keys(data.servers)) {
    ensureGuildStructure(guildId);
  }

  saveData();
}

// ==========================================
// CONFIGURAÇÃO — ROTEAMENTO DE CATEGORIAS
// ==========================================

async function handleConfigCategory(interaction, category) {
  if (!validateConfigPermission(interaction)) {
    return interaction.reply({
      content: 'Você não tem permissão para configurar este servidor.',
      flags: MessageFlags.Ephemeral
    });
  }

  const config = ensureGuildStructure(interaction.guild.id);

  const panels = {
    tickets: () => createTicketConfigPanel(config),
    security: () => createSecurityPanel(config),
    welcome: () => createWelcomePanel(config),
    announcements: () => createAnnouncementPanel(config),
    instagram: () => createInstagramConfigPanel(config),
    cleanup: () => createCleanupPanel(config),
    freefire: () => createFreeFirePanel(interaction.guild.id)
  };

  if (category === 'channels') {
    return interaction.update({
      flags: MessageFlags.IsComponentsV2,
      components: [createChannelConfigPanel()]
    });
  }

  if (category === 'roles') {
    return interaction.update({
      flags: MessageFlags.IsComponentsV2,
      components: [createRoleConfigPanel()]
    });
  }

  if (panels[category]) {
    return interaction.update({
      flags: MessageFlags.IsComponentsV2,
      components: [panels[category]()]
    });
  }

  return interaction.reply({
    content: 'Categoria de configuração não encontrada.',
    flags: MessageFlags.Ephemeral
  });
}

// ==========================================
// VALIDAÇÃO DE VARIÁVEIS DA HOSPEDAGEM
// ==========================================

function validateEnvironment() {
  const missing = [];

  if (!DISCORD_TOKEN) {
    missing.push('DISCORD_TOKEN');
  }

  if (!GROQ_API_KEY) {
    console.warn(
      '[ZYPhor] GROQ_API_KEY não configurada. A IA ficará indisponível.'
    );
  }

  if (missing.length) {
    console.error(
      `[ZYPhor] Variáveis obrigatórias ausentes: ${missing.join(', ')}`
    );

    return false;
  }

  return true;
}

// ==========================================
// VERIFICAR PERMISSÕES DO BOT
// ==========================================

async function checkBotPermissions() {
  for (const guild of client.guilds.cache.values()) {
    const botMember = guild.members.me;

    if (!botMember) continue;

    const required = [
      PermissionFlagsBits.ViewChannel,
      PermissionFlagsBits.SendMessages,
      PermissionFlagsBits.ReadMessageHistory,
      PermissionFlagsBits.ManageChannels,
      PermissionFlagsBits.ManageMessages,
      PermissionFlagsBits.ModerateMembers,
      PermissionFlagsBits.KickMembers,
      PermissionFlagsBits.BanMembers
    ];

    const missing = required.filter(
      permission => !botMember.permissions.has(permission)
    );

    if (missing.length) {
      console.warn(
        `[PERMISSIONS] ${guild.name}: algumas permissões estão ausentes.`
      );
    }
  }
}

// ==========================================
// ATUALIZAR DADOS DOS SERVIDORES
// ==========================================

async function synchronizeGuilds() {
  for (const guild of client.guilds.cache.values()) {
    try {
      ensureGuildStructure(guild.id);
    } catch (error) {
      console.error(
        `[GUILD SYNC] Erro em ${guild.name}:`,
        error
      );
    }
  }

  saveData();
}

// ==========================================
// TRATAMENTO DE ERROS DO PROCESSO
// ==========================================

process.on('unhandledRejection', error => {
  console.error('[UNHANDLED REJECTION]', error);
});

process.on('uncaughtException', error => {
  console.error('[UNCAUGHT EXCEPTION]', error);
});

process.on('warning', warning => {
  console.warn('[NODE WARNING]', warning);
});

// ==========================================
// INICIALIZAÇÃO DO BOT
// ==========================================

async function startZYPhor() {
  if (!validateEnvironment()) {
    process.exitCode = 1;
    return;
  }

  try {
    ensureDataStructure();

    console.log('[ZYPhor] Iniciando conexão com Discord...');

    await client.login(DISCORD_TOKEN);
  } catch (error) {
    console.error('[ZYPhor START ERROR]', error);
    process.exitCode = 1;
  }
}

// ==========================================
// EVENTO READY COMPLEMENTAR
// ==========================================

client.on('ready', async () => {
  try {
    await synchronizeGuilds();
    await checkBotPermissions();

    console.log('[ZYPhor] Inicialização concluída.');
    console.log(`[ZYPhor] Versão: ${VERSION}`);
    console.log(`[ZYPhor] Proprietário principal: ${MAIN_OWNER_ID}`);
    console.log(`[ZYPhor] Servidores: ${client.guilds.cache.size}`);
  } catch (error) {
    console.error('[ZYPhor READY ERROR]', error);
  }
});

// ==========================================
// INICIAR
// ==========================================

startZYPhor();

// ==========================================
// FIM DO INDEX.JS — ZYPhor 4.0.0
// ==========================================
