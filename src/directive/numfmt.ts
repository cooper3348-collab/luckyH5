import type { Directive, DirectiveBinding } from 'vue';
// import gsap from 'gsap';

// const mapDom = new Map<HTMLElement, gsap.core.Timeline>();

function htmlNumAnime(el: HTMLElement, binding: DirectiveBinding) {
  const { arg = 3, value = 0 } = binding;
  let html: { value: any; fmt: number; end: any } = {
    value: el.textContent || 0,
    fmt: 3,
    end: value
  };
    const raw = String(html.end);

    if (raw.includes('.')) {
        html.fmt = raw.split('.')[1].length;
    } else {
        html.fmt = 0;
    }
  // const ts = mapDom.get(el) || gsap.timeline();
  // if (!mapDom.has(el)) {
  //   mapDom.set(el, ts);
  // }
  // ts.clear();
  // ts.to(html, {
  //   value: html.end,
  //   onUpdate() {
  el.textContent = Number(html.end)
    .toString()
    .replace(new RegExp('(\\.\\d{' + html.fmt + '})\\d+$'), '$1');
  //   },
  //   duration: 0.2
  // });
}

export const numfmt: Directive = {
  updated: htmlNumAnime,
  mounted: htmlNumAnime,
  unmounted(el) {
    // mapDom.get(el)?.clear(true);
  }
};

function NumComma(el: HTMLElement, binding: DirectiveBinding) {
  const { arg = 2, value = 0 } = binding;
  let html: { value: any; fmt: number; end: any } = {
    value: el.textContent?.replace(/,/g, '') || 0,
    fmt: 2,
    end: value
  };

    const raw = String(html.end);

    if (raw.includes('.')) {
        html.fmt = raw.split('.')[1].length;
    } else {
        html.fmt = 0;
    }
  // const ts = mapDom.get(el) || gsap.timeline();
  // if (!mapDom.has(el)) {
  //   mapDom.set(el, ts);
  // }
  // ts.clear();
  // ts.to(html, {
  // value: +html.end,
  // onUpdate() {
  el.textContent = html.end
    .toString()
    .replace(new RegExp('(\\.\\d{' + html.fmt + '})\\d+$'), '$1')
    .replace(/\d+/, function (n: any) {
      return n.replace(/(\d)(?=(?:\d{3})+$)/g, '$1,');
    });
  // },
  // duration: 0.2
  // });
}

export const numcomma: Directive = {
  updated: NumComma,
  mounted: NumComma,
  unmounted(el) {
    // mapDom.get(el)?.clear(true);
  }
};

export const formatWinFail = (val) => {
    const num = Number(val)
    if (isNaN(num)) return val
    return num > 0 ? `+${num}` : `${num}`
}
