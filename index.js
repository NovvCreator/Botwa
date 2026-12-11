const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const readline = require('readline');
const fs = require('fs');
const path = require('path');
const pino = require('pino');
const { menuTeks } = require('./lib/utils');

const logger = pino({ level: 'silent' });
const cooldownMap = new Map();
const globalHits = [];
const MAX_PER_SENDER_10S = 5;
const MAX_GLOBAL_PER_MIN = 20;

// Map untuk melacak kapan terakhir kali pesan pujian dikirim
const praiseMap = new Map(); 

function bolehBalas(sender) {
    const now = Date.now();
    while (globalHits.length && now - globalHits[0] > 60000) globalHits.shift();
    if (globalHits.length >= MAX_GLOBAL_PER_MIN) return false;
    let hits = (cooldownMap.get(sender) || []).filter(t => now - t < 10000);
    if (hits.length >= MAX_PER_SENDER_10S) return false;
    hits.push(now); cooldownMap.set(sender, hits); globalHits.push(now);
    return true;
}
function jeda(ms) { return new Promise(r => setTimeout(r, ms)); }

const commands = {};
const daftarPerintah = [];
const commandFolder = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandFolder)) {
    if (!file.endsWith('.js')) continue;
    const cmd = require(path.join(commandFolder, file));
    commands[cmd.name] = cmd;
    for (const alias of (cmd.aliases || [])) commands[alias] = cmd;
    daftarPerintah.push(cmd);
    console.log('[cmd] ' + cmd.name + ' siap');
}

commands['menu'] = { 
    name: 'menu', aliases: ['help'], description: 'Pusat bantuan bot', 
    handler: async (sock, msg, sender, args) => { 
        const kategori = args ? args.toLowerCase().trim() : null;
        await sock.sendMessage(sender, { text: menuTeks(daftarPerintah, kategori) }); 
    } 
};
commands['help'] = commands['menu'];
daftarPerintah.push(commands['menu']);

