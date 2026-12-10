const games = new Map();
const getNumId = (jid) => jid ? jid.split('@')[0] : '';

module.exports = {
    name: 'mafia',
    description: 'Main game Mafia (Werewolf)',
    games: games,

    handler: async (sock, msg, sender, args) => {
        const cmd = args.split(' ')[0].toLowerCase();
        const playerJid = msg.key.participantPn || msg.key.participant || msg.key.remoteJid;
        
        if (!sender.endsWith('@g.us')) return sock.sendMessage(sender, { text: 'Game ini cuma bisa dimainkan di dalam grup!' });

        if (cmd === 'buat') {
            if (games.has(sender)) return sock.sendMessage(sender, { text: 'Masih ada game berjalan. Ketik .mafia batal' });
            games.set(sender, { 
                status: 'lobby', host: playerJid, players: [playerJid], roles: new Map(), alive: [],
                names: new Map(), pnMap: new Map()
            });
            await sock.sendMessage(sender, { text: '🕵️ *LOBI MAFIA DIBUAT!*\n\nKetik *.mafia join* untuk ikut.\nBUTUH MINIMAL 3 ORANG.\n\n⚠️ *PENTING:* Semua pemain WAJIB chat pribadi (DM) ke nomor bot ini dan ketik "hai" dulu.\n\nJika sudah cukup, ketik *.mafia mulai*.' });
            return;
        }

        if (cmd === 'join') {
            const game = games.get(sender);
            if (!game || game.status !== 'lobby') return sock.sendMessage(sender, { text: 'Tidak ada lobi. Ketik .mafia buat' });
            if (game.players.some(p => getNumId(p) === getNumId(playerJid))) return sock.sendMessage(sender, { text: 'Kamu sudah join.' });
            game.players.push(playerJid);
            await sock.sendMessage(sender, { text: `✅ Berhasil join! Total pemain: ${game.players.length} orang.` });
            return;
        }

        if (cmd === 'batal') {
            if (games.has(sender)) { games.delete(sender); await sock.sendMessage(sender, { text: 'Game mafia dibatalkan.' }); }
            return;
        }

        if (cmd === 'spill') {
            const game = games.get(sender);
            if (!game) return;
            if (getNumId(playerJid) !== getNumId(game.host)) return sock.sendMessage(sender, { text: 'Hanya Host yang bisa membongkar peran.' });
            
            let teks = '🕵️ *BONGKAR PERAN (SPILL):*\n';
            for (const [jid, role] of game.roles.entries()) {
                const nama = getName(game, jid);
                teks += `- ${nama} : *${role.toUpperCase()}*\n`;
            }
            await sock.sendMessage(sender, { text: teks });
            return;
        }

        if (cmd === 'status') {
            const game = games.get(sender);
            if (!game) return;
            if (getNumId(playerJid) !== getNumId(game.host)) return sock.sendMessage(sender, { text: 'Hanya pembuat lobi yang bisa cek status.' });
            
            if (game.phase === 'malam') {
                const mafiaEntry = Array.from(game.roles.entries()).find(([j, r]) => r === 'mafia');
                const mafiaMati = mafiaEntry ? !game.alive.includes(mafiaEntry[0]) : true;
                let status = '🌙 *STATUS MALAM:*\n';
                status += `Mafia: ${mafiaMati ? '💀 Mati' : (game.targetMafia ? '✅ Sudah aksi' : '❌ Belum aksi')}\n`;
                status += `Dokter: ${game.targetDokter ? '✅ Sudah aksi' : '❌ Belum aksi'}`;
                await sock.sendMessage(sender, { text: status });
            } else if (game.phase === 'siang') {
                const belumVote = game.alive.length - game.votes.size;
                await sock.sendMessage(sender, { text: `☀️ *STATUS SIANG:*\nSudah vote: ${game.votes.size} orang\nBelum vote: ${belumVote} orang` });
            }
            return;
        }

        if (cmd === 'next') {
            const game = games.get(sender);
            if (!game) return;
            if (getNumId(playerJid) !== getNumId(game.host)) return sock.sendMessage(sender, { text: 'Hanya Host yang bisa memaksa lanjut.' });
            
            if (game.phase === 'malam') await module.exports.prosesAksiMalam(sock, msg, sender, 'force', sender, 'force');
            else if (game.phase === 'siang') await module.exports.prosesVote(sock, msg, sender, 'force');
            return;
        }

        if (cmd === 'mulai') {
            const game = games.get(sender);
            if (!game || game.status !== 'lobby') return;
            if (game.players.length < 3) return sock.sendMessage(sender, { text: 'Minimal 3 orang untuk mulai!' });

            game.status = 'playing';
            game.phase = 'malam';
            game.alive = [...game.players];
            game.votes = new Map();
            game.targetMafia = null;
            game.targetDokter = null;
            
            let shuffled = [...game.players].sort(() => 0.5 - Math.random());
            game.roles.set(shuffled[0], 'mafia');
            game.roles.set(shuffled[1], 'dokter');
            for (let i = 2; i < shuffled.length; i++) game.roles.set(shuffled[i], 'warga');

            await sock.sendMessage(sender, { text: '🎮 *GAME MAFIA DIMULAI!*\n\nBot sedang mengirim pesan rahasia ke DM kalian. Cek pesan pribadi bot sekarang!\n\nMalam pertama dimulai. *Warga harap tidur nyenyak.*' });

            await kirimPesanMalam(sock, game, sender);
            return;
        }

        await sock.sendMessage(sender, { text: 'Format: .mafia buat | .mafia join | .mafia mulai | .mafia batal\n(Host: .mafia status | .mafia next | .mafia spill)' });
    },

    prosesVote: async (sock, msg, sender, args) => {
        const game = games.get(sender);
        if (!game || game.status !== 'playing' || game.phase !== 'siang') return;

        if (args === 'force') { await hitungVoting(sock, sender, game); return; }

        const voterJid = msg.key.participantPn || msg.key.participant || msg.key.remoteJid;
        if (!game.alive.some(j => getNumId(j) === getNumId(voterJid))) return sock.sendMessage(sender, { text: 'Kamu sudah mati, tidak bisa vote.' });

        const targetNama = args.toLowerCase().trim();
        if (!targetNama) return sock.sendMessage(sender, { text: 'Ketik angka atau nama target vote. Contoh: .vote 1' });

        const targetJid = cariTarget(targetNama, game);
        if (!targetJid) return sock.sendMessage(sender, { text: 'Target tidak ditemukan di antara pemain yang masih hidup.' });
        if (getNumId(voterJid) === getNumId(targetJid)) return sock.sendMessage(sender, { text: 'Tidak bisa vote diri sendiri.' });

        game.votes.set(voterJid, targetJid);
        
        const pnVoter = game.pnMap.get(voterJid) || voterJid;
        const pnTarget = game.pnMap.get(targetJid) || targetJid;
        const namaVoter = getName(game, voterJid);
        
        await sock.sendMessage(sender, { text: `🗳️ @${getNumId(pnVoter)} memilih @${getNumId(pnTarget)}.`, mentions: [pnVoter, pnTarget] });

        if (game.votes.size >= game.alive.length) await hitungVoting(sock, sender, game);
    },

    prosesAksiMalam: async (sock, msg, sender, teks, grupJid, rolePlayer) => {
        const game = games.get(grupJid);
        if (!game || game.status !== 'playing' || game.phase !== 'malam') return;

        if (rolePlayer === 'force') {
            game.targetMafia = game.targetMafia || 'kosong';
            game.targetDokter = game.targetDokter || 'kosong';
            await lanjutPagi(sock, grupJid, game);
            return;
        }

        const targetNama = teks.toLowerCase().trim();
        const targetJid = cariTarget(targetNama, game);
        
        if (!targetJid) return sock.sendMessage(sender, { text: 'Target tidak ditemukan. Ketik angka yang sesuai dengan daftar.' });

        const namaTarget = getName(game, targetJid);

        if (rolePlayer === 'mafia') {
            if (game.roles.get(targetJid) === 'mafia') return sock.sendMessage(sender, { text: 'Kamu tidak bisa membunuh sesama Mafia!' });
            game.targetMafia = targetJid;
            await sock.sendMessage(sender, { text: `🩸 Kamu memilih *${namaTarget}* untuk dibunuh.` });
        } else if (rolePlayer === 'dokter') {
            game.targetDokter = targetJid;
            await sock.sendMessage(sender, { text: `💉 Kamu memilih *${namaTarget}* untuk diselamatkan.` });
        }

        const mafiaEntry = Array.from(game.roles.entries()).find(([j, r]) => r === 'mafia');
        const mafiaMati = mafiaEntry ? !game.alive.includes(mafiaEntry[0]) : true;
        const mafiaSelesai = mafiaMati || game.targetMafia;

        const dokterEntry = Array.from(game.roles.entries()).find(([j, r]) => r === 'dokter');
        const dokterMati = dokterEntry ? !game.alive.includes(dokterEntry[0]) : true;
        const dokterSelesai = dokterMati || game.targetDokter;
        
        if (mafiaSelesai && dokterSelesai) await lanjutPagi(sock, grupJid, game);
    }
};

