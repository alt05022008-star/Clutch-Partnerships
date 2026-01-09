import { Client, GatewayIntentBits, EmbedBuilder } from 'discord.js';
import dotenv from 'dotenv';
dotenv.config();

/* ================= CONFIG ================= */

const PREFIX = '!ad';
const PARTNERSHIP_CHANNEL_ID = '1395247383490596954';

/* ================= CLIENT ================= */

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

/* ================= READY ================= */

client.once('clientReady', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

/* ================= MESSAGE HANDLER ================= */

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (message.channel.id !== PARTNERSHIP_CHANNEL_ID) return;
  if (!message.content.startsWith(PREFIX)) return;

  const adText = message.content.slice(PREFIX.length).trim();
  if (!adText) {
    return message.reply('❌ Please include an advertisement message.');
  }

  // Find Discord invite link
  const inviteMatch = adText.match(/https?:\/\/(www\.)?(discord\.gg|discord\.com\/invite)\/\S+/);
  let inviteData = null;

  if (inviteMatch) {
    try {
      const inviteCode = inviteMatch[0].split('/').pop();
      inviteData = await client.fetchInvite(inviteCode);
    } catch {
      inviteData = null;
    }
  }

  const embed = new EmbedBuilder()
    .setColor('#f5c6d6')
    .setTitle("➤ New Partnership!")
    .setDescription(adText)
    .setTimestamp()
    .setFooter({ text: 'Partnership Advertisement' });

  if (inviteData?.guild) {
    embed
      .setAuthor({
        name: inviteData.guild.name,
        iconURL: inviteData.guild.iconURL({ size: 256 })
      })
      .addFields(
        { name: '👥 Members', value: `${inviteData.memberCount ?? 'Unknown'}`, inline: true },
        { name: '🔗 Invite', value: inviteMatch[0], inline: true }
      )
      .setThumbnail(inviteData.guild.iconURL({ size: 512 }));
  }

  await message.delete().catch(() => {});
  await message.channel.send({ embeds: [embed] });
});

/* ================= LOGIN ================= */

client.login(process.env.TOKEN);
