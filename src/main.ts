import { createSSRApp } from 'vue';

import App from './App.vue';
import pinia, { useUser } from './store';
import './sass/tailwind.css';
import i18n, { initLang, t } from './i18n';
import gitCommit from './version';
import directive from '@/directive';
import '@/utils/blob-polyfill';
import pagesJson from "@/pages.json";

// import VConsole from 'vconsole';

// #ifdef H5

// #endif
if (process.env.VUE_APP_PLATFORM === 'h5') {

    const pagesConfig = pagesJson.pages || [];
    const validPaths = pagesConfig.map((p) => '/' + p.path);

    window.addEventListener('hashchange', () => {
        const fullHash = location.hash        // 如 #/pages/xxx/not-exist?id=1
        const hash = fullHash.split('?')[0]   // 提取路径部分  /pages/xxx/not-exist
            .replace('#', '')
        const isValidPath = validPaths.includes(hash)
        if (!isValidPath && !fullHash.startsWith('#/?')) {
            // 解析扫码 URL
            const [path, queryString] = fullHash.split('?');
            const params = new URLSearchParams(queryString || '');
            const code = params.get('code');
            const uid = params.get('uid');
            const aUid = params.get('aUid') || params.get('agentUid');
            const short = params.get('short');
            const promoId = params.get('promo_id');
            if (promoId) {
                uni.setStorageSync('registerPromoId', promoId);
            }
            if (uid) {
                // 保存到本地（可选）
                uni.setStorageSync('registerUid', uid);
                uni.setStorageSync('showUp', true);
                const mUser = useUser()
                mUser.popupSign('up1')
                uni.setStorageSync('showUp', false);
                // 重启到首页，并带上 code
                uni.reLaunch({ url: `/pages/view/index?uid=` + uid });
                return
            } else if (aUid) {
                // 保存到本地（可选）
                uni.setStorageSync('registerAgentUid', aUid);
                uni.setStorageSync('showUp', true);
                const mUser = useUser()
                mUser.popupSign('up1')
                uni.setStorageSync('showUp', false);
                // 重启到首页，并带上 aUid
                uni.reLaunch({ url: `/pages/view/index?aUid=` + aUid });
                return
            } else if (code) {
                // 保存到本地（可选）
                uni.setStorageSync('registerCode', code);
                uni.setStorageSync('showUp', true);
                const mUser = useUser()
                mUser.popupSign('up1')
                uni.setStorageSync('showUp', false);
                // 重启到首页，并带上 code
                uni.reLaunch({ url: `/pages/view/index` });
                return
            } else {
                uni.setStorageSync('showUp', false);
            }

            // 把参数带到目标页
            uni.reLaunch({
                url: `/pages/view/index`
            }).then(() => {

            })
        }
    })
}

export function createApp() {
    const app = createSSRApp(App);
    app.use(pinia);
    app.use(i18n);
    app.use(directive);
    app.use(() => initLang());
    app.config.globalProperties.$t = t; // 👈 很关键！
    console.log(gitCommit);
    // #ifdef H5
    document.body.setAttribute('git-commit-id', gitCommit);
    // 挂载首页持久化组件到 __home_container__（与主 app 共享 pinia，同一 JS 上下文，无需 iframe 通信）
    import('./HomeApp.vue').then(({ default: HomeApp }) => {
        const homeEl = document.getElementById('__home_container__');
        if (homeEl) {
            const homeApp = createSSRApp(HomeApp);
            homeApp.use(pinia);
            homeApp.use(i18n);
            homeApp.use(directive);
            homeApp.use(() => initLang());
            homeApp.config.globalProperties.$t = t;
            homeApp.mount(homeEl);
        }
    });
    // #endif
    // // #ifdef APP
    // const homeContainerEl = document.getElementById('__home_container__');
    // if (homeContainerEl) homeContainerEl.style.display = 'none';
    // // #endif

    return { app };
}
