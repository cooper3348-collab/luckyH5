import { useGame, useLotteryData } from '@/store';
import { onMounted } from 'vue';
export function gameCity(showHot = true, anime = false) {
  const mGame = useGame();
  const mLottery = useLotteryData()
  onMounted(() => {
    mLottery.apiLotteryList().then()
    mLottery.apiLotteryMaintain().then()
  });
  return {
    citys: mGame,
    peopleNums: mGame.peopleNums,
    getGameCity: mGame.apiGameCity.bind(mGame, showHot, anime),
    getGameHome: mGame.apiGameHome.bind(mGame, anime, showHot),
    refreshGameHome: () => mGame.apiGameHome(anime, showHot, true)
  };
}
