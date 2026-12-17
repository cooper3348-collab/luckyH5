import type { Directive } from 'vue';

export const timemillis: Directive = {
  updated(el, binding) {
    const { value } = binding;
    if (value) {
      const s = Math.floor(value / 1000);
      //   const ms = Math.floor((value % 1000) / 100);
      el.innerHTML = (s > 9 ? s + '' : '0' + s)
        .split('')
        .map(
          (x) =>
            `<span style='color:#fff; background-color:rgb(98,60,234);padding:0.625rem 0.4rem 0.575rem;font-size:1.125rem;border-radius:0.25rem'>${x}</span>`
        )
        .join("<span style='padding:0.125rem'> </span>");
    }
  }
};
