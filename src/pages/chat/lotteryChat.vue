<template>
  <umy-theme class="lottery text-[#000] lotteryChat" :style="{ height: pageHeight + 'px' }" :show="false">
    <view class="h-[calc(101rpx+var(--umy-bar-top))] pt-[var(--umy-bar-top)] f-row f-cc chat_top p-r z-[4002]">
      <view @tap="goToBack" class="p-a left-[34rpx]">
        <uni-icons type="left" color="var(--theme-n-color-3) !important" size="40rpx" />
      </view>
      <view class="f-row text-[var(--theme-n-color-3)] fz-17">
        <b>{{ mLottery.stateLoop?.state?.LotteryName || '加载中...' }}</b>
        <b class="ml-[10rpx]">{{
          '-' + formatNumber(mul) + $t('倍') + `${mGame.peopleNums[reqData.Group + 'Mul-' + mul] ? `
          (${mGame.peopleNums[reqData.Group + 'Mul-' + mul]})` : ''}`
        }}</b>
      </view>
      <view class="p-a right-[27rpx] f-row f-a-c">
        <umy-img class="w-[34rpx] h-[23rpx] mr-[20rpx]" src="/static/light_green/svg/chat_see.svg"
          @tap="reqData.showPop = false; reqData.showTopTrend = !reqData.showTopTrend" v-if="!reqData.showTopTrend" />
        <umy-img class="w-[68rpx] h-[46rpx] " src="/static/light_green/svg/chat_close_see.svg"
          @tap="reqData.showPop = false; reqData.showTopTrend = !reqData.showTopTrend" v-else />
        <uni-icons type="bars" color="var(--theme-n-color-3) !important" size="40rpx" @tap="goPage" />
      </view>
    </view>
    <nut-notify />
    <view class="stateTime f-col f-a-c pt-[30rpx]  p-r z-4  bg-[#fff] fz-12 z-[4000]"
      :class="reqData.showTopTrend ? 'opacity-0' : ''">
      <view class="f-row j-s-e w-[100%] ">
        <view class="f-col flex-1 f-a-c">
          <span class="pb-[4rpx] text-[#232323] " v-if="mLottery.stateLoop?.state?.Period">
            {{ $t('第') }}
            <b class="text-[var(--theme-color-7)]">{{ (mLottery.stateLoop?.state?.Period || '') }}</b>
            {{ $t('期') }}
          </span>
          <umy-fps
            v-if="mLottery.stateLoop?.state?.Stage == 2 && (mLottery.stateLoop?.state?.LastNum || []).length > 1 && animeState == 'none'"
            :time="mLottery.stateLoop?.CountDown?.endDate || 0"
            class="fz-14 bg-[#545974] rounded-[10rpx] px-[23rpx]  mt-[7rpx] py-[6rpx] text-[var(--theme-n-color-2,#ffffff)]" />
          <view v-else-if="isClosed"
            class="fz-12 bg-[#545974] rounded-[10rpx] px-[23rpx]  mt-[7rpx] py-[6rpx] text-[var(--theme-n-color-2,#ffffff)]">
            {{ $t('封盘中') }}
          </view>
          <view
            v-else-if="mLottery.stateLoop?.state?.Stage == 4 || (mLottery.stateLoop?.state?.LastNum || []).length == 1 && mLottery.stateLoop?.state?.Stage == 2"
            class="fz-12 bg-[#545974] rounded-[10rpx] px-[23rpx]  mt-[7rpx] py-[6rpx] text-[var(--theme-n-color-2,#ffffff)]">
            {{ $t('开奖中') }}
          </view>
        </view>
        <view class="bg-[var(--theme-color-7)] w-[2rpx] h-[82rpx] opacity-53" />
        <view class="f-col flex-1 f-a-c">
          <view class="f-row">
            <view>{{ $t('账户余额') }}</view>
            <uni-icons type="refreshempty" class="ml-[10rpx]" @tap="mUser.apiWallet()" />
          </view>
          <span class="mt-[15rpx] text-[#dd2f2f]" v-numcomma="mUser.getWalletItem().Balance"></span>
        </view>
      </view>
      <view class="bg-[var(--theme-color-7)] opacity-53 mt-[24rpx] w-[100%] h-[1rpx]" />
      <view class="f-row flex-1  pl-[43rpx] pr-[34rpx] pt-[24rpx] j-s-e w-[100%] pb-[33rpx] f-a-c">
        <span class="text-[#232323] ">
          {{ $t('第') }}
          <b class="text-[var(--theme-color-7)]">{{ (mLottery.stateLoop?.state?.LastPeriod || '000000') }}</b>
          {{ $t('期开奖') }}
        </span>
        <view class="f-row f-a-c" :class="(mLottery.stateLoop?.state?.LastNum || []).length <= 1 ? 'opacity-0' : ''">
          <view v-for="(item, index) in mLottery.stateLoop?.state?.LastNum" class="f-row f-a-c">
            <view class="itemBg rounded-full w-[42rpx] h-[42rpx] text-center fz-12 text-[white] content-center text-c">
              {{ item }}
            </view>
            <span v-if="index < mLottery.stateLoop?.state?.LastNum.length - 1"
              class="fz-12 text-[#000] mx-[6rpx]">+</span>
            <!-- 如果是最后一个元素，显示 = -->
            <span v-else class="fz-12 text-[#000] mx-[6rpx]">=</span>
          </view>
          <view
            class="itemResult rounded-full w-[42rpx] h-[42rpx] text-center fz-12 text-[white] content-center text-c">
            {{ sumNum(mLottery.stateLoop?.state?.LastNum) }}
          </view>
          <view class="fz-12 text-[#2c2d2f] ml-[36rpx]">
            {{ mLottery.stateLoop?.state?.Extra || '' }}
          </view>
        </view>
        <nut-icon name="triangle-down" @tap.stop="reqData.showPop = !reqData.showPop" />
      </view>
    </view>
    <view
      class="w-[200rpx] p-a z-[100] bg-[#0EB0FA] fz-14 py-[5rpx] text-[white] left-[50%] translate-x-[-50%] text-c rounded-[0_0_10rpx_10rpx]"
      v-if="nowOrder.length > 0" @tap="showDetail = true">{{ t('本期下注:') + nowOrder.length }}
    </view>
    <nut-popup v-model:visible="reqData.showTopTrend" @update:visible="(v) => {
      reqData.showTopTrend = v
    }" :z-index="4001" pop-class="mt-[calc(101rpx+var(--umy-bar-top))] !pt-[0] lotteryChat-pop !bg-[white]"
      :close-on-click-overlay="false" position="top">
      <view class="f-col chat_top1 pb-[20rpx]">
        <view class="stateTime f-row py-[30rpx] mx-[34rpx] px-[32rpx] bg-[#fff] rounded-[17rpx]   fz-12 z-[10001]">
          <view class="f-col j-s-e flex-1 ">
            <view class="f-col flex-1 f-a-c">
              <span class="pb-[4rpx] text-[#232323]">
                {{ $t('第') }}<b class="text-[var(--theme-color-7)]">{{ period }}</b>{{ $t('期') }}
              </span>
              <component :is="statusComponent" v-bind="statusProps"
                class="mt-[7rpx] px-[23rpx] py-[6rpx] rounded-[10rpx] text-[var(--theme-n-color-2,#ffffff)]">
                {{ statusText }}
              </component>
            </view>
            <view class="text-[#05b8ff] fz-10 text-center mt-[40rpx]" @tap="dataObj.loop()">
              {{ $t('点击刷新') }}
            </view>
          </view>
          <view class="f-col flex-1 f-a-c">
            <span class="pb-[4rpx] text-[#232323] mb-[27rpx] ">
              {{ $t('第') }}
              <b class="text-[var(--theme-color-7)]">{{ (mLottery.stateLoop?.state?.LastPeriod || '000000') }}</b>
              {{ $t('期开奖') }}
            </span>
            <umy-scratch width="300rpx" height="87rpx" cover="#999" class="z-[10001] mb-[10rpx]"
              :class="statusComponent != 'view' ? '' : 'pointer-events-none'"
              :last-result="statusComponent != 'view' ? $t('已有结果刮开涂层') : ''" :brush-size="30" :threshold="0.5"
              @scratch="onTopScratch">
              <view class="f-row f-a-c bg-[#ebecf5] rounded-[9rpx] flex-1 py-[27rpx] f-j-c">
                <view v-for="(item, index) in mLottery.stateLoop?.state?.LastNum" class="f-row f-a-c">
                  <view
                    class="itemBg rounded-full w-[32rpx] h-[32rpx] text-center fz-9 text-[white] content-center text-c">
                    {{ item }}
                  </view>
                  <span v-if="index < mLottery.stateLoop?.state?.LastNum.length - 1"
                    class="fz-9 text-[#000] mx-[6rpx]">+</span>
                  <!-- 如果是最后一个元素，显示 = -->
                  <span v-else class="fz-9 text-[#000] mx-[6rpx]">=</span>
                </view>
                <view
                  class="itemResult rounded-full w-[32rpx] h-[32rpx] text-center fz-9 text-[white] content-center text-c">
                  {{ sumNum(mLottery.stateLoop?.state?.LastNum) }}
                </view>
                <view class="fz-9 text-[#2c2d2f] ml-[20rpx]">
                  {{ mLottery.stateLoop?.state?.Extra || '' }}
                </view>
              </view>
            </umy-scratch>
          </view>
        </view>
      </view>
    </nut-popup>
    <nut-popup v-model:visible="reqData.showPop" @update:visible="(v) => {
      reqData.showPop = v
    }" :z-index="1000" pop-class="mt-[calc(338rpx+var(--umy-bar-top))] !pt-[0] lotteryChat-pop !bg-[white]"
      position="top">
      <view class="f-col">
        <view class="f-row j-s-e fz-11 pt-[24rpx] pb-[20rpx]  w-[100%] text-[#2e2e2e]">
          <view class=" text-center flex-1">{{ $t('期号') }}</view>
          <view class=" text-center flex-1">{{ $t('开奖时间') }}</view>
          <view class="flex-2 text-center">{{ $t('开奖结果') }}</view>
        </view>
        <view class="f-col pb-[15rpx] bg-[var(--theme-n-color-3,#ffffff)]">
          <view v-for="item in history" class="f-row w-[100%] py-[15rpx] f-a-c ">
            <view class="fz-10 text-[#74c5f4] text-center flex-1">{{ item.PeriodNo }}</view>
            <view class="fz-10 text-[#404144] text-center flex-1 font-[700]">
              {{ dayjs(item.OpenAt).format("MM-DD HH:mm") }}
            </view>
            <view class="f-row  flex-2 f-j-c">
              <view v-for="(value, index) in item.Result.split(',')" class="f-row f-a-c">
                <view
                  class="itemBg rounded-full w-[36rpx] h-[36rpx] text-center fz-12 text-[white] content-center text-c">
                  {{ value }}
                </view>
                <span v-if="index < item.Result.split(',').length - 1" class="fz-12 text-[#000] mx-[6rpx]">+</span>
                <!-- 如果是最后一个元素，显示 = -->
                <span v-else class="fz-12 text-[#000] mx-[6rpx]">=</span>
              </view>
              <view
                class="itemResult rounded-full w-[36rpx] h-[36rpx] text-center fz-12 text-[white] content-center text-c">
                {{ sumNum(item.Result.split(',')) }}
              </view>
              <view class="fz-12 text-[#2c2d2f] ml-[36rpx]">
                {{ item.Win[0] }}
              </view>
            </view>
          </view>
        </view>
        <view class="f-row f-cc py-[19rpx]" @tap="goHistory()">
          <uni-icons type="search" color="var(--theme-color-7) !important" size="40rpx" />
          <view class="fz-11 text-[#74c5f4] ml-[21rpx]">{{ $t('查看更多开奖记录') }}</view>
        </view>
      </view>
    </nut-popup>
    <scroll-view :scroll-y="isTestServer" class="w-[100%]  chatRoom "
      :class="showMore ? ' h-[calc(100%-1010rpx-var(--umy-bar-top))]' : 'h-[calc(100%-580rpx-var(--umy-bar-top)-var(--umy-nav-bottom))]'"
      :scroll-into-view="scrollIntoViewId" @scroll="chatListScroll" id="scrollView">
      <view class="chatList min-h-[100vh] " :class="{ 'chatList-locked': !isTestServer }" id="chatList"
        @tap="showMore = false">
        <view v-if="messageList?.length > 0">
          <view v-for="item in messageList" :key="item.ReqId" :id="'chatItem-' + item.ReqId" :data-reqid="item.ReqId"
            class="chatItem f-row" :class="isMe(item) && 'chatItem2'">
            <umy-loadingimg class="w-[60rpx] h-[60rpx] f-s f-row f-a-c rounded-full"
              :class="isMe(item) ? 'ml-[12rpx]' : 'mr-[12rpx]'" mode="object-fit:scale-down"
              :src="item.UserDefType == 5 ? getImgUrl('/src/static/chat/smallRed.png') : imgSrc(item.Content?.user?.Head || '')"
              fit="objectFit:scale-down"
              v-if="(item.Content.Stage == 6 || item.Content.Stage == 4 || item.Content.Stage == undefined) && item.Content?.user?.Id">
              <template #loading>
                <img :src="getImageStatic('')" class="w-[60rpx] h-[60rpx]" />
              </template>
              <template #error>
                <img :src="getImageStatic(item.Content?.user?.Head || '1')" class="w-[60rpx] h-[60rpx]" />
              </template>
            </umy-loadingimg>
            <template
              v-else-if="(item.Content.Stage == 6 || item.Content.Stage == 4 || item.Content.Stage == undefined)">
              <image :src="imgSrc(deHead)" :class="isMe(item) ? 'ml-[12rpx]' : 'mr-[12rpx]'"
                class="w-[60rpx] h-[60rpx] rounded-full  pointer-events-none" v-if="!item.Content?.user?.Head" />
              <umy-img :src="`/static/chat/head/${item.Content?.user?.Head || 1}.png`"
                :class="isMe(item) ? 'ml-[12rpx]' : 'mr-[12rpx]'"
                class="w-[60rpx] h-[60rpx] rounded-full pointer-events-none"
                v-else-if="item.Content?.user?.Head.indexOf('/') == -1" />
              <image :src="imgSrc(item.Content?.user?.Head)" :class="isMe(item) ? 'ml-[12rpx]' : 'mr-[12rpx]'"
                class="w-[60rpx] h-[60rpx] rounded-full  pointer-events-none" v-else />
            </template>
            <view class="fz-12 text-[var(--theme-color,#0c186c)] ml-auto mr-auto" v-if="item.Content.Stage == 5">
              {{ '—— 🎉' + mLottery.stateLoop?.state?.LotteryName + $t('马上开奖啦！祝各位贵宾盈利多多') + '～🎉 ——' }}
            </view>
            <view class="fz-12 text-[var(--theme-color,#0c186c)] ml-auto mr-auto" v-if="item.Content.Stage == 2">
              {{ $t('距离封盘时间还有10秒，没下注请抓紧哦～') }}
            </view>
            <view class="f-col ml-auto mr-auto" v-if="item.Content.Stage == 3">
              <view class="fz-12 text-[var(--theme-color,#0c186c)]">
                {{ '—————————— ' + $t('已 封 盘') + ' ——————————' }}
              </view>
              <view class="fz-12 text-[var(--theme-color,#0c186c)] ml-auto mr-auto">
                {{ $t('封盘线以下，下注无效，无需纠结！') }}
              </view>
            </view>
            <view class="f-col ml-auto mr-auto" v-if="item.Content.Stage == 7">
              <view class="fz-10 text-[#9D9D9D] ml-auto mr-auto">
                {{ '@' + mUser.user.NickName + '(' + maskAccount(mUser.user.Account) + ')' }}
              </view>
              <view class="fz-10 text-[#9D9D9D] ml-auto mr-auto text-center">{{
                t('本期下注:') + item.Content.info.map((x) => {
                  return [x.playName, x.amount].join(':')
                }).filter(Boolean).join(('|')) + t(",取消")
              }}
              </view>
            </view>
            <view class="right f-col"
              v-if="item.Content.Stage == 6 || item.Content.Stage == 4 || item.Content.Stage == undefined">
              <view class="line1">
                <umy-img class="vipImg" :src="getVipImageUrl(item.Content?.user?.Level?.Level)"
                  v-if="item.Content?.user" />
                <view class="name" @tap.stop="isMe(item) ? popupNickname() : undefined">
                  {{
                    isMe(item)
                      ? userStore.user.NickName || maskAccount(userStore.user.Account)
                      : item.Content?.user
                        ? item.Content.user?.NickName || maskAccount(item.Content.user.Account)
                        : deName
                  }}
                </view>
                <view class="date">
                  {{ dayjs.unix(item.SendAt / 1000).format('MM-DD HH:mm') }}
                </view>
              </view>
              <view :class="[
                'vip' + (item.Content.user?.Level?.Level || '0'),
                item.ContentType === 2 ? 'linePhoto' : 'line2',
                { 'mb-[72rpx]': !!item.Content?.quote }
              ]" v-if="(item.UserDefType === 0) && item.Content?.message?.trim() !== ''" class="p-r">
                <view v-if="!!item.Content?.quote"
                  class="max-w-[580rpx] f-s p-a over bottom-[-80rpx] borr6 px-[16rpx] h-[72rpx] bg-[#fff8] f-row f-a-c j-s-e"
                  style="overflow: hidden" :class="[isMe(item) ? 'right-[0]' : 'left-[0]']">
                  <p class="f-s">{{ item.Content.quote?.Content?.user?.NickName }}：</p>
                </view>
              </view>
              <view v-if="item.Content.Stage == 6" class="f-col">
                <view
                  class="bg-[#3d82f5] rounded-t-[12rpx] py-[12rpx] text-center fz-12 text-[var(--theme-n-color-3,#ffffff)]">
                  {{ $t('第') + item.Content.PeriodNo + $t('期开奖结果') }}
                </view>
                <view class="f-row bg-[var(--theme-n-color-3,#ffffff)] rounded-b-[12rpx] py-[36rpx] px-[44rpx] p-r">
                  <view v-for="(value, index) in item.Content.Data.Result.split(',')" class="f-row f-a-c">
                    <view class="resultItem rounded-full w-[52rpx] h-[52rpx] text-center content-center text-c">
                      {{ value }}
                    </view>
                    <span v-if="index < item.Content.Data.Result.split(',').length - 1"
                      class="fz-12 text-[#000] mx-[6rpx]">+</span>
                    <!-- 如果是最后一个元素，显示 = -->
                    <span v-else class="fz-12 text-[#000] mx-[6rpx]">=</span>
                  </view>
                  <view class="sumResultItem rounded-full w-[52rpx] h-[52rpx] text-center content-center text-c">
                    {{ sumNum(item.Content.Data.Result.split(',')) }}
                  </view>
                  <view class="fz-12 text-[#000] ml-[40rpx] mr-[20rpx] content-center text-c">
                    {{ item.Content.Data.Win.join('/') }}
                  </view>
                  <view v-if="isResultMasked(item)" class="p-a f-row f-cc rounded-b-[12rpx]"
                    style="top:0;left:0;right:0;bottom:0;background:#ffffff;">
                    <span class="fz-12 text-[#7FB2F8]">{{ $t('已开奖请刮图层查询') }}</span>
                  </view>
                </view>
              </view>
              <view class="bg-[var(--theme-n-color-3,#ffffff)] rounded-[12rpx] px-[22rpx] py-[10rpx]"
                v-else-if="item.Content.Stage == 4">
                <view class="fz-12 text-[#606980] mb-[6rpx]">{{
                  $t('第') + item.Content.PeriodNo + $t('期 玩家投注账单')
                  }}
                </view>
                <view
                  class="rounded-[8rpx] bg-[#f5f5f5] mt-[4rpx] px-[20rpx] py-[10rpx] fz-12 text-[#333] f-row f-a-c j-s-e"
                  v-for="value in item.Content.Data" @tap="tapDetail(value)">
                  <view>{{ value.Account }}</view>
                  <uni-icons type="right" />
                </view>
              </view>
              <view v-else-if="item.Content.PlanId != undefined">
                <chat-plan :plan="item.Content" :mul="mul" @update:send="updateSendStr" />
              </view>
              <view class="f-col inline-block w-fit" v-else>
                <view
                  class="rounded-[12rpx] bg-[var(--theme-n-color-3,#ffffff)] py-[16rpx] text-center fz-15 px-[20rpx]"
                  @tap.stop="tapDialog(item)">
                  {{
                    item.Content.typ == 2 ? t('取消') :
                      item.Content.message
                        ? item.Content.message.sendStr
                          ? item.Content.message.sendStr
                          : item.Content.message.str
                            ? item.Content.message.str
                            : item.Content.message.content
                              ? item.Content.message.content
                              : item.Content.message
                        : ''
                  }}
                </view>
              </view>
            </view>
          </view>
        </view>
        <Empty :des="$t('暂时没有对话')" v-else />
        <view id="chatPIdEnd" class="chatPIdEnd"></view>
      </view>
    </scroll-view>
    <view class="messageBox" ref="oddFooterRef" :class="!showBasket ? 'fixed' : ''">
      <view class="f-col f-s f-w line2">
        <component :is="ChatInput" :disabled="isBetDisabled" @update:Input="(e) => (enterInput = e)"
          @update:send="updateSendStr" :TypCodeList="TypCodeList" :Mul="mul" :Code="reqData.LotteryCode" />
      </view>
      <view class="f-row f-a-c w-[100%]  mt-[25rpx]  fz-12 text-[#999db2]" :class="showMore ? 'pb-[15rpx]' : 'pb-safe'">
        <view class="flex-1 mx-[12rpx]  f-col f-a-c" @tap.stop="() => (showCreditPop = true)"
          :class="isBetDisabled ? 'pointer-events-none' : ''">
          <umy-img class="w-[48rpx] " src="/static/light_green/chat_bet.png" />
          <view class="mt-[16rpx]">
            {{ $t('信用') }}
          </view>
        </view>
        <view class="flex-1 f-col f-a-c" @tap.stop="goTabBet" :class="isBetDisabled ? 'pointer-events-none' : ''">
          <umy-img class="w-[48rpx] " src="/static/light_green/chat_table.png" />
          <view class="mt-[16rpx]">
            {{ $t('桌投') }}
          </view>
        </view>
        <view class="flex-1 f-col f-a-c" @tap="goTabQuick" :class="isBetDisabled ? 'pointer-events-none' : ''">
          <umy-img class="w-[48rpx] " src="/static/light_green/chat_quick.png" />
          <view class="mt-[16rpx]">
            {{ $t('快投') }}
          </view>
        </view>
        <view class="flex-1 f-col f-a-c" @tap="() => (showMore = !showMore)">
          <umy-img class="w-[48rpx] " src="/static/light_green/chat_more.png" />
          <view class="mt-[16rpx]">
            {{ $t('更多') }}
          </view>
        </view>
      </view>
      <swiper v-if="showMore" :indicator-dots="true" :indicator-color="'#b2b3b3'" :indicator-active-color="'#ffffff'"
        :autoplay="false" :circular="false" :duration="300" class="w-full h-[430rpx] mb-[var(--umy-nav-bottom)]">
        <swiper-item v-for="(page, pageIndex) in pages" :key="pageIndex"
          class="bg-[var(--theme-n-color-3,#fff)] text-[var(--theme-txt-color-1,#000)] pt-[43rpx]  fz-12">
          <!-- 第一行 -->
          <view class="flex">
            <view v-for="(item, index) in page.slice(0, 4)" :key="index"
              class="flex flex-col items-center justify-center" :style="{ width: screenWidth / 4 + 'px' }"
              @tap.stop="handleClick(item)">
              <umy-img :src="item.icon" class="w-[70rpx] h-[70rpx]" />
              <view class="mt-[16rpx]">{{ $t(item.name) }}</view>
            </view>
          </view>

          <!-- 第二行 -->
          <view class="flex mt-[46rpx]">
            <view v-for="(item, index) in page.slice(4, 8)" :key="index"
              class="flex flex-col items-center justify-center" :style="{ width: screenWidth / 4 + 'px' }"
              @tap.stop="handleClick(item)">
              <umy-img :src="item.icon" class="w-[70rpx] h-[70rpx]" />
              <view class="mt-[16rpx]">{{ $t(item.name) }}</view>
            </view>
          </view>
        </swiper-item>
      </swiper>

    </view>
    <component :is="tableBet" :showTableBetPop="showTableBetPop" :disabled="isBetDisabled"
      @update:show="(e) => (showTableBetPop = e)" @update:send="updateSendStr"
      @update:goRecharge="() => { goRecharge() }" @update:showDetail="showDetail = true" @update:goInfo="() => goInfo()"
      :TypCodeList="TypCodeList" :nowOrder="nowOrder" :TypeCode="reqData.TypCode" :Mul="mul"
      :Code="reqData.LotteryCode" />
    <component :is="quickBet" :showQuickBetPop="showQuickBetPop" @update:show="(e) => (showQuickBetPop = e)"
      @update:send="updateSendStr" @update:cancel="updateCancel" @update:goRecharge="() => { goRecharge() }"
      :disabled="isBetDisabled" :TypCodeList="TypCodeList" :Mul="mul" :PeriodNo="mLottery.stateLoop?.state?.Period"
      :Code="reqData.LotteryCode" />
    <component :is="statistics" :showStatisticsPop="showStatisticsPop" @update:show="(e) => (showStatisticsPop = e)"
      @update:send="updateSendStr" :TypCodeList="TypCodeList" :Code="reqData.LotteryCode" />
    <component :is="tableBetInfo" :showTableBetInfoPop="showTableBetInfoPop"
      @update:show="(e) => (showTableBetInfoPop = e)" />
    <component :is="creditBetting" :showCreditPop="showCreditPop" :showDisabled="isBetDisabled" :data="TypCodeList"
      :Code="reqData.LotteryCode" :TypeCode="reqData.TypCode" :Mul="mul" @update:send="updateSendStr"
      @update:goRecharge="() => { goRecharge() }" @update:show="(e) => (showCreditPop = e)"
      @update:showOrder="(e) => (showOrder = true, orderType = 0)"
      @update:goSetting="() => { showCreditPop = false, goPage() }" />
    <nut-popup v-model:visible="showDetailPop" safe-area-inset-bottom @close="showDetailPop = false"
      pop-class="!bg-[white] max-h-[60vh] w-[80%] !p-[0] lotteryChat-pop" round>
      <view class="f-col text-[#000]">
        <view class="f-row bg-[#f5f5f5] rounded-t-[20rpx] px-[30rpx] py-[24rpx] mb-[20rpx] j-s-e">
          <view class="fz-14 text-[#3c4861]">{{ chatAccount + $t('的下注详情') }}</view>
          <view>{{ chatTotal }}</view>
        </view>
        <view class="f-row f-a-c j-s-e px-[90rpx] mt-[20rpx]" v-for="item in chatDetail">
          <view>{{ item.betStr[0] }}</view>
          <view>{{ item.Amount + ' ' + item.Currency }}</view>
        </view>
        <view
          class="mt-[20rpx] py-[22rpx] text-center fz-16 text-[#333] rounded-[16rpx] border border-[#dfdfdf] mx-[20rpx] mb-[40rpx]"
          @tap="showDetailPop = false">
          {{ $t('知道了') }}
        </view>
      </view>
    </nut-popup>
    <nut-dialog teleport="#app" pop-class="!bg-[white]" v-model:visible="show" :title="t('设置我的昵称')" :ok-text="t('设置')"
      :cancel-text="t('取消')" @ok="onNickNameConfirm" safe-area-inset-bottom>
      <view class="dialog-body ">
        <nut-input v-model="userName" input-style="border:2rpx solid #eaeaea; border-radius: 16rpx; padding: 20rpx;"
          :placeholder="t('请输入昵称')" />
        <div class="pt-[20rpx]" v-if="!mConfig.showPuzzleCaptchaKey">
          <captaha v-model:Answer="loginData.Answer" v-model:ID="loginData.ID" />
        </div>
        <umy-slider-captcha v-else :modelValue="showCaptcha" @update:modelValue="updateShowCaptcha" @success="startSet"
          v-model:ID="loginData.PuzzleCaptchaKey" />
      </view>
    </nut-dialog>
    <nut-popup v-model:visible="showOrder" safe-area-inset-bottom @close="showOrder = false" position="bottom"
      :z-index="4001" pop-class=" w-[80%] !p-[0] !bg-[#ffffff] " round>
      <view class="f-col !mb-[var(--umy-nav-bottom)]">
        <view class="f-row f-a-c w-[100%] p-[22rpx] j-s-e" @tap="showOrder = false">
          <view class="f-row f-a-c">
            <nut-icon name="triangle-down" custom-color="#65a4f6" />
            <view class="text-[#65a4f6]">
              {{ $t('收起') }}
            </view>
          </view>
          <view>{{ orderType == 0 ? t('近期注单') : t('追号记录') }}</view>
          <umy-img class="f-row fz-12  w-[114rpx]" src="@/static/electric_purple/record_fresh_btn.png"
            @tap.stop="refresh = refresh + 1" />
        </view>
        <scroll-view scroll-y="" class="h-[70vh]">
          <LotteryOrder :query="{
            TypCode: reqData.LotteryCode,
            Typ: reqData.TypCode,
            Code: reqData.LotteryCode,
            LiveMul: parseFloat(mul + ''),
            sel1: orderType,
            refresh: refresh,
            show: showNumber
          }" />
        </scroll-view>

      </view>
    </nut-popup>
    <nut-popup v-model:visible="showRoadmap" safe-area-inset-bottom @close="showRoadmap = false" position="bottom"
      :z-index="4001" pop-class=" !max-h-[80vh]  !p-[0] !bg-[#F2F2FC] !pb-[var(--umy-nav-bottom)]">
      <view class="f-row f-a-c w-[100%] py-[18rpx] px-[50rpx] j-s-e bg-[white]">
        <view class="f-row" @tap="showRoadmap = false">
          <nut-icon name="triangle-down" custom-color="#65a4f6" />
          <view class="text-[#65a4f6] fz-12">
            {{ $t('收起') }}
          </view>
        </view>
        <view class="text-[#000] fz-15">{{ $t('路子图') }}</view>
        <view class="text-[#65a4f6] opacity-0">
          {{ $t('收起') }}
        </view>
      </view>
      <view class="f-row f-j-c mt-[20rpx] fz-8">
        <view @tap="clickShowRoad(true)" class="rounded-[8rpx] pl-[38rpx] pr-[34rpx] py-[19rpx]"
          :class="showRoadBig ? 'roadBtn text-[white]' : 'bg-[#fdfdfd] border-1 border-[#c3c3c3] text-[#3c3c3c]'">
          {{ $t('大小') }}
        </view>
        <view @tap="clickShowRoad(false)" class="ml-[100rpx]  rounded-[8rpx]  pl-[38rpx] pr-[34rpx] py-[19rpx] "
          :class="!showRoadBig ? 'roadBtn text-[white]' : 'bg-[#fdfdfd] border-1 border-[#c3c3c3] text-[#3c3c3c]'">
          {{ $t('单双') }}
        </view>
      </view>
      <scroll-view scroll-x class="scrollBOX">
        <view class="trend-grid px-[14rpx] fz-8 mt-[33rpx] ">
          <!-- 列循环 -->
          <view v-for="(col, cIndex) in columns" :key="cIndex" class="trend-column">
            <!-- 行循环 -->
            <view v-for="(cell, rIndex) in col" :key="rIndex" class="trend-cell  border-[#D3D3D7] border-solid"
              :class="cell.left ? 'text-[#ec1b1b]' : 'text-[#1995e3]'">
              {{ cell.text }}
            </view>
          </view>
        </view>
      </scroll-view>
      <view class="f-row p-r mt-[16rpx] ">
        <scroll-view scroll-x class="scrollBOX pr-[100rpx]">
          <view class="trend-grid px-[14rpx] fz-10 ">
            <view v-for="(col, cIndex) in bigEyeColumns" :key="cIndex" class="trend-column">
              <view v-for="(cell, rIndex) in col" :key="rIndex" class="trend-cell border-[#D3D3D7] border-solid">
                <umy-img v-if="cell.left !== null && cell.left !== undefined"
                  class="w-[13rpx] h-[13rpx] rounded-[13rpx]"
                  :src="cell.left ? '/src/static/chat/road_big_red.png' : '/src/static/chat/road_big_blue.png'" />
              </view>

            </view>
          </view>
        </scroll-view>
        <view class="f-col p-a right-[0] bg-[#F2F2FC] h-full j-s-e fz-8 mr-[14rpx]">
          <view class="f-row f-a-c border-[#c7c7c9] bg-[white] border-1 rounded-[3rpx] py-[20rpx] px-[4rpx] ">
            {{ $t('下期') + (showRoadBig ? t('大') : t('单')) }}
            <umy-img class="w-[13rpx] h-[13rpx] rounded-[13rpx] ml-[4rpx]" src="/src/static/chat/road_big_blue.png" />
          </view>
          <view class="f-row f-a-c border-[#c7c7c9] bg-[white] border-1 rounded-[3rpx] py-[20rpx] px-[4rpx]">
            {{ $t('下期') + (showRoadBig ? t('小') : t('双')) }}
            <umy-img class="w-[13rpx] h-[13rpx] rounded-[13rpx] ml-[4rpx]" src="/src/static/chat/road_big_red.png" />
          </view>
        </view>
      </view>
      <view class="f-row p-r mt-[16rpx] ">
        <scroll-view scroll-x class="scrollBOX pr-[100rpx]">
          <view class="trend-grid px-[14rpx] fz-10 ">
            <view v-for="(col, cIndex) in smallEyeColumns" :key="cIndex" class="trend-column">
              <view v-for="(cell, rIndex) in col" :key="rIndex" class="trend-cell border-[#D3D3D7] border-solid">
                <umy-img v-if="cell.left !== null && cell.left !== undefined"
                  class="w-[13rpx] h-[13rpx] rounded-[13rpx]"
                  :src="cell.left ? '/src/static/chat/road_small_red.png' : '/src/static/chat/road_small_blue.png'" />
              </view>

            </view>
          </view>
        </scroll-view>
        <view class="f-col p-a right-[0] bg-[#F2F2FC] h-full j-s-e fz-8 mr-[14rpx]">
          <view class="f-row f-a-c border-[#c7c7c9] bg-[white] border-1 rounded-[3rpx] py-[20rpx] px-[4rpx] ">
            {{ $t('下期') + (showRoadBig ? t('大') : t('单')) }}
            <umy-img class="w-[13rpx] h-[13rpx] rounded-[13rpx] ml-[4rpx]" src="/src/static/chat/road_small_blue.png" />
          </view>
          <view class="f-row f-a-c border-[#c7c7c9] bg-[white] border-1 rounded-[3rpx] py-[20rpx] px-[4rpx]">
            {{ $t('下期') + (showRoadBig ? t('小') : t('双')) }}
            <umy-img class="w-[13rpx] h-[13rpx] rounded-[13rpx] ml-[4rpx]" src="/src/static/chat/road_small_red.png" />
          </view>
        </view>
      </view>
      <view class="f-row p-r mt-[16rpx] ">
        <scroll-view scroll-x class="scrollBOX pr-[100rpx]">
          <view class="trend-grid px-[14rpx] fz-8 ">
            <view v-for="(col, cIndex) in smallStrongEyeColumns" :key="cIndex" class="trend-column">
              <view v-for="(cell, rIndex) in col" :key="rIndex" class="trend-cell border-[#D3D3D7] border-solid">
                <umy-img v-if="cell.left !== null && cell.left !== undefined" class="w-[19rpx] h-[21rpx] "
                  :src="cell.left ? '/src/static/chat/road_red.png' : '/src/static/chat/road_blue.png'" />
              </view>
            </view>
          </view>
        </scroll-view>
        <view class="f-col p-a right-[0] bg-[#F2F2FC] h-full j-s-e fz-8 mr-[14rpx]">
          <view class="f-row f-a-c border-[#c7c7c9] bg-[white] border-1 rounded-[3rpx] py-[20rpx] px-[4rpx] ">
            {{ $t('下期') + (showRoadBig ? t('大') : t('单')) }}
            <umy-img class="w-[19rpx] h-[21rpx]  ml-[4rpx]" src="/src/static/chat/road_blue.png" />
          </view>
          <view class="f-row f-a-c border-[#c7c7c9] bg-[white] border-1 rounded-[3rpx] py-[20rpx] px-[4rpx]">
            {{ $t('下期') + (showRoadBig ? t('小') : t('双')) }}
            <umy-img class="w-[19rpx] h-[21rpx]  ml-[4rpx]" src="/src/static/chat/road_red.png" />
          </view>
        </view>
      </view>


    </nut-popup>
    <rule-info :showRule="showRule" @update:show="(e) => (showRule = e)" :Mul="mul" />
    <nut-dialog v-model:visible="showDialog" :title="$t('确认跟投')" :content="dialogContent" :cancel-text="$t('取消')"
      :ok-text="$t('确认')" safe-area-inset-bottom @ok="onConfirm" />
    <nut-popup v-model:visible="showDetail" @close="showDetail = false" pop-class="!bg-[white] !max-h-[60%] w-[600rpx]"
      :z-index="4004" round>
      <view class="f-col pt-[20rpx]">
        <view class="f-row fz-14 j-s-e mx-[20rpx] mb-[20rpx]">
          <view class="text-[#3C3C3A] font-[700]">{{ t('本期下注详情') }}</view>
          <view class="text-[#808688]" @tap.stop="cancelALl">{{ t('取消全部') }}</view>
        </view>
        <scroll-view scroll-y class="max-h-[600rpx]">
          <view class="f-row px-[24rpx] py-[15rpx] my-[10rpx] mx-[20rpx] j-s-e" v-for="(se, index) in nowOrder"
            :class="(index) % 2 === 0 ? 'bg-[#ECEDF6]' : ''" :key="se.code">
            <view class="f-col  f-s f-cc  bg-[#07C0FE] rounded-[8rpx] px-[40rpx] text-[white]">
              <span class="fz-12 sel_cname_p">{{ formatContent(se) }}</span>
            </view>
            <div class="f-row ml-10 f-a-c">
              <view class="mr-[10rpx] text-[#C6656C]"> {{ se.BetAmount }}</view>
              <umy-img src="@/static/lottery/chat_bet_close.svg" @tap.stop="clickCancel(se)" />
            </div>
          </view>
        </scroll-view>
        <view class="bg-[#000] w-[100%] h-[1rpx] mt-[20rpx] opacity-40 " />
        <div class="text-center fz-14 text-[#2b2b2b] font-[700] py-[20rpx]" @tap.stop="showDetail = false">
          {{ $t('我知道了') }}
        </div>
      </view>
    </nut-popup>
    <nut-popup v-model:visible="showSuPop" safe-area-inset-bottom @close="showSuPop = false"
      pop-class="!bg-[unset] max-h-[60vh] w-[600rpx] !p-[0] lotteryChat-pop" round>
      <view class="f-col text-[white] p-r">
        <umy-img src="@/static/chat/lottery_chat_su.png" />
        <view class="p-a fz-34 text-[#C61700] left-[50%] translate-x-[-50%] top-[calc(50%+20rpx)] translate-y-[-50%]">
          {{ suAmount }}
        </view>
        <view class="fz-8 p-a bottom-[170rpx] left-[50%] translate-x-[-50%]">
          {{ t('奖金已经存进您的账户，请继续加油') }}
        </view>
      </view>
    </nut-popup>
    <nut-popup v-model:visible="showRestPopup" safe-area-inset-bottom @close="showRestPopup = false" :z-index="4005"
      pop-class="!bg-[unset] w-[600rpx] !p-[0] lotteryChat-pop" round>
      <view class="f-col rounded-[20rpx] over text-[#000]">
        <view class="f-row f-cc py-[38rpx] fz-15  text-[white] rest-popup-header">
          {{ $t('温馨提示') }}
        </view>
        <view class="f-col f-a-c pt-[10rpx] px-[40rpx] pb-[30rpx] rest-popup-body">
          <view class="fz-13 font-[500] text-[#20172a]">{{ $t('封盘时间') }}（{{ $t('北京时间') }}）</view>
          <view class="mt-[21rpx] fz-12 text-[#20172a] bg-[#eedeff] rounded-[36rpx] px-[120rpx] py-[27rpx]">
            {{ mLottery.stateLoop?.restStart }}-{{ mLottery.stateLoop?.restEnd }}
          </view>
          <view class="mt-[25rpx] fz-11 font-[500] text-[#3f1767]">{{ $t('封盘期间内禁止投注') }}</view>
          <view class="grid grid-cols-2 gap-[20rpx] mt-[30rpx]  w-[100%]" v-if="otherGames.length">
            <view class="f-col f-a-c bg-[#eedeff] pt-[27rpx] pb-[34rpx] rounded-[23rpx]" v-for="item in otherGames"
              :key="item.Code" @tap="goOtherGame(item)">
              <umy-img :src="imgSrc(item.Image)" class="w-[132rpx] max-h-[132rpx]" />
              <view class="mt-[15rpx] fz-14 text-[#20172a]">{{ item.Name }}</view>
              <view class="fz-14 mt-[15rpx] text-[#1e1713]">
                {{ $t('有') }}<span class="text-[#ff0000]">{{ otherGamesCount[item.ImGroupCode?.[0]] || 0 }}</span>{{
                  $t('人在玩') }}
              </view>
            </view>
          </view>
          <view class="mt-[34rpx] fz-12 font-[500] text-[#20172a] bg-[#e3d7f1] py-[28rpx] px-[99rpx] rounded-[40rpx]"
            v-if="otherGames.length">{{
              $t('点击图标前往其他游戏') }}</view>
        </view>
        <view class="f-row f-cc pb-[24rpx] pt-[50rpx] fz-15 rest-popup-footer rest-popup-action"
          @tap="showRestPopup = false">
          {{ $t('先留在这里') }}
        </view>
      </view>
    </nut-popup>
  </umy-theme>
