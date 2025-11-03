
import React, { useState, useEffect, useRef } from 'react';
import SignalingService from '../services/SignalingService';
import WebRTCClient from '../services/WebRTCClient';
import VideoPlayer from '../components/VideoPlayer';
import { VideoOnIcon, VideoOffIcon, SpinnerIcon } from '../components/icons';

const StudentDashboard: React.FC = () => {
  const [isRegistered, setIsRegistered] = useState(false);
  const [classroomName, setClassroomName] = useState('');
  const [isCallActive, setIsCallActive] = useState(false);
  const [showTeacherVideo, setShowTeacherVideo] = useState(true);

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState('Disconnected');
  const [teacherName, setTeacherName] = useState('Teacher');

  const signalingServiceRef = useRef<SignalingService | null>(null);
  const webRTCClientRef = useRef<WebRTCClient | null>(null);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (classroomName.trim()) {
        const signaling = new SignalingService({
            onConnect: () => setStatus('Connected to signaling'),
            onOffer: async (from, sdp) => {
                setStatus('Incoming call, auto-accepting...');
                // You might want to get teacher's name from signaling, hardcoding for now
                setTeacherName('Teacher');
                await webRTCClientRef.current?.handleOffer(from, sdp);
                setIsCallActive(true);
                setStatus('Call connected');
            },
            onIceCandidate: async (from, candidate) => {
                await webRTCClientRef.current?.handleIceCandidate(candidate);
            },
            onCallEnd: () => {
                webRTCClientRef.current?.endCall();
            }
        });
        signalingServiceRef.current = signaling;
        signaling.register(classroomName, 'student');
        
        const webrtc = new WebRTCClient(signaling, {
            onLocalStream: setLocalStream,
            onRemoteStream: setRemoteStream,
            onCallEnd: () => {
                setIsCallActive(false);
                setRemoteStream(null);
                setStatus('Call ended. Standing by.');
            }
        });
        webRTCClientRef.current = webrtc;
        webrtc.initialize();
        setIsRegistered(true);
        setStatus('Registered and waiting for calls.');
    }
  };

  useEffect(() => {
    return () => {
        webRTCClientRef.current?.endCall();
        signalingServiceRef.current?.disconnect();
    }
  }, []);

  if (!isRegistered) {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <form onSubmit={handleRegister} className="w-full max-w-sm p-8 space-y-6 bg-white rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold text-center text-gray-800">Classroom Registration</h2>
                <div className="relative">
                    <input
                        type="text"
                        value={classroomName}
                        onChange={(e) => setClassroomName(e.target.value)}
                        placeholder="Enter classroom name (e.g. Room 101)"
                        className="w-full px-4 py-3 text-gray-700 bg-gray-100 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-gray-700"
                    />
                </div>
                <button type="submit" className="w-full px-4 py-3 font-semibold text-white bg-gray-700 rounded-lg hover:bg-gray-800 focus:outline-none transition-colors">
                    Register and Stand By
                </button>
            </form>
        </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#F3F4F6]">
        <div className="w-full md:w-1/3 p-4 flex flex-col">
             <VideoPlayer stream={localStream} isMuted={true} label={classroomName} />
             <div className="mt-4 p-4 bg-white rounded-lg shadow-md flex-grow flex flex-col justify-between">
                <div>
                    <h3 className="text-lg font-bold">Status</h3>
                    <p className="text-gray-600">{status}</p>
                </div>
                <button onClick={() => setShowTeacherVideo(!showTeacherVideo)} className="w-full mt-4 flex items-center justify-center p-3 rounded-lg bg-[#3B82F6] text-white hover:bg-blue-600 transition-colors">
                    {showTeacherVideo ? <VideoOffIcon className="w-6 h-6 mr-2" /> : <VideoOnIcon className="w-6 h-6 mr-2" />}
                    {showTeacherVideo ? 'Hide Teacher' : 'Show Teacher'}
                </button>
             </div>
        </div>
        <main className="flex-1 p-4">
             {showTeacherVideo ? (
                <div className="w-full h-full relative">
                    {isCallActive && !remoteStream && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-75 rounded-lg z-10">
                            <SpinnerIcon className="w-16 h-16 text-white animate-spin" />
                            <p className="text-white mt-4">Connecting to Teacher...</p>
                        </div>
                    )}
                    <VideoPlayer stream={remoteStream} label={teacherName} />
                </div>
             ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-200 rounded-lg">
                    <p className="text-gray-500">Teacher video is hidden</p>
                </div>
             )}
        </main>
    </div>
  );
};

export default StudentDashboard;
