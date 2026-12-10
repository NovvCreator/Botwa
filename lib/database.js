const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database.json');

// Muat data dari file, kalau belum ada buat baru
function loadDB() {
    if (!fs.existsSync(dbPath)) fs.writeFileSync(dbPath, JSON.stringify({}));
    try { return JSON.parse(fs.readFileSync(dbPath, 'utf8')); } catch (e) { return {}; }
}

function saveDB(data) {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

// Fungsi untuk mendapatkan data user (dibuat otomatis kalau belum ada)
function getUser(jid, name = '') {
    const db = loadDB();
    if (!db[jid]) {
        db[jid] = { name: name || jid.split('@')[0], coins: 0, xp: 0, level: 1, lastDaily: 0 };
        saveDB(db);
    }
    // Update nama jika sebelumnya kosong
    if (name && db[jid].name !== name) {
        db[jid].name = name;
        saveDB(db);
    }
    return db[jid];
}

// Fungsi menambah koin & XP (Beserta logika naik level)
function addReward(jid, name, coins, xp) {
    const db = loadDB();
    if (!db[jid]) db[jid] = { name: name || jid.split('@')[0], coins: 0, xp: 0, level: 1, lastDaily: 0 };
    
    db[jid].coins += coins;
    db[jid].xp += xp;

    let naikLevel = false;
    let xpButuh = db[jid].level * 100; // Butuh 100 XP untuk Lv 1->2, 200 XP untuk Lv 2->3, dst.

    while (db[jid].xp >= xpButuh) {
        db[jid].xp -= xpButuh;
        db[jid].level += 1;
        naikLevel = true;
        xpButuh = db[jid].level * 100;
    }

    saveDB(db);
    return { coins: db[jid].coins, level: db[jid].level, xp: db[jid].xp, naikLevel: naikLevel };
}

// Mendapatkan gelar berdasarkan level
function getRank(level) {
    if (level >= 30) return '👑 Raja Dewa';
    if (level >= 20) return '🥇 Sultan';
    if (level >= 10) return '🥈 Sultan Muda';
    if (level >= 5) return '🥉 Warga Biasa';
    return '🐣 Pemula';
}

// Mendapatkan Top 10 Global
function getTopUsers() {
    const db = loadDB();
    const arr = Object.entries(db).map(([jid, data]) => ({ jid, ...data }));
    arr.sort((a, b) => b.level - a.level || b.xp - a.xp || b.coins - a.coins);
    return arr.slice(0, 10);
}

module.exports = { getUser, addReward, getRank, getTopUsers, saveDB, loadDB };
