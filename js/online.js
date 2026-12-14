/**
 * Dungeon Dice Monsters - Free Online P2P Multiplayer Manager (WebRTC via PeerJS)
 * Zero backend cost - works directly on GitHub Pages across Mobile (4G/5G/WiFi) & Desktop!
 */

class DDMOnlineManager {
  constructor() {
    this.peer = null;
    this.conn = null;
    this.role = null; // 'host' (Player 1) | 'guest' (Player 2)
    this.myPlayerId = 1;
    this.roomCode = '';
    this.connected = false;
    this.onMessage = null;
    this.onStatusChange = null;
    this.onDisconnect = null;
  }

  getPeerPrefix() {
    return 'ddm-ygo-arena-v2-';
  }

  generateCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  cleanup() {
    this.connected = false;
    if (this.conn) {
      try { this.conn.close(); } catch (_) {}
      this.conn = null;
    }
    if (this.peer) {
      try { this.peer.destroy(); } catch (_) {}
      this.peer = null;
    }
  }

  ensurePeerLib() {
    if (typeof window.Peer !== 'undefined') return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Không thể tải thư viện kết nối Online. Hãy kiểm tra mạng Internet!'));
      document.head.appendChild(s);
    });
  }

  getIceConfig() {
    return {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' }
      ]
    };
  }

  async hostRoom() {
    await this.ensurePeerLib();
    this.cleanup();
    this.role = 'host';
    this.myPlayerId = 1;
    this.roomCode = this.generateCode();

    return new Promise((resolve, reject) => {
      const peerId = this.getPeerPrefix() + this.roomCode;
      this.peer = new window.Peer(peerId, { config: this.getIceConfig() });

      this.peer.on('open', () => {
        if (this.onStatusChange) {
          this.onStatusChange(`Phòng [${this.roomCode}] đã sẵn sàng! Đang chờ đối thủ vào...`);
        }
        resolve(this.roomCode);
      });

      this.peer.on('connection', (conn) => {
        this.bindConnection(conn);
      });

      this.peer.on('error', (err) => {
        if (!this.connected) {
          reject(new Error('Lỗi tạo phòng: ' + (err.type || err.message)));
        }
      });
    });
  }

  async joinRoom(rawCode) {
    await this.ensurePeerLib();
    this.cleanup();
    const clean = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (clean.length < 4) throw new Error('Mã phòng không hợp lệ!');

    this.role = 'guest';
    this.myPlayerId = 2;
    this.roomCode = clean;

    return new Promise((resolve, reject) => {
      this.peer = new window.Peer(undefined, { config: this.getIceConfig() });

      this.peer.on('open', () => {
        if (this.onStatusChange) {
          this.onStatusChange(`Đang kết nối tới phòng [${clean}]...`);
        }
        const conn = this.peer.connect(this.getPeerPrefix() + clean, { reliable: true });
        this.bindConnection(conn, resolve, reject);
      });

      this.peer.on('error', (err) => {
        reject(new Error('Không tìm thấy phòng hoặc mạng bị chặn (' + (err.type || 'peer-error') + ')'));
      });
    });
  }

  bindConnection(conn, resolveJoin = null, rejectJoin = null) {
    this.conn = conn;

    const timeout = setTimeout(() => {
      if (!this.connected && rejectJoin) {
        rejectJoin(new Error('Hết thời gian chờ kết nối phòng!'));
      }
    }, 12000);

    conn.on('open', () => {
      clearTimeout(timeout);
      this.connected = true;
      if (this.onStatusChange) {
        this.onStatusChange('✅ Đã kết nối thành công! Đang đồng bộ đấu trường...');
      }
      if (resolveJoin) resolveJoin(this.roomCode);
    });

    conn.on('data', (payload) => {
      if (this.onMessage) {
        this.onMessage(payload);
      }
    });

    conn.on('close', () => {
      const wasConnected = this.connected;
      this.connected = false;
      if (wasConnected && this.onDisconnect) {
        this.onDisconnect();
      }
    });

    conn.on('error', (err) => {
      clearTimeout(timeout);
      if (!this.connected && rejectJoin) {
        rejectJoin(err);
      }
    });
  }

  send(data) {
    if (this.conn && this.connected) {
      this.conn.send(data);
    }
  }
}

window.DDMOnline = new DDMOnlineManager();
