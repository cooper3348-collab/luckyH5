import { t } from '@/i18n';
import { imImgUrl } from '@/api/axios';
import { showToast, useUser } from '@/store';
import { weAtob } from './weCode';

export async function pasteConten(
  event: any,
  uploadFun: (data: { file: File | Blob }, type: 'img' | 'video') => void,
  maxSize = { img: 10 * 1024 * 1024, video: 50 * 1024 * 1024 }
): Promise<string | void> {
  // navigator.clipboard.read()  需要https
  const items = event?.clipboardData?.items || (await navigator.clipboard?.read());
  let imgFiles = [];
  let fmax = 0;
  let videoFiles = [];
  let vmax = 0;
  for (const item of items) {
    if (item.type?.includes('image')) {
      const file = item.getAsFile();
      if (file) {
        // 检查文件大小
        if (file.size > maxSize.img) {
          console.log(`图片 ${file.name} 超过最大限制大小 (${maxSize.img / (1024 * 1024)}MB)`);
          fmax++;
        } else {
          imgFiles.push(file);
        }
      }
    }
    if (item.type?.includes('video')) {
      const file = item.getAsFile();
      if (file) {
        // 检查文件大小
        if (file.size > maxSize.video) {
          console.log(`文件 ${file.name} 超过最大限制大小 (${maxSize.video / (1024 * 1024)}MB)`);
          vmax++;
        } else {
          videoFiles.push(file);
        }
      }
    }
  }
  if (fmax) {
    await uni.showToast({
      title: t(`图片限制大小为`) + maxSize.img / (1024 * 1024) + 'MB,' + t('其中') + fmax + '张粘贴失败'
    });
  }
  if (vmax) {
    await uni.showToast({
      title: t(`图片限制大小为`) + maxSize.video / (1024 * 1024) + 'MB,' + t('其中') + vmax + '张粘贴失败'
    });
  }
  if (imgFiles.length) {
    imgFiles.forEach((imgFile) => {
      uploadFun({ file: imgFile }, 'img');
    });
  } else {
    console.log(t('粘贴失败，未找到复制图片。'));
  }
  if (videoFiles.length) {
    videoFiles.forEach((file) => {
      uploadFun({ file }, 'video');
    });
  } else {
    console.log(t('粘贴失败，未找到复制视频。'));
  }
}

export function pasteimg(
  divDom: HTMLElement,
  uploadFun: (data: { file: File | Blob }, type: 'img' | 'video') => void,
  maxSize = { img: 10 * 1024 * 1024, video: 50 * 1024 * 1024 }
) {
  function pasteInit(e: any) {
    pasteConten(e, uploadFun, maxSize);
  }
  divDom.onpaste = pasteInit;
}
function copyToDoc(filePath) {
  return new Promise((resolve, reject) => {
    plus.io.resolveLocalFileSystemURL(filePath, (entry) => {
      plus.io.resolveLocalFileSystemURL("_doc/", (root) => {
        // 给个唯一文件名
        const newName = Date.now() + "_" + entry.name;
        entry.copyTo(root, newName, (newEntry) => {
          resolve(newEntry.toLocalURL());
        }, reject);
      }, reject);
    }, reject);
  });
}
export const sliceFileAppAllChunks = (filePath: string): Promise<string> => {
  return new Promise(async (resolve, reject) => {
    let safePath = filePath;
    if (plus.os.name === 'Android') {
      const version = parseInt(plus.os.version.split('.')[0]);
      if (version >= 10) {
        safePath = await copyToDoc(filePath); // ✅ 已拷贝到沙箱
      }
    }
    console.log("沙箱路径:", safePath);
    plus.io.resolveLocalFileSystemURL(
        safePath,
      (entry) => {
        entry.file((file) => {
          const reader = new plus.io.FileReader();
          reader.onerror = (err) => {
            console.error('文件不存在1', err);
            reject(err);
          }
          reader.onloadend = () => {
            resolve(reader.result || '');
          };
          reader.readAsDataURL(file);
        });
      },
      (err) => {
        console.error('❌ resolveLocalFileSystemURL 失败', err);
        reject(err);
      }
    );
  });
};

