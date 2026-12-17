export interface loginType {
  account: string;
  password: string;
}

export function validateInput(input: string) {
  const regex = /^[a-zA-Z0-9]{4,20}$/;
  return regex.test(input);
}
export function formatNumber(x) {
    console.log(Number.isInteger(parseFloat(x)),x)
    if (Number.isInteger(parseFloat(x))) {
        return Number(x).toFixed(1)
    }
    return String(x)
}
