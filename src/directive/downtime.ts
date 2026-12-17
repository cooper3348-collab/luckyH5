import type { Directive } from 'vue';

export const downtime: Directive = {
  updated(el, binding) {
    el.innerHTML = binding.value > 9 ? binding.value : '0' + binding.value;
  }
};
