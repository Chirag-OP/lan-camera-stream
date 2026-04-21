# 📱💻 WebRTC Camera Stream

Real-time mobile-to-PC camera streaming over local WiFi using **WebRTC + WebSockets + React + Node.js**.
No internet required — works entirely on your local network.

---

## 🚀 Features

* 📡 Real-time video streaming (low latency)
* 📱 Mobile camera → 💻 Laptop browser
* 🔌 Works over local WiFi / hotspot
* ⚡ No backend media server (peer-to-peer via WebRTC)
* 🧠 Automatic IP handling (no hardcoding required)

---

## 📁 Project Structure

```
webrtc-camera-stream/
├── apps/
│   ├── client/      # Laptop viewer (receives stream)
│   └── mobile/      # Phone sender (captures camera)
├── server/
│   └── index.js     # WebSocket signaling server
├── README.md
```

---

## ⚙️ Prerequisites

* Node.js (v18+)
* npm
* Chrome browser (recommended)
* Phone and laptop on same WiFi / hotspot

---

## 🛠️ Setup

### 1️⃣ Install dependencies

```bash
cd server
npm install ws

cd ../apps/client
npm install

cd ../mobile
npm install
```

---

### 2️⃣ Enable camera on HTTP (IMPORTANT)

Since this runs on local network (HTTP), enable camera manually:

On your phone browser, open:

```
chrome://flags/#unsafely-treat-insecure-origin-as-secure
```

Add:

```
http://<YOUR_IP>:5174
```

Then click **Enable → Relaunch**

> Replace `<YOUR_IP>` with your laptop’s local IP (e.g., 192.168.137.1)

---

### 3️⃣ Start the servers (3 terminals)

#### ▶ Terminal 1 — WebSocket Server

```bash
cd server
node index.js
```

---

#### ▶ Terminal 2 — Client (Laptop)

```bash
cd apps/client
npm run dev
```

---

#### ▶ Terminal 3 — Mobile App

```bash
cd apps/mobile
npm run dev
```

---

### 4️⃣ Open in browser

* 💻 Laptop:

```
http://<YOUR_IP>:5173
```

* 📱 Phone:

```
http://<YOUR_IP>:5174
```

---

### 5️⃣ Start streaming

* Allow camera permission on phone
* Click **▶ Start Streaming**

👉 You should see live video on laptop 🎥

---

## 🧠 How it works

1. Mobile captures camera using WebRTC
2. WebSocket server exchanges signaling messages
3. Peer-to-peer connection is established
4. Video streams directly from phone → laptop

---

## ⚠️ Notes

* Works only on local network (LAN / hotspot)
* Uses `ws://` (not secure)
* Chrome flag required for camera access on HTTP

---

## 🚀 Future Improvements

* 🔒 HTTPS + WSS (remove browser flags)
* 📦 Multi-user support
* 📊 Adaptive bitrate streaming
* 🎥 Recording / snapshots

---

## 🧰 Tech Stack

* React (Vite)
* WebRTC
* WebSockets (`ws`)
* Node.js
* Tailwind CSS

---

