export function rpxToPx(rpx: number) {
  const sysInfo = uni.getSystemInfoSync(); //
    // #ifdef APP
    return (rpx * sysInfo.screenWidth) / 750;
    // #endif

    // #ifdef H5
    const appWidth = document.getElementById('app')?.offsetWidth || sysInfo.screenWidth;
    return (rpx * appWidth) / 750;
    // #endif
}
