<template>
  <umy-theme class="text-[#000] bg-[#F6F5FA]">
    <view class="material-page-container w-[100%] h-[var(--layout-page-h)] f-col">
      <!-- 固定顶部区：banner + Tab + 搜索栏，不随列表滚动 -->
      <view class="material-fixed-top">
        <!-- 顶部 banner -->
        <view class="material-banner">
          <image :src="getImgUrl('/static/venture/spread_material/banner_bg.png')" mode="aspectFill"
            class="material-banner-bg" />

          <view class="material-banner-header flex f-a-c">
            <view class="material-banner-header-side flex f-a-c" @tap="goBack()">
              <uni-icons type="left" size="20" color="#fff" />
            </view>
            <text class="material-banner-header-title flex-1 text-center truncate">{{ pageTitle }}</text>
            <view class="material-banner-header-side" />
          </view>

          <image :src="getImgUrl('/static/venture/spread_material/banner_text.png')" mode="widthFix"
            class="material-banner-text" />
          <image :src="getImgUrl('/static/venture/spread_material/banner_right.png')" mode="widthFix"
            class="material-banner-right" />

          <view class="material-banner-btn flex f-a-c f-cc">
            <image :src="getImgUrl('/static/venture/spread_material/banner_btn.png')" mode="widthFix"
              class="material-banner-btn-bg" />
            <text class="material-banner-btn-text">{{ $t('优选内容') }}</text>
          </view>
        </view>

        <!-- Tab 栏：图片 / 视频 / 文案 / 其他 -->
        <view class="material-tab-bar flex f-a-c">
          <view v-for="tab in tabList" :key="tab.typ" class="material-tab-item"
            :class="{ 'is-active': activeTab === tab.typ }" @tap="switchTab(tab.typ)">
            {{ tab.label }}
          </view>
        </view>

        <!-- 搜索栏 -->
        <view class="material-search-bar flex f-a-c px-[26rpx]">
          <view class="material-search-input flex f-a-c flex-1">
            <uni-icons type="search" size="16" color="#b3b3b3" />
            <input v-model="searchKey" class="flex-1" :placeholder="$t('请输入包含的主题文字')" confirm-type="search"
              @confirm="handleSearch" />
          </view>
          <view class="material-search-btn flex f-cc" @tap="handleSearch">{{ $t('查询') }}</view>
        </view>
      </view>

      <!-- 可滚动区：仅数据列表滚动 -->
      <scroll-view :scroll-y="true" class="w-[100%] material-scroll-body" :show-scrollbar="false">
        <!-- 图片 / 视频 / 其他 Tab：2 列 grid -->
        <view v-if="activeTab !== MATERIAL_TYPE.TEXT" class="px-[26rpx]"
          :class="dataList.length > 0 ? 'material-grid ' : ''">
          <view v-for="item in dataList" :key="item.Id" class="material-card"
            @tap="activeTab === MATERIAL_TYPE.OTHER && goDetail(item)">
            <view class="material-card-thumb">
              <image :src="cardThumb(item)" mode="aspectFill" class="material-card-img" />
              <view v-if="activeTab === MATERIAL_TYPE.VIDEO" class="material-card-play" @tap.stop="previewVideo(item)">
                <view class="material-play-triangle" />
              </view>
            </view>
            <view class="material-card-footer flex f-a-c">
              <text class="material-card-label truncate flex-1">{{ item.ShowName || $t('推广素材') }}</text>
              <view v-if="activeTab === MATERIAL_TYPE.IMAGE" class="material-card-btn" @tap.stop="saveImage(item)">
                {{ $t('保存图片') }}
              </view>
              <view v-else-if="activeTab === MATERIAL_TYPE.VIDEO" class="material-card-btn" @tap.stop="saveVideo(item)">
                {{ $t('下载视频') }}
              </view>
            </view>
          </view>
          <nut-empty v-if="!dataList.length && !loading" :description="$t('没有数据~')" />
        </view>

        <!-- 文案 Tab：单列，支持展开/收起 -->
        <view v-else class="material-text-list px-[26rpx]">
          <view v-for="item in dataList" :key="item.Id" class="material-text-card">
            <text class="material-text-content" :class="{ 'is-expanded': expandedMap[item.Id] }">
              {{ item.Content }}
            </text>
            <text v-if="needsExpand(item.Content)" class="material-text-expand" @tap="toggleExpand(item.Id)">
              {{ expandedMap[item.Id] ? $t('收起') : $t('展开') }}
            </text>
            <view class="material-text-footer flex f-a-c">
              <text class="material-text-label truncate flex-1">{{ item.ShowName }}</text>
              <view class="material-card-btn" @tap="copyText(item.Content)">{{ $t('复制') }}</view>
            </view>
          </view>
          <nut-empty v-if="!dataList.length && !loading" :description="$t('没有数据~')" />
        </view>

        <!-- 加载更多 -->
        <view v-if="dataList.length" class="material-load-more flex f-cc" @tap="loadMore">
          <text v-if="hasMore">{{ $t('加载更多') }}</text>
          <text v-else class="material-load-more-end">{{ $t('没有更多了') }}</text>
        </view>
      </scroll-view>
    </view>

    <!-- 视频预览弹窗 -->
    <nut-popup v-model:visible="showVideoPopup" pop-class="w-[100%]" closeable>
      <video class="w-[100%] max-h-[750rpx]" :src="previewVideoSrc" controls></video>
    </nut-popup>

    <!-- H5 iOS 长按保存弹窗 -->
    <nut-popup v-model:visible="h5SaveModalVisible" pop-class="!bg-[white] rounded-[20rpx] p-[20rpx] f-col f-a-c"
      position="center" :z-index="5000">
      <view class="f-col w-[640rpx]">
        <view class="fz-14 mb-[20rpx] text-center">{{ $t('长按图片保存到相册') }}</view>
        <!-- 关键：必须是原生 img -->
        <img :src="h5SaveImgSrc" class="save-img w-[640rpx]" draggable="false" />
        <view class="fz-16 text-[#353639] text-center mt-[20rpx]" @tap="h5SaveModalVisible = false">{{ $t('关闭') }}
        </view>
      </view>
    </nut-popup>

    <!-- H5 iOS 保存视频弹窗：真机长按原生 video 弹出系统“存储视频”菜单不成立（已排查非代码/服务器问题，是设备/iOS 版本级限制），
         改用 Web Share API 分享面板作为唯一的保存方案 -->
    <nut-popup v-model:visible="h5SaveVideoModalVisible" pop-class="!bg-[white] rounded-[20rpx] p-[20rpx] f-col f-a-c"
      position="center" :z-index="5000">
      <view class="f-col w-[640rpx]">
        <video class="save-video w-[640rpx]" :src="h5SaveVideoSrc" controls playsinline webkit-playsinline></video>
        <view v-if="videoShareSupported" class="share-save-btn fz-16 text-[#fff] text-center mt-[20rpx]"
          @tap="handleShareSave">
          {{ videoShareLoading ? $t('准备中...') : $t('保存到相册') }}
        </view>
        <view class="fz-16 text-[#353639] text-center mt-[20rpx]" @tap="h5SaveVideoModalVisible = false">
          {{ $t('关闭') }}
        </view>
      </view>
    </nut-popup>
  </umy-theme>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { imgSrc, imgSrcUrl } from '@/api/axios';