</template>
<script lang="ts">
import * as resultDom from '@/pages/lottery/components/result/doms';
import { defineComponent } from 'vue';
import viewHead from '@/pages/view/head.vue';
import History from '@/pages/lottery/page/history.vue';

export default defineComponent({
  components: { viewHead, History, ...resultDom }
});
</script>

<script lang="ts" setup>
import { useNotify } from 'nutui-uniapp/composables';
import { goBack, goRoute } from '@/utils/route';
import LotteryOrder from '@/pages/me/lotteryOrder/index.vue';
import { ref, nextTick, onMounted, onUnmounted, reactive, computed, watch } from 'vue';
import { chatPlan, ChatInput, tableBet, quickBet, statistics, tableBetInfo, creditBetting } from '../chat/components';
import dayjs from 'dayjs';
import { t } from '@/i18n';
import { v4 as uuidv4 } from 'uuid';
import { EMsgState, EMsgTyp, type Msg } from '@/api/im/message';
import { useUser, useChat, useLottery, useLotteryData, useGame, useConfig } from '@/store';


import {
  betCancelLive,
  lotteryBetCancel, lotteryBetCancelBatch,
  lotteryBetList,
  lotterybetLiveAdd,
  lotteryListOdd,
  lotteryLiveWinTipGet
} from '@/api/lottery';
import { getShowPropList, setUserInfo, ShowPropListCode } from '@/api/user';
import { getBasket } from '@/pages/lottery/page/basket';
import UmyLoadingimg from '@/components/umy-loadingimg.vue';
import UmyFps from '@/components/umy-fps.vue';
import { useSelectionProvider } from '@/pages/lottery/page/provider';
import { getImgUrl } from '@/utils/staticimg';
import { onHide, onLoad, onShow } from '@dcloudio/uni-app';
import { gameAnime, type StateLoopData } from '@/utils/anime';
import gsap from 'gsap';
import { animeTyps } from '@/pages/lottery/index';
import { imgSrc, baseUrl } from '@/api/axios';
import { Empty } from '@/pages/chat/components';
import UmyImg from '@/components/umy-img.vue';
import RuleInfo from "@/pages/chat/components/item/ruleInfo.vue";
import { formatNumber } from "@/utils/loginTypes";
import UmySliderCaptcha from "@/components/umy-sliderCaptcha.vue";
import { applyCaptcha } from "@/utils/captcha";
import Captaha from "@/pages/view/sign/captaha.vue";

