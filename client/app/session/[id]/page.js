'use client';
import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { use } from 'react';

export default function SessionPage({ params }) {
  const { id } = use(params);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [connected, setConnected] = useState(false);
  const [failSafe, setFailSafe] = useState(false);
  const [sender] = useState('Mentee');

  const socketRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_API_URL);
    socketRef.current = socket;

    socket.emit('join-session', id);
    setConnected(true);

    // Receive messages
    socket.on('receive-message', (data) => {
      setMessages((prev) => [...prev, data]);
    });

    // WebRTC - receive offer
    socket.on('offer', async ({ offer }) => {
      const peer = createPeer();
      await peer.setRemoteDescription(offer);
      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);
      socket.emit('answer', { sessionId: id, answer });
    });

    // WebRTC - receive answer
    socket.on('answer', async ({ answer }) => {
      await peerRef.current?.setRemoteDescription(answer);
    });

    // WebRTC - receive ICE candidate
    socket.on('ice-candidate', ({ candidate }) => {
      peerRef.current?.addIceCandidate(candidate);
    });

    // Fail-safe on disconnection
    socket.on('user-disconnected', () => {
      setFailSafe(true);
      setConnected(false);
    });

    // Start local video
    startVideo();

    return () => socket.disconnect();
  }, [id]);

  const createPeer = () => {
    const peer = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });

    peer.onicecandidate = (e) => {
      if (e.candidate) {
        socketRef.current.emit('ice-candidate', { sessionId: id, candidate: e.candidate });
      }
    };

    peer.ontrack = (e) => {
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = e.streams[0];
    };

    peerRef.current = peer;
    return peer;
  };

  const startVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      const peer = createPeer();
      stream.getTracks().forEach((track) => peer.addTrack(track, stream));

      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      socketRef.current.emit('offer', { sessionId: id, offer });
    } catch (err) {
      console.error('Video error:', err);
    }
  };

  const sendMessage = () => {
    if (!newMessage.trim()) return;
    socketRef.current.emit('send-message', { sessionId: id, message: newMessage, sender });
    setMessages((prev) => [...prev, { message: newMessage, sender: 'You', time: new Date() }]);
    setNewMessage('');
  };

  return (
    <main className="min-h-screen bg-gray-900 text-white p-4">
      <h1 className="text-2xl font-bold mb-4 text-center">Live Session</h1>

      {/* Fail-Safe Banner */}
      {failSafe && (
        <div className="bg-yellow-500 text-black text-center p-3 rounded-lg mb-4 font-semibold">
          ⚠️ Connection lost — Fail-Safe Text Chat activated
        </div>
      )}

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Video Area */}
        <div className="md:col-span-2 space-y-4">
          <div className="bg-gray-800 rounded-xl overflow-hidden aspect-video relative">
            <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <p className="absolute top-2 left-2 text-xs bg-black bg-opacity-50 px-2 py-1 rounded">Mentor</p>
          </div>
          <div className="bg-gray-700 rounded-xl overflow-hidden h-32 relative">
            <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            <p className="absolute top-2 left-2 text-xs bg-black bg-opacity-50 px-2 py-1 rounded">You</p>
          </div>

          {/* Status */}
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm">{connected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>

        {/* Chat Area */}
        <div className="bg-gray-800 rounded-xl flex flex-col h-[600px]">
          <div className="p-3 border-b border-gray-700 font-semibold">
            💬 {failSafe ? 'Fail-Safe Chat' : 'Session Chat'}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {messages.length === 0 && (
              <p className="text-gray-500 text-sm text-center mt-4">No messages yet</p>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`text-sm ${msg.sender === 'You' ? 'text-right' : 'text-left'}`}>
                <span className="text-gray-400 text-xs">{msg.sender}</span>
                <div className={`inline-block px-3 py-1 rounded-lg mt-1 ${
                  msg.sender === 'You' ? 'bg-blue-600' : 'bg-gray-700'
                }`}>
                  {msg.message}
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-gray-700 flex gap-2">
            <input
              type="text"
              className="flex-1 bg-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            />
            <button
              onClick={sendMessage}
              className="bg-blue-600 px-3 py-2 rounded-lg text-sm hover:bg-blue-700"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}