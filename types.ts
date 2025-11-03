
export interface Device {
  id: string;
  name: string;
  type: 'teacher' | 'student';
}

export type SignalingMessage =
  | { type: 'register'; payload: { name: string; type: 'teacher' | 'student' } }
  | { type: 'device-list'; payload: { devices: Device[] } }
  | { type: 'call-request'; payload: { from: string; to: string } }
  | { type: 'offer'; payload: { from: string; to: string; sdp: RTCSessionDescriptionInit } }
  | { type: 'answer'; payload: { from: string; to: string; sdp: RTCSessionDescriptionInit } }
  | { type: 'ice-candidate'; payload: { from: string; to: string; candidate: RTCIceCandidateInit } }
  | { type: 'call-end'; payload: { from: string; to: string } };

export interface SignalingCallbacks {
  onConnect?: () => void;
  onDisconnect?: () => void;
  onDeviceList?: (devices: Device[]) => void;
  onCallRequest?: (from: string) => void;
  onOffer?: (from: string, sdp: RTCSessionDescriptionInit) => void;
  onAnswer?: (from: string, sdp: RTCSessionDescriptionInit) => void;
  onIceCandidate?: (from: string, candidate: RTCIceCandidateInit) => void;
  onCallEnd?: (from: string) => void;
}

export interface WebRTCCallbacks {
  onLocalStream: (stream: MediaStream) => void;
  onRemoteStream: (stream: MediaStream) => void;
  onCallEnd: () => void;
}
