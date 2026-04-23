const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

// Baca faq.json
let faqData = [];
try {
    const rawData = fs.readFileSync(path.join(__dirname, 'faq.json'), 'utf8');
    const jsonData = JSON.parse(rawData);
    faqData = jsonData.faq || [];
    console.log(`✅ Berhasil load ${faqData.length} pertanyaan`);
} catch (error) {
    console.error('❌ Gagal load faq.json:', error.message);
    faqData = [
        { id: 1, pertanyaan: "halo", jawaban: "Halo! Ada yang bisa dibantu?" }
    ];
}

// API untuk mendapatkan semua FAQ (bisa difilter per kategori nanti)
app.get('/api/faq', (req, res) => {
    res.json({
        success: true,
        data: faqData,
        total: faqData.length
    });
});

// API untuk mencari FAQ berdasarkan kategori
app.get('/api/faq/kategori/:kategori', (req, res) => {
    const kategori = req.params.kategori.toLowerCase();
    const hasil = faqData.filter(item => 
        item.kategori && item.kategori.toLowerCase() === kategori
    );
    res.json({
        success: true,
        data: hasil,
        total: hasil.length
    });
});

// API chat
app.post('/api/chat', (req, res) => {
    const { message } = req.body;
    
    if (!message || message.trim() === '') {
        return res.status(400).json({
            success: false,
            answer: "Pesan tidak boleh kosong."
        });
    }
    
    const pesanLower = message.toLowerCase().trim();
    let jawaban = null;
    let skorTertinggi = 0;
    
    for (const item of faqData) {
        const kataKunci = item.pertanyaan.toLowerCase();
        let skor = 0;
        
        // Cocok persis
        if (pesanLower === kataKunci) {
            skor = 100;
        }
        // Cocok sebagian
        else if (kataKunci.includes(pesanLower) || pesanLower.includes(kataKunci)) {
            skor = 80;
        }
        // Cocok per kata
        else {
            const kataUser = pesanLower.split(' ');
            let kataCocok = 0;
            for (const kata of kataUser) {
                if (kata.length > 2 && kataKunci.includes(kata)) {
                    kataCocok++;
                }
            }
            if (kataUser.length > 0) {
                skor = (kataCocok / kataUser.length) * 100;
            }
        }
        
        if (skor > skorTertinggi && skor >= 40) {
            skorTertinggi = skor;
            jawaban = item.jawaban;
        }
    }
    
    if (!jawaban) {
        // Kelompokkan pertanyaan berdasarkan kategori untuk saran
        const kategoriList = [...new Set(faqData.map(item => item.kategori).filter(Boolean))];
        const saranKategori = kategoriList.map(k => `• ${k}`).join('\n');
        
        jawaban = `🙏 Maaf, saya belum mengerti pertanyaan "${message}".\n\n📋 Coba tanyakan dengan kata kunci:\n${saranKategori}\n\n💡 Contoh: "jam kerja", "cara cuti", "fasilitas karyawan", "kontak HRD"`;
    }
    
    res.json({
        success: true,
        answer: jawaban,
        kategori: jawaban ? 'ditemukan' : 'tidak ditemukan'
    });
});

// Halaman utama
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`
    ════════════════════════════════════════════════════
    🏢 CHATBOT OPERASIONAL PERUSAHAAN - SERVER BERJALAN!
    ════════════════════════════════════════════════════
    📡 URL: http://localhost:${PORT}
    📊 Total FAQ: ${faqData.length} pertanyaan
    📁 Kategori: ${[...new Set(faqData.map(item => item.kategori).filter(Boolean))].join(', ')}
    ════════════════════════════════════════════════════
    `);
});