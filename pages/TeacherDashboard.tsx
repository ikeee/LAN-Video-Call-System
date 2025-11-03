
import React, { useState, useEffect, useRef } from 'react';
import { Device } from '../types';
import SignalingService from '../services/SignalingService';
import WebRTCClient from '../services/WebRTCClient';
import VideoPlayer from '../components/VideoPlayer';
import { MicOnIcon, MicOffIcon, PhoneHangUpIcon, SpinnerIcon } from '../components/icons';

const TeacherDashboard: React.FC = () => {
  const [isRegistered, setIsRegistered] = useState(false);
  const [teacherName, setTeacherName] = useState('');
  const [devices, setDevices] = useState<Device[]>([]);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState('Disconnected');

  const signalingServiceRef = useRef<SignalingService | null>(null);
  const webRTCClientRef = useRef<WebRTCClient | null>(null);

  useEffect(() => {
    return () => {
        webRTCClientRef.current?.endCall();
        signalingServiceRef.current?.disconnect();
    }
  }, []);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (teacherName.trim()) {
        const signaling = new SignalingService({
            onConnect: () => setStatus('Connected to signaling'),
            onDeviceList: (deviceList) => setDevices(deviceList),
            onAnswer: async (from, sdp) => {
                await webRTCClientRef.current?.handleAnswer(sdp);
                setStatus(`In call with ${selectedDevice?.name}`);
            },
            onIceCandidate: async (from, candidate) => {
                await webRTCClientRef.current?.handleIceCandidate(candidate);
            },
            onCallEnd: () => handleEndCall(),
        });
        signalingServiceRef.current = signaling;
        signaling.register(teacherName, 'teacher');
        
        const webrtc = new WebRTCClient(signaling, {
            onLocalStream: setLocalStream,
            onRemoteStream: setRemoteStream,
            onCallEnd: () => {
                setIsCallActive(false);
                setSelectedDevice(null);
                setRemoteStream(null);
                setStatus('Call ended');
            }
        });
        webRTCClientRef.current = webrtc;
        webrtc.initialize();
        setIsRegistered(true);
    }
  };

  const handleCall = async (device: Device) => {
    if (isCallActive) {
        alert("Please end the current call before starting a new one.");
        return;
    }
    setSelectedDevice(device);
    setIsCallActive(true);
    setStatus(`Calling ${device.name}...`);
    await webRTCClientRef.current?.initiateCall(device.id);
  };
  
  const handleEndCall = () => {
    webRTCClientRef.current?.endCall();
  };

  const handleToggleMute = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    webRTCClientRef.current?.setMute(newMutedState);
  };

  if (!isRegistered) {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <form onSubmit={handleRegister} className="w-full max-w-sm p-8 space-y-6 bg-white rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold text-center text-gray-800">Teacher Registration</h2>
                <div className="relative">
                    <input
                        type="text"
                        value={teacherName}
                        onChange={(e) => setTeacherName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full px-4 py-3 text-gray-700 bg-gray-100 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#3B82F6]"
                    />
                </div>
                <button type="submit" className="w-full px-4 py-3 font-semibold text-white bg-[#3B82F6] rounded-lg hover:bg-blue-600 focus:outline-none transition-colors">
                    Register and Start
                </button>
            </form>
        </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#F3F4F6]">
        <aside className="w-64 bg-white p-4 overflow-y-auto shadow-md">
            <h2 className="text-xl font-bold mb-4">Classrooms</h2>
            <div className="space-y-2">
                {devices.length > 0 ? devices.map(device => (
                    <button key={device.id} onClick={() => handleCall(device)} 
                        className={`w-full text-left p-3 rounded-lg transition-colors ${selectedDevice?.id === device.id ? 'bg-[#3B82F6] text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                        disabled={isCallActive && selectedDevice?.id !== device.id}
                    >
                        {device.name}
                    </button>
                )) : <p className="text-gray-500">No classrooms online.</p>}
            </div>
            <div className="absolute bottom-4 left-4 text-xs text-gray-500">{status}</div>
        </aside>

        <main className="flex-1 p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 relative">
                {isCallActive && !remoteStream && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-75 rounded-lg z-10">
                        <SpinnerIcon className="w-16 h-16 text-white animate-spin" />
                        <p className="text-white mt-4">Connecting to {selectedDevice?.name}...</p>
                    </div>
                )}
                <VideoPlayer stream={remoteStream} label={selectedDevice?.name || 'Remote'} />
            </div>

            <div className="flex flex-col gap-4">
                <VideoPlayer stream={localStream} isMuted={true} label={teacherName} />
                <div className="bg-white p-4 rounded-lg shadow-md flex items-center justify-center gap-4">
                     <button onClick={handleToggleMute} className={`p-4 rounded-full transition-colors ${isMuted ? 'bg-gray-300' : 'bg-[#10B981]'}`}>
                        {isMuted ? <MicOffIcon className="w-6 h-6 text-gray-800" /> : <MicOnIcon className="w-6 h-6 text-white" />}
                    </button>
                    <button onClick={handleEndCall} disabled={!isCallActive} className="p-4 rounded-full bg-[#EF4444] disabled:bg-gray-300 transition-colors">
                        <PhoneHangUpIcon className="w-6 h-6 text-white" />
                    </button>
                </div>
            </div>
        </main>
    </div>
  );
};

export default TeacherDashboard;
