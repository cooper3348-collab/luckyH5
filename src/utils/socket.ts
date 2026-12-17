import { EMsgTyp } from '@/api/im/message';
import {UA} from "@/api/axios/bootstrap";

export default class UniWebSocketClient {
  private socketTask: UniApp.SocketTask | null = null;
  private reconnectInterval = 1000;
  private maxReconnectInterval = 60000;
  private pingInterval = 25000;
  private pingTimeout = 10000;
  private pingTimer: number | null = null;
  private reconnectTimer: number | null = null;
  private pingTimeoutInter?: number;

  private reconnectAttempts = 0;
  private generation = 0;
  private isReconnecting = false;
  private isManuallyClosed = false;

  private mOpen: () => void;
  private mMsg: (e: any) => void;
  private urlToken: () => Promise<{ url: string; token: string }>;
  private mInfoFun?: (data: { state: -1 | 0 | 1 | 2 | 3; msg: string }) => void;

  constructor(
      onopen: () => void,
      onmessage: (e: any) => void,
      getToken: () => Promise<{ url: string; token: string }>,
      showInfo?: (data: { state: -1 | 0 | 1 | 2 | 3; msg: string }) => void
  ) {
    this.mOpen = onopen;
    this.mMsg = onmessage;
    this.urlToken = getToken;
    this.mInfoFun = showInfo;
    this.connect();
  }

  /** 绑定 socket 事件 */
  private openBind(socket: UniApp.SocketTask) {
    socket.onMessage((event) => {
      if (socket !== this.socketTask) return;
      if (this.pingTimeoutInter) {
        clearTimeout(this.pingTimeoutInter);
        this.pingTimeoutInter = undefined;
      }

      const msg = event.data as string;

      if (!msg.includes('type:pong')) {
        this.mMsg(event);
      } else if (msg.includes('in hub:false')) {
        console.log('[WS] 服务移除，正在断开重试！');
        this.mInfoFun?.({ state: 3, msg: '<t=服务移除，正在断开重试！' });
        socket.close({ reason: '<t=网络波动，重试中' });
      }
    });

    socket.onClose((res) => {
      if (socket !== this.socketTask) return;
      console.info('[WS] 连接关闭：', res);
      if (res?.code === 1000 && res?.reason === 'seize') {
        console.info('[WS] 收到服务器 bye，停止重连');
        this.isManuallyClosed = true;
        this.cleanUp();
        return;
      }
      if (!this.isManuallyClosed) {
        this.isReconnecting = false;
        this.mInfoFun?.({ state: 3, msg: res.reason || '<t=连接断开' });
        this.handleDisconnect();
      }
    });

    socket.onError((err) => {
      if (socket !== this.socketTask) return;
      console.error('[WS] ❌ 出错:', err);
      this.isReconnecting = false;
      this.mInfoFun?.({ state: 2, msg: '<t=连接出错' });
      this.handleDisconnect();
    });
  }

  /** 建立连接（初次 / 重连） */
  private async connect(type: 'init' | 'reconnect' = 'init') {
    console.log('[WS] 连接中...', { isReconnecting: this.isReconnecting, type });

    const readyState = (this.socketTask as any)?.readyState;

    // 如果已经连接，跳过
    if (readyState === 1) {
      console.log('[WS] 已连接中，跳过新建连接');
      return;
    }

    // 防止重复重连
    if (this.isReconnecting && type === 'reconnect') {
      console.log('[WS] 已在重连中，跳过重复连接');
      return;
    }
    if (type === 'reconnect') this.isReconnecting = true;

    this.isManuallyClosed = false;

    const generation = ++this.generation;
    let url = '';
    let token = '';
    try {
      ({ url, token } = await this.urlToken());
    } catch (e) {
      console.error('[WS] 获取 token 失败', e);
      this.isReconnecting = false;
      this.mInfoFun?.({ state: -1, msg: '<t=令牌获取失败' });
      this.reconnect();
      return;
    }

    if (generation !== this.generation || this.isManuallyClosed) return;
    if (!token) {
      console.warn('[WS] token 丢失，无法连接');
      this.mInfoFun?.({ state: -1, msg: '<t=令牌丢失' });
      this.isReconnecting = false;
      return;
    }

    this.mInfoFun?.({ state: 0, msg: type === 'init' ? '<t=连接中...' : '<t=重连中...' });

    const oldSocket = this.socketTask;

    const socket = uni.connectSocket({
      url,
      header:{
          "UA": UA,
      },
      success: () => console.log('[WS] connectSocket success'),
      fail: (err) => {
        console.error('[WS] connectSocket fail', err);
        this.isReconnecting = false;
        this.mInfoFun?.({ state: 2, msg: '<t=连接失败' });
        this.handleDisconnect();
      },
    });

    // 握手阶段也可能只收到关闭事件；尚未打开的连接同样按退避规则重试。
    socket.onClose(() => {
      if (generation !== this.generation || this.isManuallyClosed || socket === this.socketTask) return;
      this.isReconnecting = false;
      this.handleDisconnect();
    });
    socket.onOpen(() => {
      if (generation !== this.generation || this.isManuallyClosed) { socket.close({}); return; }
      this.reconnectAttempts = 0;
      console.log('[WS] ✅ 连接成功');
      this.isReconnecting = false;
      this.reconnectInterval = 1000;
      this.socketTask = socket;

      this.openBind(socket);
      this.startPing();
      this.mOpen();

      this.mInfoFun?.({ state: 1, msg: '<t=连接成功' });

      try { oldSocket?.close({}); } catch {}
    });

    socket.onError((err) => {
      if (generation !== this.generation || this.isManuallyClosed) return;
      console.error('[WS] ❌ 连接异常:', err);
      this.isReconnecting = false;
      this.mInfoFun?.({ state: 2, msg: '<t=连接出错' });
      this.handleDisconnect();
    });

    // ⏱️ 超时保护：防止卡死
    setTimeout(() => {
      if (generation === this.generation && this.isReconnecting) {
        console.warn('[WS] ⏱️ 连接超时，重置状态');
        this.isReconnecting = false;
      }
    }, 15000);
  }

