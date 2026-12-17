import { reactive } from 'vue';

export function CreateScroll(dY = 50, selclass: `.${string}`, loadMore: (bool: 'last' | 'next') => void) {
  const scrollData = reactive({
    scrollTop: 0,
    scrollHeight: 0,
    startY: 0,
    moveY: 0,
    direction: '',
    move: false,
    triggered: false // 防止多次触发
  });
  let clientHeight = 0;
  function onScroll(e: { detail: { scrollTop: number; scrollHeight: number; deltaY: number } }) {
    // uni.showToast({
    //   title: JSON.stringify(e.detail).replace(';', '\n'),
    //   icon: 'none'
    // });

    scrollData.scrollTop = e.detail.scrollTop;
    scrollData.scrollHeight = e.detail.scrollHeight;

    if (clientHeight == 0) {
      uni
        .createSelectorQuery()
        .select(selclass)
        .boundingClientRect((res) => {
          if (res instanceof Array) {
            if (res[0]) {
              clientHeight = res[0].height || 0;
            }
          } else {
            clientHeight = res.height || 0;
          }
        })
        .exec();
    }
    if (
      ((scrollData.scrollTop + clientHeight >= scrollData.scrollHeight - 1 && e.detail.deltaY < -10 && scrollData.move) || e.detail.deltaY < -160) &&
      !scrollData.triggered
    ) {
      scrollData.triggered = true;
      loadMore('next');
    }
    if (((scrollData.scrollTop < 1 && scrollData.move && e.detail.deltaY > 10) || e.detail.deltaY > 160) && !scrollData.triggered) {
      scrollData.triggered = true;
      loadMore('last');
    }
  }

  function onTouchStart(e: { touches: { clientY: number }[] }) {
    scrollData.startY = e.touches[0].clientY;
    scrollData.moveY = 0;
    scrollData.direction = '';
    scrollData.triggered = false;
    scrollData.move = true;
  }

  function onTouchMove(e: { touches: { clientY: number }[] }) {
    scrollData.moveY = e.touches[0].clientY - scrollData.startY;
    scrollData.direction = scrollData.moveY > 0 ? 'down' : 'up';
  }

  function onTouchEnd() {
    // const endY = e.changedTouches[0].clientY;
    // const deltaY = endY - scrollData.startY;
    // uni.showToast({
    //   title: JSON.stringify(e.changedTouches[0]).replace(';', '\n'),
    //   icon: 'none'
    // });

    scrollData.move = false;
    if (scrollData.direction === 'down' && scrollData.moveY > dY && !scrollData.triggered) {
      scrollData.triggered = true;
      loadMore('last');
    }
    // 到底部并且手指向上滑超过50
    if (
      // scrollData.scrollTop + clientHeight >= scrollData.scrollHeight - 1 &&
      scrollData.direction === 'up' &&
      scrollData.moveY < dY &&
      !scrollData.triggered
    ) {
      scrollData.triggered = true;
      loadMore('next');
    }
    // 触摸结束时可重置触发状态，如果想连续触发可以不重置
    // scrollData.triggered = false;
  }

  return {
    onTouchStart,
    onTouchMove,
    onScroll,
    onTouchEnd
  };
}