const disabled = ref(false);
const MsgType = 4;
// 测试服（baseUrl 含 lucky999.io）保持聊天列表可滚动，线上正式服去掉滚动能力
const isTestServer = true;
const userStore = useUser();
// popupGame
const notify = useNotify();
const showRule = ref(false);
const showMore = ref(false);
const showOrder = ref(false);
const enterInput = ref(false);
const showBasket = ref(false);
const showDetail = ref(false);
const showSuPop = ref(false)
const canShowSuPop = ref(false)
const canShowVoice = ref(false)
const orderType = ref(0);
const refresh = ref(0);
const showNumber = ref(0);
const suAmount = ref('')
const deHead = ref('')
const deName = ref('')
const mGame = useGame();
const mConfig = useConfig()
const {
  basketsVal,
} = getBasket();
// 是否停留在聊天列表底部（用于判断新消息是否需要自动吸底）
const isAtBottom = ref(true);
// 缓存 #scrollView 可视区域高度
let scrollViewHeight = 0;
const showTableBetPop = ref(false);
const showStatisticsPop = ref(false);
const showCreditPop = ref(false);
const showRoadmap = ref(false);
const showTableBetInfoPop = ref(false);
const showQuickBetPop = ref(false);
const showDetailPop = ref(false);
const showDialog = ref(false);
const dialogContent = ref('');
const animeState = ref('none');
const resultVals = ref<{ animeData: (string | number)[]; index: number }>({ animeData: [], index: 0 });
const scrollIntoViewId = ref('');
const messageList = ref([] as Msg[]);
const chatDetail = ref([] as any[]);
const history = ref([] as any[]);
const allHistory = ref([] as any[]);
const chatAccount = ref('');
const chatTotal = ref('');
const mChat = useChat();
const userName = ref(userStore.user?.NickName || '');
const show = ref(false);
const showRoadBig = ref(true)
const nowOrder = ref([] as any)
const TypCodeList = ref<OLotteryListOdd[]>([]);
const reqData = ref<{
  LotteryCode?: string;
  Title?: string;
  TypCode?: string;
  Group?: string;
  showPop: boolean;
  showTopTrend: boolean;
  trend: boolean;
}>({
  trend: true,
  showPop: false,
  showTopTrend: false,
});

