import { Device, SignalingCallbacks, SignalingMessage } from '../types';

// This is a MOCK signaling server for demonstration purposes.
// In a real application, this would be a WebSocket client connecting to a real backend.
class MockSignalingServer {
  private static instance: MockSignalingServer;
  private clients: Map<string, { ws: SignalingService; device: Device }> = new Map();

  private constructor() {}

  public static getInstance(): MockSignalingServer {
    if (!MockSignalingServer.instance) {
      MockSignalingServer.instance = new MockSignalingServer();
    }
    return MockSignalingServer.instance;
  }

  addClient(client: SignalingService, device: Device) {
    this.clients.set(client.id, { ws: client, device });
    this.broadcastDeviceList();
  }

  removeClient(id: string) {
    this.clients.delete(id);
    this.broadcastDeviceList();
  }

  broadcastDeviceList() {
    const devices = Array.from(this.clients.values()).map(c => c.device);
    this.clients.forEach(client => {
      // Teachers see all students, students only see teachers
      const filteredDevices = devices.filter(d => {
        if (client.device.type === 'teacher') return d.type === 'student';
        if (client.device.type === 'student') return d.type === 'teacher';
        return false;
      });
      client.ws.handleMessage({ type: 'device-list', payload: { devices: filteredDevices } });
    });
  }

  routeMessage(fromId: string, message: SignalingMessage) {
    const targetId = (message.payload as any).to;
    const targetClient = this.clients.get(targetId)?.ws;
    if (targetClient) {
      targetClient.handleMessage(message);
    } else {
      console.warn(`Signaling target ${targetId} not found.`);
    }
  }
}

class SignalingService {
  public id: string = '';
  private callbacks: SignalingCallbacks = {};
  private mockServer = MockSignalingServer.getInstance();

  constructor(callbacks: SignalingCallbacks) {
    this.callbacks = callbacks;
    setTimeout(() => this.callbacks.onConnect?.(), 100);
  }

  private generateId() {
    return Math.random().toString(36).substr(2, 9);
  }

  public register(name: string, type: 'teacher' | 'student') {
    this.id = this.generateId();
    const device: Device = { id: this.id, name, type };
    this.mockServer.addClient(this, device);
  }

  // FIX: Replaced the self-referential type annotation for the 'message' parameter, which caused a compilation error.
  // The new type explicitly defines the valid shapes for messages that can be emitted, improving type safety and correctness.
  public emit(message:
    | { type: 'call-request'; payload: { to: string; } }
    | { type: 'offer'; payload: { to: string; sdp: RTCSessionDescriptionInit; } }
    | { type: 'answer'; payload: { to: string; sdp: RTCSessionDescriptionInit; } }
    | { type: 'ice-candidate'; payload: { to: string; candidate: RTCIceCandidateInit; } }
    | { type: 'call-end'; payload: { to: string; } }
  ) {
     const fullMessage = { ...message, payload: { ...message.payload, from: this.id } } as SignalingMessage;
     if ('to' in fullMessage.payload) {
         this.mockServer.routeMessage(this.id, fullMessage);
     }
  }
  
  public handleMessage(message: SignalingMessage) {
    console.log('Received signaling message:', message);
    switch (message.type) {
      case 'device-list':
        this.callbacks.onDeviceList?.(message.payload.devices);
        break;
      case 'call-request':
        this.callbacks.onCallRequest?.(message.payload.from);
        break;
      case 'offer':
        this.callbacks.onOffer?.(message.payload.from, message.payload.sdp);
        break;
      case 'answer':
        this.callbacks.onAnswer?.(message.payload.from, message.payload.sdp);
        break;
      case 'ice-candidate':
        this.callbacks.onIceCandidate?.(message.payload.from, message.payload.candidate);
        break;
      case 'call-end':
        this.callbacks.onCallEnd?.(message.payload.from);
        break;
    }
  }

  public disconnect() {
    this.mockServer.removeClient(this.id);
    this.callbacks.onDisconnect?.();
  }
}

export default SignalingService;