import { getImgUrl } from '@/utils/staticimg';
import { t } from '@/i18n';
import { goBack, goRoute } from '@/utils/route';
import { getSpreadMaterialPage, getSpreadMaterialEntryApi, type ISpreadMaterial } from '@/api/ranking';
import { isIOSDevice, isRealIOSSafari } from '@/utils/device';

// 素材类型：1=图片 2=视频 3=文案 4=其他
const MATERIAL_TYPE = { IMAGE: 1, VIDEO: 2, TEXT: 3, OTHER: 4 } as const;

const tabList = [
  { typ: MATERIAL_TYPE.IMAGE, label: t('图片素材') },
  { typ: MATERIAL_TYPE.VIDEO, label: t('视频素材') },
  { typ: MATERIAL_TYPE.TEXT, label: t('文案素材') },
  { typ: MATERIAL_TYPE.OTHER, label: t('其他素材') }
];

const PAGE_SIZE = 4;

const activeTab = ref<number>(MATERIAL_TYPE.IMAGE);
const searchKey = ref('');
const pageTitle = ref(t('创意素材库'));

const loading = ref(false);
const hasMore = ref(true);
const dataList = ref<ISpreadMaterial[]>([]);
const page = ref({ Idx: 1, Size: PAGE_SIZE });
const total = ref(0);

