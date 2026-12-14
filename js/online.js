/**
 * Dungeon Dice Monsters v3.0 - Multi-Transport Resilient Online P2P Manager
 * Fixes socket/CDN failures when opening via local file:// or blocked networks:
 *  - Transport 1 (Primary): WebSocket MQTT Relay over port 443 WSS (broker.emqx.io -> broker.hivemq.com -> test.mosquitto.org)
 *    Works across NAT/4G/5G/WiFi & Corporate Firewalls without external JS CDN or WebRTC UDP blocks!
 *  - Transport 2 (Instant Same-Browser Tab Sync): BroadcastChannel fallback for quick multi-tab testing!
 * Supports:
 *  - Separate Create Room (Host Lobby + Participant List + BO1/BO3 selector) & Join Room tabs
 *  - Custom Player Usernames for both Host & Guest
 *  - Match Series (BO1 / BO3) state tracking
 */

class DDMOnlineManager {
  constructor() {
    this.ws = null;
    this.bc = null;
    this.transport = null; // 'mqtt' | 'broadcast'
    this.brokerIndex = 0;
    this.clientId = 'ddm_' + Math.random().toString(36).slice(2, 10);

    this.role = null;       // 'host' (Player 1) | 'guest' (Player 2)
    this.myPlayerId = 1;
    this.roomCode = '';
    this.username = 'Kiện Tướng';
    this.bestOf = 1;        // 1 (BO1) | 3 (BO3)
    this.participants = []; // [{ id: 1, name, charId, role: 'Chủ Phòng' }, ...]

    this.connected = false;
    this.roomOpen = false;
    this.pingTimer = null;
    this.seenSeq = new Set();
    this.seqCounter = 1;

    // Callbacks
    this.onMessage = null;
    this.onStatusChange = null;
    this.onRoomUpdate = null;
    this.onDisconnect = null;
  }

  getBrokers() {
    return [
      { name: 'EMQX Cloud WSS', url: 'wss://broker.emqx.io:8084/mqtt' },
      { name: 'HiveMQ Cloud WSS', url: 'wss://broker.hivemq.com:8884/mqtt' },
      { name: 'Eclipse Mosquitto WSS', url: 'wss://test.mosquitto.org:8081/mqtt' }
    ];
  }

  getTopic(roomCode) {
    return `ddm-v3-arena/room/${roomCode}`;
  }

  generateCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  sanitizeUsername(raw, fallback = 'Kiện Tướng') {
    const clean = String(raw || '').trim().replace(/[<>]/g, '').slice(0, 18);
    return clean || fallback;
  }

  cleanup() {
    if (this.roomOpen && this.roomCode) {
      try {
        this.rawSend({
          _sys: 'LEAVE',
          senderId: this.clientId,
          playerId: this.myPlayerId
        });
      } catch (_) {}
    }

    this.connected = false;
    this.roomOpen = false;
    this.participants = [];
    this.seenSeq.clear();

    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }

    if (this.ws) {
      try {
        this.ws.onclose = null;
        this.ws.onerror = null;
        this.ws.onmessage = null;
        this.ws.close();
      } catch (_) {}
      this.ws = null;
    }

