import { useOther } from '@/store';

/**
 *
 * @param localPath 本地路径
 * @param onlineUrl 网络路径
 * @param zipUrl 下载路径
 * @returns
 */
export function loadH5({ localPath, onlineUrl, zipUrl }: { localPath: string; onlineUrl: string; zipUrl: string }) {
  const tempZipPath = '_doc/vue-h5.zip';
  const unzipDir = '_doc/h5/'; //解压路径
  return new Promise<string>((res) => {
    if ('' == localPath || zipUrl == '') {
      //使用网络h5资源
      res(onlineUrl);
      return;
    }
    const mOther = useOther();
    if (mOther.loadH5State.call) {
      mOther.loadH5State.call('');
    }
    mOther.loadH5State.call = res;
    plus.io.resolveLocalFileSystemURL(
      localPath,
      () => {
        console.log('本地资源存在，直接打开');
        mOther.loadH5State.call(localPath);
      },
      () => {
        if (!onlineUrl) {
          downloadAndUnzip(zipUrl, tempZipPath, unzipDir, true).then((path) => {
            mOther.loadH5State.call(path);
          });
        } else {
          console.log('本地资源不存在，打开线上资源');
          mOther.loadH5State.call(onlineUrl);
          if (!mOther.loadH5State.loading) {
            downloadAndUnzip(zipUrl, tempZipPath, unzipDir, false);
          }
        }
      }
    );
  });
}

function deleteDirectory(path: string, callback: () => void) {
  plus.io.resolveLocalFileSystemURL(
    path,
    function (entry) {
      entry.removeRecursively(
        () => {
          console.log('目录已清空：' + path);
          callback && callback();
        },
        (err) => {
          console.log('删除目录失败：', err);
          callback && callback(); // 即使删除失败也继续
        }
      );
    },
    (err) => {
      console.log('目录不存在：', path);
      callback && callback(); // 目录不存在直接继续
    }
  );
}

function downloadAndUnzip(downloadUrl: string, saveAs: string, targetDir: string, showWaiting = false) {
  return new Promise<string>((res) => {
    let waiting = showWaiting ? plus.nativeUI.showWaiting('下载资源中 0%...') : null;
    const mOther = useOther();
    const downloadTask = plus.downloader.createDownload(downloadUrl, {
      filename: saveAs
    });
    mOther.loadH5State.loading = true;
    downloadTask.addEventListener('statechanged', (task, status) => {
      if (!task || !task.totalSize) return;
      if (task.state === 3) {
        // 下载中
        const percent = Math.floor(((task.downloadedSize || 0) / task.totalSize) * 100);
        waiting?.setTitle(`下载资源中 ${percent}%...`);
        mOther.loadH5State.percent = percent + '%';
      } else if (task.state === 4) {
        // 下载完成
        if (status === 200) {
          waiting?.setTitle('正在清理旧资源...');
          // 删除目录后再解压
          deleteDirectory(targetDir, () => {
            waiting?.setTitle('解压资源中...');
            plus.zip.decompress(
              saveAs,
              targetDir,
              () => {
                waiting?.close();
                deleteZip(saveAs);
                mOther.loadH5State.loading = false;
                showWaiting && plus.nativeUI.toast('资源已更新，下一次打开将加载本地版本');
                const localIndex = targetDir + 'vue-h5/index.html';
                plus.io.resolveLocalFileSystemURL(
                  localIndex,
                  (entry) => {
                    res(entry.toLocalURL());
                  },
                  (e) => {
                    plus.nativeUI.toast('解压后找不到index.html');
                    console.error(e);
                  }
                );
              },
              () => {
                mOther.loadH5State.loading = false;
                waiting?.close();
                showWaiting && plus.nativeUI.alert('资源解压失败，请检查网络');
              }
            );
          });
        } else {
          mOther.loadH5State.loading = false;
          waiting?.close();
          showWaiting && plus.nativeUI.alert('资源下载失败，请检查网络');
        }
      }
    });
    downloadTask.start();
  });
}

function deleteZip(path: string) {
  plus.io.resolveLocalFileSystemURL(path, function (fileEntry) {
    fileEntry.remove(
      function () {
        console.log('删除成功');
      },
      function (e) {
        console.error('删除失败', e);
      }
    );
  });
}

//嵌入到位
export function openOrDownloadH5() {
  const localIndex = '_doc/h5/vue-h5/index.html';

  // 先检查文件是否存在
  plus.io.resolveLocalFileSystemURL(
    localIndex,
    (entry) => {
      // 文件存在，直接打开
      const path = entry.toLocalURL();
      //   creact(path);
    },
    (err) => {
      // 文件不存在，开始下载
      console.log('本地资源不存在，开始下载...');
      downloadAndUnzip();
    }
  );

  function downloadAndUnzip() {
    const url = 'http://www.ssfzb.top/Versions?v=vue-h5.zip';
    const waiting = plus.nativeUI.showWaiting('资源下载中，请稍候...');
    const dtask = plus.downloader.createDownload(url, {
      filename: '_doc/vue-h5.zip' // 保存路径
    });
    dtask.addEventListener('statechanged', function (task: any, status) {
      switch (task.state) {
        case 2: // 开始接收数据
          console.log('开始下载');
          break;
        case 3: // 下载中
          let progress = Math.floor((task.downloadedSize / task.totalSize) * 100);
          waiting.setTitle(`下载进度：${progress}%`);
          break;
        case 4: // 下载完成
          waiting.close();
          if (status === 200) {
            plus.nativeUI.toast('下载完成，正在解压...');
            plus.zip.decompress(
              task.filename!,
              '_doc/h5/',
              () => {
                plus.nativeUI.toast('解压完成，正在打开页面...');
                plus.io.resolveLocalFileSystemURL(
                  localIndex,
                  (entry) => {
                    // creact(entry.toLocalURL());
                  },
                  (e) => {
                    plus.nativeUI.toast('解压后找不到index.html');
                    console.error(e);
                  }
                );
              },
              (e) => {
                plus.nativeUI.toast('解压失败');
                console.error(e);
              }
            );
          } else {
            plus.nativeUI.toast('下载失败，状态码：' + status);
          }
          break;
      }
    });
    dtask.start();
  }
}

export function openUrl(url){
  // #ifdef APP-PLUS
  plus.runtime.openURL(url, (err) => {
    if (err) {
    }
  });
  // #endif

  // 条件编译：H5 平台
  // #ifdef H5
  window.open(url);
  // #endif
}