function splitBase64(base64String: string, chunkSize = 3*1024 * 1024) {
  const chunks = [];
  for (let i = 0; i < base64String.length; i += chunkSize) {
    chunks.push(base64String.slice(i, i + chunkSize));
  }
  return chunks;
}

export async function startUpload(
  target: {
    tempFile?: File;
    tempFilePath: string;
    name: string;
    size: number;
  },
  call?: { start: () => void; end: (a: any) => void },
  urls: string[] = ['/v2/upload', '/v2/upload_chunk_v2', '/v2/merge']
) {
  const mUser = useUser();
  const chunkSize = 3 * 1024 * 1024;
  const concurrency = 1; // 并发数

  const filePath = target.tempFilePath; //文件路径
  const headers = {
    Token: mUser.getToken.Token,
    Lang: 'zh-cn'
  };
  console.log('上传地址', filePath, target.size);

  // 小文件直接上传
  if (target.size < chunkSize) {
    await mUser.apiToken();

    if (call?.start) call.start();
    try {
      const res: any = await new Promise((resolve, reject) => {
        uni.uploadFile({
          url: imImgUrl + urls[0],
          filePath,
          name: 'file',
          header: {
            ...headers
          },
          success: (res) => {
            try {
              console.log(res)
              resolve(res.data);
            } catch (err) {
              reject(err);
            }
          },
          fail: reject
        });
      });
      console.log(res)
      if (call?.end) call.end(JSON.parse(res));
    } catch (err) {
      console.error('上传失败', err);
    } finally {
      uni.hideLoading();
    }
    return;
  } else {
    console.log('切片上传', filePath);
  }

  let chunks: (Blob | string)[] = [];
  const fileHash = target.name + target.size;
  let boolEnd = false;
  try {
    call?.start();
    let base64 = '';
    // #ifdef APP
    base64 = await sliceFileAppAllChunks(target.tempFilePath);
    // #endif
    // #ifdef H5
    await new Promise((res) => {
      const file = target.tempFile as File | Blob; // 兼容 Blob 和 File
      const reader = new FileReader();

      reader.onloadend = () => {
        base64 = (reader.result || '') as string;
        res(true);
      };
      reader.onerror = res;

      // 判断类型
      if (file instanceof File) {
        reader.readAsDataURL(file);   // File → base64
      } else if (file instanceof Blob) {
        reader.readAsDataURL(file);   // Blob 也可以直接 readAsDataURL
      } else {
        res(new Error('不支持的类型'));
      }
    });
    // #endif

    if (!base64) {
      return uni.showToast({ title: '无效文件', icon: 'fail' });
    }
    const base64s = base64.split(",")
    if (base64s.length==1){
      base64 = base64s[0]
    }else if (base64s.length==2){
      base64 = base64s[1]
    }

    const chunks = await Promise.all(
      splitBase64(base64,chunkSize).map(async (BASE, index) => {
        return BASE;
      })
    );
    const uploadChunkV2 = async (filePath: string, index: number) => {
      const url = urls[1];
      await useUser().apiToken();
      return new Promise((resolve, reject) => {
        uni.request({
          url: imImgUrl + url,
          method: 'POST',
          header: {
            index: index.toString(), filename: target.name, fileHash, ...headers,
            //  'content-type': 'application/x-www-form-urlencoded'
          },
          data: filePath,
          success: (res) => {
            console.log(res);
            resolve(res);
          },
            fail: (err) => {
              console.error(`分片 ${index} 上传失败`, err);
              reject(err);
            },
        });
      });
    };

    if (!chunks.some((X) => X == '')) {
      await Promise.all(chunks.map((X, idx) => uploadChunkV2(X, idx)));
      uni.request({
        url: imImgUrl + urls[2],
        method: 'POST',
        header: { ...headers, 'content-type': 'application/x-www-form-urlencoded' },
        data: { filename: target.name, total: chunks.length, fileHash },
        success: (mergeRes) => {
          console.log(mergeRes);

          if (call?.end) call.end(mergeRes.data);
        },
        complete: () => {
          uni.hideLoading();
        }
      });
    }
    return;
  } catch (error) {
    uni.showToast({ title: t('上传失败'), icon: 'none' });
    console.log(error);
    return;
  }
}
