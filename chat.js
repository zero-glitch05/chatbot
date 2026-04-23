// chat.js - Frontend untuk chatbot perusahaan
async function kirimChat() {
    const input = document.getElementById('chatInput');
    const pesan = input.value.trim();
    
    if (!pesan) return;
    
    // Tampilkan pesan user
    const messages = document.getElementById('chatMessages');
    messages.innerHTML += `<div class="message user-message"><div class="message-content">${escapeHtml(pesan)}</div></div>`;
    input.value = '';
    messages.scrollTop = messages.scrollHeight;
    
    // Tampilkan loading
    messages.innerHTML += `<div class="message bot-message" id="loadingMsg"><div class="message-content">🤖 sedang mengetik...</div></div>`;
    messages.scrollTop = messages.scrollHeight;
    
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: pesan })
        });
        
        const data = await response.json();
        
        // Hapus loading
        document.getElementById('loadingMsg')?.remove();
        
        // Tampilkan jawaban bot
        messages.innerHTML += `<div class="message bot-message"><div class="message-content">${escapeHtml(data.answer)}</div></div>`;
        messages.scrollTop = messages.scrollHeight;
        
        // Update status
        document.getElementById('statusText').textContent = 'Online';
        document.querySelector('.status-dot').style.background = '#4ade80';
        
    } catch (error) {
        document.getElementById('loadingMsg')?.remove();
        console.error('Error:', error);
        messages.innerHTML += `<div class="message bot-message"><div class="message-content">⚠️ Gagal terhubung ke server. Pastikan server berjalan dengan "node index.js"</div></div>`;
        messages.scrollTop = messages.scrollHeight;
        
        document.getElementById('statusText').textContent = 'Offline';
        document.querySelector('.status-dot').style.background = '#ef4444';
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function cekServer() {
    try {
        const response = await fetch('/api/faq');
        if (response.ok) {
            document.getElementById('statusText').textContent = 'Online';
            document.querySelector('.status-dot').style.background = '#4ade80';
        }
    } catch (error) {
        document.getElementById('statusText').textContent = 'Offline';
        document.querySelector('.status-dot').style.background = '#ef4444';
    }
}

cekServer();
setInterval(cekServer, 30000);