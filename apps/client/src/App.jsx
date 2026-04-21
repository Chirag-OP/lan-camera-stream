import { useRef, useEffect, useState } from "react";

function App() {
  const videoRef = useRef(null);
  const pcRef = useRef(null);
  const socketRef = useRef(null);
  const [status, setStatus] = useState("Waiting for stream...");

  useEffect(() => {
    const ws = new WebSocket(`ws://${window.location.hostname}:8080`);    
    socketRef.current = ws;
    ws.onmessage = async (message) => {
      const data = JSON.parse(message.data);
      if (data.type === "offer") {
        if (pcRef.current) {
          pcRef.current.close();
        }
        const pc = new RTCPeerConnection({ iceServers: [] });
        pcRef.current = pc;
        pc.onconnectionstatechange = () => {
          if (["disconnected", "failed", "closed"].includes(pc.connectionState)) {
            setStatus("🔴 Stream disconnected");
            if (videoRef.current) {
              videoRef.current.srcObject = null;
            }
          }
        };
        pc.ontrack = (event) => {
          if (videoRef.current) {
            videoRef.current.srcObject = event.streams[0];
            setStatus("Streaming live");
          }
        };
        pc.onicecandidate = (event) => {
          if (event.candidate && socketRef.current?.readyState === 1) {
            socketRef.current.send(JSON.stringify({
              type: "candidate",
              candidate: event.candidate
            }));
          }
        };

        setStatus("📡 Connecting...");
        await pc.setRemoteDescription(data.offer);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        socketRef.current.send(JSON.stringify({
          type: "answer",
          answer
        }));
      }

      if (data.type === "candidate") {
        try {
          await pcRef.current?.addIceCandidate(data.candidate);
        } catch {}
      }
    };

    return () => {
      ws.close();
      pcRef.current?.close();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 space-y-4">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-800">
            Live Stream
          </h2>
          <p className="text-sm text-gray-500 mt-1">{status}</p>
        </div>
        <div className="w-full aspect-video bg-black rounded-xl overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}

export default App;