import { io, type Socket } from 'socket.io-client';
import { ENV } from '@/config/env';
import { secureStorage, STORAGE_KEYS } from '@/utils/storage';

class SocketService {
  private socket: Socket | null = null;

  async connect(namespace = ''): Promise<Socket> {
    if (this.socket?.connected) {
      return this.socket;
    }

    const token = await secureStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    const url = namespace
      ? `${ENV.SOCKET_URL}/${namespace.replace(/^\//, '')}`
      : ENV.SOCKET_URL;

    this.socket = io(url, {
      transports: ['websocket'],
      autoConnect: true,
      auth: token ? { token } : undefined,
    });

    return this.socket;
  }

  getSocket(): Socket | null {
    return this.socket;
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export const socketService = new SocketService();
