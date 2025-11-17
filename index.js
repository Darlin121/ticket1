import "dotenv/config";
import {
  Client,
  GatewayIntentBits,
  Partials,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  PermissionsBitField,
  ChannelType,
  Events,
} from "discord.js";

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;
const STAFF_ROLE_ID = process.env.STAFF_ROLE_ID;
const TICKET_CATEGORY_ID = process.env.TICKET_CATEGORY_ID || null;

// ========= CONFIG FÁCIL (CAMBIA ESTO A TU GUSTO) =========

const PANEL_TITULO = "¿En qué podemos ayudarte hoy?";
const PANEL_DESCRIPCION =
  "📘 **Soportes / Ayuda**\n" +
  "• Reportes hacia un usuario\n" +
  "• Dudas generales del servidor\n" +
  "• Preguntas comunes\n\n" +

  "📧 **Donaciones**\n" +
  "• Solicitudes de contenido custom\n" +
  "• Inquietudes sobre donaciones\n" +
  "• Gestión de beneficios o artículos\n\n" +

  "🛑 **Bugs / Reclamos**\n" +
  "• Reporte de bugs dentro del servidor\n" +
  "• Reclamos de artículos o compras\n" +
  "• Problemas técnicos en general\n\n" +

  "⛔ **Apelaciones**\n" +
  "• Apelaciones de baneos\n" +
  "• Solicitudes de revisión de casos\n" +
  "• Reportes revisados por moderación\n\n" +

  "🎬 **Streamer**\n" +
  "• Solicitud de rol para creadores de contenido\n" +
  "• Requisitos para streamer\n" +
  "• Apoyo para transmisiones\n\n" +

  "⛩️ **Organizaciones**\n" +
  "• Postulaciones para organizaciones delictivas\n" +
  "• Solicitudes de registro\n" +
  "• Evaluación de grupos\n\n" +

  "🚨 **Reporte a Staff**\n" +
  "• Reporte de abuso de poder\n" +
  "• Mal manejo de un miembro del staff\n" +
  "• Situaciones delicadas internas\n\n" +

  "⭐ **Tu satisfacción es nuestra prioridad. Estamos para ayudarte.**";

const PANEL_IMAGEN_URL =
  "https://images-ext-1.discordapp.net/external/06zHL35KEfTwuUxzKOBh24TbQ-SaeuGCDu16pPF3KRs/%3Fwidth%3D1216%26height%3D684/https/images-ext-1.discordapp.net/external/LMzT_9oIbepQKJCBvRCi1ViGsoa4hFDmkF02VgbAv_c/https/cdn.nekotina.com/guilds/1439131490947563683/173ef23a-7b87-44ca-ae0c-487799908d21.gif"; // PON AQUÍ TU IMAGEN

// Opciones del menú desplegable
const TICKET_OPTIONS = [
  {
    id: "soporte_general",
    label: "Soportes / Ayuda",
    description: "Cualquier reporte hacia un usuario o duda general",
    emoji: "📘",
  },
  {
    id: "donaciones",
    label: "Donaciones",
    description: "Para agregar algo custom o presentar alguna inquietud",
    emoji: "📧",
  },
  {
    id: "bugs_reclamos",
    label: "Bugs / Reclamos",
    description: "Reporta errores o reclama artículos",
    emoji: "🛑",
  },
  {
    id: "apelaciones",
    label: "Apelaciones",
    description: "Apelaciones de baneos o reportes",
    emoji: "⛔",
  },
  {
    id: "streamer",
    label: "Streamer",
    description: "Solicita tu rol si eres creador de contenido",
    emoji: "🎬",
  },
  {
    id: "organizaciones",
    label: "Organizaciones",
    description: "Postulación para organizaciones delictivas",
    emoji: "⛩️",
  },
  {
    id: "reporte_staff",
    label: "Reporte a Staff",
    description: "Reporta abuso o mal manejo de un miembro del staff",
    emoji: "🚨",
  },
];

// ========= CLIENTE =========

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
  ],
  partials: [Partials.GuildMember],
});

// ========= COMANDOS =========

const commands = [
  new SlashCommandBuilder()
    .setName("ticket-setup")
    .setDescription("Enviar el panel de tickets."),
].map((c) => c.toJSON());

const rest = new REST({ version: "10" }).setToken(TOKEN);

async function registerCommands() {
  try {
    console.log("🟡 Registrando comandos...");
    await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
      { body: commands }
    );
    console.log("🟢 Comandos registrados.");
  } catch (err) {
    console.error("🔴 Error registrando comandos:", err);
  }
}

// ========= EVENTOS =========

