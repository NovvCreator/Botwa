const fakta = ['Madu tidak pernah basi.', 'Gurita punya tiga jantung.', 'Bumi satu-satunya planet yang tidak dinamai dari dewa.', 'Pisang adalah buah beri, stroberi bukan.', 'Kucing tidak bisa merasakan manis.'];
module.exports = { name: 'fakta', aliases: ['fact'], description: 'Fakta unik acak', handler: async (sock, msg, sender) => {
    await sock.sendMessage(sender, { text: 'Fakta unik:\n\n' + fakta[Math.floor(Math.random()*fakta.length)] });
}};
