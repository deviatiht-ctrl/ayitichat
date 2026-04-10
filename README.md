# 🇭🇹 AyitiChat - Video Chat Modèn

AyitiChat se yon platfòm video chat aleatwa (Random Chat) ki bati espesyalman pou kominote Ayisyen an. Li pèmèt moun konekte rapidman baze sou depatman kote yo ye a.

## 🚀 Karakteristik
- **Matchmaking pa Depatman:** Priyorize moun ki nan menm zòn ak ou.
- **UI/UX 2026:** Dark mode, Glassmorphism, ak animasyon modèn.
- **WebRTC P2P:** Koneksyon videyo rapid ak sekirize san pase pa sèvè (Peer-to-Peer).
- **Socket.io:** Chat an tan reyèl ak signaling.
- **Sistèm Rapò:** Sekirite kont move konpòtman (3 rapò = Bann).

## 🛠️ Teknoloji
- **Frontend:** HTML5, CSS3, Vanilla JavaScript.
- **Backend:** Node.js, Express.
- **Signalement:** Socket.io.
- **Video:** WebRTC (Google STUN Servers).

## 📦 Kijan pou w kouri l lokalman
1. Clone pwojè a.
2. Enstale depandans yo:
   ```bash
   npm install
   ```
3. Lanse sèvè a:
   ```bash
   node server.js
   ```
4. Louvri navigatè w nan `http://localhost:3000`.

## 🌐 Gid Deplwaman

### 1. Backend (Node.js) sou Render.com
- Konekte GitHub ou sou [Render.com](https://render.com).
- Kreye yon nouvo **Web Service**.
- Chwazi repozitwa AyitiChat la.
- **Build Command:** `npm install`
- **Start Command:** `node server.js`

### 2. Frontend sou Netlify (Opsyonèl)
Si w vle deplwaye frontend la separe:
- Mete URL sèvè Render la nan `app.js` nan liy `const socket = io('URL_RENDER_OU_A');`.
- Trennen folder `public` la sou Netlify.

> **Nòt Sekirite:** WebRTC bezwen **HTTPS** pou kamera a ka travay nan pwodiksyon. Render ak Netlify bay HTTPS gratis.

---
Kreye ak ❤️ pou Ayiti pa Antigravity (IA).