function tanyaNomor(pertanyaan) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    return new Promise((resolve) => { rl.question(pertanyaan, (j) => { rl.close(); resolve(j.trim()); }); });
}

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info');
    const sock = makeWASocket({ auth: state, printQRInTerminal: false, logger: logger });
    sock.ev.on('creds.update', saveCreds);

    if (!sock.authState.creds.registered) {
        const nomor = await tanyaNomor('Nomor bot (62...): ');
        try { console.log('\nKODE PAIRING: ' + (await sock.requestPairingCode(nomor)) + '\n'); } catch (err) { console.log(err.message); }
    }

    sock.ev.on('connection.update', (update) => {
        if (update.connection === 'open') console.log('[ok] Bot terhubung ke WhatsApp!');
        if (update.connection === 'close') {
            if (update.lastDisconnect?.error?.output?.statusCode !== 401) startBot();
        }
    });

    sock.ev.on('messages.upsert', async (m) => {
        if (m.type !== 'notify') return;
        const msg = m.messages[0];
        if (!msg.message || msg.key.fromMe) return;
        if (Date.now() - (Number(msg.messageTimestamp) * 1000) > 60000) return;

        const sender = msg.key.remoteJid;
        const isGroup = sender.endsWith('@g.us');

        // Rekam nama otomatis untuk Mafia
        if (isGroup) {
            const mafiaCmd = commands['mafia'];
            if (mafiaCmd && mafiaCmd.games && mafiaCmd.games.has(sender)) {
                const game = mafiaCmd.games.get(sender);
                const pushName = (msg.pushName || '').toLowerCase();
                const sLid = msg.key.participant;
                const sPn = msg.key.participantPn || msg.key.senderPn;

                if (pushName) {
                    if (sLid) game.names.set(sLid, pushName);
                    if (sPn) game.names.set(sPn, pushName);
                }
                if (sLid && sPn) game.pnMap.set(sLid, sPn);
            }
        }

        let teks = (msg.message.conversation || msg.message.extendedTextMessage?.text || '').toLowerCase().trim();
        
        const captionMedia = msg.message.imageMessage?.caption || msg.message.videoMessage?.caption || '';
        if (captionMedia) {
            const capClean = captionMedia.toLowerCase().trim().replace(/^[!.]+/, '').trim();
            const capParts = capClean.split(/\s+/);
            const capCmd = commands[capParts[0]];
            
            if (capCmd && (capCmd.name === 'stiker' || capParts[0] === 's')) {
                if (!bolehBalas(sender)) return;
                await jeda(500);
                await capCmd.handler(sock, msg, sender, capParts.slice(1).join(' '));
            }
            return;
        }

        if (!teks) return;
        const adaPrefix = teks.startsWith('!') || teks.startsWith('.');

        // === MAFIA DM ===
        if (!isGroup) {
            const mafiaCmd = commands['mafia'];
            const senderPn = msg.key.senderPn || sender;
            
            if (mafiaCmd && mafiaCmd.games) {
                for (const [grupJid, game] of mafiaCmd.games.entries()) {
                    if (game.status === 'playing' && game.phase === 'malam') {
                        const getNumId = (jid) => jid ? jid.split('@')[0] : '';
                        const isSameUser = (jid1, jid2) => jid1 === jid2 || getNumId(jid1) === getNumId(jid2);
                        
                        let rolePlayer = null;
                        let playerJidAsli = null;

                        for (const [jid, role] of game.roles.entries()) {
                            if (isSameUser(jid, sender) || isSameUser(jid, senderPn)) {
                                rolePlayer = role;
                                playerJidAsli = jid;
                                break;
                            }
                        }
                        
                        if (rolePlayer && (rolePlayer === 'mafia' || rolePlayer === 'dokter')) {
                            const isAlive = game.alive.some(j => isSameUser(j, playerJidAsli));
                            if (isAlive) {
                                await mafiaCmd.prosesAksiMalam(sock, msg, playerJidAsli, teks, grupJid, rolePlayer);
                                return; 
                            }
                        }
                    }
                }
            }
            return; 
        }

        // === VOTE MAFIA ===
        if (teks.startsWith('vote ') || teks.startsWith('.vote ') || teks.startsWith('!vote ')) {
            const mafiaCmd = commands['mafia'];
            if (mafiaCmd && mafiaCmd.games && mafiaCmd.games.has(sender)) {
                const argsVote = teks.replace(/^[!.]?vote\s+/, '');
                await mafiaCmd.prosesVote(sock, msg, sender, argsVote);
                return;
            }
        }

        // === GAME LAINNYA (Tanpa Prefix) ===
        if (!adaPrefix) {
            const tkCmd = commands['tebakkata'];
            const quizCmd = commands['quiz'];
            const skCmd = commands['sambung'];
            const tebakCmd = commands['tebak'];

            if (tkCmd.games && tkCmd.games.has(sender)) { if (bolehBalas(sender)) await tkCmd.prosesJawaban(sock, msg, sender, teks); return; }
            
            if (quizCmd.games && quizCmd.games.has(sender)) { 
                if (bolehBalas(sender)) { await jeda(100); await quizCmd.prosesJawaban(sock, msg, sender, teks); }
                return; 
            }

            if (skCmd.games && skCmd.games.has(sender) && skCmd.games.get(sender).status === 'playing') { 
                if (bolehBalas(sender)) { await jeda(100); await skCmd.prosesKata(sock, msg, sender, teks); }
                return; 
            }

            if (tebakCmd.games && tebakCmd.games.has(sender) && /^\d+$/.test(teks)) {
                if (!bolehBalas(sender)) return;
                const g = tebakCmd.games.get(sender); const t = parseInt(teks, 10); g.percobaan++;
                await jeda(300);
                if (t === g.angka) { tebakCmd.games.delete(sender); await sock.sendMessage(sender, { text: 'Benar! Angka ' + g.angka }); }
                else { await sock.sendMessage(sender, { text: t < g.angka ? 'Terlalu kecil.' : 'Terlalu besar.' }); }
                return;
            }

            const mention = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
            if (!mention.includes(sock.user.id.split(':')[0] + '@s.whatsapp.net')) return;
        }

        teks = teks.replace(/^[!.]+/, '').trim();
        if (!teks) return;

        const parts = teks.split(/\s+/);
        const cmdName = parts[0];
        const args = parts.slice(1).join(' ');

        const cmd = commands[cmdName];
        if (cmd) {
            if (!bolehBalas(sender)) return;
            await jeda(500);
            await cmd.handler(sock, msg, sender, args);

            // ==========================================
            // FITUR PESAN PUJIAN ACAK & SARAN
            // ==========================================
            const now = Date.now();
            const lastPraise = praiseMap.get(sender) || 0;
            const cooldownPraise = 3 * 60 * 60 * 1000; // 3 Jam sekali

            // Peluang 15% dan hanya untuk perintah tertentu (bukan game)
            const isBukanGame = !['tebak', 'sambung', 'quiz', 'tebakkata', 'nyerah'].includes(cmdName);
            
            if (isBukanGame && (now - lastPraise > cooldownPraise) && (Math.random() < 0.15)) {
                const pesanApresiasi = [
                    `✨ Makasih ya udah ramein grup pakai bot ini! Btw kalau ada ide fitur baru atau mau ganti tampilan, langsung chat owner aja ya.`,
                    `🚀 Wah, kamu aktif banget pakai bot ini! Makasih loh. Kalau ada saran fitur receh atau perintah yang mau ditambahin, kasih tau owner ya!`,
                    `🙌 Terima kasih sudah menggunakan bot ini! Jangan lupa kasih kritik & saran ke owner kalau ada fitur yang mau dirombak atau ditambahin.`,
                    `🌟 Kamu keren udah pakai bot ini! Kalau bosen sama fiturnya, cobain chat owner buat kasih ide fitur baru atau masukan ya.`
                ];
                const pilihanPesan = pesanApresiasi[Math.floor(Math.random() * pesanApresiasi.length)];
                
                // Kirim pesan pujian
                await sock.sendMessage(sender, { text: pilihanPesan }, { quoted: msg });
                
                // Catat waktu pujian
                praiseMap.set(sender, now);
            }

        } else if (adaPrefix) {
            await sock.sendMessage(sender, { text: 'Perintah tidak dikenal. Ketik "menu".' });
        }
    });
}
startBot();