function getPn(game, jid) { return game.pnMap.get(jid) || jid; }
function getName(game, jid) { return game.names.get(jid) || game.names.get(getPn(game, jid)) || jid.split('@')[0]; }

function dapatkanDaftarHidup(game) {
    return game.players.map((jid, index) => {
        if (game.alive.some(j => getNumId(j) === getNumId(jid))) {
            return { no: index + 1, jid: jid, nama: getName(game, jid) };
        }
        return null;
    }).filter(Boolean);
}

function cariTarget(input, game) {
    const num = parseInt(input);
    if (!isNaN(num)) {
        const list = dapatkanDaftarHidup(game);
        const target = list.find(p => p.no === num);
        if (target) return target.jid;
    }
    return game.alive.find(jid => {
        const namaAsli = getName(game, jid);
        const nomorHp = getNumId(getPn(game, jid));
        return nomorHp === input || namaAsli === input;
    });
}

async function kirimPesanMalam(sock, game, grupJid) {
    const list = dapatkanDaftarHidup(game);
    let teksDaftar = '📋 *Daftar Pemain Hidup:*\n';
    list.forEach(p => { teksDaftar += `${p.no}. ${p.nama}\n`; });

    for (const [jid, role] of game.roles.entries()) {
        if (!game.alive.includes(jid)) continue; 
        const pnJid = getPn(game, jid);

        if (role === 'mafia') {
            try { await sock.sendMessage(pnJid, { text: `🩸 Kamu adalah *MAFIA*!\n\n${teksDaftar}\nKetik *ANGKA* (contoh: 1) atau ketik nama target untuk dibunuh.` }); } catch (e) {}
        } else if (role === 'dokter') {
            try { await sock.sendMessage(pnJid, { text: `💉 Kamu adalah *DOKTER*!\n\n${teksDaftar}\nKetik *ANGKA* (contoh: 2) atau ketik nama target untuk diselamatkan.` }); } catch (e) {}
        }
    }
}