// 文案 Tab：每条是否展开（key 为素材 Id）
const expandedMap = ref<Record<number, boolean>>({});

// 视频预览弹窗
const showVideoPopup = ref(false);
const previewVideoSrc = ref('');

// H5 iOS 长按保存弹窗
const h5SaveModalVisible = ref(false);
const h5SaveImgSrc = ref('');

// H5 iOS 保存视频弹窗
const h5SaveVideoModalVisible = ref(false);
const h5SaveVideoSrc = ref('');
// 真机长按存视频不成立（已排查非代码/非服务器问题，是设备/iOS 版本级限制），改用 Web Share API
// 分享面板作为唯一保存方案：用户点按钮 -> 系统分享面板 -> 选“存储视频”。
const videoShareFile = ref<File | null>(null);
const videoShareLoading = ref(false);
const videoShareSupported = ref(false);

// #ifdef H5

// 仅判断 navigator.share 函数是否存在（iOS 12.2+ 都有，不涉及文件，不会有空文件误判问题）。
// 真正“能不能分享这个视频文件”留到拿到真实非空 Blob 后再用 canShare 判断，避免用假的空 File
// 探测 canShare({files}) —— iOS 15.x WebKit 对 0 字节空文件的 canShare 判断有已知偏差，容易误判为不支持。
videoShareSupported.value = typeof navigator.share === 'function';

// 弹窗打开时后台预取视频 Blob，避免用户点“保存到相册”时才现场 fetch，
// 导致 fetch 耗时过长把 navigator.share 需要的 user-activation 用没了。
const prefetchVideoShareFile = async () => {
  if (!videoShareSupported.value) return;
  videoShareLoading.value = true;
  try {
    const resp = await fetch(h5SaveVideoSrc.value);
    const blob = await resp.blob();
    videoShareFile.value = new File([blob], `video_${Date.now()}.mp4`, { type: blob.type || 'video/mp4' });
  } catch {
    videoShareFile.value = null;
  } finally {
    videoShareLoading.value = false;
  }
};

