<script lang="ts" setup>
import {computed, defineComponent, nextTick, ref, useSlots, watch} from 'vue'
import { PREFIX } from '../_constants'
import { getMainClass } from '../_utils'
import { useTranslate } from '../../locale'
import NutIcon from '../icon/icon.vue'
import RenderColumn from './renderColumn'
import { tableEmits, tableProps } from './table'
import type { TableColumnProps } from './types'

const props = defineProps(tableProps)

const emit = defineEmits(tableEmits)

const slots = useSlots()

const classes = computed(() => {
  return getMainClass(props, componentName)
})

const mainClasses = computed(() => {
  return {
    'nut-table__main--striped': props.striped,
  }
})

const nodataClasses = computed(() => {
  return {
    'nut-table__nodata--border': props.bordered,
  }
})

const innerData = ref(props.data)

const innerRenders = computed(() => {
  return props.columns.map((columns) => {
    return [columns.key, columns.render]
  })
})

function getCellItemClasses(item: TableColumnProps) {
  return {
    'nut-table__main__head__tr--border': props.bordered,
    [`nut-table__main__head__tr--align${item.align || ''}`]: true,
    'fixed-left': item.fixed === 'left',
    'fixed-right': item.fixed === 'right',
  }
}

function getColumnItem(key: string) {
  return props.columns.find(item => item.key === key)!
}

function getColumnItemStyle(key: string) {
  const col = getColumnItem(key)
  let style = col.stylecolumn || ''
  if (col.fixed === 'left') {
    style += `;position:sticky;left:${leftOffsets.value[key] || 0}px;z-index:3;`
  } else if (col.fixed === 'right') {
    style += `;position:sticky;right:${rightOffsets.value[key] || 0}px;z-index:3;`
  }
  return style
}

function getColumnHeadItemStyle(key: string) {
  const col = getColumnItem(key)
  let style = col.stylehead || ''
  if (col.fixed === 'left') {
    style += `;position:sticky;left:${leftOffsets.value[key] || 0}px;z-index:3;`
  } else if (col.fixed === 'right') {
    style += `;position:sticky;right:${rightOffsets.value[key] || 0}px;z-index:3;`
  }
  return style
}

function handleSorterClick(item: TableColumnProps) {
  if (!item.sorter) {
    return
  }

  emit('sorter', item)

  if (typeof item.sorter === 'function') {
    innerData.value.sort(item.sorter)
  }
  else if (item.sorter === 'default') {
    innerData.value.sort()
  }
}

watch(() => props.data, (value) => {
  innerData.value = value.slice()
  nextTick(() => {
    calculateOffsets()
  })
})

// ----------------- 固定列偏移动态计算 -----------------
const columnRefs = ref<Record<string, HTMLElement>>({})
const leftOffsets = ref<Record<string, number>>({})
const rightOffsets = ref<Record<string, number>>({})
const setTabRef = (el: any, key: string) => {
  if (!el) return;
  columnRefs.value[key]=el
};
function calculateOffsets() {
  let leftOffset = 0
  const query = uni.createSelectorQuery();
  props.columns.map((col,index)=>{
    if (col.fixed === 'left') {
      if(index!=0){
        leftOffsets.value[col.key] = leftOffset
        query
            .select("#"+(props.columns[index-1].key))
            .boundingClientRect((rects) => {
              console.log(rects)
              leftOffsets.value[col.key] = rects.width
            })
            .exec();
      }else{
        leftOffsets.value[col.key] = 0
      }
    }
  })
}


</script>

<script lang="ts">
const componentName = `${PREFIX}-table`

const { translate } = useTranslate(componentName)

export default defineComponent({
  name: componentName,
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})
</script>

<template>
  <view :class="classes" :style="props.customStyle">
    <view class="nut-table__main" :class="mainClasses">
      <view class="nut-table__main__head">
        <view class="nut-table__main__head__tr">
          <view
              v-for="item in props.columns"
              :key="item.key"
              class="nut-table__main__head__tr__th"
              :id="item.key"
              :ref="(el) =>setTabRef(el,item.key)"
              :class="getCellItemClasses(item)"
              :style="getColumnHeadItemStyle(item.key)"
              @click="handleSorterClick(item)"
          >
             <view class=" f-a-c f-row f-cc">
              <view>{{ item.title }}</view>
              <image v-if="item.sorter" src="/static/venture/sort.png" class="w-[24rpx] h-[24rpx]"/>
            </view>
          </view>
        </view>
      </view>

      <view class="nut-table__main__body">
        <view v-for="item in innerData" :key="item" class="nut-table__main__body__tr">
          <view
              v-for="[key, render] in innerRenders"
              :key="key as string"
              class="nut-table__main__body__tr__td"
              :class="getCellItemClasses(getColumnItem(key as string))"
              :style="getColumnItemStyle(key as string)"
          >

            <RenderColumn
                v-if="typeof item[key as string] === 'function' || typeof render === 'function'"
                :slots="[render, item[key as string]]"
                :record="item"
            />

            <view v-else>
              {{ item[key as string] }}
            </view>

          </view>
        </view>
      </view>
    </view>

    <view v-if="props.summary" class="nut-table__summary">
      <rich-text class="nut-table__summary__text" :nodes="props.summary().value" />
    </view>

    <view v-if="innerData.length <= 0" class="nut-table__nodata" :class="nodataClasses">
      <slot v-if="slots.nodata" name="nodata" />

      <view v-else class="nut-table__nodata__text">
        {{ translate('noData') }}
      </view>
    </view>
  </view>
</template>

<style lang="scss">
@import "./index";
/* 表格条纹背景 */
.nut-table__main--striped .nut-table__main__body__tr:nth-child(even) {
  background-color: var(--nut-table-tr-even-bg-color, #f3f3f3) ;;
}

.nut-table__main--striped .nut-table__main__body__tr:nth-child(odd) {
  background-color: var(--nut-table-tr-odd-bg-color, var(--nut-white, #fff)) ;;
}

/* 左侧固定列条纹覆盖 */
.nut-table__main--striped .nut-table__main__body__tr .fixed-left {
  z-index: 3; /* 固定列在上层 */
}

.nut-table__main--striped .nut-table__main__body__tr:nth-child(even) .fixed-left {
  background-color: var(--nut-table-tr-even-bg-color, #f3f3f3) ;;
}

.nut-table__main--striped .nut-table__main__body__tr:nth-child(odd) .fixed-left {
  background-color: var(--nut-table-tr-odd-bg-color, var(--nut-white, #fff)) ;;
}

/* 右侧固定列条纹覆盖 */
.nut-table__main--striped .nut-table__main__body__tr .fixed-right {
  z-index: 3;
}

.nut-table__main--striped .nut-table__main__body__tr:nth-child(even) .fixed-right {
  background-color: var(--nut-table-tr-even-bg-color, #f3f3f3) ;;
}

.nut-table__main--striped .nut-table__main__body__tr:nth-child(odd) .fixed-right {
  background-color: var(--nut-table-tr-odd-bg-color, var(--nut-white, #fff)) ;;
}
.nut-table__main--striped .fixed-left{
  background-color: var(--nut-table-tr-even-bg-color, #f3f3f3) ;
}

</style>