const showCaptcha = ref(false)
function updateShowCaptcha(value: boolean) {
  showCaptcha.value = value
}
const loginData = reactive({
  ID: "",
  PuzzleCaptchaKey: "",
  X: 0,
  Y: 0,
  Answer: "",
  NickName: "",
});
const { updateTypCodeList, removeTicker, initTicker } = useSelectionProvider(reqData);
const isClosed = computed(() => {
  const state = mLottery.stateLoop?.state
  const len = (state?.LastNum || []).length
  return (
    state?.Stage === 3 ||
    (animeState.value !== 'none' && state?.Stage === 2 && len > 1) ||
    (state?.Stage === 1 && len === 1)
  )
})
// 彩种维护中 或 处于 bet_state 返回的休盘时间窗内，两种情况都需要禁用投注相关交互
const isRestOrMaintain = computed(() => !!(mLottery.stateLoop?.maintain || mLottery.stateLoop?.resting))
// 投注相关 UI（聊天输入框下注、桌投/快投/信用投注面板等）统一用这个开关：
// disabled 是原有的按 WS 消息 Stage 驱动的封盘态；isRestOrMaintain 是新增的休盘/维护态，两者任一为真都要禁止下注
const isBetDisabled = computed(() => disabled.value || isRestOrMaintain.value)

function cancelALl() {
  betCancelLive({
    LiveMul: parseFloat(mul.value + ''),
    LotteryCode: reqData.value.LotteryCode,
    PeriodNo: mLottery.stateLoop?.state?.Period
  }).then((x) => {
    if (x.status.Code == "ES_1000") {
      if ((x.data.Data || []).length > 0) {
        uni.showToast({ icon: 'success', title: t('取消成功') })
        nowOrder.value = []
        showDetail.value = false
      } else if (x.data.Data == null) {
        uni.showToast({ icon: 'error', title: t('当期没有注单') })
      } else {
        uni.showToast({ icon: 'error', title: x.status.Msg })
      }
    } else {
      uni.showToast({ icon: 'error', title: x.status.Msg })
    }
  })
}

function formatContent(item) {
  const list =
    mLottery.stateLoop?.palyData
      ?.flatMap(p => p.PalySubType || [])
      .flatMap(sub => sub.PlayCodeOdd || []) || []

  return (item.Bets || [])
    .map(code => list.find(o => o.PlayCode === code)?.Name)
    .filter(Boolean)
    .join(',')
}

function clickCancel(item: any) {
  lotteryBetCancelBatch(item.Ids).then(res => {
    if (res?.status?.Code === 'ES_1000') {
      uni.showToast({ icon: 'success', title: t('取消成功') })
      const index = nowOrder.value.findIndex(x => x.Id === item.Id)
      if (index !== -1) {
        nowOrder.value.splice(index, 1)
      }
      if (nowOrder.value.length == 0) {
        showDetail.value = false
      }
    }
  })
}

function sumNum(r: number[]): number {
  if (r?.length === 0 || r == undefined) {
    return 0;
  }
  return r.reduce((a, b) => a + (parseFloat(b) || 0), 0);
}

const getImageStatic = (src: string) => {
  return getImgUrl(`/static/chat/head/${+src || 1}.png`);
}
const getHead = (src: string) => {
  if (src.indexOf("/") == -1) {
    return getImageStatic(src)
  } else {
    return imgSrc(src)
  }
}
const getVipImageUrl = (lv: string) => {
  return `/static/chat/vip/vip${lv || 0}.png`;
}
const screenWidth = ref(750)  // 默认750rpx，可在onMounted获取真实屏幕宽度

const moreList = [
  { name: '客服', icon: '/static/light_green/chat_service.png', action: 'service' },
  { name: '充值', icon: '/static/light_green/chat_recharge.png', action: 'recharge' },
  { name: '提现', icon: '/static/light_green/chat_withdraw.png', action: 'withdraw' },
  { name: '开奖走势', icon: '/static/light_green/chat_history.png', action: 'history' },
  { name: '发起追号', icon: '/static/light_green/chat_track.png', action: 'track' },
  { name: '追号记录', icon: '/static/light_green/chat_order.png', action: 'order' },
  { name: '路子图', icon: '/static/light_green/chat_roadmap.png', action: 'roadmap' },
  { name: '冷热遗漏', icon: '/static/light_green/chat_statistics.png', action: 'statistics' },
  { name: '玩法规则', icon: '/static/light_green/chat_rule.png', action: 'rule' },
  // {name: '开奖校验', icon: '/static/light_green/chat_check.png', action: 'check'},
]
const goPage = () => {
  goRoute({ url: '/pages/chat/lotteryChatConfig', query: { ...reqData.value } });
};
const pageSize = 8 // 每页 2行4列

const pages = computed(() => {
  const result = []
  for (let i = 0; i < moreList.length; i += pageSize) {
    result.push(moreList.slice(i, i + pageSize))
  }
  return result
})

function goRecharge() {
  goRoute("/pages/me/menu?name=replenish&title=" + t("充值"))
}

function goWithdraw() {
  goRoute("/pages/me/menu?name=withdraw&title=" + t("提现"))
}

function goRule() {
  showRule.value = true
  //goRoute('/pages/me/menu?name=lotteryRule&title=' + t('彩票规则'));
}

const goHistory = (goTrend: boolean = false) => {
  goRoute({
    url: '/pages/chat/lotteryChatHistory',
    query: {
      TypCode: reqData.value.TypCode,
      LotteryCode: reqData.value.LotteryCode,
      showTyp: goTrend ? "trend" : ''
    }
  });
};

function handleClick(item) {
  switch (item.action) {
    case 'service':
      mUser.showService = true
      showMore.value = false
      break
    case 'recharge':
      goRecharge()
      break
    case 'withdraw':
      goWithdraw()
      break
    case 'history':
      goHistory(true)
      break
    case 'statistics':
      showStatisticsPop.value = true
      showMore.value = false
      break
    case 'order':
      showOrder.value = true
      orderType.value = 1
      break;
    case 'rule':
      goRule()
      break
    case 'track':
      showCreditPop.value = true
      break;
    case 'roadmap':
      showRoadmap.value = true
  }
}

let currentExtra = null;

function tapDialog(item: any) {
  if (item.extra == undefined) {
    return
  }
  const index = messageList.value.indexOf(item);
  if (index === -1) {
    console.warn('Item 不在 list 中');
    return;
  }
  const hasNextStage4 = messageList.value.slice(index + 1).some((i) => i.Content?.Stage === 4);
  if (hasNextStage4) {
    uni.showToast({
      title: t('本期已封盘'),
      duration: 2000
    });
  } else {
    dialogContent.value = item.Content.message.content;
    currentExtra = item.Content.message.extra;
    showDialog.value = true;
    console.log('后面没有 Content.Stage 为 4 的项');
  }
}

function onConfirm() {
  bet(currentExtra, dialogContent.value);
}

const mLottery = useLottery();
const mOldLottery = useLotteryData();
const mul = ref(1)
const state = computed(() => mLottery.stateLoop?.state || {});
const lastNum = computed(() => state.value.LastNum || []);
const period = computed(() => state.value.Period || '000000');

// ===== 休盘温馨提示弹窗：固定推荐 分分28(LUK28_004)、比特28(LUK28_005) =====
const OTHER_GAME_CODES = ['LUK28_004', 'LUK28_005'];
const otherGames = computed(() => {
  return OTHER_GAME_CODES
    .map((code) => mOldLottery.getLotteryItem(code))
    .filter((x): x is OLotteryList => !!x)
    .filter((x) => x.Code !== reqData.value.LotteryCode && !mOldLottery.isLotteryInMaintain(x.Code));
});
const otherGamesCount = ref<Record<string, number>>({});
function refreshOtherGamesCount() {
  const groupCodes = otherGames.value.flatMap((x) => x.ImGroupCode || []);
  if (!groupCodes.length) return;
  mOldLottery.getLiveNumber({ GroupCodes: groupCodes }).then((res: any) => {
    if (res?.status?.Code === 'ES_1000') {
      otherGamesCount.value = res.data?.GroupCodeCnt || {};
    }
  });
}
watch(otherGames, refreshOtherGamesCount, { immediate: true });

const showRestPopup = ref(false);
watch(() => mLottery.stateLoop?.resting, (val, old) => {
  // 进入休盘窗口自动弹出，离开窗口自动关闭（不管用户是否点过"先留在这里"）
  if (val && !old) {
    showRestPopup.value = true;
  }
  if (!val) {
    showRestPopup.value = false;
  }
  // 休盘状态发生翻转（进入/离开休盘）时主动刷新一次 bet_state，避免继续用旧数据判断是否可投注
  if (typeof old === 'boolean' && val !== old) {
    dataObj.loop();
  }
});

function goOtherGame(item: OLotteryList) {
  const group = item.ImGroupCode?.[0] ?? '';
  const mulValue = parseFloat(item.LiveMul?.[0] ?? '1');
  goRoute({
    url: '/pages/chat/lotteryChat',
    query: { TypCode: item.TypCode, Mul: mulValue, LotteryCode: item.Code, Group: group }
  });
  showRestPopup.value = false;
}

// 顶部"上一期开奖"涂层是否已被用户刮开；仅在顶部涂层弹层（showTopTrend）展开时，
// 聊天记录里的开奖结果消息才根据是否已刮开来决定是否遮罩；弹层收起时始终正常显示
const isTopScratched = ref(false);
function onTopScratch() {
  isTopScratched.value = true;
}
function isResultMasked() {
  return !!reqData.value.showTopTrend && !isTopScratched.value;
}
watch(() => mLottery.stateLoop?.state?.LastPeriod, () => {
  // 新一期开奖结果出现，重新进入未刮开状态
  isTopScratched.value = false;
})

watch(() => mLottery.stateLoop?.state?.Period, () => {
  getOrderList()
})

function getOrderList() {
  lotteryBetList({
    LotteryCode: reqData.value.LotteryCode || '',
    TypCode: reqData.value.TypCode || '',
    LiveMul: parseFloat(mul.value),
    State: 1,
    PeriodNo: mLottery.stateLoop?.state?.Period
  }).then((res) => {
    if (res.status?.Code === 'ES_1000') {
      const list = (res.data?.Rows || []).filter(x => x.State === 1)

      const map = new Map()
      list.forEach(item => {
        const key = item.BetContent
        if (!map.has(key)) {
          item.Ids = []
          item.Ids.push(item.Id)
          map.set(key, { ...item })
        } else {
          // 合并逻辑（示例：数量累加）
          map.get(key).Ids.push(item.Id)
          map.get(key).BetAmount = parseFloat((map.get(key).BetAmount || '0') + '') + parseFloat(item.BetAmount || '0')
          map.get(key).Amount = parseFloat((map.get(key).Amount || '0') + '') + parseFloat(item.Amount || '0')
        }
      })
      nowOrder.value = Array.from(map.values())
    }
  })
}