    if (this.bc) {
      try {
        this.bc.close();
      } catch (_) {}
      this.bc = null;
    }
  }

  // ==================== MINIMAL MQTT v3.1.1 BINARY ENCODER OVER WSS ====================
  encodeUTF8(str) {
    return new TextEncoder().encode(str);
  }

  encodeRemainingLength(len) {
    const bytes = [];
    do {
      let digit = len % 128;
      len = Math.floor(len / 128);
      if (len > 0) digit |= 0x80;
      bytes.push(digit);
    } while (len > 0);
    return bytes;
  }

  buildMqttString(str) {
    const b = this.encodeUTF8(str);
    return [(b.length >> 8) & 0xff, b.length & 0xff, ...b];
  }

  buildConnectPacket(clientId) {
    const vh = [
      ...this.buildMqttString('MQTT'),
      0x04, // Protocol Level 4 (MQTT 3.1.1)
      0x02, // Clean Session
      0x00, 0x3c // KeepAlive 60s
    ];
    const pl = this.buildMqttString(clientId);
    const rem = vh.length + pl.length;
    return new Uint8Array([0x10, ...this.encodeRemainingLength(rem), ...vh, ...pl]);
  }

  buildSubscribePacket(topic, packetId = 1) {
    const vh = [(packetId >> 8) & 0xff, packetId & 0xff];
    const pl = [...this.buildMqttString(topic), 0x00]; // QoS 0
    const rem = vh.length + pl.length;
    return new Uint8Array([0x82, ...this.encodeRemainingLength(rem), ...vh, ...pl]);
  }

  buildPublishPacket(topic, jsonStr) {
    const topicBytes = this.buildMqttString(topic);
    const msgBytes = this.encodeUTF8(jsonStr);
    const rem = topicBytes.length + msgBytes.length;
    return new Uint8Array([0x30, ...this.encodeRemainingLength(rem), ...topicBytes, ...msgBytes]);
  }

  buildPingReqPacket() {
    return new Uint8Array([0xc0, 0x00]);
  }

  parseIncomingMqttPackets(buffer) {
    const bytes = new Uint8Array(buffer);
    const messages = [];
    let offset = 0;

    while (offset < bytes.length) {
      if (offset + 2 > bytes.length) break;
      const header = bytes[offset];
      const packetType = header >> 4;
      let mult = 1;
      let remLen = 0;
      let idx = offset + 1;
      let validLen = false;

      while (idx < bytes.length) {
        const b = bytes[idx++];
        remLen += (b & 0x7f) * mult;
        if ((b & 0x80) === 0) {
          validLen = true;
          break;
        }
        mult *= 128;
      }

      if (!validLen || idx + remLen > bytes.length) break;

      if (packetType === 2) {
        // CONNACK
        messages.push({ mqttType: 'CONNACK', returnCode: bytes[idx + 1] });
      } else if (packetType === 9) {
        // SUBACK
        messages.push({ mqttType: 'SUBACK' });
      } else if (packetType === 3) {
        // PUBLISH
        const topicLen = (bytes[idx] << 8) | bytes[idx + 1];
        const payloadStart = idx + 2 + topicLen + (((header & 0x06) >> 1) > 0 ? 2 : 0);
        const payloadEnd = idx + remLen;
        if (payloadStart <= payloadEnd) {
          const text = new TextDecoder().decode(bytes.subarray(payloadStart, payloadEnd));
          messages.push({ mqttType: 'PUBLISH', text });
        }
      }

      offset = idx + remLen;
    }

    return messages;
  }

  connectBroker(roomCode) {
    const brokers = this.getBrokers();

    // Always attach BroadcastChannel as instant zero-latency local-device bridge alongside WSS!
    if (typeof window.BroadcastChannel !== 'undefined') {
      try {
        this.bc = new window.BroadcastChannel(this.getTopic(roomCode));
        this.bc.onmessage = (ev) => {
          if (ev && ev.data) this.handleRawEnvelope(ev.data);
        };
      } catch (_) {}
    }

    const tryNext = (idx) => {
      return new Promise((resolve, reject) => {
        if (idx >= brokers.length) {
          if (this.bc) {
            this.transport = 'broadcast';
            resolve({ brokerName: 'Mạng Nội Bộ Trình Duyệt' });
            return;
          }
          reject(new Error('Không thể kết nối máy chủ phòng đấu! Vui lòng kiểm tra kết nối mạng Wi-Fi / 4G.'));
          return;
        }

        const broker = brokers[idx];
        if (this.onStatusChange) {
          this.onStatusChange(`🔄 Đang kết nối máy chủ tín hiệu #${idx + 1} (${broker.name})...`);
        }

        let settled = false;
        let ws;
        try {
          ws = new window.WebSocket(broker.url, 'mqtt');
          ws.binaryType = 'arraybuffer';
        } catch (err) {
          tryNext(idx + 1).then(resolve).catch(reject);
          return;
        }

        const timer = setTimeout(() => {
          if (!settled) {
            settled = true;
            try { ws.close(); } catch (_) {}
            tryNext(idx + 1).then(resolve).catch(reject);
          }
        }, 5500);

        ws.onopen = () => {
          try {
            ws.send(this.buildConnectPacket(`${this.clientId}_${idx}`));
          } catch (_) {}
        };

        ws.onmessage = (event) => {
          const packets = this.parseIncomingMqttPackets(event.data);
          for (const pkt of packets) {
            if (pkt.mqttType === 'CONNACK' && pkt.returnCode === 0) {
              ws.send(this.buildSubscribePacket(this.getTopic(roomCode), 1));
            } else if (pkt.mqttType === 'SUBACK') {
              if (!settled) {
                settled = true;
                clearTimeout(timer);
                this.ws = ws;
                this.transport = 'mqtt';
                this.startKeepAlive();
                resolve({ brokerName: broker.name });
              }
            } else if (pkt.mqttType === 'PUBLISH') {
              try {
                const parsed = JSON.parse(pkt.text);
                this.handleRawEnvelope(parsed);
              } catch (_) {}
            }
          }
        };

        ws.onerror = () => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            try { ws.close(); } catch (_) {}
            tryNext(idx + 1).then(resolve).catch(reject);
          }
        };

        ws.onclose = () => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            tryNext(idx + 1).then(resolve).catch(reject);
          } else if (this.ws === ws && this.roomOpen) {
            // Unexpected mid-game socket drop -> Notify disconnect
            const wasConn = this.connected;
            this.connected = false;
            if (wasConn && this.onDisconnect) {
              this.onDisconnect();
            }
          }
        };
      });
    };

    return tryNext(0);
  }

  startKeepAlive() {
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.pingTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === 1) {
        try {
          this.ws.send(this.buildPingReqPacket());
        } catch (_) {}
      }
    }, 22000);
  }

  rawSend(obj) {
    const envelope = {
      ...obj,
      _from: this.clientId,
      _seq: `${this.clientId}_${this.seqCounter++}`,
      _room: this.roomCode
    };
    const json = JSON.stringify(envelope);

    if (this.ws && this.ws.readyState === 1) {
      try {
        this.ws.send(this.buildPublishPacket(this.getTopic(this.roomCode), json));
      } catch (_) {}
    }

    if (this.bc) {
      try {
        this.bc.postMessage(envelope);
      } catch (_) {}
    }
  }

  handleRawEnvelope(env) {
    if (!env || env._from === this.clientId || env._room !== this.roomCode) return;
    if (env._seq && this.seenSeq.has(env._seq)) return;
    if (env._seq) {
      this.seenSeq.add(env._seq);
      if (this.seenSeq.size > 300) {
        const first = this.seenSeq.values().next().value;
        this.seenSeq.delete(first);
      }
    }

    // System handshake events
    if (env._sys === 'JOIN_REQUEST' && this.role === 'host') {
      if (this.participants.length >= 2 && this.participants[1].clientId !== env._from) {
        this.rawSend({ _sys: 'ROOM_FULL', targetClient: env._from });
        return;
      }

      const guestEntry = {
        id: 2,
        clientId: env._from,
        name: this.sanitizeUsername(env.username, 'Đối Thủ'),
        charId: env.charId || 'duke',
        deck: env.deck || null,
        roleLabel: 'Người Tham Gia'
      };

      this.participants = [this.participants[0], guestEntry];
      this.connected = true;

      this.rawSend({
        _sys: 'ROOM_STATE',
        targetClient: env._from,
        bestOf: this.bestOf,
        participants: this.participants.map(p => ({
          id: p.id,
          name: p.name,
          charId: p.charId,
          roleLabel: p.roleLabel
        }))
      });

      if (this.onStatusChange) {
        this.onStatusChange(`✅ [${guestEntry.name}] đã vào phòng! Bạn có thể bấm BẮT ĐẦU TRẬN ĐẤU ngay.`);
      }
      if (this.onRoomUpdate) {
        this.onRoomUpdate(this.participants, this.bestOf);
      }
      return;
    }

    if (env._sys === 'ROOM_STATE' && this.role === 'guest') {
      if (env.targetClient && env.targetClient !== this.clientId) return;
      this.bestOf = env.bestOf || 1;
      this.participants = env.participants || [];
      this.connected = true;
      if (this.resolvePendingJoin) {
        const fn = this.resolvePendingJoin;
        this.resolvePendingJoin = null;
        this.rejectPendingJoin = null;
        fn({ roomCode: this.roomCode, participants: this.participants, bestOf: this.bestOf });
      }
      if (this.onRoomUpdate) {
        this.onRoomUpdate(this.participants, this.bestOf);
      }
      return;
    }

    if (env._sys === 'ROOM_FULL' && this.role === 'guest') {
      if (env.targetClient === this.clientId && this.rejectPendingJoin) {
        const rj = this.rejectPendingJoin;
        this.resolvePendingJoin = null;
        this.rejectPendingJoin = null;
        rj(new Error('Phòng này đã đủ 2 người chơi!'));
      }
      return;
    }

    if (env._sys === 'HOST_SETTINGS' && this.role === 'guest') {
      this.bestOf = env.bestOf || 1;
      if (env.participants) this.participants = env.participants;
      if (this.onRoomUpdate) {
        this.onRoomUpdate(this.participants, this.bestOf);
      }
      return;
    }

    if (env._sys === 'LEAVE') {
      if (this.role === 'host' && env.playerId === 2) {
        this.connected = false;
        this.participants = this.participants.slice(0, 1);
        if (this.onStatusChange) {
          this.onStatusChange('⚠️ Người tham gia đã rời phòng. Đang chờ người chơi mới...');
        }
        if (this.onRoomUpdate) {
          this.onRoomUpdate(this.participants, this.bestOf);
        }
      }
      if (this.onDisconnect) {
        this.onDisconnect();
      }
      return;
    }

    // Regular Gameplay Packet
    if (env.payload && this.onMessage) {
      this.onMessage(env.payload);
    }
  }

  async hostRoom({ username, charId, deck, bestOf = 1 }) {
    this.cleanup();
    this.role = 'host';
    this.myPlayerId = 1;
    this.username = this.sanitizeUsername(username, 'Chủ Phòng');
    this.bestOf = bestOf === 3 ? 3 : 1;
    this.roomCode = this.generateCode();

    const connInfo = await this.connectBroker(this.roomCode);
    this.roomOpen = true;
    this.participants = [
      {
        id: 1,
        clientId: this.clientId,
        name: this.username,
        charId: charId || 'yugi',
        deck: deck || null,
        roleLabel: 'Chủ Phòng (P1)'
      }
    ];

    if (this.onStatusChange) {
      this.onStatusChange(`🟢 Đã tạo phòng [${this.roomCode}] qua ${connInfo.brokerName}. Đang chờ đối thủ vào...`);
    }
    if (this.onRoomUpdate) {
      this.onRoomUpdate(this.participants, this.bestOf);
    }

    return this.roomCode;
  }

  setBestOf(bestOf) {
    this.bestOf = bestOf === 3 ? 3 : 1;
    if (this.role === 'host' && this.roomOpen) {
      this.rawSend({
        _sys: 'HOST_SETTINGS',
        bestOf: this.bestOf,
        participants: this.participants.map(p => ({
          id: p.id,
          name: p.name,
          charId: p.charId,
          roleLabel: p.roleLabel
        }))
      });
      if (this.onRoomUpdate) {
        this.onRoomUpdate(this.participants, this.bestOf);
      }
    }
  }

  async joinRoom({ roomCode, username, charId, deck }) {
    this.cleanup();
    const clean = String(roomCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (clean.length < 4) {
      throw new Error('Vui lòng nhập mã phòng hợp lệ (6 ký tự, ví dụ: YUGI88)!');
    }

    this.role = 'guest';
    this.myPlayerId = 2;
    this.roomCode = clean;
    this.username = this.sanitizeUsername(username, 'Khách Đấu');

    await this.connectBroker(clean);
    this.roomOpen = true;

    if (this.onStatusChange) {
      this.onStatusChange(`🔍 Đang tìm và xin vào phòng [${clean}]...`);
    }

    return new Promise((resolve, reject) => {
      this.resolvePendingJoin = resolve;
      this.rejectPendingJoin = reject;

      const sendJoinReq = () => {
        if (!this.connected && this.roomOpen) {
          this.rawSend({
            _sys: 'JOIN_REQUEST',
            username: this.username,
            charId: charId || 'duke',
            deck: deck || null
          });
        }
      };

      sendJoinReq();
      const retryInterval = setInterval(() => {
        if (this.connected || !this.roomOpen) {
          clearInterval(retryInterval);
        } else {
          sendJoinReq();
        }
      }, 1800);

      setTimeout(() => {
        clearInterval(retryInterval);
        if (!this.connected && this.rejectPendingJoin) {
          this.resolvePendingJoin = null;
          this.rejectPendingJoin = null;
          this.cleanup();
          reject(new Error(`Không tìm thấy phòng [${clean}] hoặc Chủ Phòng đã thoát!`));
        }
      }, 9500);
    });
  }

  send(payload) {
    if (this.roomOpen) {
      this.rawSend({ payload });
    }
  }
}

window.DDMOnline = new DDMOnlineManager();