// “保存到相册”按钮点击：必须在点击事件里尽量同步地调用 navigator.share，
// 若 Blob 已预取好则直接分享；否则现场 fetch 后再分享（可能因耗时过长被系统拒绝，走 catch 兜底提示失败）。
// 拿到真实非空文件后，先用 canShare 判断一次（用真实文件判断才准确，避免空文件探测的误判问题）。
// 注意：同一个 File/Blob 对象只能成功分享一次，iOS WebKit 原生分享管线会“消费”掉 Blob 数据，
// 复用同一个已经分享过的对象再次调用会直接失败（连分享面板都不弹）。因此无论本次成功/失败/取消，
// 结束后都要清空缓存并重新预取一个全新的 File，保证下次点击时用的是全新对象。
const handleShareSave = async () => {
  try {
    let file = videoShareFile.value;
    if (!file) {
      videoShareLoading.value = true;
      const resp = await fetch(h5SaveVideoSrc.value);
      const blob = await resp.blob();
      file = new File([blob], `video_${Date.now()}.mp4`, { type: blob.type || 'video/mp4' });
      videoShareLoading.value = false;
    }
    // #region 临时诊断日志：定位第二次分享失败的真实原因，确认后删除
    console.log('[share-debug] file.size =', file.size, 'file.type =', file.type);
    const canShareResult = navigator.canShare ? navigator.canShare({ files: [file] }) : 'canShare not exist';
    console.log('[share-debug] canShare result =', canShareResult);
    // #endregion
    if (navigator.canShare && !navigator.canShare({ files: [file] })) {
      uni.showToast({ title: t('分享失败，请重试'), icon: 'none' });
      return;
    }
    await navigator.share({ files: [file] });
  } catch (err: any) {
    videoShareLoading.value = false;
    // #region 临时诊断日志：定位第二次分享失败的真实原因，确认后删除
    console.log('[share-debug] error name =', err && err.name, 'message =', err && err.message);
    // #endregion
    if (err && err.name === 'AbortError') return; // 用户取消分享，静默
    uni.showToast({ title: t('分享失败，请重试'), icon: 'none' });
  } finally {
    // 无论成功/失败/取消，清空已用过的 File，避免下次点击复用同一个对象导致再次分享失败
    videoShareFile.value = null;
    prefetchVideoShareFile();
  }
};

watch(h5SaveVideoModalVisible, (visible) => {
  if (!visible) {
    videoShareFile.value = null;
    return;
  }
  prefetchVideoShareFile();
});
// #endif


const cardThumb = (item: ISpreadMaterial) => {
  if (activeTab.value === MATERIAL_TYPE.VIDEO || activeTab.value === MATERIAL_TYPE.OTHER) return imgSrc(item.Video);
  return imgSrc(item.Image);
};

// 简单按长度阈值判断是否需要展开/收起入口，不做精确文本溢出测量
const needsExpand = (content?: string) => (content || '').length > 90;

const toggleExpand = (id: number) => {
  expandedMap.value[id] = !expandedMap.value[id];
};

const fetchList = async () => {
  loading.value = true;
  try {
    const res = await getSpreadMaterialPage({
      Typ: activeTab.value,
      Key: searchKey.value,
      Page: {
        Idx: page.value.Idx,
        Size: page.value.Size
      }
    });
    total.value = res.data?.Total || 0;
    const rows: ISpreadMaterial[] = res.data?.Rows || [];
    dataList.value = page.value.Idx === 1 ? rows : [...dataList.value, ...rows];
    hasMore.value = dataList.value.length < total.value;
  } catch {
    hasMore.value = false;
  } finally {
    loading.value = false;
  }
};

const resetAndFetch = () => {
  page.value.Idx = 1;
  dataList.value = [];
  hasMore.value = true;
  fetchList();
};

const switchTab = (typ: number) => {
  if (activeTab.value === typ) return;
  activeTab.value = typ;
  resetAndFetch();
};

const handleSearch = () => {
  resetAndFetch();
};

const loadMore = () => {
  if (!hasMore.value || loading.value) return;
  page.value.Idx++;
  fetchList();
};