client.once(Events.ClientReady, (c) => {
  console.log(`✅ Bot conectado como ${c.user.tag}`);
  registerCommands();
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    // ===== Slash command =====
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName === "ticket-setup") {
        // solo admin
        if (
          !interaction.member.permissions.has(
            PermissionsBitField.Flags.Administrator
          )
        ) {
          return interaction.reply({
            content: "❌ No tienes permiso para usar este comando.",
            ephemeral: true,
          });
        }

        const embed = new EmbedBuilder()
          .setTitle(PANEL_TITULO)
          .setDescription(PANEL_DESCRIPCION)
          .setColor(0x00ff4c) // verde tipo neón, cámbialo si quieres
          .setImage(PANEL_IMAGEN_URL);

        const selectMenu = new StringSelectMenuBuilder()
          .setCustomId("ticket_menu")
          .setPlaceholder("Selecciona el tipo de ayuda que necesitas")
          .addOptions(
            TICKET_OPTIONS.map((opt) =>
              new StringSelectMenuOptionBuilder()
                .setLabel(opt.label)
                .setDescription(opt.description)
                .setValue(opt.id)
                .setEmoji(opt.emoji)
            )
          );

        const rowMenu = new ActionRowBuilder().addComponents(selectMenu);

        return interaction.reply({
          embeds: [embed],
          components: [rowMenu],
        });
      }
    }

    // ===== Menú desplegable =====
    if (interaction.isStringSelectMenu()) {
      if (interaction.customId === "ticket_menu") {
        const tipoId = interaction.values[0];
        const opcion = TICKET_OPTIONS.find((o) => o.id === tipoId);
        if (!opcion) {
          return interaction.reply({
            content: "❌ Opción de ticket no válida.",
            ephemeral: true,
          });
        }

        const guild = interaction.guild;
        const user = interaction.user;

        // ¿ya tiene ticket?
        const yaTiene = guild.channels.cache.find(
          (ch) => ch.topic && ch.topic.startsWith(`Ticket de ${user.id}`)
        );
        if (yaTiene) {
          return interaction.reply({
            content: `❌ Ya tienes un ticket abierto: ${yaTiene}`,
            ephemeral: true,
          });
        }

        // permisos
        const overwrites = [
          {
            id: guild.id,
            deny: [PermissionsBitField.Flags.ViewChannel],
          },
          {
            id: user.id,
            allow: [
              PermissionsBitField.Flags.ViewChannel,
              PermissionsBitField.Flags.SendMessages,
              PermissionsBitField.Flags.ReadMessageHistory,
              PermissionsBitField.Flags.AttachFiles,
            ],
          },
        ];

        if (STAFF_ROLE_ID) {
          overwrites.push({
            id: STAFF_ROLE_ID,
            allow: [
              PermissionsBitField.Flags.ViewChannel,
              PermissionsBitField.Flags.SendMessages,
              PermissionsBitField.Flags.ReadMessageHistory,
              PermissionsBitField.Flags.ManageMessages,
            ],
          });
        }

        // nombre de canal según tipo
        const baseName = opcion.id; // compra / soporte / personalizado
        const canal = await guild.channels.create({
          name: `ticket-${baseName}-${user.username}`
            .toLowerCase()
            .replace(/[^a-z0-9\-]/g, ""),
          type: ChannelType.GuildText,
          parent: TICKET_CATEGORY_ID || undefined,
          topic: `Ticket de ${user.id} | tipo:${opcion.id}`,
          permissionOverwrites: overwrites,
        });

        const embedTicket = new EmbedBuilder()
          .setTitle(`🎫 ${opcion.label}`)
          .setDescription(
            `Hola ${user}, gracias por crear un ticket de **${opcion.label}**.\n\n` +
              "Por favor, explica tu solicitud con el mayor detalle posible y un miembro del staff te atenderá pronto."
          )
          .setColor(0x2b2d31)
          .setFooter({ text: "Usa el botón de abajo para cerrar el ticket cuando terminen." });

        const botonCerrar = new ButtonBuilder()
          .setCustomId("cerrar_ticket")
          .setLabel("🔒 Cerrar ticket")
          .setStyle(ButtonStyle.Danger);

        const rowBoton = new ActionRowBuilder().addComponents(botonCerrar);

        await canal.send({
          content: `<@${user.id}> <@&${STAFF_ROLE_ID}>`,
          embeds: [embedTicket],
          components: [rowBoton],
        });

        return interaction.reply({
          content: `✅ Ticket creado: ${canal}`,
          ephemeral: true,
        });
      }
    }

    // ===== Botón cerrar =====
    if (interaction.isButton()) {
      if (interaction.customId === "cerrar_ticket") {
        const canal = interaction.channel;
        const user = interaction.user;

        if (!canal.topic || !canal.topic.startsWith("Ticket de ")) {
          return interaction.reply({
            content: "❌ Este canal no es un ticket.",
            ephemeral: true,
          });
        }

        const match = canal.topic.match(/Ticket de (\d+)/);
        if (!match) {
          return interaction.reply({
            content: "❌ No se pudo identificar al dueño del ticket.",
            ephemeral: true,
          });
        }

        const idDueño = match[1];

        const miembro = interaction.member;
        const esDueño = user.id === idDueño;
        const esStaff =
          (STAFF_ROLE_ID && miembro.roles.cache.has(STAFF_ROLE_ID)) ||
          miembro.permissions.has(PermissionsBitField.Flags.ManageChannels);

        if (!esDueño && !esStaff) {
          return interaction.reply({
            content: "❌ Solo el dueño del ticket o el staff puede cerrarlo.",
            ephemeral: true,
          });
        }

        await interaction.reply({
          content: "🔒 Este ticket se cerrará en 5 segundos...",
        });

        setTimeout(() => {
          canal.delete().catch(() => {});
        }, 5000);
      }
    }
  } catch (err) {
    console.error("Error en interactionCreate:", err);
    if (interaction.isRepliable()) {
      interaction
        .reply({
          content: "❌ Ocurrió un error al procesar la interacción.",
          ephemeral: true,
        })
        .catch(() => {});
    }
  }
});

// ========= LOGIN =========

if (!TOKEN) {
  console.error("❌ No has puesto DISCORD_TOKEN en el .env");
  process.exit(1);
}

client.login(TOKEN);
