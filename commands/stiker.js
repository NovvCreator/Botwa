const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const { ffmpegReady, bufferToSticker } = require('../lib/utils');
const db = require('../lib/database');

module.exports = {
    name: 'stiker',
    aliases: ['sticker', 's'],
    description: 'Kirim/reply gambar/video dengan caption atau perintah .stiker',
    handler: async (sock, msg, sender) => {
        if (!ffmpegReady()) return sock.sendMessage(sender, { text: 'Fitur stiker butuh ffmpeg: pkg install ffmpeg' });

        const jid = msg.key.participantPn || msg.key.participant || msg.key.remoteJid;
        const name = msg.pushName || jid.split('@')[0];

        // Cek apakah user me-reply pesan media
        const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
        let mediaMessage = null;
        let isVideo = false;

        if (quoted && (quoted.imageMessage || quoted.videoMessage)) {
            // Jika me-reply gambar/video
            mediaMessage = quoted;
            isVideo = !!quoted.videoMessage;
        } else if (msg.message.imageMessage || msg.message.videoMessage) {
            // Jika mengirim media langsung dengan caption .stiker
            mediaMessage = msg.message;
            isVideo = !!msg.message.videoMessage;
        }

        if (!mediaMessage) {
            await sock.sendMessage(sender, { text: 'Format salah!\n\nCara 1: Kirim gambar/video dengan caption .stiker\nCara 2: Reply gambar/video orang lain, lalu ketik .stiker' });
            return;
        }

        try {
            // Unduh media
            const buffer = await downloadMediaMessage(
                { message: mediaMessage, key: msg.key }, 
                'buffer', 
                {}
            );

            // Buat stiker
            const webp = await bufferToSticker(buffer, isVideo);
            
            // Kirim stiker
            await sock.sendMessage(sender, { sticker: webp });

            // Beri Hadiah RPG
            const reward = db.addReward(jid, name, 5, 2);
            let pesan = `✅ Stiker berhasil dibuat!\n+5 🪙 Koin | +2 ✨ XP`;
            if (reward.naikLevel) pesan += `\n\n🎉 *LEVEL UP!* Kamu sekarang Level *${reward.level}*!`;
            
            await sock.sendMessage(sender, { text: pesan });

        } catch (e) {
            console.log(e);
            await sock.sendMessage(sender, { text: 'Gagal membuat stiker. Pastikan video tidak lebih dari 10 detik atau file tidak rusak.' });
        }
    }
};