function analyze(draw) {
  let isBig = draw.WinCodes.some(x => x.includes('BIG'))
  const isOdd = draw.WinCodes.some(x => x.includes('SINGLE'))
  return {
    sum: sumNum(draw.Result.split(',')),
    size: isBig ? t('大') : t('小'),
    parity: isOdd ? t('单') : t('双'),
    isBig: isBig,
    isOdd: isOdd,
  }
}

watch(
  () => mLottery.stateLoop?.state?.LotteryName,
  (title) => {
    console.log(reqData.value, title)
    reqData.value.Title = title;
  }
);
const rows = (history) => {
  return history.map((d) => {
    const info = analyze(d)
    if (showRoadBig.value) {
      return { text: info.size, left: info.isBig }
    } else {
      return { text: info.parity, left: info.isOdd }
    }
  })
}

function clickShowRoad(value) {
  showRoadBig.value = value
  columns.value = getColumns(rows([...allHistory.value].reverse()))
  // const temp=[{"PeriodNo":"3348043","Result":"3,4,3","WinCodes":["LUK28_BS_SMALL","LUK28_BS_PAIR","LUK28_BS_SMALL_PAIR","LUK28_BS_TIGER","LUK28_BS_APAIR","LUK28_BS_GREEN"]},{"PeriodNo":"3348042","Result":"4,4,7","WinCodes":["LUK28_BS_BIG","LUK28_BS_SINGLE","LUK28_BS_BIG_SINGLE","LUK28_BS_DRAGON","LUK28_BS_APAIR","LUK28_BS_RED"]},{"PeriodNo":"3348041","Result":"8,7,9","WinCodes":["LUK28_BS_BIG","LUK28_BS_PAIR","LUK28_BS_BIG_PAIR","LUK28_BS_MBIG","LUK28_BS_DRAGON","LUK28_BS_STRAIGHT","LUK28_BS_RED"]},{"PeriodNo":"3348040","Result":"2,8,0","WinCodes":["LUK28_BS_SMALL","LUK28_BS_PAIR","LUK28_BS_SMALL_PAIR","LUK28_BS_TIGER","LUK28_BS_GREEN"]},{"PeriodNo":"3348039","Result":"5,9,8","WinCodes":["LUK28_BS_BIG","LUK28_BS_PAIR","LUK28_BS_BIG_PAIR","LUK28_BS_MBIG","LUK28_BS_TIGER","LUK28_BS_GREEN"]},{"PeriodNo":"3348038","Result":"3,1,7","WinCodes":["LUK28_BS_SMALL","LUK28_BS_SINGLE","LUK28_BS_SMALL_SINGLE","LUK28_BS_LPD","LUK28_BS_BLUE"]},{"PeriodNo":"3348037","Result":"3,7,7","WinCodes":["LUK28_BS_BIG","LUK28_BS_SINGLE","LUK28_BS_BIG_SINGLE","LUK28_BS_LPD","LUK28_BS_APAIR","LUK28_BS_BLUE"]},{"PeriodNo":"3348036","Result":"9,4,6","WinCodes":["LUK28_BS_BIG","LUK28_BS_SINGLE","LUK28_BS_BIG_SINGLE","LUK28_BS_TIGER","LUK28_BS_GREEN"]},{"PeriodNo":"3348035","Result":"8,4,3","WinCodes":["LUK28_BS_BIG","LUK28_BS_SINGLE","LUK28_BS_BIG_SINGLE","LUK28_BS_DRAGON","LUK28_BS_RED"]},{"PeriodNo":"3348034","Result":"7,6,8","WinCodes":["LUK28_BS_BIG","LUK28_BS_SINGLE","LUK28_BS_BIG_SINGLE","LUK28_BS_DRAGON","LUK28_BS_STRAIGHT","LUK28_BS_RED"]},{"PeriodNo":"3348033","Result":"8,2,0","WinCodes":["LUK28_BS_SMALL","LUK28_BS_PAIR","LUK28_BS_SMALL_PAIR","LUK28_BS_TIGER","LUK28_BS_GREEN"]},{"PeriodNo":"3348032","Result":"9,6,6","WinCodes":["LUK28_BS_BIG","LUK28_BS_SINGLE","LUK28_BS_BIG_SINGLE","LUK28_BS_DRAGON","LUK28_BS_APAIR","LUK28_BS_RED"]},{"PeriodNo":"3348031","Result":"0,1,2","WinCodes":["LUK28_BS_SMALL","LUK28_BS_SINGLE","LUK28_BS_SMALL_SINGLE","LUK28_BS_MSMALL","LUK28_BS_DRAGON","LUK28_BS_STRAIGHT","LUK28_BS_RED"]},{"PeriodNo":"3348030","Result":"9,8,3","WinCodes":["LUK28_BS_BIG","LUK28_BS_PAIR","LUK28_BS_BIG_PAIR","LUK28_BS_LPD","LUK28_BS_BLUE"]},{"PeriodNo":"3348029","Result":"3,9,5","WinCodes":["LUK28_BS_BIG","LUK28_BS_SINGLE","LUK28_BS_BIG_SINGLE","LUK28_BS_LPD","LUK28_BS_BLUE"]},{"PeriodNo":"3348028","Result":"5,6,9","WinCodes":["LUK28_BS_BIG","LUK28_BS_PAIR","LUK28_BS_BIG_PAIR","LUK28_BS_LPD","LUK28_BS_BLUE"]},{"PeriodNo":"3348027","Result":"2,0,6","WinCodes":["LUK28_BS_SMALL","LUK28_BS_PAIR","LUK28_BS_SMALL_PAIR","LUK28_BS_LPD","LUK28_BS_BLUE"]},{"PeriodNo":"3348026","Result":"9,2,5","WinCodes":["LUK28_BS_BIG","LUK28_BS_PAIR","LUK28_BS_BIG_PAIR","LUK28_BS_TIGER","LUK28_BS_GREEN"]},{"PeriodNo":"3348025","Result":"5,8,0","WinCodes":["LUK28_BS_SMALL","LUK28_BS_SINGLE","LUK28_BS_SMALL_SINGLE","LUK28_BS_TIGER"]},{"PeriodNo":"3348024","Result":"6,5,3","WinCodes":["LUK28_BS_BIG","LUK28_BS_PAIR","LUK28_BS_BIG_PAIR","LUK28_BS_LPD"]},{"PeriodNo":"3348023","Result":"7,9,2","WinCodes":["LUK28_BS_BIG","LUK28_BS_PAIR","LUK28_BS_BIG_PAIR","LUK28_BS_DRAGON","LUK28_BS_RED"]},{"PeriodNo":"3348022","Result":"9,3,1","WinCodes":["LUK28_BS_SMALL","LUK28_BS_SINGLE","LUK28_BS_SMALL_SINGLE","LUK28_BS_TIGER"]},{"PeriodNo":"3348021","Result":"2,6,8","WinCodes":["LUK28_BS_BIG","LUK28_BS_PAIR","LUK28_BS_BIG_PAIR","LUK28_BS_TIGER","LUK28_BS_GREEN"]},{"PeriodNo":"3348020","Result":"5,2,7","WinCodes":["LUK28_BS_BIG","LUK28_BS_PAIR","LUK28_BS_BIG_PAIR","LUK28_BS_LPD"]},{"PeriodNo":"3348019","Result":"8,2,8","WinCodes":["LUK28_BS_BIG","LUK28_BS_PAIR","LUK28_BS_BIG_PAIR","LUK28_BS_DRAGON","LUK28_BS_APAIR","LUK28_BS_RED"]},{"PeriodNo":"3348018","Result":"1,1,9","WinCodes":["LUK28_BS_SMALL","LUK28_BS_SINGLE","LUK28_BS_SMALL_SINGLE","LUK28_BS_LPD","LUK28_BS_APAIR","LUK28_BS_BLUE"]},{"PeriodNo":"3348017","Result":"2,9,9","WinCodes":["LUK28_BS_BIG","LUK28_BS_PAIR","LUK28_BS_BIG_PAIR","LUK28_BS_LPD","LUK28_BS_APAIR","LUK28_BS_BLUE"]},{"PeriodNo":"3348016","Result":"4,6,8","WinCodes":["LUK28_BS_BIG","LUK28_BS_PAIR","LUK28_BS_BIG_PAIR","LUK28_BS_DRAGON","LUK28_BS_RED"]},{"PeriodNo":"3348015","Result":"6,6,2","WinCodes":["LUK28_BS_BIG","LUK28_BS_PAIR","LUK28_BS_BIG_PAIR","LUK28_BS_LPD","LUK28_BS_APAIR"]},{"PeriodNo":"3348014","Result":"5,4,4","WinCodes":["LUK28_BS_SMALL","LUK28_BS_SINGLE","LUK28_BS_SMALL_SINGLE","LUK28_BS_TIGER","LUK28_BS_APAIR"]}]
  bigEyeColumns.value = genBigEye(columns.value)

  smallEyeColumns.value = genSmallEye(columns.value)
  smallStrongEyeColumns.value = genSmallStrong(columns.value)
}

const columns = ref([])
// 转换 rows → columns（连续相同竖排，不同换列）
const getColumns = (data) => {
  const totalRows = 7
  const totalCols = 30
  const cols = []

  let group = []
  let lastText = null
  let overflow = [] // 保存上一组多余的列，等待下一组填充

  const pushWithOverflow = (items) => {
    if (overflow.length > 0) {
      // 用空白填充上一组 overflow 并与当前 items 合并
      if (items.length < totalRows) {
        const padCount = totalRows - items.length - overflow.length
        const padding = Array.from({ length: padCount }, () => ({ text: '' }))
        items.push(...padding, ...overflow)
      } else {
        items.push(...overflow)
      }
      overflow = []
    }

    if (items.length > totalRows) {
      overflow = items.slice(totalRows)
      items = items.slice(0, totalRows)
    } else {
      const padding = Array.from({ length: totalRows - items.length }, () => ({ text: '' }))
      items.push(...padding)
    }

    cols.push(items)
  }

  data.forEach((item) => {
    if (item.text === lastText || lastText === null) {
      group.push(item)
    } else {
      pushWithOverflow(group)
      group = [item]
    }
    lastText = item.text
  })

  if (group.length > 0) pushWithOverflow(group)

  // 最后补齐总列数
  while (cols.length < totalCols) {
    cols.push(Array.from({ length: totalRows }, () => ({ text: '' })))
  }

  return cols
}


const bigEyeColumns = ref([])

// 计算大眼路图（根据大路 columns 推导）
const genBigEye = (columns) => {
  const totalCols = 30
  const totalRows = 7

  // 初始化矩阵
  const bigEye = Array.from({ length: totalCols }, () =>
    Array.from({ length: totalRows }, () => ({ left: null }))
  )
  const temList = []

  // 统计列中红蓝数量
  const countLeft = (col) => {
    let red = 0, blue = 0, count = 0
    if (!col) return { red, blue }
    col.forEach(cell => {
      if (!cell || cell.left === null) return
      if (cell.text) {
        count++
        if (!cell.left) blue++
        else red++
      }
    })
    return { red, blue, count }
  }

  // 找起始点：第2列第2行（或后移第3列第1行）
  let refCol = 1, refRow = 1
  if (!columns[refCol] || !columns[refCol][refRow] || !columns[refCol][refRow].text) {
    refCol = 2
    refRow = 0
  }
  const refCell = columns[refCol]?.[refRow]
  if (!refCell || !refCell.text) {
    console.log('⚠️ 无法确定参考点')
    return bigEye
  }

  // 生成第1个圈
  let firstLeft = true
  if (refCol >= 2) {
    const prev1 = columns[refCol - 1] || []
    const prev2 = columns[refCol - 2] || []
    const c1 = countLeft(prev1)
    const c2 = countLeft(prev2)
    firstLeft = (c1.count != c2.count) // 不等蓝，相等红（反转逻辑）
  }
  // 放入第1列第1行
  let curCol = 0
  let curRow = 0
  let lastLeft = firstLeft
  bigEye[curCol][curRow].left = firstLeft
  temList.push({ text: firstLeft, left: firstLeft })
  const preCol = refCol - 1
  let left2 = false
  if (preCol > 1) {
    const curHas = columns[preCol]?.[refRow]?.text
    const prevHas = columns[preCol - 1]?.[refRow]?.text
    if (curHas) {
      left2 = false // 红
    } else left2 = !!prevHas;
  } else {

  }

  if (left2 === lastLeft) {
    curRow++
    // 超过最大行时自动换列最后一行（防溢出）
    if (curRow >= totalRows) {
      curRow = 0
      curCol++
    }
  } else {
    curCol++
    curRow = 0
  }

  // 🔹 落点赋值
  bigEye[curCol][curRow].left = left2
  refRow++
  lastLeft = left2

  let isNext = columns[refCol][refRow].text != ''
  // console.log(isNext)
  while (refCol < totalCols && refRow < totalRows) {
    if (isNext) {
      if (columns[refCol - 1][refRow].text) {
        left2 = false
      } else {
        if (columns[refCol - 1][0].text || columns[refCol - 1][1].text) {
          left2 = true
        } else {
          left2 = false
        }
      }
      if (left2 === lastLeft) {
        curRow++
        // 超过最大行时自动换列最后一行（防溢出）
        if (curRow >= totalRows) {
          curRow = 0
          curCol++
        }
      } else {
        curCol++
        curRow = 0
      }
      bigEye[curCol][curRow].left = left2
      lastLeft = left2
    } else {
      const prev1 = columns[refCol - 1] || []
      const prev2 = columns[refCol - 2] || []
      const c1 = countLeft(prev1)
      const c2 = countLeft(prev2)
      if (c1.red != 0) {
        left2 = c1.red != c2.blue
      } else {
        left2 = c1.blue != c2.red
      }
      if (left2 === lastLeft) {
        curRow++
        // 超过最大行时自动换列最后一行（防溢出）
        if (curRow >= totalRows) {
          curRow = 0
          curCol++
        }
      } else {
        curCol++
        curRow = 0
      }
      bigEye[curCol][curRow].left = left2
      lastLeft = left2
    }
    // console.log('⚠ 大眼路第3点', refCol, refRow,left2)
    refRow++

    isNext = columns[refCol]?.[refRow]?.text != ''
    // console.log('⚠️ 大眼路第3点', refCol, refRow,isNext,columns[refCol])
    if (!isNext) {
      refCol++
      refRow = 0
      isNext = false
    }
  }


  return bigEye
}

