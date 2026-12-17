/// <reference types="vite/client" />
/// <reference types="./store/types/index" />
/// <reference types="./api/@types/api" />
/// <reference types="./api/@types/lottery" />

declare module '*.vue' {
  import { DefineComponent } from 'vue';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/ban-types
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

interface ImportMetaEnv {
  readonly VITE_APP_TYPE: string;
}

declare const ALL_Configs: {
  baseURL: string;
  defaultThemeIndex: number;
};

declare module 'uqrcodejs';
