<template>
  <div class="f-row f-a-c">
    <div class="rebate f-row f-a-c f-j-c h-[84rpx] w-[120rpx] rounded-[12rpx] px-[6rpx]">
      <uni-data-select :modelValue="selectMoney" :placeholder="$t('选择')" placement="top" :clear="false" @change="clickMoney" :localdata="money" />
    </div>
    <nut-input-number
      v-model.number="selectMultiple"
      class="ml-[0rpx]"
      @change="changeMultiple"
      @reduce="(canEdit = true), (noChange = true)"
      @add="(canEdit = true), (noChange = true)"
      integer
      @focus="canEdit = true"
      @blur="canEdit = true"
    />
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref, watch, inject, type Ref } from 'vue';
import { getBasket } from '../../page/basket';
import { t } from '@/i18n';

const { getSmallValue, isDivisible, multipleValue, baskets, basketsVal } = getBasket();
const emit = defineEmits(['update:Edit', 'update:model']);
const selectMoney = ref(2);
const selectMultiple = ref(1);
const canEdit = ref(false);
const noChange = ref(false);
const multipleSelect = inject('multipleSelect') as Ref<{
  [code: string]: number;
}>;
interface SmallItem {
  text: string;
  value: number;
}

const props = withDefaults(
  defineProps<{
    money?: SmallItem[];
    multiple?: number[];
    value: number;
    canEdit: boolean;
    betNumber: number;
  }>(),
  {
    value: 1,
    betNumber: 1,
    canEdit: false,
    multiple: () => [1, 5, 10, 20, 30, 40, 50, 100],
    money: () => [
      {
        text: t('2元'),
        value: 2
      },
      {
        text: t('2角'),
        value: 0.2
      },
      {
        text: t('2分'),
        value: 0.02
      },
      {
        text: t('2厘'),
        value: 0.002
      },
      {
        text: t('1元'),
        value: 1
      },
      {
        text: t('1角'),
        value: 0.1
      },
      {
        text: t('1分'),
        value: 0.01
      },
      {
        text: t('1厘'),
        value: 0.001
      }
    ]
  }
);

const clickMoney = (val: number) => {
  selectMoney.value = val;
  canEdit.value = true;
  noChange.value = true;
  multipleSelect.value['money'] = val;
  update();
};
const changeMultiple = (_detail: any) => {
  noChange.value = true;
  multipleSelect.value['mul'] = selectMultiple.value;
  console.log(canEdit.value)
  update();
};
const update = () => {
  if (canEdit.value) {
    multipleValue.value = parseFloat(getSmallValue(selectMoney.value, selectMultiple.value));
    emit('update:Edit');
  }
  emit('update:model', selectMultiple.value);
};

onMounted(() => {
  getValue();
});

const getValue = () => {
  if (multipleSelect.value['money']) {
    selectMoney.value = multipleSelect.value['money'];
  } else {
    selectMoney.value = props.money[0].value;
  }

  if (multipleSelect.value['mul']) {
    selectMultiple.value = multipleSelect.value['mul'];
  }
};
const change = () => {
  let isHave = false;

  props.money
    .sort((a, b) => b.value - a.value)
    .map((x, index) => {
      if (!isHave) {
        const { divisible, result } = isDivisible(basketsVal.value.toString(), props.betNumber, x.value);
        if (divisible) {
          console.log(result);
          isHave = true;
          selectMoney.value = x.value;
          selectMultiple.value = result;
        } else if (index == props.money.length - 1) {
          console.log(result);
          selectMoney.value = x.value;
          selectMultiple.value = result;
        }
      }
    });
  if (isHave) {
    if (canEdit.value && props.canEdit) {
      multipleValue.value = parseFloat(getSmallValue(selectMoney.value, selectMultiple.value));
      emit('update:Edit');
    }
  }
  emit('update:model', selectMultiple.value);
};
watch(
  () => baskets.value, // 监听 props.code
  (newValue, oldValue) => {
    if (Object.keys(baskets.value).length == 0) {
      selectMultiple.value = Number('');
    }
  }
);
watch(
  () => multipleSelect.value['mul'], // 监听 props.code
  (newValue, oldValue) => {
    if (!noChange.value) {
      getValue();
    }
    noChange.value = false;
  }
);
watch(
  () => multipleSelect.value['money'], // 监听 props.code
  (newValue, oldValue) => {
    if (!noChange.value) {
      getValue();
    }
    noChange.value = false;
  }
);
watch(
  () => props.value,
  () => {
    if (String(props.value) == '' && !props.canEdit) {
      change();
    }
  }
);

watch(
  () => props.canEdit,
  (newValue, oldValue) => {
    canEdit.value = props.canEdit;
  }
);
</script>

<style lang="scss" scoped>
.bodertext {
  border: 1px solid #ddd;

  &.isFocus {
    border-color: #101f91;
    box-shadow: 0 0 3px 0 #1367ff;
  }
}
</style>