const smallEyeColumns = ref([])
const genSmallEye = (columns) => {
  const totalCols = 30;  // 总列数
  const totalRows = 7;   // 每列的行数

  // 初始化矩阵
  const smallEye = Array.from({ length: totalCols }, () =>
    Array.from({ length: totalRows }, () => ({ left: null }))
  );

  // 统计列中红蓝数量
  const countLeft = (col) => {
    let red = 0, blue = 0, count = 0;
    if (!col) return { red, blue };
    col.forEach(cell => {
      if (!cell || cell.left === null) return;
      if (cell.text) {
        count++;
        if (cell.left === false) blue++;  // 蓝色
        else red++;  // 红色
      }
    });
    return { red, blue, count };
  };

  // 找起始点：大路图的第三列第二行（或后移第四列第一行）
  let refCol = 2;  // 第三列
  let refRow = 1;  // 第二行

  // 如果第三列第二行没有数据，则使用第四列第一行作为起始点
  if (!columns[refCol] || !columns[refCol][refRow] || !columns[refCol][refRow].text) {
    refCol = 3;  // 第四列
    refRow = 0;  // 第一行
  }

  const refCell = columns[refCol]?.[refRow];
  if (!refCell || !refCell.text) {
    console.log('⚠️ 无法确定参考点');
    return smallEye;
  }

  // 统一处理第一个、第二个和第三个圈的生成
  let curCol = 0;
  let curRow = 0;
  let lastLeft = true; // 第一个圈默认红色

  // 放入第1列第1行
  smallEye[curCol][curRow].left = lastLeft;

  // 计算第二个圈的落点
  let left2 = false;  // 默认左侧为蓝色
  if (refCol > 1) {
    const curHas = columns[refCol - 1]?.[refRow]?.text;
    const prevHas = columns[refCol - 2]?.[refRow]?.text;
    if (curHas) {
      left2 = false;  // 红色
    } else left2 = !!prevHas;  // 若前列有数据则为蓝
  }

  // 放入第二个圈
  smallEye[curCol][curRow + 1].left = left2;
  curRow++; // 移动到下一行

  // 接下来根据大路图生成后续的圈
  let isNext = columns[refCol][refRow]?.text !== '';
  while (refCol < totalCols && refRow < totalRows) {
    if (isNext) {
      // 根据前一列和前前列的数据判断颜色
      const prevCol = columns[refCol - 1] || [];
      const prevPrevCol = columns[refCol - 2] || [];
      const prevCount = countLeft(prevCol);
      const prevPrevCount = countLeft(prevPrevCol);
      left2 = prevCount.red !== prevPrevCount.blue;  // 判断当前为红或蓝

      if (left2 === lastLeft) {
        curRow++;
        // 超过最大行时自动换列
        if (curRow >= totalRows) {
          curRow = 0;
          curCol++;
        }
      } else {
        curCol++;
        curRow = 0;
      }
      smallEye[curCol][curRow].left = left2;
      lastLeft = left2;
    } else {
      // 如果该位置没有值，则按照前一列和前前列的红蓝数量来判断
      const prev1 = columns[refCol - 1] || [];
      const prev2 = columns[refCol - 2] || [];
      const c1 = countLeft(prev1);
      const c2 = countLeft(prev2);
      left2 = c1.red !== c2.blue;  // 红与蓝的数量不同则为红色

      if (left2 === lastLeft) {
        curRow++;
        // 超过最大行时自动换列
        if (curRow >= totalRows) {
          curRow = 0;
          curCol++;
        }
      } else {
        curCol++;
        curRow = 0;
      }
      smallEye[curCol][curRow].left = left2;
      lastLeft = left2;
    }

    refRow++;

    isNext = columns[refCol]?.[refRow]?.text !== '';
    if (!isNext) {
      refCol++;
      refRow = 0;
      isNext = false;
    }
  }

  return smallEye;
};


const smallStrongEyeColumns = ref([])
const genSmallStrong = (columns) => {
  const totalCols = 30;  // 总列数
  const totalRows = 7;   // 每列的行数

  // 初始化矩阵
  const smallStrong = Array.from({ length: totalCols }, () =>
    Array.from({ length: totalRows }, () => ({ left: null }))
  );

  // 统计列中红蓝数量
  const countLeft = (col) => {
    let red = 0, blue = 0, count = 0;
    if (!col) return { red, blue };
    col.forEach(cell => {
      if (!cell || cell.left === null) return;
      if (cell.text) {
        count++;
        if (cell.left === false) blue++;  // 蓝色
        else red++;  // 红色
      }
    });
    return { red, blue, count };
  };

  // 找起始点：大路图的第四列第二行（或后移第五列第一行）
  let refCol = 3;  // 第四列
  let refRow = 1;  // 第二行

  // 如果第四列第二行没有数据，则使用第五列第一行作为起始点
  if (!columns[refCol] || !columns[refCol][refRow] || !columns[refCol][refRow].text) {
    refCol = 4;  // 第五列
    refRow = 0;  // 第一行
  }

  const refCell = columns[refCol]?.[refRow];
  if (!refCell || !refCell.text) {
    console.log('⚠️ 无法确定参考点');
    return smallStrong;
  }

  // 统一处理第一个、第二个和第三个圈的生成
  let curCol = 0;
  let curRow = 0;
  let lastLeft = true; // 第一个圈默认红色

  // 放入第1列第1行
  smallStrong[curCol][curRow].left = lastLeft;

  // 计算第二个圈的落点
  let left2 = false;  // 默认左侧为蓝色
  if (refCol > 1) {
    const curHas = columns[refCol - 1]?.[refRow]?.text;
    const prevHas = columns[refCol - 2]?.[refRow]?.text;
    if (curHas) {
      left2 = false;  // 红色
    } else left2 = !!prevHas;  // 若前列有数据则为蓝
  }

  // 放入第二个圈
  smallStrong[curCol][curRow + 1].left = left2;
  curRow++; // 移动到下一行

  // 接下来根据大路图生成后续的圈
  let isNext = columns[refCol][refRow]?.text !== '';
  while (refCol < totalCols && refRow < totalRows) {
    if (isNext) {
      // 根据前一列和前三列的数据判断颜色
      const prevCol = columns[refCol - 1] || [];
      const prevPrevCol = columns[refCol - 2] || [];
      const prevPrevPrevCol = columns[refCol - 3] || [];
      const prevCount = countLeft(prevCol);
      const prevPrevCount = countLeft(prevPrevCol);
      const prevPrevPrevCount = countLeft(prevPrevPrevCol);

      // 向下判断颜色
      if (prevPrevPrevCount.count === 0 && prevPrevCount.count === 0 && prevCount.count === 0) {
        left2 = true; // 如果前三列都没有红蓝，则画蓝
      } else if (prevPrevCount.red !== prevPrevCount.blue) {
        left2 = true;  // 判断红蓝数量
      } else {
        left2 = false;  // 画红色
      }

      if (left2 === lastLeft) {
        curRow++;
        // 超过最大行时自动换列
        if (curRow >= totalRows) {
          curRow = 0;
          curCol++;
        }
      } else {
        curCol++;
        curRow = 0;
      }
      smallStrong[curCol][curRow].left = left2;
      lastLeft = left2;
    } else {
      // 如果该位置没有值，则按照前一列和前四列的红蓝数量来判断
      const prev1 = columns[refCol - 1] || [];
      const prev2 = columns[refCol - 2] || [];
      const prev3 = columns[refCol - 3] || [];
      const prev4 = columns[refCol - 4] || [];
      const c1 = countLeft(prev1);
      const c2 = countLeft(prev2);
      const c3 = countLeft(prev3);
      const c4 = countLeft(prev4);
      // 根据前四列红蓝数量判断
      left2 = (c1.red === c2.blue && c3.red === c4.blue);  // 红蓝个数相等则画红，否则画蓝

      if (left2 === lastLeft) {
        curRow++;
        // 超过最大行时自动换列
        if (curRow >= totalRows) {
          curRow = 0;
          curCol++;
        }
      } else {
        curCol++;
        curRow = 0;
      }
      smallStrong[curCol][curRow].left = left2;
      lastLeft = left2;
    }

    refRow++;

    isNext = columns[refCol]?.[refRow]?.text !== '';
    if (!isNext) {
      refCol++;
      refRow = 0;
      isNext = false;
    }
  }

  return smallStrong;
};


// 根据状态计算显示的组件和文字
const statusComponent = computed(() => {
  if (state.value.Stage === 2 && lastNum.value.length > 1 && animeState.value === 'none') {
    return UmyFps; // 倒计时组件
  }
  return 'view'; // 普通 view
});

const statusText = computed(() => {
  if (state.value.Stage === 2 && lastNum.value.length > 1 && animeState.value === 'none') {
    return ''; // UmyFps 不显示文字
  }
  if (isClosed.value) {
    nowOrder.value = []
    return t('封盘中');
  }
  if (state.value.Stage === 3 || (state.value.Stage === 2 && animeState.value !== 'none' && lastNum.value.length > 1)) {

  }
  if (state.value.Stage === 4 || (state.value.Stage === 2 && lastNum.value.length === 1)) {
    nowOrder.value = []
    return t('开奖中');
  }
  return '';
});
const statusProps = computed(() => {
  if (statusComponent.value === UmyFps) {
    return { time: mLottery.stateLoop?.CountDown?.endDate || 0, class: 'fz-14 bg-[#545974]' };
  }
  return { class: 'fz-12 bg-[#545974]' };
});
watch(() => mLottery.stateLoop?.state?.Stage, (value, oldValue) => {
  let temp = statusText.value
})

const mUser = useUser();

function bet(list: any, sendStr: string) {
  if (isBetDisabled.value || isClosed.value) {
    uni.showToast({ icon: 'none', title: t('封盘中禁止下注') });
    return
  }
  if (basketsVal.value.gt(mUser.getWalletItem().Balance)) {
    return
  }
  mOldLottery.oldBasket = {
    List: list,
    Currency: mUser.user.Currency,
    LiveMul: parseFloat(mul.value),
    LotteryCode: reqData.value.LotteryCode || ''
  };
  lotterybetLiveAdd(mOldLottery.oldBasket)
    .then((x) => {
      if (x.status?.Code == 'ES_1000') {
        mUser.apiWallet();
        updateSendStr({
          content: sendStr,
          extra: list
        });
      } else {
        uni.showToast({ type: 'none', title: x.status.Msg });
      }
    })
    .finally(() => {
    });
}

const Receiver = ref('');
const updateCancel = (str: any) => {
  // updateSendStr({
  //   content:t('取消')
  // })
  // updateSendStr(str,7)
}


const updateSendStr = (str: any) => {
  getOrderList()
  // let content = {
  //   user: userStore.user,
  //   message: str
  // };
  // const params: any = {
  //   ReqId: uuidv4(),
  //   Sender: userStore.user.Account,
  //   // Token: userStore.token,
  //   Receiver: Receiver.value,
  //   MsgTyp: MsgType,
  //   ContentType: 1,
  //   UserDefType: 7,
  //   SendAt: new Date().getTime()
  // };
  // params.Content = JSON.stringify(content);
  // console.log(params);
  // mChat.ws?.sendMsg(params);
  // setTimeout(() => {
  //   goBottom();
  // }, 500);
};

function goTabBet() {
  reqData.value.Title = mLottery.stateLoop.state.LotteryName
  showTableBetPop.value = true;
  showMore.value = false;
}

function goTabQuick() {
  reqData.value.Title = mLottery.stateLoop.state.LotteryName
  showQuickBetPop.value = true;
  showMore.value = false;
}

async function goInfo() {
  showTableBetPop.value = false;
  showTableBetInfoPop.value = true;
}

function animeFun(TypCode: string) {
  const ts = gsap.timeline();
  if (animeState.value != 'anime') {
    resultVals.value.animeData = mLottery.stateLoop?.state?.LastNum || [];
    return;
  }
  ts.data = { rl: 1 };
  const resultTyps = animeTyps[TypCode]?.back;
  const len = animeTyps[TypCode]?.num;
  const aniData: (string | number)[][] = [];
  for (let index = 0; index < 50; index++) {
    aniData.push((resultTyps || []).sort(() => Math.random() - 0.5).slice(0, len));
  }
  ts.to(resultVals, { duration: 0.5 }, 0).call(() => {
    ts.timeScale(ts.data.rl);
    if (animeState.value == 'anime') {
      ts.data.rl = Math.min(10, ts.data.rl + 1);
      resultVals.value.index = resultVals.value.index + 1;
      if (!(resultVals.value.index % aniData.length)) {
        resultVals.value.index = 0;
      }
      resultVals.value.animeData = aniData[resultVals.value.index];
      ts.play(0);
    }
    if (animeState.value == 'none') {
      //结束了
      resultVals.value.animeData = mLottery.stateLoop?.state?.LastNum || [];
    }
  });
}

const getHistory = () => {
  mLottery.apiLotteryTrendPlay(reqData.value?.TypCode || '', reqData.value?.LotteryCode || '', 1, Number(uni.getStorageSync('CntNum')) || 30).then((x) => {
    // 假设 x 和 PeriodData 的元素都是对象，并且有 PeriodNo 字段
    const periodData = mLottery.stateLoop.PeriodData.Periods || []

    // 合并逻辑：以 x 为主，匹配 PeriodData 的相同 PeriodNo 做扩展
    const merged = x.map(item => {
      const old = periodData.find(p => p.PeriodNo === item.PeriodNo)
      return old ? { OpenAt: old.OpenAt, ...item } : item
    })
    allHistory.value = merged
    history.value = merged.slice(0, 5)
    clickShowRoad(true)
  })
}
let dataObj = {
  rmAnime: () => {
  },
  nextPeriod: () => {
  },
  loop: () => {
  }
};

onShow(() => {
  showNumber.value = showNumber.value + 1
  deName.value = (mConfig.getSys("LIVE_ROOM_ROBOT_NAME") || '')
  deHead.value = mConfig.getSys("LIVE_ROOM_ROBOT_NAME_AVATAR") || ''
  lotteryLiveWinTipGet().then((res) => {
    canShowSuPop.value = res.WinTip
    canShowVoice.value = res.WinTipVoice
  })
  getOrderList()
  initTicker()
  if (mGame.peopleNums[reqData.value.Group + 'Mul' + mul.value] == undefined) {
    mGame.apiMul([{ value: mul.value, group: reqData.value.Group }])
  }

});
onHide(() => {
  removeTicker()
});
function goToBack() {
  goBack(0)
}
const pageHeight = ref(0);
/* 基础高度 */
let basePageHeight = 0;

