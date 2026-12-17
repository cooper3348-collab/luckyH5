// 我是配置
window.ALL_Configs = {
  baseURL: 'https://3rd.lucky999.dev', //location.origin
  defaultThemeIndex: 2 // 默认主题下标（内置默认主题时只需改这里2是紫色 3是橙色）
};

(function () {


  let vConsole = null;
  let wsPlugin = null;

  // WS 插件类定义
  class WsPlugin extends window.VConsole.VConsolePlugin {
    constructor() {
      super('ws', 'WS');
      this.logs = [];
    }

    onRenderTab(callback) {
      callback('<div id="vconsole-ws-log"></div>');
      this.render();
    }

    onShow() {
      this.render();
    }

    addLog(log) {
      this.logs.push(log);
      if (this.logs.length > 200) this.logs.shift();
      this.render();
    }

    render() {
      const header = `
        <thead>
          <tr>
            <th class="col-time">时间</th>
            <th class="col-dir">方向</th>
            <th class="col-msg">内容</th>
          </tr>
        </thead>`;

      const rows = this.logs.map((log, index) => `
        <tr>
          <td class="col-time">${log.time}</td>
          <td class="col-dir">
            <span class="tag ${log.direction.includes('SEND') ? 'send' : log.direction.includes('RECV') ? 'recv' : 'other'}">${log.direction}</span>
          </td>
          <td class="col-msg" onclick="window.vConsoleWs.showDetail(${index})" title="点击查看完整内容">
            ${log.data.replace(/</g, '&lt;').replace(/>/g, '&gt;')}
          </td>
        </tr>`).join('');

      const table = `
        <table class="ws-table">
          ${header}
          <tbody>${rows}</tbody>
        </table>`;

      const html = `
        <style>
          .ws-container {
            padding: 8px;
            overflow-y: auto;
            background: #fff;
            font-family: "Courier New", monospace;
            font-size: 12px;
          }
          .ws-toolbar {
            text-align: right;
            margin-bottom: 6px;
          }
          .ws-clear-btn {
            background: #f44336;
            border: none;
            color: #fff;
            padding: 5px 10px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 12px;
          }
          .ws-clear-btn:hover {
            background: #d32f2f;
          }
          .ws-table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
          }
          .ws-table th, .ws-table td {
            padding: 6px 8px;
            border-bottom: 1px solid #e0e0e0;
            vertical-align: top;
            word-break: break-word;
          }
          .ws-table tbody tr:nth-child(odd) {
            background-color: #fafafa;
          }
          .ws-table tbody tr:hover {
            background-color: #f1f1f1;
          }
          .col-time {
            width: 80px;
            color: #555;
            white-space: nowrap;
          }
          .col-dir {
            width: 60px;
            text-align: center;
          }
          .tag {
            display: inline-block;
            padding: 2px 6px;
            border-radius: 3px;
            font-size: 11px;
            font-weight: bold;
            color: #fff;
          }
          .send { background-color: #4caf50; }
          .recv { background-color: #2196f3; }
          .other { background-color: #9e9e9e; }
          .col-msg {
           
            overflow: hidden;
            position: relative;
            cursor: pointer;
          
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
          }
          .ws-modal {
            position: fixed;
            z-index: 9999;
            left: 0; top: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .ws-modal-content {
            background: #fff;
            padding: 16px;
            max-width: 90%;
            max-height: 80vh;
            overflow: auto;
            border-radius: 6px;
            font-size: 12px;
            white-space: pre-wrap;
            font-family: monospace;
            box-shadow: 0 4px 20px rgba(0,0,0,0.3);
            position: relative;
          }
          .ws-modal-close {
            position: absolute;
            top: 6px; right: 10px;
            font-size: 14px;
            cursor: pointer;
            color: #888;
          }
        </style>
        <div class="ws-container">
          <div class="ws-toolbar">
            <button class="ws-clear-btn" onclick="window.vConsoleWs.clear()">🧹 清空日志</button>
          </div>
          ${table}
        </div>
        <div id="ws-modal" class="ws-modal" style="display:none;" onclick="window.vConsoleWs.hideDetail(event)">
          <div class="ws-modal-content" onclick="event.stopPropagation()">
            <div class="ws-modal-close" onclick="window.vConsoleWs.hideDetail()">✖</div>
            <div id="ws-modal-text">内容</div>
          </div>
        </div>`;

      const el = document.getElementById('vconsole-ws-log');
      if (el) el.innerHTML = html;
    }
  }

  // 初始化 vConsole 和 WS 插件
  function initVConsole() {
    if (vConsole) return;
    vConsole = new window.VConsole();
    wsPlugin = new WsPlugin();
    vConsole.addPlugin(wsPlugin);

    // 自动 hook WebSocket
    (function hookWebSocket() {
      const OriginalWS = window.WebSocket;
      window.WebSocket = function (url, protocols) {
        const ws = new OriginalWS(url, protocols);
        const now = () => new Date().toLocaleTimeString();

        window.vConsoleWs.addLog({ time: now(), direction: 'OPEN', data: url });

        ws.addEventListener('message', (e) => {
          window.vConsoleWs.addLog({ time: now(), direction: '↓ RECV', data: e.data });
        });

        ws.addEventListener('close', () => {
          window.vConsoleWs.addLog({ time: now(), direction: 'CLOSE', data: url });
        });

        ws.addEventListener('error', () => {
          window.vConsoleWs.addLog({ time: now(), direction: 'ERROR', data: url });
        });

        const origSend = ws.send;
        ws.send = function (data) {
          window.vConsoleWs.addLog({ time: now(), direction: '↑ SEND', data });
          return origSend.call(this, data);
        };

        return ws;
      };
    })();
  }

  // 销毁 vConsole
  function destroyVConsole() {
    if (!vConsole) return;
    vConsole.destroy();
    vConsole = null;
    wsPlugin = null;
  }

  // 暴露给外部全局对象
  window.vConsoleWs = {
    addLog: (msg, direction = 'INFO') => {
      if (!wsPlugin) return;
      const log = typeof msg === 'string' ? {
        time: new Date().toLocaleTimeString(),
        direction,
        data: msg
      } : msg;
      wsPlugin.addLog(log);
    },
    clear: () => {
      if (!wsPlugin) return;
      wsPlugin.logs = [];
      wsPlugin.render();
    },
    showDetail: (index) => {
      if (!wsPlugin) return;
      const log = wsPlugin.logs[index];
      const content = document.getElementById('ws-modal-text');
      const modal = document.getElementById('ws-modal');
      if (log && content && modal) {
        content.textContent = log.data;
        modal.style.display = 'flex';
      }
    },
    hideDetail: () => {
      const modal = document.getElementById('ws-modal');
      if (modal) modal.style.display = 'none';
    },
    init: () => initVConsole(),
    destroy: () => destroyVConsole()
  };
  console.log(123123123123123)
  // 监听用户数据 ConsoleSwitch 触发的自定义事件
  window.addEventListener('ConsoleSwitch', function (event) {
    console.log('[ConsoleSwitch]', event);
    const { type } = event.detail || {};
    if (type === 'eruda-init') {
      window.vConsoleWs?.init?.();
    } else if (type === 'eruda-destroy') {
      window.vConsoleWs?.destroy?.();
    }
  });
})();
