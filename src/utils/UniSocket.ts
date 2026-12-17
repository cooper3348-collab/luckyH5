/**
 * 抹平和web的差异
 */
class UniSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;
  private task?: UniApp.SocketTask;
  private _readyState = UniSocket.CONNECTING;

  public onopen: ((res: any) => void) | null = null;
  public onmessage: ((res: { data: any }) => void) | null = null;
  public onerror: ((err: any) => void) | null = null;
  public onclose: ((res: any) => void) | null = null;

  constructor(url: string) {
    const socketTaskOrPromise = uni.connectSocket({ url });
    const bindEvents = (task: UniApp.SocketTask) => {
      this.task = task;
      task.onOpen((res) => {
        this._readyState = UniSocket.OPEN;
        this.onopen?.(res);
      });
      task.onMessage((res) => this.onmessage?.(res));
      task.onError((err) => {
        this._readyState = UniSocket.CLOSED;
        this.onerror?.(err);
      });
      task.onClose((res) => {
        this._readyState = UniSocket.CLOSED;
        this.onclose?.(res);
      });
    };

    if (socketTaskOrPromise instanceof Promise) {
      socketTaskOrPromise.then(bindEvents);
    } else {
      bindEvents(socketTaskOrPromise as UniApp.SocketTask);
    }
  }

  send(data: string | ArrayBuffer) {
    if (this._readyState === UniSocket.OPEN) {
      this.task?.send({ data });
    } else {
      console.warn('WebSocket not open, message not sent:', data);
    }
  }

  close(code?: number, reason?: string) {
    this._readyState = UniSocket.CLOSING;
    this.task?.close({ code, reason });
  }

  get readyState() {
    return this._readyState;
  }
}
