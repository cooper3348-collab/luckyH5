// 滑块返回 {x,y}，图文点选返回 {points}（key 已由组件写入 PuzzleCaptchaKey）
export function applyCaptcha(target: any, data: { x?: number; y?: number; points?: { X: number; Y: number }[] }) {
  if (data.points) {
    target.ClickCaptchaKey = target.PuzzleCaptchaKey;
    target.ClickPoints = data.points;
    return;
  }
  target.X = Math.trunc(data.x as number);
  target.Y = data.y;
}
