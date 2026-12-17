// 通讯
import { useMsg } from '@/store';

export function creactPostMessage(bind?: { msg: (ev: Record<string, string | number | boolean>) => void; name: string }) {
  const mMsg = useMsg();
  bind && mMsg.addMsg(bind.msg, bind.name);
  //  await plus.storage.getItemAsync('')
  return {
    msg: mMsg.rMsg.bind(mMsg),
    send: mMsg.send.bind(mMsg)
  };
}
