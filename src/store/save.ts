// #ifdef H5
import localforage from "localforage";
// #endif
export async function saveSet(dbname: string, data: any, timelength = 1) {
  data = JSON.parse(JSON.stringify(data));
  // #ifdef APP
  uni.setStorageSync(dbname, [data, Date.now() + timelength * 60 * 60 * 1000]);
  // #endif
  // #ifdef H5
  await localforage.setItem(dbname, [
    data,
    Date.now() + timelength * 60 * 60 * 1000,
  ]);
  // #endif
  return;
}
export async function saveGet<T>(
  dbname: string,
  delbool = true
): Promise<T | undefined> {
  // #ifdef APP
  const [data, endTime = 0] = (uni.getStorageSync(dbname) || [
    undefined,
    0,
  ]) as unknown as [T, number];
  if (endTime > Date.now()) {
    return data;
  }
  delbool && uni.removeStorageSync(dbname);
  // #endif

  // #ifdef H5
  const [data1, endTime1 = 0] = ((await localforage.getItem(dbname)) || [
    undefined,
    0,
  ]) as [T, number];
  if (endTime1 > Date.now()) {
    return data1;
  }
  delbool && (await localforage.removeItem(dbname));
  // #endif
  return undefined;
}

export async function saveDel(dbname: string) {
  // #ifdef APP
  uni.removeStorageSync(dbname);
  // #endif
  // #ifdef H5
  await localforage.removeItem(dbname);
  // #endif
  return;
}

export async function saveClear(dbname: string) {
  let delLis = (uni.getStorageInfoSync()?.keys || []).filter((x) =>
    x.includes(dbname)
  );
  // #ifdef H5
  delLis = (await localforage.keys()).filter((x: any) => x.includes(dbname));
  // #endif
  for (let index = 0; index < delLis.length; index++) {
    const element = delLis[index];
    await saveDel(element);
  }
}

export async function saveDisabled(dbs: string[]) {
  //清空超时
  const delLis = (uni.getStorageInfoSync()?.keys || []).filter(
    (x) => dbs.findIndex((c) => x.includes(c)) > -1
  );
  for (let index = 0; index < delLis.length; index++) {
    const element = delLis[index];
    await saveGet(element, true);
  }
}

export async function saveSetH5(dbname: string, data: any) {
  // #ifdef APP
  uni.setStorageSync(dbname, data);
  // #endif
  // #ifdef H5
  await localforage.setItem(dbname, data);
  // #endif
  return dbname;
}
export async function saveDelH5(dbname: string) {
  // #ifdef APP
  uni.removeStorageSync(dbname);
  // #endif
  // #ifdef H5
  await localforage.removeItem(dbname);
  // #endif
  return dbname;
}