async function hitungVoting(sock, grupJid, game) {
    const tally = {};
    for (const target of game.votes.values()) {
        const key = getNumId(target);
        tally[key] = (tally[key] || 0) + 1;
    }
    
    let maxVote = 0;
    let kandidat = [];
    
    for (const [id, count] of Object.entries(tally)) {
        if (count > maxVote) { maxVote = count; kandidat = [id]; } 
        else if (count === maxVote) { kandidat.push(id); }
    }

    let dihukum = null;
    if (kandidat.length === 1 && maxVote > 0) dihukum = kandidat[0];

    if (dihukum) {
        const targetJid = game.players.find(j => getNumId(j) === dihukum);
        game.alive = game.alive.filter(j => getNumId(j) !== dihukum);
        
        const peran = game.roles.get(targetJid);
        const nama = getName(game, targetJid);
        const pnTarget = getPn(game, targetJid);
        
        await sock.sendMessage(grupJid, { text: `⚖️ *HASIL VOTING:*\n\n@${getNumId(pnTarget)} (${nama}) dihukum mati oleh warga!\nDia adalah... *${peran.toUpperCase()}*.`, mentions: [pnTarget] });
    } else {
        await sock.sendMessage(grupJid, { text: '⚖️ *HASIL VOTING:* Tidak ada yang dihukum (suara seri/kosong).' });
    }

    game.votes.clear();
    const sisaMafia = game.alive.filter(j => game.roles.get(j) === 'mafia').length;
    const sisaWarga = game.alive.length - sisaMafia;

    if (sisaMafia === 0) { games.delete(grupJid); return sock.sendMessage(grupJid, { text: `🎉 *WARGA MENANG!*` }); }
    else if (sisaMafia >= sisaWarga) { games.delete(grupJid); return sock.sendMessage(grupJid, { text: `🩸 *MAFIA MENANG!*` }); }
    
    game.phase = 'malam';
    game.targetMafia = null;
    game.targetDokter = null;
    
    await sock.sendMessage(grupJid, { text: `🌙 *MALAM TELAH TIBA.*\n\nMafia dan Dokter, silakan cek DM bot.\n*Warga harap tidur nyenyak.*` });
    await kirimPesanMalam(sock, game, grupJid);
}

async function lanjutPagi(sock, grupJid, game) {
    game.phase = 'siang';
    const mati = (getNumId(game.targetMafia) === getNumId(game.targetDokter) || game.targetMafia === 'kosong' || !game.targetMafia) ? null : game.targetMafia;

    if (mati) {
        game.alive = game.alive.filter(jid => getNumId(jid) !== getNumId(mati));
        const nama = getName(game, mati);
        const pnMati = getPn(game, mati);
        await sock.sendMessage(grupJid, { text: `☀️ *PAGI TELAH TIBA.*\n\nSemalam, @${getNumId(pnMati)} (${nama}) telah dibunuh oleh Mafia!`, mentions: [pnMati] });
    } else {
        await sock.sendMessage(grupJid, { text: `☀️ *PAGI TELAH TIBA.*\n\nSemalam aman! Dokter berhasil menyelamatkan target.` });
    }

    const sisaMafia = game.alive.filter(jid => game.roles.get(jid) === 'mafia').length;
    const sisaWarga = game.alive.length - sisaMafia;
    
    if (sisaMafia === 0) { games.delete(grupJid); return sock.sendMessage(grupJid, { text: `🎉 *WARGA MENANG!*` }); }
    else if (sisaMafia >= sisaWarga) { games.delete(grupJid); return sock.sendMessage(grupJid, { text: `🩸 *MAFIA MENANG!*` }); }

    const list = dapatkanDaftarHidup(game);
    let teksDaftar = '📋 *Daftar Pemain Hidup:*\n';
    list.forEach(p => { teksDaftar += `${p.no}. ${p.nama}\n`; });

    await sock.sendMessage(grupJid, { text: `${teksDaftar}\nSilakan diskusi dan vote: *.vote [angka/nama]*\nContoh: .vote 1` });
}
