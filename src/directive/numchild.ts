import type { DirectiveBinding } from 'vue';
import type { Directive } from 'vue';

function numchild(el: HTMLElement, binding: DirectiveBinding<number>) {
  const { value } = binding;
  const arrChild = [] as Array<{ value: string; cls: string }>;
  if (value > 13) {
    arrChild[0] = { value: 'b', cls: 'big' };
    arrChild[2] = { value: 'b', cls: 'b' };
  } else {
    arrChild[0] = { value: 's', cls: 'small' };
    arrChild[2] = { value: 's', cls: 's' };
  }
  if (value % 2) {
    arrChild[1] = { value: 'o', cls: 'odd' };
    arrChild[2].value += 'o';
    arrChild[2].cls += 'o';
  } else {
    arrChild[1] = { value: 'e', cls: 'even' };
    arrChild[2].value += 'e';
    arrChild[2].cls += 'e';
  }
  el.innerHTML = arrChild.map((x) => `<span class='${x.cls.toLocaleUpperCase()}'>${x.value.toLocaleUpperCase()}</span>`).join('');
}

export const numChild: Directive = {
  updated: numchild,
  mounted: numchild
};
