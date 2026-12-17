import { defineConfig } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';
import Components from '@uni-helper/vite-plugin-uni-components';
import AutoImport from 'unplugin-auto-import/vite';
import { NutResolver } from 'nutui-uniapp';
import I18nTool from 'vite-i18n-langtool';
import autoprefixer from 'autoprefixer';
// import vueJsx from '@vitejs/plugin-vue-jsx';
import tailwindcss from '@tailwindcss/postcss';
const isH5 = process.env.UNI_PLATFORM === 'h5';
const isAppDev = process.env.UNI_PLATFORM?.startsWith('app');
// https://vitejs.dev/config/
export default defineConfig(async () => {
  const appDevPlugins = isAppDev
    ? [(await import('./plugins/vitetemplateinject.mjs')).default(["<LogConsole ref='loggerConsole'></LogConsole>"])]
    : [];
  // 开发期给每个 DOM 注入 data-v-file="<文件相对路径>:<行号>"，方便在 Elements 面板定位来源。
  // 插件内部是 apply: 'serve'，只在 dev server 生效，打包产物不受影响。
  const injectDataVFile = (await import('./plugins/injectDataVFile.mjs')).default;
  return {
  plugins: [
    injectDataVFile(),
    I18nTool({
      files: ['.vue', '.ts', '.tsx'], // 匹配文件后缀
      funRegName: ['$t', 't'], // 提取方法
      strReg: '<t', // 匹配字段
      jsonOutPath: 'locale/langs/zh-Hans.json', // 输出语言文件路径
      ignoreDir: ['node_modules', 'dist', 'vue-h5','static','src/i18n' ], // 忽略的目录
      ignoreFiles: [], // 忽略的文件
      outlog: false, // 是否输出日志
      showMapFile: false, // 是否在终端输出匹配内容
      hmr: 'none', // WebSocket 热更新
      prefix: 'lang_',
      creactWsLangPath: 'src/i18n/hmr.ts' // 创建 HMR 文件
    }),
    // AutoImport({
    //   imports: [
    //     'vue',
    //     {
    //       'nutui-uniapp/composables': [
    //         // 在这里添加需要自动导入的API
    //         'useToast',
    //         'useNotify'
    //       ]
    //     }
    //   ]
    // }),
    Components({
      resolvers: [NutResolver()]
    }),
    ...(isAppDev ? appDevPlugins : []),
    uni()
  ],
  build: {
    terserOptions: {
      compress: {
        // drop_console: true,
        drop_debugger: true,
        dead_code: true
      }
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@import "@/custom_theme.scss";\n@import "nutui-uniapp/styles/variables.scss";\n`
      }
    },
    postcss: {
      plugins: [
        //@ts-ignore
        tailwindcss(),
        //@ts-ignore
        autoprefixer({
          overrideBrowserslist: ['Android 4.1', 'iOS 7.1', 'Chrome > 31', 'ff > 31', 'ie >= 8', '> 1%'],
          grid: true
        })
      ]
    }
  },
  server: {
    port: 4000,
    open: true,
    watch: {
      ignored: ['**/locale/langs/**'] // ✅ 忽略语言文件目录
    },
    proxy: {
      '/proxy': {
        target: 'http://43.199.85.15:9610',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/proxy/, '')
      },
      '/uapi': {
        target: 'https://lucky999.io/', // 本地接口地址 ,https://172.168.168.50:17000/
        changeOrigin: true,
        headers: {
          // Referer: 'https://lucky999.io/',
          Origin: 'https://lucky999.io'
        },
        rewrite: (path) => path.replace(/^\/uapi/, 'uapi/')
      },
      '3rd.lucky999.dev': {
        target: 'https://lucky999.io/', // 本地接口地址 ,https://172.168.168.50:17000/
        changeOrigin: true,
        headers: {
          // Referer: 'https://lucky999.io/',
          Origin: 'https://lucky999.io'
        },
        rewrite: (path) => path.replace('3rd.lucky999.dev', '3rd.lucky999.dev')
      },
      '/lottery': {
        target: 'https://lucky999.io/', // 本地接口地址 ,https://172.168.168.50:17000/
        changeOrigin: true,
        headers: {
          // Referer: 'https://lucky999.io/',
          Origin: 'https://lucky999.io'
        },
        rewrite: (path) => path.replace(/^\/lottery/, 'lottery/')
      },
      '/tgame': {
        // target: 'https://18.163.200.211:9515',
        target: 'https://lucky999.io/', // 本地接口地址 ,https://172.168.168.50:17000/
        changeOrigin: true,
        headers: {
          // Referer: 'https://lucky999.io/',
          Origin: 'https://lucky999.io'
        },
        rewrite: (path) => path.replace(/^\/tgame/, 'tgame/')
      },
      '/upay': {
        target: 'https://lucky999.io/', // 本地接口地址 ,https://172.168.168.50:17000/
        changeOrigin: true,
        headers: {
          // Referer: 'https://lucky999.io/',
          Origin: 'https://lucky999.io'
        },
        rewrite: (path) => path.replace(/^\/upay/, 'upay/')
      },
      '/file': {
        target: 'https://lucky999.io/', // 本地接口地址 ,https://172.168.168.50:17000/
        changeOrigin: true,
        headers: {
            Referer: 'https://lucky999.io/',
          Origin: 'https://lucky999.io'
        },
        rewrite: (path) => path.replace(/^\/file/, 'file/')
      },
      '/imfile': {
        target: 'https://lucky999.io/', // 本地接口地址 ,https://172.168.168.50:17000/
        changeOrigin: true,
        headers: {
          // Referer: 'https://lucky999.io/',
          Origin: 'https://lucky999.io'
        },
        rewrite: (path) => path.replace(/^\/imfile/, 'imfile/')
      },
      '/im': {
        target: 'https://lucky999.io/', // 本地接口地址 ,https://172.168.168.50:17000/
        changeOrigin: true,
        headers: {
          origin: 'https://lucky999.io'
          // Referer: 'https://lucky999.io/'
        },
        rewrite: (path) => path.replace(/^\/im/, 'im/')
      }
    }
  }
  }
})
