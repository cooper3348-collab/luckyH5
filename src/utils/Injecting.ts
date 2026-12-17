export const Injecting = (dragBox?: HTMLElement) => {
    // PG 等游戏在多指 touch / WebView 省电策略下，AudioContext 会被 suspend 导致静音
    // （现象：双指滑动后静音，App 切后台再切回则恢复）
    // 这里劫持 AudioContext 构造器收集实例，并在 touch / visibilitychange 等时机自动 resume
    // 注意：本函数会通过 Injecting.toString() 在 PG webview 内执行，所以守护逻辑必须内联在此
    (function installAudioGuard() {
        try {
            const w: any = window as any;
            // 仅 PG 等需要时才开启（由外部 evalJS 注入 __UMY_NEED_AUDIO_GUARD__ = true）
            if (!w.__UMY_NEED_AUDIO_GUARD__) return;
            if (w.__UMY_AUDIO_GUARD__) return;
            w.__UMY_AUDIO_GUARD__ = true;
            const ctxSet: Set<any> = new Set();
            const resumeAll = () => {
                ctxSet.forEach((ctx) => {
                    try {
                        if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
                            ctx.resume().catch(() => { });
                        }
                    } catch (e) { /* ignore */ }
                });
            };
            const wrap = (Orig: any) => {
                if (!Orig) return Orig;
                function Wrapped(this: any, ...args: any[]) {
                    const inst = new Orig(...args);
                    try { ctxSet.add(inst); } catch (e) { /* ignore */ }
                    try {
                        if (inst.state === 'suspended' && typeof inst.resume === 'function') {
                            inst.resume().catch(() => { });
                        }
                    } catch (e) { /* ignore */ }
                    return inst;
                }
                Wrapped.prototype = Orig.prototype;
                try { Object.setPrototypeOf(Wrapped, Orig); } catch (e) { /* ignore */ }
                return Wrapped;
            };
            if (w.AudioContext) w.AudioContext = wrap(w.AudioContext);
            if (w.webkitAudioContext) w.webkitAudioContext = wrap(w.webkitAudioContext);
            document.addEventListener('touchstart', resumeAll, { capture: true, passive: true });
            document.addEventListener('touchend', resumeAll, { capture: true, passive: true });
            document.addEventListener('touchcancel', resumeAll, { capture: true, passive: true });
            document.addEventListener('visibilitychange', resumeAll);
            window.addEventListener('pageshow', resumeAll);
            window.addEventListener('focus', resumeAll);
            setInterval(() => {
                if (!document.hidden) resumeAll();
            }, 1000);
        } catch (e) {
            try { console.warn('[UMY][AUDIO_GUARD] install failed', e); } catch (_) { /* ignore */ }
        }
    })();
    // var imgUrl = `data:image/png;base64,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`;
    const imgUrl = window.__GAME_EXIT_IMG__ || ''
    const iconSize = window.__GAME_EXIT_SIZE__ || 30
    const width = window.__GAME_EXIT_WIDTH__ || 750
    const isDrag = window.__GAME_EXIT_DRAG__ || true
    const isApp = window.__GAME_APP__ || true
    if (!dragBox) {
        const umy_back_but_game_wv = document.getElementById('umy_back_but_game_wv');
        if (umy_back_but_game_wv) {
            dragBox = umy_back_but_game_wv as HTMLDivElement;
        } else {
            dragBox = document.createElement('div');
            document.body.appendChild(dragBox);
        }
    }
    dragBox.onclick = () => {
        // #ifdef APP-PLUS
        document.title = 'UMY_APP_GAME_EXIT' + Date.now();
        // #endif
        // #ifdef H5
        window.postMessage({ type: 'GAME_EXIT', data: { typ: 'Exit' } }, '*');
        // #endif
    };
    if (isApp) {
        dragBox.setAttribute(
            'style',
            `background:url(${imgUrl});position: fixed;left:0;top: 60px;width: ${iconSize}px;height:  ${iconSize}px;z-index: 999999999;cursor: grab;`
        );
    } else {
        dragBox.setAttribute(
            'style',
            `background:url(${imgUrl})position: fixed;--app-offset: calc((100vw - ${width}px) / 2); --origin-transform: translateX(var(--app-offset));
    transform: var(--origin-transform);top: 60px;width: ${iconSize}px;height:  ${iconSize}px;z-index: 999999999;cursor: grab;`
        );
    }

    dragBox.id = 'umy_back_but_game_wv';
    dragBox.style.fontSize = 'min(15vw,15vh)';
    dragBox.style.backgroundSize = '100% 100%';
    dragBox.hidden = false;
    (function () {
        const btn = dragBox;
        let dragging = false;
        let offsetX = 0;
        let offsetY = 0;
        let originX = 0;
        let originY = 0;
        let startTime = 0;
        let absorbTimer: any = null;
        let rafId: any = null;
        let lastX = 0;
        let lastY = 0;
        let leftbool = true;

        const getPoint = (e: any) => (e.touches ? e.touches[0] : e);

        btn.addEventListener('mousedown', startDrag);
        btn.addEventListener('touchstart', startDrag);
        absorbTimer = setTimeout(endDrag, 1000);

        function startDrag(e: any) {
            clearTimeout(absorbTimer);
            btn.style.transition = ''; // 拖动时取消动画
            const point = getPoint(e);
            dragging = true;
            offsetX = point.clientX;
            offsetY = point.clientY;
            originX = btn.offsetLeft;
            originY = btn.offsetTop;
            startTime = Date.now();

            document.addEventListener('mousemove', onDrag);
            document.addEventListener('touchmove', onDrag, { passive: false });
            document.addEventListener('mouseup', endDrag);
            document.addEventListener('touchend', endDrag);
        }

        function onDrag(e: { preventDefault: () => void }) {
            if (!dragging) return;
            e.preventDefault();

            const point = getPoint(e);
            lastX = point.clientX - offsetX;
            lastY = point.clientY - offsetY;

            if (!rafId) {
                rafId = requestAnimationFrame(() => {
                    btn.style.left = `${originX + lastX}px`;
                    btn.style.top = `${originY + lastY}px`;
                    rafId = null;
                });
            }
        }
        function Px(mx = -0.5) {
            if (isDrag) {
                return
            }

            const screenWidth = window.innerWidth;
            const screenHeight = window.innerHeight;
            const btnRect = btn.getBoundingClientRect();

            const btnCenterX = btnRect.left + btnRect.width / 2;

            btn.style.transition = 'all 0.3s';

            // 水平吸附
            let mL = mx * btnRect.width;
            if (btnCenterX < screenWidth / 2) {
                btn.style.left = mL + `px`;
            } else {
                btn.style.left = `${screenWidth - btnRect.width - mL}px`;
            }
            if (mL == 0) {
                btn.style.opacity = '1';
            } else {
                btn.style.opacity = '0.8';
            }
            // 垂直限制吸附（上下边界）
            let newTop = btn.offsetTop;
            if (newTop < 10) newTop = 10;
            if (newTop > screenHeight - btn.offsetHeight - 10) newTop = screenHeight - btn.offsetHeight - 10;
            btn.style.top = `${newTop}px`;
        }
        let clicking = false;
        function endDrag(e: any) {
            const timeDiff = Date.now() - startTime;
            const dx = btn.offsetLeft - originX;
            const dy = btn.offsetTop - originY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            document.removeEventListener('mousemove', onDrag);
            document.removeEventListener('touchmove', onDrag);
            document.removeEventListener('mouseup', endDrag);
            document.removeEventListener('touchend', endDrag);
            if (timeDiff < 200 && distance < 10) {
                if (clicking) {
                    return;
                }
                clicking = true;
                if (leftbool) {
                    leftbool = false;
                    Px(0);
                } else {
                    // #ifdef APP-PLUS
                    document.title = 'UMY_APP_GAME_EXIT' + Date.now();
                    // #endif
                    // #ifdef H5
                    window.postMessage({ type: 'GAME_EXIT', data: { typ: 'Exit' } }, '*');
                    // #endif
                }
                clearTimeout(absorbTimer);
                setTimeout(() => {
                    clicking = false;
                    absorbTimer = setTimeout(() => {
                        leftbool = true;
                        Px();
                    }, 10000);
                }, 500);

                return;
            }
            leftbool = true;
            absorbTimer = setTimeout(() => Px(), 500); // 释放后延迟 1 秒吸附
        }
        window.addEventListener('resize', endDrag);
    })();
};
