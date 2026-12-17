export function copy(data: string) {
  uni.setClipboardData({ data, showToast: true });
}
