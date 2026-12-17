import type { Directive, DirectiveBinding } from 'vue';

function htmlLoading(el: HTMLElement, binding: DirectiveBinding) {}

export const numfmt: Directive = {
  updated: htmlLoading,
  mounted: htmlLoading
};