// 保存图片/视频：APP 端下载后存相册，H5 端走 blob 下载
const saveFile = (url: string, type: 'image' | 'video') => {
  if (!url) return;
  uni.showLoading();

  // #ifdef APP-PLUS
  uni.downloadFile({
    url,
    success: (res) => {
      if (res.statusCode === 200) {
        const saveApi = type === 'image' ? uni.saveImageToPhotosAlbum : uni.saveVideoToPhotosAlbum;
        saveApi({
          filePath: res.tempFilePath,
          success: () => uni.showToast({ title: t('保存成功'), icon: 'none' }),
          fail: () => uni.showToast({ title: t('保存失败'), icon: 'none' })
        });
      }
      uni.hideLoading();
    },
    fail: () => {
      uni.hideLoading();
      uni.showToast({ title: t('下载失败'), icon: 'none' });
    }
  });
  // #endif

  // #ifdef H5
  // iOS Safari 不支持 <a download> 静默下载到相册：图片走长按保存弹窗（原生 img）；
  // 视频真机长按不成立，改走 Web Share API 分享面板弹窗保存
  // 视频用 isRealIOSSafari()：排除 Chrome DevTools 设备模拟把桌面 Chrome 伪装成 iPhone 的情况，
  // 避免在电脑上测试时误触发只适配真机 Safari 的分享弹窗
  const useIOSSaveFlow = type === 'video' ? isRealIOSSafari() : isIOSDevice();
  if (useIOSSaveFlow) {
    if (type === 'video') {
      h5SaveVideoSrc.value = url;
      h5SaveVideoModalVisible.value = true;
    } else {
      h5SaveImgSrc.value = url;
      h5SaveModalVisible.value = true;
    }
    uni.hideLoading();
  } else {
    fetch(url)
      .then((r) => r.blob())
      .then((blob) => {
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = type === 'image' ? 'image.jpg' : 'video.mp4';
        a.click();
        URL.revokeObjectURL(blobUrl);
        uni.hideLoading();
      })
      .catch(() => {
        uni.hideLoading();
        uni.showToast({ title: t('保存失败'), icon: 'none' });
      });
  }
  // #endif
};

const saveImage = (item: ISpreadMaterial) => saveFile(imgSrc(item.Image), 'image');
const saveVideo = (item: ISpreadMaterial) => saveFile(imgSrc(item.Image), 'video');

const previewVideo = (item: ISpreadMaterial) => {
  const url = imgSrc(item.Image);
  if (!url) return;
  previewVideoSrc.value = url;
  showVideoPopup.value = true;
};

const copyText = (content?: string) => {
  if (!content) return;
  uni.setClipboardData({
    data: content,
    success: () => uni.showToast({ title: t('复制成功'), icon: 'none' })
  });
};

// 其他素材详情页路由待定，先占位跳转函数
const goDetail = (item: ISpreadMaterial) => {
  uni.setStorageSync('spread_details', item);
  goRoute('/pages/venture/spreadDetail');
};

// 标题不再通过 URL query 传递，改为读取调用方写入的本地缓存；
// 缓存为空（如深链直接打开本页）时兜底请求入口接口获取标题
onLoad(() => {
  const cachedTitle = uni.getStorageSync('spreadMaterialTitle');
  if (cachedTitle) {
    pageTitle.value = cachedTitle;
  } else {
    getSpreadMaterialEntryApi()
      .then((res) => {
        if (res?.data?.Name) pageTitle.value = res.data.Name;
      })
      .catch(() => { });
  }
  fetchList();
});
</script>

<style lang="scss" scoped>
.material-page-container {
  position: relative;
  overflow: hidden;
}

.material-fixed-top {
  flex-shrink: 0;
}

// 固定区高度构成：banner(440rpx) + Tab 栏(108rpx) + 搜索栏(112rpx)，共 660rpx（估算值，需真机/H5 预览核对微调）
.material-scroll-body {
  height: calc(var(--layout-page-h) - var(--umy-nav-bottom) - 660rpx);
}

.material-banner {
  position: relative;
  width: 100%;
  height: 440rpx;
  overflow: hidden;

  .material-banner-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .material-banner-header {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    z-index: 2;
    height: 88rpx;
    padding: 0 24rpx;

    .material-banner-header-side {
      width: 96rpx;
    }

    .material-banner-header-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #fff;
    }
  }

  .material-banner-text {
    position: absolute;
    left: 30rpx;
    top: 110rpx;
    z-index: 1;
    width: 340rpx;
  }

  .material-banner-right {
    position: absolute;
    right: 0;
    bottom: -10rpx;
    z-index: 1;
    width: 380rpx;
  }

  .material-banner-btn {
    position: absolute;
    left: 30rpx;
    top: 320rpx;
    z-index: 1;
    width: 200rpx;
    height: 70rpx;

    .material-banner-btn-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }

    .material-banner-btn-text {
      position: relative;
      z-index: 1;
      font-size: 26rpx;
      font-weight: 600;
      color: #fff;
    }
  }
}