onLoad(async (opt: any) => {
  const info = uni.getSystemInfoSync();
  basePageHeight = info.windowHeight;
  pageHeight.value = basePageHeight;

  // 彩种维护中：不进入聊天页
  mOldLottery.apiLotteryMaintain().then(() => {
    if (opt?.LotteryCode && mOldLottery.isLotteryInMaintain(opt.LotteryCode)) {
      const m = mOldLottery.getMaintainByLotteryCode(opt.LotteryCode);
      uni.showToast({ icon: 'none', title: m?.Text || t('维护中') });
      // setTimeout(() => uni.navigateBack(), 0);
    }
  });
  // 兜底：确保休盘温馨提示弹窗里"其他游戏"推荐所需的彩种列表已加载
  mOldLottery.apiLotteryList().then(() => refreshOtherGamesCount());

  // ★ APP 真机监听键盘高度
  if (process.env.UNI_PLATFORM === "app") {
    uni.onKeyboardHeightChange(e => {

      const h = e.height;

      if (h > 0) {
        showMore.value = false
        pageHeight.value = basePageHeight - h;
        nextTick(() => {
          measureScrollViewHeight();
          goBottom(true);
        });
      } else {
        pageHeight.value = basePageHeight;
        nextTick(() => measureScrollViewHeight());
      }
    })
  }

  mLottery.stateLoop = reactive({} as StateLoopData);
  dataObj.rmAnime();
  if (opt.TypCode) {
    mOldLottery.apiLotteryPlayLimit(opt.LotteryCode).then();
    mOldLottery.apiLotteryRule(opt.TypCode, opt.LotteryCode, mUser.user.Currency, opt.Mul).then()
    mul.value = opt.Mul || 1
    Receiver.value = opt.Group
    const ts = gsap.timeline();
    reqData.value = opt;
    const { stateLoop, updateSize, removeAnime, nextPeriod, loop } = gameAnime(
      opt.TypCode,
      opt.LotteryCode,
      opt.Mul,
      (date) => {
        //开始动画
        animeState.value = 'anime';
        animeFun(opt.TypCode);
      },
      (state) => {
        //结束动画
        ts.clear();
        animeState.value = 'none';
        updateSize(50);
        getHistory()
      },
      (oddlist) => {
        console.log(mLottery.stateLoop.state.Stage)
        updateTypCodeList(oddlist);
        getHistory()
      },
      (maintainInfo, text) => {
        uni.showToast({ icon: 'none', title: text || maintainInfo?.Text || t('维护中') });
      }
    );
    mLottery.stateLoop = stateLoop;
    dataObj.nextPeriod = nextPeriod;
    dataObj.rmAnime = removeAnime;
    dataObj.loop = loop;
  }
  await getLisOdd();
  getShowProp().then();
  userStore.apiUser().finally(() => {
    if (!userStore.user?.NickName) {
      popupNickname();
    }
  });
  mChat.ws?.setInfo((infoData) => {
    // if (infoData.state == 0) {
    //   notify.warning(t(infoData.msg), {
    //     position: 'bottom',
    //     className: 'BInfoNotify'
    //   });
    // } else if (infoData.state == 1) {
    //   notify.success(t(infoData.msg), {
    //     position: 'bottom',
    //     className: 'BInfoNotify'
    //   });
    // } else {
    //   notify.hide();
    // }
  });
  mChat.ws?.open(() => {
    // 群订阅房间
    mChat.ws?.sendMsg({
      ReqId: uuidv4(),
      // Token: userStore.token,
      Receiver: Receiver.value,
      Sender: userStore.user.Account,
      MsgTyp: EMsgTyp.MSG_TYP_ROOM_SUBSCRIBE,
      ContentType: 0,
      UserDefType: 0,
      Content: '',
      SendAt: new Date().getTime()
    });
    mChat.ws?.sendSyncReq({
      MsgTyp: 2,
      SyncTyp: 3,
      StartMsgId: 0,
      PageIdx: 1,
      Sender: userStore.user.Account,
      PageSize: 50,
      Partner: Receiver.value
    });


    // messageList.value = [];
  });
  // 重置聊天页面接收消息重置
  mChat.ws?.init((data: any) => {

    let obj: any = {};
    try {
      obj = JSON.parse(data);
    } catch (error) {
      console.log(obj);
    }

    switch (obj.MsgTyp as EMsgTyp) {
      case EMsgTyp.MSG_TYP_FRIEND_DEL: //好友消息删除
      case EMsgTyp.MSG_TYP_DEL: //群消息删除
        const keys = obj.ReqId?.split(',');
        messageList.value = messageList.value.filter((item) => !keys.includes(item.ReqId));
        break;
      case EMsgTyp.MSG_TYP_NOTICE: //公告消息
        console.log(obj, '公告消息');
        break;
      case EMsgTyp.MSG_TYP_EXIT_GROUP_NOTICE: //离开群聊
        {
          // if (mWelcome.value && obj.Sender && !(userStore.user.Account == obj.Sender || userStore.user.NickName == obj.Sender)) {
          //   mWelcome.value.addAnime(obj.Sender, 'sub');
          // }
        }
        break;
    }
    if (obj?.State === EMsgState.MSG_STATE_GROUP_TO_MANY) {
      uni.showToast({ title: t('发言太频繁，请稍后重试') });
    }
    let isNew = false
    if (messageList.value.length == 0) {
      isNew = true
    }
    if (obj && obj.MsgList) {
      const mMsgList = [
        ...obj.MsgList.map((item: any) => ({
          ...item,
          Content: transData(item.Content)
        })).sort((a: any, b: any) => a.SendAt - b.SendAt)
      ];

      mMsgList.map((contentData) => {
        if (contentData.Content.Stage == 6) {
          // 2. 处理数据 + 添加防御性检查
          const result = TypCodeList.value
            .filter((item: OLotteryListOdd) => item?.PlayType?.includes('BS')) // 检查 PlayType 是否存在
            .reduce(
              (acc, item: OLotteryListOdd) => {
                item?.PalySubType?.forEach((subType) => {
                  // 检查 PlaySubType
                  subType?.PlayCodeOdd?.forEach((odd) => {
                    // 检查 PlayCodeOdd
                    if (odd?.PlayCode && odd?.Name) {
                      acc.playCodeMap[odd.PlayCode] = odd.Name;
                    }
                  });
                });
                return acc;
              },
              { playCodeMap: {} } // 初始值
            );

          const { playCodeMap = {} } = result;
          const processedCodes = contentData.Content.Data.WinCodes.map((winCode: string) => {
            if (winCode.startsWith('LUK28_BS_')) {
              const code = winCode.replace('LUK28_BS_', '');
              const parts = code.split('_');
              if (parts.length === 2) {
                const part1 = playCodeMap[`LUK28_BS_${parts[0]}`] || parts[0];
                const part2 = playCodeMap[`LUK28_BS_${parts[1]}`] || parts[1];
                return {
                  type: 'composite',
                  value: part1 + part2,
                  parts: [parts[0], parts[1]]
                };
              }
            }
            return {
              type: 'basic',
              value: playCodeMap[winCode] || winCode,
              part: winCode.replace('LUK28_BS_', '')
            };
          });
          // 过滤掉被复合玩法包含的基础玩法
          contentData.Content.Data.Win = processedCodes
            .filter((current) => {
              if (current.type === 'basic') {
                // 检查这个基础玩法是否被某个复合玩法包含
                return !processedCodes.some((item) => item.type === 'composite' && item.parts.includes(current.part));
              }
              return true;
            })
            .map((item) => item.value);
        }
        if (contentData.Content.Stage != 4 || contentData.Content.Data.length != 0) {
          messageList.value.push(contentData);
        }
      });
    }
    // 收到新消息
    if (obj && [MsgType].includes(obj?.MsgTyp) && obj?.ContentType > 0) {
      if (!messageList.value.find((x) => x.ReqId == obj.ReqId) && MsgType == 4 && obj.Receiver == Receiver.value) {
        const contentData = {
          ...obj,
          Content: transData(obj.Content)
        };
        if (contentData.Content.Stage == 3 || contentData.Content.Stage == 4) {
          disabled.value = true
        } else if (contentData.Content.Stage == 6) {
          disabled.value = false
        }
        //disabled.value = [3, 4].includes(contentData.Content.Stage);


        if (contentData.Content.Stage == 6) {
          // 2. 处理数据 + 添加防御性检查
          const result = TypCodeList.value
            .filter((item: OLotteryListOdd) => item?.PlayType?.includes('BS')) // 检查 PlayType 是否存在
            .reduce(
              (acc, item: OLotteryListOdd) => {
                item?.PalySubType?.forEach((subType) => {
                  // 检查 PlaySubType
                  subType?.PlayCodeOdd?.forEach((odd) => {
                    // 检查 PlayCodeOdd
                    if (odd?.PlayCode && odd?.Name) {
                      acc.playCodeMap[odd.PlayCode] = odd.Name;
                    }
                  });
                });
                return acc;
              },
              { playCodeMap: {} } // 初始值
            );

          const { playCodeMap = {} } = result;
          const processedCodes = contentData.Content.Data.WinCodes.map((winCode: string) => {
            if (winCode.startsWith('LUK28_BS_')) {
              const code = winCode.replace('LUK28_BS_', '');
              const parts = code.split('_');
              if (parts.length === 2) {
                const part1 = playCodeMap[`LUK28_BS_${parts[0]}`] || parts[0];
                const part2 = playCodeMap[`LUK28_BS_${parts[1]}`] || parts[1];
                return {
                  type: 'composite',
                  value: part1 + part2,
                  parts: [parts[0], parts[1]]
                };
              }
            }
            return {
              type: 'basic',
              value: playCodeMap[winCode] || winCode,
              part: winCode.replace('LUK28_BS_', '')
            };
          });
          // 过滤掉被复合玩法包含的基础玩法
          contentData.Content.Data.Win = processedCodes
            .filter((current) => {
              if (current.type === 'basic') {
                // 检查这个基础玩法是否被某个复合玩法包含
                return !processedCodes.some((item) => item.type === 'composite' && item.parts.includes(current.part));
              }
              return true;
            })
            .map((item) => item.value);
        }
        if (contentData.UserDefType == 8) {
          if (contentData.Content.length > 0 && contentData.Content[0].Uid == mUser.user.Id && canShowSuPop.value) {
            showSuPop.value = true
            suAmount.value = contentData.Content[0].Amount
          }
        } else if (contentData.Content.Stage != 4 || contentData.Content.Data.length != 0) {
          if (contentData.Content.Stage == 6) {
            if (canShowVoice.value) {
              var pages = getCurrentPages();
              var page = pages[pages.length - 1];
              if (page.route == 'pages/chat/lotteryChat') {
                mLottery.playAudio1()
              }

            }
          }
          messageList.value.push(contentData);
        }
      }
      messageList.value.sort((x) => x.SendAt)
      //自己发送的不需要发送
      !isMe(obj) &&
        mChat.ws?.sendMsg({
          ReqId: uuidv4(),
          Sender: userStore.user.Account,
          Receiver: Receiver.value,
          MsgTyp: EMsgTyp.MSG_TYP_GROUP_MSG_HAS_READ,
          SendAt: new Date().getTime()
        });
    }
    // 自己发送/操作产生的消息始终自动吸底；他人发来的消息仅在用户本来就在底部时才自动吸底，
    // 避免打断用户正在上滑查看的历史下注记录
    nextTick(() => {
      if (isNew) {
        goBottom(true);
      } else {
        goBottom(isMe(obj));
      }

    });
  });
});

const isMe = (item: any) => {
  return item.Sender === userStore.user?.Account || item?.Content?.user?.Account === userStore.user?.Account;
};

const noShowInputs = ref<any[]>([]);

async function getShowProp() {
  await getShowPropList().then((X) => {
    if (X.status.Code == 'ES_1000') {
      noShowInputs.value = (X.data || [])
        .filter((x) => x.RepeatUpdateFlag)
        .map((c) => {
          const data = ShowPropListCode.find((u) => u.Code == c.PropertyCode);
          if (data) {
            return { ...c, RName: data.RName };
          } else {
            return c;
          }
        });
    }
  });
}

const onNickNameConfirm = async () => {
  if (!userName.value.trim()) {
    uni.showToast({ type: 'text', title: t('请输入新昵称') });
    return false;
  }
  if (mConfig.showPuzzleCaptchaKey) {
    showCaptcha.value = true
  } else {
    goSet()
  }

};
function startSet(data: { x: number; y: number }) {
  applyCaptcha(loginData, data)
  loginData.ID = ''
  goSet()
}
const goSet = async () => {
  loginData.NickName = userName.value;
  const res = await setUserInfo(loginData);
  if (res.status?.Code === 'ES_1000') {
    uni.showToast({ title: t('设置成功') });
    userStore.apiUser().then();
    show.value = false;
  } else if (res.status.Code === 'ES_1006') {
    if (loginData.PuzzleCaptchaKey != '') {
      loginData.PuzzleCaptchaKey = ''
    } else {
      loginData.ID = '';
    }
    return
  } else {
    uni.showToast({ title: res.status.Msg || t('设置失败') });
  }
  if (loginData.PuzzleCaptchaKey != '') {
    showCaptcha.value = false
  } else {
    loginData.ID = '';
  }
}

function popupNickname() {
  if (!userStore.user?.NickName || noShowInputs.value.find((x) => x.PropertyCode == 7 && x.RepeatUpdateFlag)) {
    userName.value = userStore.user?.NickName || '';
    show.value = true;
  } else {
    console.log('昵称不能二次修改');
  }
}

function changeInput({ data }: { data: boolean }) {
  showBasket.value = data;
}

onMounted(() => {
  uni.$on('basket-open', changeInput);
  const sysInfo = uni.getSystemInfoSync()
  screenWidth.value = sysInfo.windowWidth
  nextTick(() => measureScrollViewHeight());

});

onUnmounted(() => {
  // mChat.ws?.close();
  uni.$off('basket-open', changeInput);
  mChat.ws?.sendMsg({
    ReqId: uuidv4(),
    // Token: userStore.token,
    Receiver: Receiver.value,
    Sender: userStore.user.Account,
    MsgTyp: EMsgTyp.MSG_TYP_ROOM_UNSUBSCRIBE,
    ContentType: 0,
    UserDefType: 0,
    Content: '',
    SendAt: new Date().getTime()
  });
  uni.removeStorageSync('groupId');
  notify.hide();
});
const transData = (content: string) => {
  let obj: any = {};
  try {
    obj = JSON.parse(content);
  } catch (error) {
    console.log(error);
  }
  if (Object.keys(obj)?.length === 0) {
    return content;
  }

  if (obj?.shareItem) {
    try {
      obj.shareItem = JSON.parse(obj.shareItem);
    } catch (error) {
      console.log(error);
    }
  }
  return obj;
};

