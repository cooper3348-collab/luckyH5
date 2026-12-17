export default class UniWebSocketClient {
  private reconnectInterval = 1000;
  private maxReconnectInterval = 3000;
  private pingInterval = 30000;
  private pingTimeout = 2000;
  private pingTimer: number | null = null;
  private reconnectTimer: number | null = null;
  private pingTimeoutInter: number | undefined;
  private isConnected: boolean = false;
  private isConnecting: boolean = false;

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
    this.connect('init');
  }

  private async connect(type: 'init' | 'reconnect' = 'init') {
    const { url, token } = await this.urlToken();
    if (!token) {
      this.mInfoFun?.({ state: -1, msg: "<t=令牌丢失" });
      return;
    }else{
      if(type=='init'){
        this.mInfoFun?.({ state: 0, msg: '<t=连接中...' });
      }else{
        this.mInfoFun?.({ state: 0, msg: '<t=重连中...' });
      }
    }

    // 发起连接
    this.isConnecting=true
    uni.onSocketOpen(() => {
      this.reconnectInterval = 1000;
      this.startPing();
      this.isConnected = true;
      this.isConnecting = false;
      console.log("Socket 连接成功");
      this.mOpen();
      this.mInfoFun?.({ state: 1, msg: "<t=连接成功" });
    });

    uni.onSocketMessage((res) => {
      if (this.pingTimeoutInter) {
        clearTimeout(this.pingTimeoutInter);
        this.pingTimeoutInter = undefined;
      }
      if (res.data !== "type:pong") {
        this.mMsg(res);
      }
    });

    uni.onSocketClose(() => {
      this.mInfoFun?.({ state: 3, msg: "<t=连接关闭" });
      this.handleDisconnect();
      this.isConnected = false;
      this.isConnecting = false;
    });

    uni.onSocketError((err) => {
      console.error("Socket error:", err);
      this.mInfoFun?.({ state: 2, msg: "<t=连接异常" });
      this.handleDisconnect();
    });
    uni.connectSocket({
      url: `${url}`,
      success: () => {
        console.log("Socket 连接请求发送成功");
      },
      fail: (err) => {
        console.error("Socket 连接失败", err);
        this.mInfoFun?.({ state: 2, msg: "<t=连接失败" });
        this.handleDisconnect();
      },
    });
  }

  public send(msg: any) {
    const sendData = typeof msg === "object" ? JSON.stringify(msg) : msg;
    uni.sendSocketMessage({
      data: sendData,
      success: () => {
        this.feedTimeout();
      },
      fail: (err) => {
        console.error("消息发送失败", err);
        this.handleDisconnect();
      },
    });
  }

  private startPing() {
    if (this.pingTimer) clearInterval(this.pingTimer);

    this.pingTimer = setInterval(() => {
      uni.sendSocketMessage({
        data: "type:ping",
        success: () => {
          this.feedTimeout();
        },
      });
    }, this.pingInterval);
  }

  private feedTimeout() {
    if (this.pingTimeoutInter) {
      clearTimeout(this.pingTimeoutInter);
    }
    this.pingTimeoutInter = setTimeout(() => {
      console.warn("Ping 超时，断线重连");
      this.handleDisconnect();
    }, this.pingTimeout);
  }

  private handleDisconnect() {
    uni.closeSocket();
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.reconnect();
  }

  private reconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.isConnected=false
    this.isConnecting = false;
    this.reconnectTimer = setTimeout(() => {
      console.log(`Reconnecting in ${this.reconnectInterval / 1000} 秒...`);
      this.connect('reconnect');
      this.reconnectInterval = Math.min(
        this.reconnectInterval * 2,
        this.maxReconnectInterval
      );
    }, this.reconnectInterval);
  }

  public open() {
    console.log("open=========="+this.isConnected)
    if (this.isConnected) {
      this.mOpen();
      return;
    }
    if(!this.isConnecting){
      this.connect('reconnect');
    }

  }
  public close() {
    uni.closeSocket();
  }
}