.material-tab-bar {
  padding: 20rpx 26rpx 16rpx;
  gap: 20rpx;

  .material-tab-item {
    height: 72rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 1;
    border-radius: 36rpx;
    background: #fff;
    font-size: 28rpx;
    font-weight: 500;
    color: #767577;

    &.is-active {
      background: linear-gradient(90deg, #c16ffc, #7b34de);
      color: #fff;
      font-weight: 600;
    }
  }
}

.material-search-bar {
  padding-bottom: 20rpx;
  gap: 16rpx;

  .material-search-input {
    height: 72rpx;
    padding: 0 20rpx;
    background: #fff;
    border-radius: 36rpx;
    gap: 8rpx;

    input {
      font-size: 26rpx;
      color: #333;
    }
  }

  .material-search-btn {
    width: 120rpx;
    height: 72rpx;
    flex-shrink: 0;
    border-radius: 36rpx;
    background: linear-gradient(90deg, #c16ffc, #7b34de);
    color: #fff;
    font-size: 26rpx;
    font-weight: 600;
  }
}

.material-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20rpx;
  padding-bottom: 20rpx;
}

.material-card-btn {
  flex-shrink: 0;
  padding: 10rpx 22rpx;
  border-radius: 24rpx;
  background: linear-gradient(90deg, #c16ffc, #7b34de);
  color: #fff;
  font-size: 22rpx;
  font-weight: 500;
  white-space: nowrap;
}

.material-card {
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;

  .material-card-thumb {
    position: relative;
    width: 100%;
    padding-top: 62.5%;
    background: #f2f2f2;

    .material-card-img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }

    .material-card-play {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 72rpx;
      height: 72rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.4);

      .material-play-triangle {
        width: 0;
        height: 0;
        margin-left: 4rpx;
        border-style: solid;
        border-width: 14rpx 0 14rpx 22rpx;
        border-color: transparent transparent transparent #fff;
      }
    }
  }

  .material-card-footer {
    padding: 14rpx 16rpx;
    gap: 8rpx;

    .material-card-label {
      font-size: 24rpx;
      color: #333;
    }
  }
}

.material-text-list {
  padding-bottom: 20rpx;

  .material-text-card {
    padding: 24rpx;
    margin-bottom: 20rpx;
    background: #fff;
    border-radius: 16rpx;
  }

  .material-text-content {
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
    font-size: 26rpx;
    line-height: 1.5;
    color: #333;

    &.is-expanded {
      display: block;
      -webkit-line-clamp: unset;
      line-clamp: unset;
      overflow: visible;
    }
  }

  .material-text-expand {
    display: inline-block;
    margin-top: 6rpx;
    font-size: 24rpx;
    color: #7b34de;
  }

  .material-text-footer {
    margin-top: 20rpx;
    gap: 16rpx;

    .material-text-label {
      font-size: 28rpx;
      font-weight: 600;
      color: #333;
    }
  }
}

.material-load-more {
  padding: 20rpx 0 30rpx;
  font-size: 26rpx;
  color: #9b4af5;

  .material-load-more-end {
    color: #9e9ba5;
  }
}

.save-img {
  /* ⭐ iOS 长按必备 */
  -webkit-touch-callout: default;
  -webkit-user-select: none;
  user-select: none;
}

.save-video {
  max-height: 640rpx;
}

.share-save-btn {
  width: 100%;
  padding: 18rpx 0;
  background: #9b4af5;
  border-radius: 999rpx;
}

.orange {
  .material-tab-item.is-active {
    background: linear-gradient(to top, #fe5502, #fe9613) !important;
  }

  .material-search-btn {
    background: linear-gradient(to top, #fe5502, #fe9613) !important;
  }

  .material-card-btn {
    background: linear-gradient(to top, #fe5502, #fe9613) !important;
  }

  .material-banner-header-title {
    color: #000 !important;
  }
}
</style>
