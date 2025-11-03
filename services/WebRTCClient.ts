
import { WebRTCCallbacks } from '../types';
import SignalingService from './SignalingService';

const PEER_CONNECTION_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

class WebRTCClient {
  private peerConnection: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private remoteStream: MediaStream | null = null;
  private signalingService: SignalingService;
  private callbacks: WebRTCCallbacks;
  private targetId: string | null = null;

  constructor(signalingService: SignalingService, callbacks: WebRTCCallbacks) {
    this.signalingService = signalingService;
    this.callbacks = callbacks;
  }

  private async createPeerConnection() {
    this.peerConnection = new RTCPeerConnection(PEER_CONNECTION_CONFIG);

    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate && this.targetId) {
        this.signalingService.emit({
          type: 'ice-candidate',
          payload: { to: this.targetId, candidate: event.candidate.toJSON() },
        });
      }
    };

    this.peerConnection.ontrack = (event) => {
      console.log('[WebRTC] Received remote track:', event.track.kind);
      if (!this.remoteStream) {
        this.remoteStream = new MediaStream();
      }
      this.remoteStream.addTrack(event.track);

      // Ensure audio track is enabled on receipt
      if (event.track.kind === 'audio') {
        event.track.enabled = true;
      }

      this.callbacks.onRemoteStream(this.remoteStream);
    };
    
    if (this.localStream) {
        this.localStream.getTracks().forEach(track => {
            this.peerConnection?.addTrack(track, this.localStream!);
        });
    }
  }

  public async initialize(): Promise<void> {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      this.callbacks.onLocalStream(this.localStream);
    } catch (error) {
      console.error('Error getting user media:', error);
      alert('Could not access camera and microphone. Please check permissions.');
    }
  }

  public async initiateCall(targetDeviceId: string): Promise<void> {
    if (!this.localStream) {
        await this.initialize();
    }
    this.targetId = targetDeviceId;
    await this.createPeerConnection();
    const offer = await this.peerConnection!.createOffer();
    await this.peerConnection!.setLocalDescription(offer);
    this.signalingService.emit({ type: 'offer', payload: { to: this.targetId, sdp: offer } });
  }

  public async handleOffer(fromId: string, sdp: RTCSessionDescriptionInit): Promise<void> {
    if (!this.localStream) {
        await this.initialize();
    }
    this.targetId = fromId;
    await this.createPeerConnection();
    await this.peerConnection!.setRemoteDescription(new RTCSessionDescription(sdp));
    const answer = await this.peerConnection!.createAnswer();
    await this.peerConnection!.setLocalDescription(answer);
    this.signalingService.emit({ type: 'answer', payload: { to: this.targetId, sdp: answer } });
  }

  public async handleAnswer(sdp: RTCSessionDescriptionInit): Promise<void> {
    if (this.peerConnection) {
      await this.peerConnection.setRemoteDescription(new RTCSessionDescription(sdp));
    }
  }

  public async handleIceCandidate(candidate: RTCIceCandidateInit): Promise<void> {
    if (this.peerConnection) {
      await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
    }
  }

  public setMute(isMuted: boolean) {
    this.localStream?.getAudioTracks().forEach(track => {
      track.enabled = !isMuted;
    });
  }

  public endCall() {
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }
    this.localStream?.getTracks().forEach(track => track.stop());
    this.remoteStream?.getTracks().forEach(track => track.stop());
    this.localStream = null;
    this.remoteStream = null;

    if (this.targetId) {
      this.signalingService.emit({ type: 'call-end', payload: { to: this.targetId } });
    }
    this.targetId = null;
    this.callbacks.onCallEnd();
  }
}

export default WebRTCClient;
