// METE LYEN BACKEND OU AN LA LÈ OU PIBLIYE'L (Egz: 'https://backend-ayitichat.onrender.com')
// Pou kounye a lap rete sou localhost:3000 pou w teste lokalman
const socket = io('http://localhost:3000');

// Eleman UI
const splashScreen = document.getElementById('splash-screen');
const startBtn = document.getElementById('start-btn');
const nextBtn = document.getElementById('next-btn');
const reportBtn = document.getElementById('report-btn');
const deptSelect = document.getElementById('dept-select');
const localVideo = document.getElementById('local-video');
const remoteVideo = document.getElementById('remote-video');
const chatField = document.getElementById('chat-field');
const sendBtn = document.getElementById('send-btn');
const messagesContainer = document.getElementById('chat-messages');
const onlineCountDisplay = document.getElementById('online-count');
const searchingOverlay = document.getElementById('searching-overlay');
const partnerInfo = document.getElementById('partner-info');
const partnerLocation = document.getElementById('partner-location');

// WebRTC Variables
let localStream;
let peerConnection;
let partnerId;

const configuration = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
    ]
};

// Initialize Lucide
function updateIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}
updateIcons();

// 1. Kòmanse Media
async function initMedia() {
    try {
        localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localVideo.srcObject = localStream;
    } catch (err) {
        console.error('Erè media:', err);
        alert('Nou bezwen kamera ak mikwo pou w ka itilize AyitiChat.');
    }
}

// 2. Start Action
startBtn.addEventListener('click', async () => {
    await initMedia();
    splashScreen.classList.add('hide');
    socket.emit('joinQueue', deptSelect.value);
});

// 3. Socket Events
socket.on('partnerFound', async (data) => {
    partnerId = data.partnerId;
    
    // UI Updates
    searchingOverlay.classList.add('ready');
    partnerInfo.classList.remove('hide');
    partnerLocation.innerText = `📍 ${data.location}`;
    
    appendMessage(`Konekte ak yon moun nan ${data.location}! 👋`, 'system');
    
    // WebRTC
    createPeerConnection();
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);
    socket.emit('signal', { to: partnerId, signal: offer });
    updateIcons();
});

socket.on('signal', async (data) => {
    if (!peerConnection) createPeerConnection();
    
    if (data.signal.type === 'offer') {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(data.signal));
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        socket.emit('signal', { to: partnerId, signal: answer });
    } else if (data.signal.type === 'answer') {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(data.signal));
    } else if (data.signal.candidate) {
        try {
            await peerConnection.addIceCandidate(new RTCIceCandidate(data.signal));
        } catch (e) {
            console.error('ICE Error:', e);
        }
    }
});

socket.on('partnerDisconnected', () => {
    resetPartner();
});

socket.on('onlineCount', (count) => {
    onlineCountDisplay.innerText = count;
});

socket.on('receiveMessage', (data) => {
    appendMessage(data.text, 'partner');
});

// 4. Action Buttons
nextBtn.addEventListener('click', () => {
    socket.emit('nextPartner');
    resetPartner();
});

reportBtn.addEventListener('click', () => {
    if (confirm('Rapòte moun sa pou move konpòtman?')) {
        socket.emit('reportUser');
        resetPartner();
    }
});

function resetPartner() {
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }
    remoteVideo.srcObject = null;
    searchingOverlay.classList.remove('ready');
    partnerInfo.classList.add('hide');
    messagesContainer.innerHTML = '<div class="system-msg" style="text-align: center; color: var(--text-dim); margin-top:20px;">L\'ap chèche yon lòt moun...</div>';
}

function createPeerConnection() {
    peerConnection = new RTCPeerConnection(configuration);
    localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
    });
    peerConnection.ontrack = (event) => {
        remoteVideo.srcObject = event.streams[0];
    };
    peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
            socket.emit('signal', { to: partnerId, signal: event.candidate });
        }
    };
}

// 5. Chat Interaction
sendBtn.addEventListener('click', sendMessage);
chatField.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

function sendMessage() {
    const text = chatField.value.trim();
    if (text && partnerId) {
        socket.emit('sendMessage', text);
        appendMessage(text, 'me');
        chatField.value = '';
    }
}

function appendMessage(text, type) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('msg-bubble', type);
    msgDiv.innerText = text;
    messagesContainer.appendChild(msgDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Quick Emojis
document.querySelectorAll('.emoji-modern').forEach(btn => {
    btn.addEventListener('click', () => {
        chatField.value += btn.innerText;
        chatField.focus();
    });
});
