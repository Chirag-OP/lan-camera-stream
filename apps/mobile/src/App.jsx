import { useRef, useEffect, useState } from "react";

function App() {
  const videoRef = useRef(null);
  const pcRef = useRef(null);
  const socketRef = useRef(null);
  const streamRef = useRef(null);
  const [mode, setMode] = useState("environment");
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const ws = new WebSocket(`ws://${window.location.hostname}:8080`); 
    socketRef.current = ws;
    ws.onopen = () => setIsConnected(true);
    ws.onmessage = async (message) => {
      const data = JSON.parse(message.data);
      if (data.type === "answer") {
        await pcRef.current?.setRemoteDescription(data.answer);
      }
      if (data.type === "candidate") {
        try {
          await pcRef.current?.addIceCandidate(data.candidate);
        } catch {}
      }
    };
    startCamera("environment");

    return () => {
      ws.close();
      pcRef.current?.close();
    };
  }, []);
  const resetConnection = () => {
    if (pcRef.current) {
      pcRef.current.close();
    }

    const pc = new RTCPeerConnection({ iceServers: [] });
    pcRef.current = pc;
    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current?.readyState === 1) {
        socketRef.current.send(JSON.stringify({
          type: "candidate",
          candidate: event.candidate
        }));
      }
    };
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        pc.addTrack(track, streamRef.current);
      });
    }
  };

  const startCamera = async (facingMode) => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode },
      audio: false,
    });

    streamRef.current = stream;

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  };

  const switchCamera = async (newMode) => {
    setMode(newMode);
    await startCamera(newMode);
    await startStreaming();
  };

  const startStreaming = async () => {
    const ws = socketRef.current;
    if (!ws || ws.readyState !== 1) return;
    resetConnection(); 
    const pc = pcRef.current;
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    ws.send(JSON.stringify({
      type: "offer",
      offer
    }));
  };
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-5 space-y-4">

        <div className="text-center">
          <h2 className="text-lg font-semibold text-gray-800">
            Camera Stream
          </h2>
          <p className="text-sm text-gray-500">
            {isConnected ? "🟢 Connected" : "🔴 Connecting..."}
          </p>
        </div>

        <div className="aspect-video bg-black rounded-xl overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => switchCamera("user")}
            className="flex-1 py-2 rounded-lg bg-gray-100"
          >
            Front
          </button>

          <button
            onClick={() => switchCamera("environment")}
            className="flex-1 py-2 rounded-lg bg-gray-100"
          >
            Rear
          </button>
        </div>

        <button
          onClick={startStreaming}
          disabled={!isConnected}
          className="w-full py-2 rounded-lg bg-black text-white disabled:opacity-50"
        >
          ▶ Start Streaming
        </button>

      </div>
    </div>
  );
}

export default App;