// 测量并缓存 #scrollView 可视区域高度，供 chatListScroll 判断是否滚动到底部使用
function measureScrollViewHeight() {
  uni.createSelectorQuery()
    .select('#scrollView')
    .boundingClientRect((rect: any) => {
      if (rect?.height) {
        scrollViewHeight = rect.height;
      }
    })
    .exec();
}

function chatListScroll(e) {
  const scrollTop = e.detail?.scrollTop ?? 0;
  const scrollHeight = e.detail?.scrollHeight ?? 0;
  if (!scrollHeight || !scrollViewHeight) return;
  const distanceToBottom = scrollHeight - scrollTop - scrollViewHeight;
  // 距底部一定范围内，视为用户仍停留在底部
  isAtBottom.value = distanceToBottom < 150;
}

// force=true 时无条件滚动到底部（如用户自己发送/操作产生的消息）；
// 否则仅在用户本来就停留在底部时才自动跟随滚动，避免打断用户上滑查看历史记录
const goBottom = (force = false) => {
  if (!force && !isAtBottom.value) {
    return;
  }
  scrollIntoViewId.value = ''; // 先清空，确保触发更新
  nextTick(() => {
    isAtBottom.value = true;
    scrollIntoViewId.value = 'chatPIdEnd';
  });
};

async function getLisOdd() {
  let code = reqData.value.TypCode;
  let lottery = reqData.value.LotteryCode;
  if (!code) {
    return;
  }
  const res = await lotteryListOdd(code, lottery, parseFloat(mul.value + ''));
  if (res.status.Code == 'ES_1000') {
    TypCodeList.value = res.data;
    updateTypCodeList(res.data);
  }
}

function tapDetail(value: any) {
  showDetailPop.value = true;
  chatAccount.value = value.Account;
  value.BetInfo.map((info: any) => {
    info.betStr = info.Bets.map((x: string) => {
      const matchedOdd = TypCodeList.value
        .filter((item) => item.PlayType.includes('BS') || item.PlayType.includes('SUM'))
        .flatMap((item) => item.PalySubType?.[0]?.PlayCodeOdd || [])
        .find((odd) => odd.PlayCode === x);
      return matchedOdd?.Name;
    });
  });
  chatTotal.value = value.BetInfo.reduce((sum, item) => sum + (parseFloat(item.Amount) || 0), 0) + '  ' + value.BetInfo[0].Currency;
  chatDetail.value = value.BetInfo;
}

function maskAccount(account) {
  if (account.length < 4) {
    // 小于 4 位，替换中间一个字符
    return account.charAt(0) + '*' + account.charAt(account.length - 1);
  }
  const firstChar = account.charAt(0);
  const lastChar = account.charAt(account.length - 1);
  const masked = '*'.repeat(account.length - 2); // 中间部分替换为 *
  return firstChar + masked + lastChar;
}
</script>

<style lang="scss">
.lotter-odd-popover {
  left: 0 !important;
}
</style>
<style lang="scss" scoped>
$vipColors: (
  vip0: #7a859d,
  vip1: #4cb6b1,
  vip2: #6581d0,
  vip3: #796bd7,
  vip4: #f7a02d,
  vip5: #fe763b,
  vip6: #f56c83,
  vip7: #d64aa6,
  vip8: #e93736,
  vip9: #9f1de4,
  vip10: #585b73
);

.chatRoom {
  // margin-top: 100rpx;
  // height: calc(100vh - 200rpx - env(safe-area-inset-bottom));
  // height: max(100%, 100vh);
  background-color: rgb(237, 237, 237);
  display: flex;
  overflow: hidden;
  flex-direction: column;

  :deep() {
    .van-nav-bar__text {
      font-size: 36rpx;
      margin-left: 16rpx;
    }

    .van-nav-bar__content {
      background-color: rgba(237, 237, 237, 0.9);
      border-bottom: 2rpx solid rgb(213, 213, 213);
    }
  }

  .chatList {
    overflow: clip;
    padding: 20rpx 30rpx 0;
    -webkit-overflow-scrolling: touch;
    flex: 1;
    background-size: 100% 100%;
    background-position: center;
  }

  // 线上正式服：外层 scroll-view 的 scroll-y 为 false 时，uni 会将其渲染为 overflow-y:hidden 的
  // 静态容器（App/H5 一致，等同普通 view，无法手动滚动）。
  // 注意：chatList 元素本身带有 Tailwind 的 min-h-[100vh] 工具类，若不覆盖，容器会被撑到 100vh 高，
  // flex-end 只会把内容贴到这个超高容器的底部，而该底部远在可见视口下方（没有滚动位移把它带上来），
  // 导致"没有自动滚动到最下面"。这里显式把高度收回到父级 scroll-view 的可见高度并裁剪溢出，
  // 让贴底锚点与实际可视区域的底部对齐，内容超出时最老的消息从顶部被裁掉，最新消息始终可见。
  .chatList-locked {
    min-height: 0;
    height: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
  }

  .van-cell:after {
    border: none;
  }

  .van-field {
    padding-top: 0;
    padding-bottom: 0;

    :deep(input) {
      height: 72rpx;
      line-height: 72rpx;
    }
  }

  .filter {
    filter: grayscale(80%);
    scale: 1.2;
  }

  .chatItem {
    display: flex;
    clear: both;
    margin-bottom: 32rpx;

    .head {
      border-radius: 50%;
      width: 60rpx;
      height: 60rpx;
      margin-right: 16rpx;
    }

    .line1 {
      display: flex;
      font-size: 24rpx;
      height: 44rpx;
      align-items: center;
      margin-bottom: 4rpx;

      .vip {
        line-height: 32rpx;
        // padding: 4rpx 6rpx;
        border-radius: 20rpx;
        background: linear-gradient(90deg, rgb(75, 88, 240) 0%, rgb(16, 31, 112) 100%);
        margin-right: 16rpx;
        color: #fff;
        font-size: 22rpx;
        text-align: center;
        min-width: 64rpx;
        height: 32rpx;
      }

      .vipImg {
        height: 32rpx;
        margin-right: 16rpx;
      }

      .name {
        color: var(--theme-color, #0c186c);
        margin-right: 16rpx;
      }

      .date {
        color: rgb(153, 153, 153);
        margin-right: 16rpx;
      }
    }

    .linePhoto {
      display: flex;

      .userPhoto {
        max-width: 90%;
        height: auto;
      }
    }

    .line2 {
      min-height: 76rpx;
      line-height: 76rpx;
      border-radius: 12rpx;
      // background-color: rgb(245, 245, 245);
      background-color: #fff;
      padding: 0 16rpx;
      display: inline-block;

      @each $key, $color in $vipColors {
        &.#{$key} {
          border-radius: 16rpx;
          border: 2rpx solid $color;
          background-color: rgba($color: $color, $alpha: 0.1);
        }
      }

      .htmlMsg {
        display: inline-block;
        word-break: break-all;
        padding: 16rpx;
        line-height: 1.4;

        :deep() {
          .at {
            color: rgb(76, 158, 234);
          }
        }
      }
    }
  }

  .chatItem2 {
    flex-direction: row-reverse;

    .line1 {
      flex-direction: row-reverse;

      .vip {
        margin-right: 0;
      }
    }

    .line2 {
      float: right;
    }

    .linePhoto {
      justify-content: flex-end;
    }

    .head {
      margin-left: 16rpx;
      margin-right: 0;
    }

    .right {
      align-items: flex-end;
    }
  }

  .redBox {
    background: linear-gradient(90deg, rgb(237, 160, 80) 0%, rgb(246, 97, 42) 100%);
    width: 460rpx;
    height: 150rpx;
    padding: 21rpx 22rpx 0;
    border-radius: 12rpx;

    .redContent {
      display: flex;
      align-items: center;
      color: #fff;
      margin-bottom: 16rpx;

      .boxRight {
        margin-left: 20rpx;
      }

      .text1 {
        font-size: 32rpx;
      }

      .text2 {
        font-size: 24rpx;
      }
    }

    .tipText {
      color: #fff;
      font-size: 24rpx;
      border-top: 1rpx solid rgba($color: #fff, $alpha: 0.5);
    }
  }

  .opened {
    background: linear-gradient(90deg, rgba(237, 160, 80, 0.7) 0%, rgba(246, 97, 42, 0.7) 100%);
  }
}

.messageBox {
  color: rgb(153, 153, 153);
  z-index: 9;
  bottom: 0;
  left: 0;
  width: 100%;
  background-color: rgb(237, 237, 237);

  &.enterInput {}

  // display: flex;
  // align-items: center;
  .line1 {
    height: 80rpx;
    align-items: center;
    padding: 0 20rpx;

    img {
      width: 48rpx;
      margin-right: 40rpx;
    }

    .likeBox {
      width: 68rpx;
      height: 68rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 40rpx;
      margin-left: -10rpx;
      border-radius: 12rpx;
    }
  }


  .line3 {
    background-color: white;
    align-items: center;
    margin-top: 30rpx;
    margin-bottom: 50rpx;

    view {
      border-radius: 8rpx;
      box-shadow: 0 2rpx 8rpx 0 rgba(0, 0, 0, 0.1);
      background-color: #fff;
      text-align: center;
      color: var(--theme-color, #0c186c);
      font-family: PingFangSC;
      font-size: 26rpx;
    }
  }

  .van-field {
    background-color: rgb(245, 245, 245);
    margin-bottom: 0 !important;
    border-radius: 2000rpx !important;
    height: 72rpx;
    border: 0 !important;
  }
}

.lotter-Mes-popover {
  left: 0;
  top: 42%;
  padding: 0 28rpx;
  background: unset;
  width: 100%;

  .van-popover__content {
    min-height: 400rpx;
    box-sizing: border-box;
  }
}

::v-deep() {
  .Tron-Block-Hash-1 {
    width: 100%;
    min-height: 400rpx;
    padding: 20rpx 32rpx 60rpx 32rpx;
    flex-grow: 0;
    font-family: PingFangSC;
    font-size: 28rpx;
    font-weight: normal;
    font-stretch: normal;
    font-style: normal;
    line-height: 1.43;
    letter-spacing: -0.48rpx;
    text-align: left;
    color: #333;
  }

  .Tron-Block-Hash-1 .text-style-1 {
    color: var(--theme-color, #0c186c);
  }

  .Tron-Block-Hash-1 .text-style-2 {
    color: #3d82f5;
  }
}

.rich-text-container {
  white-space: normal;
  /* 强制换行 */
  overflow-x: hidden;
  /* 超出部分隐藏 */
  text-overflow: ellipsis;
  /* 超出部分显示省略号 */
}

.rich-text-container p {
  white-space: normal !important;
  /* 覆盖内联样式 */
}

.rich-text-container span {
  white-space: normal !important;
  /* 覆盖内联样式 */
}

.resultItem {
  border-radius: 144.4rpx;
  border-style: solid;
  border-width: 2.2rpx;
  //border-image-source: linear-gradient(to bottom, #bcbcbc, #474747);
  background-image: linear-gradient(to bottom, #fff 50%, #dbdbdb), linear-gradient(to bottom, #bcbcbc, #474747);
  background-origin: border-box;
  background-clip: content-box, border-box;
  color: #333;
  font-size: 24rpx;
  display: flex;
  justify-content: center;
  justify-items: center;
  align-items: center;
}

.sumResultItem {
  border-radius: 144.4rpx;
  border-style: solid;
  border-width: 2.2rpx;
  //border-image-source: linear-gradient(to bottom, #f2807d, #a23a36);
  background-image: linear-gradient(to bottom, #fff 50%, #dbdbdb), linear-gradient(to bottom, #f2807d, #a23a36);
  background-origin: border-box;
  background-clip: content-box, border-box;
  color: #b64c48;
  font-size: 24rpx;
}

.text-c {
  display: flex;
  justify-content: center;
  justify-items: center;
  align-items: center;
}

:deep(.van-image__img) {
  border-radius: 50%;
}

.rest-popup-header {
  background: #9231f5;
}

.rest-popup-body {
  background: #f6f1fb;
}

.rest-popup-footer {
  background: #ececec;
}

.rest-popup-action {
  color: #9231f5;
}

.orange {
  .rest-popup-header {
    background: #fc5800;
  }

  .rest-popup-body {
    background: #FFF9F7;
  }

  .rest-popup-action {
    color: #fc5800;
  }

  .bg-\[\#eedeff\] {
    background-color: #fdf2ec !important;
  }
}
</style>
<style lang="scss" scoped>
:deep(.nut-navbar) {
  top: var(--layout-offset-head) !important;
}

:deep(.app-popover .nut-popover-content) {
  overflow-y: unset !important;
}

:deep(.app-popover-me .nut-popover-content) {
  transform: translateX(-100%) !important;
}

:deep(.nut-notify) {
  color: var(--theme-n-color-2, #ffffff) !important;
  padding: 4rpx 20rpx;
  min-height: 44rpx;
}

.itemBg {
  background-image: linear-gradient(to bottom, #7af, #2e7dff)
}

.itemResult {
  background-image: linear-gradient(to bottom, #ff7782, #f43948)
}

.itemResultBig {
  color: white;
  background-image: linear-gradient(to bottom, #7af, #2e7dff);
}

.itemResultSmall {
  color: white;
  background-image: linear-gradient(to bottom, #ff7782, #f43948);
}

.text-c {
  display: flex;
  justify-content: center;
  justify-items: center;
  align-items: center;
}

:deep(.nut-popup) {
  --nut-white: var(--theme-n-color-2, #ffffff) !important;
}

:deep(.uni-swiper-dots) {
  width: 88rpx;
  height: 44rpx;
  border-radius: 22rpx;
  background-color: #f2f2f2;
  align-content: center;
  justify-content: center;
  align-items: center;
  display: flex;
  flex-direction: row;
}

.trend-grid {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
}

.trend-column {
  display: flex;
  flex-direction: column;
}

.trend-cell {
  width: 25rpx;
  height: 25rpx;
  text-align: center;
  font-weight: 600;
  border-width: 1rpx;
}

.roadBtn {
  background-image: linear-gradient(to top, #00cfff, #14aaf1);
}

.pb-safe {
  padding-bottom: max(15rpx, var(--umy-nav-bottom));
}

.chatPIdEnd {
  height: max(40rpx, var(--umy-nav-bottom));
}
</style>