  /** 发送消息 */
  public send(msg: any) {
    if (!this.socketTask) {
      console.info('[WS] socketTask 不存在，无法发送');
      return;
    }

    try {
      if (typeof msg === 'object') {
        if ((!msg.Receiver || msg.Receiver === 'undefined') && msg.MsgTyp === EMsgTyp.MSG_TYP_ROOM_SUBSCRIBE) return;
        this.socketTask.send({ data: JSON.stringify(msg) });
      } else {
        this.socketTask.send({ data: msg });
      }
    } catch (error) {
      console.error('[WS] send msg error:', error);
    }
  }

  /** 开始心跳 */
  private startPing() {
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.pingTimer = setInterval(async () => {
      try {
        const { token } = await this.urlToken();
        if (!token || this.isManuallyClosed) return;
        if (this.socketTask) {
          this.feedTimeout();
          this.socketTask.send({ data: 'type:ping' });
        }
      } catch {
        // 统一令牌刷新已负责退避；不从心跳另起刷新或退出登录。
      }
    }, this.pingInterval) as any as number;
  }

  /** 心跳超时检测 */
  private feedTimeout() {
    if (this.pingTimeoutInter) clearTimeout(this.pingTimeoutInter);
    this.pingTimeoutInter = setTimeout(() => {
      console.info('[WS] ⚠️ Ping timeout');
      this.handleDisconnect();
    }, this.pingTimeout) as any as number;
  }

  /** 处理断开 */
  private handleDisconnect() {
    if (this.isManuallyClosed) return;
    console.log('[WS] handleDisconnect');
    this.reconnect();
  }

  /** 重连逻辑（指数回退） */
  private reconnect() {
    if (this.reconnectAttempts >= 10) {
      this.mInfoFun?.({state: -1, msg: '<t=重连次数已达上限，请手动重试'});
      return;
    }
    if (this.isReconnecting) {
      console.log('[WS] 已在重连中，跳过重复调用');
      return;
    }
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);

    this.reconnectAttempts++;
    this.reconnectTimer = setTimeout(async () => {
      console.log(`[WS] Reconnecting... (${this.reconnectInterval}ms)`);

      const readyState = (this.socketTask as any)?.readyState;
      if (readyState === 1) {
        console.log('[WS] 重连前检测：连接仍有效，跳过重连');
        this.isReconnecting = false;
        return;
      }

      try {
        await this.connect('reconnect');
      } catch (e) {
        console.error('[WS] reconnect error', e);
      }

      // 超时保护（20s后复位）
      setTimeout(() => {
        if (this.isReconnecting) {
          console.log('[WS] 重连超时，状态复位');
          this.isReconnecting = false;
        }
      }, 20000);

      this.reconnectInterval = Math.min(this.reconnectInterval * 2, this.maxReconnectInterval);
    }, this.reconnectInterval) as any as number;
  }

  /** 主动触发连接（例如应用前台时） */
  public open() {
    console.log('[WS] 🧩 open() 调用');
    this.reconnectAttempts = 0;
    if (this.isReconnecting) return;

    const socket = this.socketTask as (UniApp.SocketTask & { readyState?: number }) | null;
    const ready = socket?.readyState;

    if (!socket || ready !== 1) {
      console.log('[WS] 无连接或僵尸连接，重连');
      this.isManuallyClosed = false;
      this.reconnect();
    } else {
      this.mOpen();
    }
  }

  /** 清理计时器 */
  private cleanUp() {
    if (this.pingTimer) clearInterval(this.pingTimer);
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.pingTimeoutInter) clearTimeout(this.pingTimeoutInter);
  }

  /** 手动关闭连接 */
  public close(autoReconnect = false) {
    console.log('[WS] 手动关闭');
    this.generation++;
    this.isManuallyClosed = !autoReconnect;
    this.isReconnecting = false;
    this.cleanUp();
    try { this.socketTask?.close({}); } catch {}
  }

  /** 测试：模拟 Ping 超时 */
  public simulatePingTimeout() {
    console.warn('[WS] 🧪 手动触发 Ping 超时');
    if (this.pingTimeoutInter) clearTimeout(this.pingTimeoutInter);
    this.handleDisconnect();
  }
}
