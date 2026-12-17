document.addEventListener('UniAppJSBridgeReady', function () {
  uni.getEnv((e) => {
    if (e.plus) {
      EnvTyp = 'plus';
    } else if (e.h5) {
      EnvTyp = 'h5';
    }
    console.log(EnvTyp);
    sendWV('init', { typ: 'init', EnvTyp });

    const showPageEvent = new CustomEvent('showPageEvent', {
      detail: { message: '展示完成' } // 你可以传任意数据
    });
    window.dispatchEvent(showPageEvent);
  });

  function postMessage(a, b) {
    let data;
    try {
      data = JSON.parse(a);
    } catch (error) {
      try {
        data = JSON.parse(b);
      } catch (error) {}
    }
    if (data.domain) {
      try {
        // if (plus) plus.runtime.openWeb(data.domain);
        if (plus) plus.runtime.openURL(data.domain);
      } catch (error) {}
    }
  }
  window.jsBridge = { postMessage };
  window.webkit = {
    messageHandlers: {
      jsBridge: { postMessage }
    }
  };
});

window.addEventListener('message', (ev) => {
  if (ev.data?.type == 'call-msg') {
    const data = ev.data.data;
    try {
      if (typeof data == 'object') {
        WVMessage(data);
      } else {
        const strData = JSON.parse(data);
        WVMessage(strData);
      }
    } catch (error) {
      // console.log('无效传参');
    }
  }
});

const _MsgBinds = {};
function WVMessage(ev) {
  Object.values(_MsgBinds).forEach((x) => {
    // 执行
    if (typeof x == 'function') {
      x(ev);
    }
  });
}

function WVNameMessage(name, ev) {
  const fun = _MsgBinds[name];
  if (typeof fun == 'function') {
    fun(ev);
  }
}

function WVMessageBind(name, call) {
  _MsgBinds[name] = call;
}
function WVMessageDel(name) {
  delete _MsgBinds[name];
}
async function sendWV(uuid, msg) {
  msg.uuid = uuid;
  if (!window.EnvTyp) {
    await new Promise((res) => {
      uni.getEnv((e) => {
        if (e.plus) {
          window.EnvTyp = 'plus';
        } else if (e.h5) {
          window.EnvTyp = 'h5';
        }
        res(e);
      });
    });
  }
  switch (window.EnvTyp) {
    case 'plus':
      try {
        uni.postMessage({ data: msg }); // =>['1111']
      } catch (error) {}
      plus.storage.setItemAsync('plus-send-msg', JSON.stringify(msg), () => {
        document.title = '内嵌_' + new Date().getTime();
      });
      break;
    case 'h5':
      window.parent.postMessage({ type: 'send-msg', data: [msg] }, '*');
      break;
  }
}
