const { Client, GatewayIntentBits, Partials } = require('discord.js');
require('dotenv').config();

// BOT İNTENTLERİ
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages
  ],
  partials: [Partials.Channel]
});

const PREFIX = '!';
const OWNER_ID = process.env.BOT_OWNER_ID;
const GUILD_ID = process.env.GUILD_ID;
const LOG_CHANNEL_ID = process.env.LOG_CHANNEL_ID;

let dmSystemDisabled = false;
let currentDmBroadcastActive = false;
let cancelCurrentDmBroadcast = false;

client.once('ready', () => {
  console.log(`Bot giriş yaptı: ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  // Botların mesajına veya DM'den gelen mesaja cevap verme
  if (message.author.bot || !message.guild) return;
  if (!message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const command = args.shift()?.toLowerCase();

  const isOwner = OWNER_ID && message.author.id === OWNER_ID;

  if (command === 'dm-duyuru') {
    // Komut kullanma izni (örnek: MANAGE_GUILD)
    if (!isOwner && !message.member.permissions.has('ManageGuild')) {
      return message.reply('Bu komutu kullanmak için yeterli iznin yok.');
    }

    if (dmSystemDisabled) {
      return message.reply('DM duyuru sistemi şu anda durdurulmuş durumda. `!dm-devam` ile tekrar açabilirsin.');
    }

    // En az 2 argüman: mesaj + 1 rol mention
    if (args.length < 2) {
      return message.reply('Kullanım: `!dm-duyuru <mesaj> <@dmRol>`');
    }

    // Son argüman rol mention olacak, gerisi mesaj
    const rawMessage = args.slice(0, -1).join(' ');

    const dmRole = message.mentions.roles.first();

    if (!dmRole) {
      return message.reply('Lütfen DM gönderilecek rolü düzgün mentionla: `<@dmRol>`');
    }

    // Kanala duyuru mesajı
    await message.channel.send({
      content: `${rawMessage}\n\nBu mesaj \`${dmRole.name}\` rolüne sahip kişilere DM olarak gönderiliyor...`
    });

    // DM atılacak üyeler
    const allMembers = await message.guild.members.fetch();
    const membersWithDmRole = allMembers.filter((member) => member.roles.cache.has(dmRole.id));

    if (!membersWithDmRole || membersWithDmRole.size === 0) {
      return message.reply(`\`${dmRole.name}\` rolüne sahip kimse yok, DM gönderilemedi.`);
    }

    message.reply(
      `\`${dmRole.name}\` rolüne sahip **${membersWithDmRole.size}** kişiye DM gönderilmeye çalışılıyor... (Bu işlem üye sayısına göre biraz zaman alabilir)`
    );

    let successCount = 0;
    let failCount = 0;
    const successUsers = [];
    const failedUsers = [];

    currentDmBroadcastActive = true;
    cancelCurrentDmBroadcast = false;

    // Sırasıyla DM gönder
    for (const member of membersWithDmRole.values()) {
      if (cancelCurrentDmBroadcast || dmSystemDisabled) {
        break;
      }
      try {
        await member.send(rawMessage);
        successCount++;
        successUsers.push(member.user.tag);

      } catch (err) {
        console.error(`DM gönderilemedi: ${member.user.tag}`, err);
        failCount++;
        failedUsers.push(member.user.tag);
      }

      // Rate limit'e takılmamak için küçük gecikme (opsiyonel)
      await wait(150); // ms
    }

    currentDmBroadcastActive = false;

    message.channel.send(
      `DM gönderimi bitti. Başarılı: **${successCount}**, başarısız (DM kapalı vs.): **${failCount}**`
    );
    if (LOG_CHANNEL_ID) {
      try {
        const logChannel = await client.channels.fetch(LOG_CHANNEL_ID);
        if (logChannel && logChannel.isTextBased()) {
          const lines = [];
          lines.push(`DM duyuru logu`);
          lines.push(`Komut kullanan: ${message.author.tag} (${message.author.id})`);
          lines.push(`Rol: ${dmRole.name} (${dmRole.id})`);
          lines.push(`Başarılı: ${successCount}, Başarısız: ${failCount}`);
          if (successUsers.length > 0) {
            lines.push(`Başarılı kullanıcılar:`);
            lines.push(successUsers.map((u) => `- ${u}`).join('\n'));
          }
          if (failedUsers.length > 0) {
            lines.push(`Başarısız kullanıcılar:`);
            lines.push(failedUsers.map((u) => `- ${u}`).join('\n'));
          }

          await logChannel.send(lines.join('\n'));
        }
      } catch (e) {
        console.error('Log kanalına yazılamadı:', e);
      }
    }
  } else if (command === 'dm-durdur') {
    if (!isOwner && !message.member.permissions.has('ManageGuild')) {
      return message.reply('Bu komutu kullanmak için yeterli iznin yok.');
    }

    dmSystemDisabled = true;
    message.reply('DM duyuru sistemi durduruldu. Yeni `!dm-duyuru` komutları çalışmayacak.');
  } else if (command === 'dm-devam') {
    if (!isOwner && !message.member.permissions.has('ManageGuild')) {
      return message.reply('Bu komutu kullanmak için yeterli iznin yok.');
    }

    dmSystemDisabled = false;
    message.reply('DM duyuru sistemi tekrar aktif edildi.');
  } else if (command === 'dm-iptal') {
    if (!isOwner && !message.member.permissions.has('ManageGuild')) {
      return message.reply('Bu komutu kullanmak için yeterli iznin yok.');
    }

    if (!currentDmBroadcastActive) {
      return message.reply('Şu anda devam eden bir DM duyurusu yok.');
    }

    cancelCurrentDmBroadcast = true;
    message.reply('Devam eden DM duyurusu iptal edilmeye çalışılıyor. Birkaç saniye sürebilir.');
  } else if (command === 'sunucu-id') {
    if (!isOwner && !message.member.permissions.has('ManageGuild')) {
      return message.reply('Bu komutu kullanmak için yeterli iznin yok.');
    }

    return message.reply(`Bu sunucunun ID\'si: \`${message.guild.id}\``);
  } else if (command === 'test-dm') {
    if (!isOwner && !message.member.permissions.has('ManageGuild')) {
      return message.reply('Bu komutu kullanmak için yeterli iznin yok.');
    }

    try {
      await message.author.send('Bu bir test DM mesajıdır. Bot sana başarıyla özel mesaj gönderebiliyor.');

      if (LOG_CHANNEL_ID) {
        try {
          const logChannel = await client.channels.fetch(LOG_CHANNEL_ID);
          if (logChannel && logChannel.isTextBased()) {
            await logChannel.send(
              `Test DM başarıyla gönderildi. Kullanıcı: ${message.author.tag} (${message.author.id})`
            );
          }
        } catch (e) {
          console.error('Test DM logu yazılamadı:', e);
        }
      }

      return message.reply('Test DM mesajı gönderilmeye çalışıldı. DM\'lerini kontrol et.');
    } catch (err) {
      console.error('Test DM gönderilemedi:', err);
      if (LOG_CHANNEL_ID) {
        try {
          const logChannel = await client.channels.fetch(LOG_CHANNEL_ID);
          if (logChannel && logChannel.isTextBased()) {
            await logChannel.send(
              `Test DM BAŞARISIZ. Kullanıcı: ${message.author.tag} (${message.author.id})\nHata: ${err.message}`
            );
          }
        } catch (e) {
          console.error('Test DM hata logu yazılamadı:', e);
        }
      }

      return message.reply('Sana DM gönderilemedi. Büyük ihtimalle bu sunucudan gelen DM\'ler kapalı.');
    }
  } else if (command === 'help') {
    const helpText = [
      '**Komutlar:**',
      '`!help` - Bu yardım mesajını gösterir.',
      '`!dm-duyuru <mesaj> <@dmRol>` - Belirtilen rolü taşıyan üyelere DM ile duyuru yollar.',
      '`!dm-durdur` - DM duyuru sistemini durdurur (yeni dm-duyuru çalışmaz).',
      '`!dm-devam` - DM duyuru sistemini tekrar açar.',
      '`!dm-iptal` - O anda devam eden DM duyurusunu iptal etmeye çalışır.',
      '`!sunucu-id` - Bulunduğun sunucunun ID bilgisini gösterir.',
      '`!test-dm` - Botun sana DM atıp atamadığını test eder.'
    ].join('\n');

    return message.reply(helpText);
  }
});

// Küçük bekleme fonksiyonu
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

client.login(process.env.TOKEN);