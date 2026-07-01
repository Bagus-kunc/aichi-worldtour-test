<template>
  <div
    class="fixed bottom-0 left-0 right-0 z-50 w-full h-16 max-w-md mx-auto"
    :style="{ 'background': settings.global?.global_header_footer_color }"
  >
    <div class="inline-flex w-full gap-3">
      <div
        v-if="settings?.flow?.screens?.show_point_in_footer"
        class="absolute -top-[40px] flex flex-col justify-center items-center"
      >
        <IconsBackgroundPointRounded
          :style="{
            color:
              settings.user_dashboard?.footers?.point_background_color
                ?.background,
          }"
        />
        <div
          class="absolute top-[20px] bottom-0 left-0 right-0 -ml-3 flex flex-col items-center justify-center select-none text-white"
          :style="{
            color:
              settings.user_dashboard?.footers?.point_background_color?.color,
          }"
        >
          <div class="flex flex-col items-center leading-tight mb-0.5">
            <template v-if="pointTitleLines.length > 1">
              <span class="text-[16px] font-extrabold tracking-wide">
                {{ pointTitleLines[0] }}
              </span>
              <span class="text-[11px] font-bold tracking-wider">
                {{ pointTitleLines[1] }}
              </span>
            </template>
            <template v-else>
              <!-- <span class="text-[13px] font-bold text-center mb-0.5 opacity-90">
                {{ pointTitleLines[0] }}
              </span> -->
              <template v-if="store.level == null">
                <Skeleton width="3rem" height="0.85rem" class="mb-[2px] opacity-60" />
              </template>
              <span v-else class="text-[16px] font-extrabold tracking-wide">
                {{ levelText }}
              </span>
              <template v-if="store.exp == null">
                <Skeleton width="2.5rem" height="0.7rem" class="opacity-60" />
              </template>
              <span v-else class="text-[11px] font-bold tracking-wider">
                {{ expText }}
              </span>
            </template>
          </div>

          <div
            v-if="!store.footer_point"
            class="!w-20 !h-7 bg-white mb-[6px] rounded-md"
          />
          <p
            v-else
            ref="pointEl"
            class="font-extrabold leading-none"
            :style="{ fontSize: `${fontSize}px` }"
          >
            {{ store.footer_point }}<span class="ml-[2px] align-baseline font-bold" :style="{ fontSize: `${suffixFontSize}px` }">{{ settings.user_dashboard?.footers?.point_suffix != undefined ? settings.user_dashboard?.footers?.point_suffix : 'pt' }}</span>
          </p>
        </div>
      </div>

      <div
        class="inline-flex flex-row justify-around w-full pt-4 sm:pt-2"
        :class="{
          'ml-[100px]': settings?.flow?.screens?.show_point_in_footer,
        }"
      >
        <BottomBarMenuIcon
          v-for="(item, index) in dynamicItems"
          :key="index"
          :icon="item.icon"
          :label="item.label"
          :on-click="item.onClick"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { store } from '~/stores/dashboard.js'
import Skeleton from 'primevue/skeleton'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const { t } = useI18n()
const settings = useState('settings')

const pointTitleLines = computed(() => {
  const title = settings.value?.user_dashboard?.footers?.point_title ?? t('currentPoints')
  return title ? String(title).split(/\r?\n/) : []
})

const levelText = computed(() => {
  return store.level != null ? `Lv${store.level}` : 'Lv0'
})

const expText = computed(() => {
  return store.exp != null ? `EXP ${store.exp}` : 'EXP 0'
})

const fontSize = ref(28)
const suffixFontSize = computed(() => Math.max(8, Math.floor(fontSize.value * 0.5)))
const pointEl = ref(null)

let resizeObserver = null

const adjustFontSize = () => {
  if (!pointEl.value) return
  const currentWidth = pointEl.value.offsetWidth
  const currentFontSize = fontSize.value
  if (currentWidth === 0) return
  
  const maxWidth = 80 // Maximum safe width in pixels
  let idealFontSize = Math.floor((maxWidth * currentFontSize) / currentWidth)
  idealFontSize = Math.max(12, Math.min(28, idealFontSize))
  
  if (idealFontSize !== fontSize.value) {
    fontSize.value = idealFontSize
  }
}

watch([() => store.footer_point, () => settings.value], () => {
  adjustFontSize()
})

onMounted(() => {
  adjustFontSize()
  if (typeof ResizeObserver !== 'undefined' && pointEl.value) {
    resizeObserver = new ResizeObserver(() => {
      adjustFontSize()
    })
    resizeObserver.observe(pointEl.value)
  }
})

onUnmounted(() => {
  if (resizeObserver && pointEl.value) {
    resizeObserver.disconnect()
  }
})

const dynamicItems = ref([])

const handleItems = () => {
  const footers = settings.value?.user_dashboard?.footers
  if (!footers) return

  const items = footers.menus || []

  dynamicItems.value = items.map((item) => {
    const isExternal = item.link_type === 'external'
    const label = item.footer_title_name?.value || ''
    const key = item.footer_title_name?.key

    const onClick = () => {
      if (isExternal) {
        window.open(item.external_url, '_blank')
        return
      }

      const normalizedKey = key.toLowerCase()

      if (normalizedKey.includes('character', 'point') || normalizedKey.includes('collection')) {
        router.push('/history')
      } else if (normalizedKey.includes('prize')) {
        router.push('/prize')
      } else if (normalizedKey.includes('page')) {
        router.push('/dashboard')
      }
    }

    return {
      icon: item.icon_image || iconStar,
      label,
      onClick,
    }
  })
}

onMounted(() => {
  store.fetchingDashboardData()
  handleItems()
})
</script>
