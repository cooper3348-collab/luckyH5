import { uapi } from "./axios";

export function getNav<
  T = {
    BottomTab: string;
    Code: string;
  }
>() {
  return uapi({ method: 'POST', url: 'v1/theme_used' }) as Promise<ReqData<T>>;
}
