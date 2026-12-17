import type { Directive, DirectiveBinding } from 'vue';
import dayjs from 'dayjs';
export const timefmt: Directive = {
  mounted(el, binding: DirectiveBinding) {
    const { value = [Date.now(), 'YYYY-MM-DD'] } = binding;
    el.innerHTML = dayjs()
      .millisecond(new Date(value[0]).getTime())
      .format((value[1] ||= 'YYYY-MM-DD'));
  }
};
