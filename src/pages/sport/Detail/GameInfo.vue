<script setup lang="ts">
import { computed } from 'vue';
import type { IMatchDetail } from '@/api/fb';
import dayjs from 'dayjs';

const props = defineProps<{
  data: IMatchDetail;
}>();

const matchTime = computed(() => {
  if (props.data.bt) {
    return dayjs.unix(props.data.bt / 1000).format('DD MMM_HH:mm');
  }
  return '';
});

// @todo 補上默認隊伍Logo
const getDefaultTeamLogo = () => '@/static/lottery/sportDetail/teamLogos/home.png';

const onImageLoadError = (e: any) => {
  e.target.src = getDefaultTeamLogo();
};
</script>

<template>
  <div class="game-info" v-if="Object.keys(props.data).length > 0">
    <div class="f-row f-cc score">
      <div>{{ $t('第') }}{{ props.data.fid }}{{ $t('轮') }}</div>
      <div>{{ matchTime?.split('_')?.[0] || '--' }}</div>
    </div>
    <nut-row justify="center" class="team w-[100%]" gutter="20" v-if="props.data.ts.length > 0">
      <nut-col :span="10" class="home">
        <div class="team-name text-n">{{ props.data.ts[0].na }}</div>
      </nut-col>
      <nut-col :span="4" class="time">{{ matchTime?.split('_')?.[1] || '--' }}</nut-col>
      <nut-col :span="10" class="away">
        <div class="team-name text-n">{{ props.data.ts[1].na }}</div>
      </nut-col>
    </nut-row>
    <div class="game-board">
      <umy-img class="home-team team-logo  !w-[80rpx] !h-[80rpx]" :src="props.data.ts[0].lurl" @error.once="onImageLoadError" alt="HomeLogo"  />
      <iframe v-if="data?.as?.length > 0" :src="data?.as?.[0]" class="gameIframe" />
      <div class="playground" v-else>
        <div class="animation-zone">
          <div class="ball">
            <umy-img class="ball-image" src="@/static/lottery/sportDetail/soccer.png" />
            <umy-img class="ball-shadow" src="@/static/lottery/sportDetail/soccer-shadow.png" />
          </div>
        </div>
        <umy-img src="@/static/lottery/sportDetail/soccer-playground.png" height="79" />
      </div>

      <umy-img class="away-team team-logo !w-[80rpx] !h-[80rpx]" :src="props.data.ts[1].lurl" @error.once="onImageLoadError" alt="AwayLogo" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.dark {
  .game-info {
    .score,
    .team {
      color: #fff;
    }
  }
}
.dark_green {
  .game-info {
    .score,
    .team {
      color: #fff;
    }
  }
}
.game-info {
  display: flex;
  flex-direction: column;
  position: relative;
  width: 100%;
  height: 490rpx;

  .score,
  .team {
    color: rgb(51, 51, 51);
  }
  .score {
    font-size: 28rpx;
    font-weight: bold;
    margin-bottom: 11rpx;
  }
  .team {
    margin-bottom: 40rpx;

    .home {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      flex: 1 1;
      text-align: right;
    }
    .away {
      display: flex;
      align-items: center;
      flex: 1 1;
    }

    .team-name {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      flex: 1 1;
      font-size: 28rpx;
      line-height: 1.2;
      overflow: hidden;
      overflow-wrap: break-word;
      text-overflow: ellipsis;
      max-width: 280rpx;
    }

    .time {
      font-size: 26rpx;
      font-weight: bold;
      line-height: 44rpx;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }

  .game-board {
    align-items: center;
    display: flex;
    justify-content: center;
    overflow: hidden;
    position: relative;
    width: 100%;
  }
  .gameIframe {
    width: 750rpx;
    height: auto;
  }
  .playground {
    display: flex;
    justify-content: center;
    position: relative;
    margin: auto;
    width: 750rpx;
    min-width: 750rpx;
    height: 158rpx;

    .animation-zone {
      display: flex;
      width: 320rpx;
      height: 64rpx;
      position: absolute;
      top: 20rpx;

      .ball {
        position: relative;
        width: 64rpx;
        height: 64rpx;

        .ball-image {
          position: relative;
          width: 100%;
          z-index: 2;
        }
        .ball-shadow {
          position: absolute;
          bottom: -6rpx;
          right: -30%;
          z-index: 1;
        }
      }
    }
  }

  .away-team {
    position: absolute;
    right: 0;
  }
  .home-team {
    position: absolute;
    left: 0;
  }
  .team-logo {
    height: 120rpx;
    width: 120rpx;
  }
}
</style>
