<template>
  <div
    v-show="!playVideo"
    class="relative flex flex-col items-center !bg-no-repeat justify-center !bg-center !bg-cover grow"
    :style="{
      background:
        gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.background?.type === 'image'
          ? `url(${gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.background?.value})`
          : gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.background?.value,
    }"
    @touchmove="(e) => e.preventDefault()"
  >
    <Button
      v-if="!hideCharacterInfo"
      @click="handleBtnIntroduce"
      :class="[!introduceBgColor ? 'bg-rainbow' : '']"
      :style="{ background: introduceBgColor || undefined }"
      class="!absolute text-white font-bold flex justify-center bottom-[12%] items-center rounded-full px-4 py-3 h-[14.222vw] w-[41.522vw] max-w-[191px] max-h-[65px] text-[3vw] sm:text-[16px] !z-[100]"
    >
      {{ $t('characterIntroduction') }}
      <img
        :src="opIntro ? minusIcon : plusIcon"
        alt="plus icon"
        width="15%"
        height="15%"
      />
    </Button>

    <SparkleStart v-if="!worldTour" className="top-3 z-30" />

    <div
      :class="{ notif: true, hide: isHiding }"
      class="flex items-center justify-center"
    >
      <img
        v-if="gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.popup_icon"
        :src="gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.popup_icon"
        alt="icon gift"
        class="w-8 h-8"
      />
      <p
        class="font-bold text-[12px] text-white"
        style="-webkit-text-fill-color: #ffffff"
      >
        {{
          gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.popup_text
        }}
      </p>
    </div>

    <img
      v-if="worldTour"
      src="/assets/images/vs.png"
      alt="gacha2"
      class="absolute top-0 left-1/2 transform -translate-x-1/2 w-[75vw] max-w-[360px] h-auto object-contain z-20"
      loading="eager"
      decoding="async"
      fetchpriority="high"
    />
    <img
      v-if="worldTour"
      :src="gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.get_character_title_image"
      alt="gacha2"
      class="absolute top-[17%] left-1/2 transform -translate-x-1/2 w-[82vw] max-w-[370px] h-auto object-contain z-20"
      loading="eager"
      decoding="async"
      fetchpriority="high"
    />

    <img
      v-if="!worldTour"
      :src="settings?.global?.gacha_machine_image"
      alt="gacha2"
      class="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[120%] max-w-none h-auto max-h-[96svh] object-contain"
      loading="eager"
      decoding="async"
      fetchpriority="high"
    />
    
    <img
      v-if="!worldTour"
      src="/images/sparkling.png"
      alt="sparkling"
      class="absolute z-10 object-cover w-full h-full transform -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2 animate-sparkling"
      loading="eager"
      decoding="async"
      fetchpriority="high"
    />

    <div class="absolute inset-0 z-20 flex justify-center">
      <div 
        v-if="worldTour" 
        class="relative top-1/2 -translate-y-[50%] bg-[url('~/assets/images/circle.png')] bg-no-repeat bg-center bg-contain w-[75vw] h-[75vw] max-w-[350px] max-h-[350px] flex items-center justify-center cursor-pointer select-none"
        :style="circleStyle"
        @mousemove="handleMouseMove"
        @mouseenter="handleMouseEnter"
        @mouseleave="handleMouseLeave"
        @touchstart="handleTouchStart"
        @touchmove="handleTouchMove"
        @touchend="handleTouchEnd"
        @touchcancel="handleTouchEnd"
      >

        <!-- Holographic Foil Overlay (glitter + shifting rainbow) -->
        <div
          v-if="isHovered"
          class="absolute inset-0 z-20 pointer-events-none circle-mask animate-shimmer"
          :style="holoStyle"
        ></div>

        <!-- Glare/Shine Sweep Overlay -->
        <div
          v-if="isHovered"
          class="absolute inset-0 z-30 pointer-events-none circle-mask mix-blend-overlay"
          :style="shineStyle"
        ></div>

        <!-- Glowing Gold Rays Backdrop (rotates slowly behind character) -->
        <div v-if="['star', 'dust', 'stardust'].includes(effectType)" class="absolute inset-2 z-[5] pointer-events-none circle-mask opacity-60 animate-rays-rotate light-rays" :style="rayStyle"></div>

        <img v-if="characterImageUrl" :src="characterImageUrl" alt="character" class="w-[70%] h-[70%] object-contain z-10 pointer-events-none" />

        <!-- Star Sparkles around character inside the circle -->
        <ClientOnly v-if="['star', 'dust', 'stardust', 'aurora', 'sparks'].includes(effectType)">
          <!-- Shared SVG Gradient Definition -->
          <svg style="width:0; height:0; position:absolute;" aria-hidden="true" focusable="false">
            <defs>
              <radialGradient id="goldGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#FFFFFF" />
                <stop offset="25%" :stop-color="activeColors.light" />
                <stop offset="70%" :stop-color="activeColors.primary" />
                <stop offset="100%" :stop-color="activeColors.secondary" />
              </radialGradient>
            </defs>
          </svg>

          <div
            v-for="star in stars"
            :key="star.id"
            class="absolute pointer-events-none"
            :class="star.group === 'tiny' ? '' : 'animate-star-entrance'"
            :style="star.outerStyle"
          >
            <!-- Background Radial Glow behind each star -->
            <div class="absolute inset-[-40%] rounded-full filter blur-[2.5px] opacity-40 z-[-1]" :style="{ background: `radial-gradient(circle, ${activeColors.glow} 0%, rgba(0,0,0,0) 70%)` }"></div>

            <div :style="star.innerStyle" :class="star.animationClass">
              <!-- Focus Star: Large Composite Shapes -->
              <template v-if="star.group === 'large'">
                <!-- Shape 0: 8-Point Starburst with glowing white core or Bokeh Bubble -->
                <template v-if="star.shapeIndex === 0">
                  <div
                    v-if="star.type === 'dust'"
                    class="w-full h-full rounded-full filter blur-[2px] opacity-80"
                    :style="{ background: `radial-gradient(circle, rgba(255,255,255,1) 0%, ${activeColors.glowHalf} 45%, rgba(0,0,0,0) 80%)` }"
                  ></div>
                  <svg
                    v-else
                    viewBox="0 0 100 100"
                    class="w-full h-full gold-star-sparkle"
                  >
                    <path d="M50 0 L53 38 L85 15 L58 45 L100 50 L58 55 L85 85 L54 62 L50 100 L46 62 L15 85 L42 55 L0 50 L42 45 L15 15 L46 38 Z" fill="url(#goldGrad)" />
                    <circle cx="50" cy="50" r="8" fill="#FFFFFF" filter="blur(0.8px)" />
                  </svg>
                </template>

                <!-- Shape 1: Long-tailed 4-Point Sparkle with glowing white core or Bokeh Bubble -->
                <template v-else>
                  <div
                    v-if="star.type === 'dust'"
                    class="w-full h-full rounded-full filter blur-[2px] opacity-80"
                    :style="{ background: `radial-gradient(circle, rgba(255,255,255,1) 0%, ${activeColors.glowHalf} 45%, rgba(0,0,0,0) 80%)` }"
                  ></div>
                  <svg
                    v-else
                    viewBox="0 0 100 100"
                    class="w-full h-full gold-star-sparkle"
                  >
                    <path d="M50 0C50 45 47 48 0 50C47 52 50 55 50 100C50 55 53 52 100 50C53 48 50 45 50 0Z" fill="url(#goldGrad)" />
                    <circle cx="50" cy="50" r="6" fill="#FFFFFF" filter="blur(0.6px)" />
                  </svg>
                </template>
              </template>

              <!-- Medium Area Star: Concave, Soft Bokeh, or 8-Point -->
              <template v-else-if="star.group === 'medium'">
                <!-- Shape 0: Classic 4-Point Concave with white core -->
                <svg
                  v-if="star.shapeIndex === 0"
                  viewBox="0 0 100 100"
                  class="w-full h-full gold-star-sparkle filter blur-[0.8px]"
                >
                  <path d="M50 0C50 40 40 50 0 50C40 50 50 60 50 100C50 60 60 50 100 50C60 50 50 40 50 0Z" fill="url(#goldGrad)" />
                  <circle cx="50" cy="50" r="5" fill="#FFFFFF" filter="blur(0.5px)" />
                </svg>

                <!-- Shape 1: Soft Bokeh Circle Bubble -->
                <div
                  v-else-if="star.shapeIndex === 1"
                  class="w-full h-full rounded-full filter blur-[1.5px] opacity-75"
                  :style="{ background: `radial-gradient(circle, rgba(255,255,255,0.95) 0%, ${activeColors.glowHalf} 40%, rgba(0,0,0,0) 80%)` }"
                ></div>

                <!-- Shape 2: 8-Point Starburst with white core -->
                <svg
                  v-else
                  viewBox="0 0 100 100"
                  class="w-full h-full gold-star-sparkle filter blur-[0.8px]"
                >
                  <path d="M50 10 L53 40 L78 22 L56 46 L90 50 L56 54 L78 78 L53 60 L50 90 L47 60 L22 78 L44 54 L10 50 L44 46 L22 22 L47 40 Z" fill="url(#goldGrad)" />
                  <circle cx="50" cy="50" r="5" fill="#FFFFFF" filter="blur(0.5px)" />
                </svg>
              </template>

              <!-- Tiny Dust Star: Simple Glint or Tiny Bokeh Bubble -->
              <template v-else>
                <!-- Shape 0: Simple Small Glint with white core -->
                <svg
                  v-if="star.shapeIndex === 0"
                  viewBox="0 0 100 100"
                  class="w-full h-full gold-star-sparkle filter blur-[0.4px]"
                >
                  <path d="M50 25C50 45 45 50 25 50C45 50 50 55 50 75C50 55 55 50 75 50C55 50 50 45 50 25Z" fill="url(#goldGrad)" />
                  <circle cx="50" cy="50" r="4" fill="#FFFFFF" filter="blur(0.4px)" />
                </svg>

                <!-- Shape 1: Tiny Soft Bokeh Bubble -->
                <div
                  v-else
                  class="w-full h-full rounded-full filter blur-[0.8px] opacity-65"
                  :style="{ background: `radial-gradient(circle, rgba(255,255,255,0.95) 0%, ${activeColors.glowHalf} 45%, rgba(0,0,0,0) 80%)` }"
                ></div>
              </template>

              <!-- Spark Particles (Thin Elongated Embers) -->
              <template v-if="star.type === 'spark'">
                <!-- Shape 0: Vertical needle spark -->
                <svg
                  v-if="star.shapeIndex === 0"
                  viewBox="0 0 20 100"
                  class="w-full h-full gold-star-sparkle filter blur-[0.3px]"
                >
                  <path d="M10 0 L13 40 L20 50 L13 60 L10 100 L7 60 L0 50 L7 40 Z" fill="url(#goldGrad)" />
                  <circle cx="10" cy="50" r="3" fill="#FFFFFF" filter="blur(0.4px)" />
                </svg>
                <!-- Shape 1: Diagonal tilted needle spark -->
                <svg
                  v-else-if="star.shapeIndex === 1"
                  viewBox="0 0 100 100"
                  class="w-full h-full gold-star-sparkle transform rotate-45 filter blur-[0.3px]"
                >
                  <path d="M50 10 L52 45 L85 50 L52 55 L50 90 L48 55 L15 50 L48 45 Z" fill="url(#goldGrad)" />
                  <circle cx="50" cy="50" r="2.5" fill="#FFFFFF" filter="blur(0.4px)" />
                </svg>
                <!-- Shape 2: Tiny fire ember bubble -->
                <div
                  v-else
                  class="w-full h-full rounded-full filter blur-[0.4px] opacity-90"
                  :style="{ background: `radial-gradient(circle, rgba(255,255,255,1) 0%, ${activeColors.primary} 50%, rgba(0,0,0,0) 80%)` }"
                ></div>
              </template>
            </div>
          </div>
        </ClientOnly>
      </div>
      <CircleSpinCharacter
        v-if="!worldTour"
        class="relative top-1/2 -translate-y-[50%]"
        :imageSrc="characterImageUrl"
        :raritySrc="raritySrc"
        :hideCharacterInfo="hideCharacterInfo"
        :charTitleImage="
          gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.get_character_title_image
        "
        width="100%"
        height="100%"
      />

      <div
        v-if="
          settings?.flow?.screens?.spin_gacha_2_screen?.show_character_title && charName
        "
        class="absolute flex justify-center h-auto px-4 py-3 bg-white rounded-lg text-exd-gray-scorpion"
        :class="
          hideCharacterInfo
            ? 'sm:bottom-[15%] bottom-[14.5%]'
            : 'sm:bottom-[23%] bottom-[22%]'
        "
      >
        <p class="text-[15px] max-w-[300px] text-center">{{ charName }}</p>
      </div>
    </div>

    <div class="absolute bottom-0 w-full">
      <SolidButton
        :on-click="handleButton"
        :label="gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.button_text"
        :bgColor="
          gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.button_and_text_color
            ?.background
        "
        :textColor="
          gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.button_and_text_color?.color
        "
        :disabled="disabledButton"
        has-bottom
      />
    </div>
  </div>

  <!-- :is-redirect="isRedirect" -->
  <ModalAfterSpin
    v-if="gacha?.after_gacha_screen?.option !== '3'"
    v-model:visible="hasModal"
    :is-redirect="false"
    :popup-button="popupButton"
    :popup-link="popupLink"
    :popup-description="popupDescription"
    :popup-image="popupImage"
    :point-category-is-fail="pointCategoryIsFail"
    @closeModalLogin="handleCloseModalLogin"
  />

  <ModalLogin v-model="modalLogin" />

  <Dialog
    v-model:visible="isNotAllowed"
    modal
    class="!bg-white !w-11/12 !max-w-sm border border-exd-gray-44"
    :style="{
      background: settings?.global?.modal?.background_color,
    }"
  >
    <template #container>
      <img
        src="/images/close.svg"
        alt="close"
        width="30"
        height="30"
        preload
        class="absolute z-50 cursor-pointer right-1 top-1"
        @click="handleClose"
      />
      <div
        class="flex flex-col items-center justify-center w-full gap-4 px-6 py-6"
      >
        <IconsWarning
          class="w-10 h-10"
          :style="{ color: settings?.global?.icon_color?.background }"
        />
        <div class="w-10/12 text-center">
          <p
            class="font-bold text-exd-1424"
            :style="{
              color: settings?.global?.modal?.text_color,
            }"
          >
            {{ errorMessages }}
          </p>
        </div>
        <SolidButton label="ガチャTOP" :on-click="() => goTo('/dashboard')" />
      </div>
    </template>
  </Dialog>

  <Transition name="fade-slide" mode="out-in">
    <div
      v-if="opIntro"
      class="with-scroll fixed z-40 transform -translate-x-1/2 -translate-y-[78%] rounded-lg shadow w-[88.889vw] sm:w-[350px] bg-white/90 sm:bottom-[17%] bottom-[10%] left-1/2"
    >
      <div
        class="flex flex-col gap-2 p-5 max-h-[250px] overflow-y-auto scrollbar-thin scrollbar-thumb-exd-gray-scorpion scrollbar-track-transparent"
      >
        <div
          class="inline-flex justify-between w-full gap-5"
          v-if="!hideCharacterDetails"
        >
          <p class="w-full font-bold text-exd-1424 text-exd-gray-scorpion">
            {{ charName }}
          </p>
        </div>
        <div
          v-if="charCategory && !hideCharacterDetails"
          class="flex items-center gap-5 text-exd-1218"
        >
          <p
            class="border-[1px] min-w-[68px] border-exd-green text-exd-green rounded-[5px] px-2"
          >
            {{ $t('category') }}
          </p>
          <p class="text-exd-gray-scorpion">
            {{ charCategory }}
          </p>
        </div>

        <p
          class="font-medium text-exd-1424 text-exd-gray-scorpion text-word-wrap vhtml-desc"
          v-html="charDesc"
          v-if="!hideCharacterDetails"
        ></p>

        <div
          class="flex flex-col gap-2 py-4 text-exd-gray-scorpion text-exd-1424"
          v-if="!hideCharacterDetails"
        >
          <div class="max-w-full">
            <p v-if="star1" class="flex flex-row justify-between w-full">
              {{ star1Name }}
              <StarRating :value="star1" :show-value="false" />
            </p>
            <p v-if="star2" class="flex flex-row justify-between w-full">
              {{ star2Name }}<StarRating :value="star2" :show-value="false" />
            </p>
            <p v-if="star3" class="flex justify-between w-full">
              {{ star3Name }}
              <StarRating :value="star3" :show-value="false" />
            </p>
          </div>
        </div>

        <div v-if="!hideStoreDetails">
          <p class="w-full font-bold text-exd-1424 text-exd-gray-scorpion">
            {{ storeName }}
          </p>
          <p
            class="font-medium text-exd-1424 text-exd-gray-scorpion text-word-wrap vhtml-desc"
            v-html="storeDescription"
          ></p>
        </div>
      </div>
      <div
        class="absolute bottom-[-7px] left-1/2 -translate-x-1/2 w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-white/85"
      ></div>
    </div>
  </Transition>

  <AutoplayVideo
    v-if="playVideo"
    :trigger-play="playVideo"
    :src="gacha?.spin_gacha_2_screen?.gacha_2_video"
    :muted="isInstagram"
    @ended="handleGoToPoint"
  />
</template>

<script setup>
import { storeToRefs } from 'pinia'
import useGachaStore from '~/composables/useGachaStore'
import useRegister from '~/composables/useRegister'
import iconGift from '/icons/icon-gift.svg'
import { useI18n } from 'vue-i18n'
import charImg from '~/public/images/character.png'
import plusIcon from '~/assets/icons/plus.png'
import minusIcon from '~/assets/icons/minus.png'
import StarRating from '~/components/StarRating.vue'
import moment from 'moment'
import defaultEffectImg from '~/assets/images/effect.png'

definePageMeta({
  middleware: 'valid-password',
  layout: 'gacha-machine',
})

const route = useRoute()
const effectType = ref('sparks') // 'stardust' (both), 'star' (only stars), 'dust' (only bokeh bubbles), 'sparks' (flying embers), or '' (none)
const effectColor = ref('gold') // 'gold', 'silver', 'red', 'blue', 'green', 'purple', or any hex code e.g. '#FF00FF'
const GACHA_TYPE = useState('GACHA_TYPE', () => null)
const gachaType = computed(() => {
  if (route.query?.gachaType === 'external' || GACHA_TYPE.value === 'external_prize') {
    return 'external'
  }
  return route.path.startsWith('/spin/prize/') ? 'external' : 'internal'
})
const settings = useState('settings')
const gachaSettings = computed(() =>
  gachaType.value === 'external' ? settings.value?.external_gacha : settings.value?.gacha
)
const gacha = computed(() => gachaSettings.value)

const introduceBgColor = computed(() => {
  const cmsColor = settings.value?.flow?.screens?.spin_gacha_2_screen?.display_character_introduction?.button_and_text_color?.background ||
    gacha.value?.spin_gacha_2_screen?.after_gacha_2_screen?.display_character_introduction?.button_and_text_color?.background ||
    settings.value?.flow?.screens?.spin_gacha_2_screen?.display_character_introduction?.background ||
    gacha.value?.spin_gacha_2_screen?.after_gacha_2_screen?.display_character_introduction?.background
  
  return cmsColor || customIntroBgColor.value || ''
})

const { setSourceFrom } = useRegister()

const opIntro = ref(false)

const hasModal = ref(false)
const errorMessages = ref('')
const modalLogin = ref(false)
const isNotAllowed = ref(false)
const isVisible = ref(false)
const isHiding = ref(false)

// Refs resolved in onMounted: useState → sessionStorage → local default
const showRewardAnimation = ref(0)
const effectImg = ref(defaultEffectImg)
const effectSaturation = ref(1.8)
const effectImgRef = ref(null)
const effectImageReady = ref(false)

const stars = ref([])

const colorPresets = {
  gold: {
    primary: '#FFD700',
    secondary: '#B8860B',
    light: '#FFF9C4',
    glow: 'rgba(255, 215, 0, 0.85)',
    glowHalf: 'rgba(255, 215, 0, 0.65)'
  },
  silver: {
    primary: '#C0C0C0',
    secondary: '#708090',
    light: '#F8F8FF',
    glow: 'rgba(192, 192, 192, 0.85)',
    glowHalf: 'rgba(192, 192, 192, 0.65)'
  },
  red: {
    primary: '#FF4D4D',
    secondary: '#8B0000',
    light: '#FFCCCC',
    glow: 'rgba(255, 77, 77, 0.85)',
    glowHalf: 'rgba(255, 77, 77, 0.65)'
  },
  blue: {
    primary: '#3B82F6',
    secondary: '#1E3A8A',
    light: '#93C5FD',
    glow: 'rgba(59, 130, 246, 0.85)',
    glowHalf: 'rgba(59, 130, 246, 0.65)'
  },
  green: {
    primary: '#10B981',
    secondary: '#064E3B',
    light: '#A7F3D0',
    glow: 'rgba(16, 185, 129, 0.85)',
    glowHalf: 'rgba(16, 185, 129, 0.65)'
  },
  purple: {
    primary: '#A855F7',
    secondary: '#581C87',
    light: '#E9D5FF',
    glow: 'rgba(168, 85, 247, 0.85)',
    glowHalf: 'rgba(168, 85, 247, 0.65)'
  }
}

const hexToRgb = (hex) => {
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i
  const fullHex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b)
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 255, g: 215, b: 0 }
}

const darkenColor = (hex, percent) => {
  const rgb = hexToRgb(hex)
  const r = Math.max(0, Math.floor(rgb.r * (1 - percent / 100)))
  const g = Math.max(0, Math.floor(rgb.g * (1 - percent / 100)))
  const b = Math.max(0, Math.floor(rgb.b * (1 - percent / 100)))
  return `rgb(${r}, ${g}, ${b})`
}

const resolveColors = (color) => {
  const cleanColor = color.trim().toLowerCase()
  if (colorPresets[cleanColor]) {
    return colorPresets[cleanColor]
  }
  if (color.startsWith('#')) {
    const rgb = hexToRgb(color)
    return {
      primary: color,
      secondary: darkenColor(color, 40),
      light: '#FFFFFF',
      glow: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.85)`,
      glowHalf: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.65)`
    }
  }
  return colorPresets.gold
}

const activeColors = computed(() => resolveColors(effectColor.value))

const rayStyle = computed(() => {
  const rgb = hexToRgb(activeColors.value.primary)
  return {
    background: `repeating-conic-gradient(from 0deg, rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0) 0deg, rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.12) 12deg, rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0) 24deg)`
  }
})

watch(effectType, () => {
  stars.value = generateStars()
})

watch(effectColor, () => {
  stars.value = generateStars()
})

const tiltX = ref(0)
const tiltY = ref(0)
const isHovered = ref(false)
const mouseX = ref(50)
const mouseY = ref(50)

const handleMouseMove = (e) => {
  const el = e.currentTarget
  const rect = el.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  mouseX.value = (x / rect.width) * 100
  mouseY.value = (y / rect.height) * 100
  
  const maxTilt = 15
  const centerX = rect.width / 2
  const centerY = rect.height / 2
  
  tiltY.value = ((x - centerX) / centerX) * maxTilt
  tiltX.value = -((y - centerY) / centerY) * maxTilt
}

const handleMouseEnter = () => {
  isHovered.value = true
}

const handleMouseLeave = () => {
  isHovered.value = false
  tiltX.value = 0
  tiltY.value = 0
}

const handleTouchMove = (e) => {
  if (e.touches.length === 0) return
  const touch = e.touches[0]
  const el = e.currentTarget
  const rect = el.getBoundingClientRect()
  const x = touch.clientX - rect.left
  const y = touch.clientY - rect.top
  
  const constrainedX = Math.max(0, Math.min(x, rect.width))
  const constrainedY = Math.max(0, Math.min(y, rect.height))
  
  mouseX.value = (constrainedX / rect.width) * 100
  mouseY.value = (constrainedY / rect.height) * 100
  
  const maxTilt = 15
  const centerX = rect.width / 2
  const centerY = rect.height / 2
  
  tiltY.value = ((constrainedX - centerX) / centerX) * maxTilt
  tiltX.value = -((constrainedY - centerY) / centerY) * maxTilt
}

const handleTouchStart = () => {
  isHovered.value = true
}

const handleTouchEnd = () => {
  isHovered.value = false
  tiltX.value = 0
  tiltY.value = 0
}

const circleStyle = computed(() => {
  if (!isHovered.value) {
    return {
      transform: 'translateY(-50%) perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)',
      transition: 'transform 0.5s ease',
      transformStyle: 'preserve-3d'
    }
  }
  return {
    transform: `translateY(-50%) perspective(1000px) rotateX(${tiltX.value}deg) rotateY(${tiltY.value}deg) scale(1.05)`,
    transition: 'transform 0.1s ease-out',
    transformStyle: 'preserve-3d'
  }
})

const holoStyle = computed(() => {
  if (!isHovered.value) return {}
  const rx = mouseX.value
  const ry = mouseY.value
  return {
    backgroundImage: `url('/images/sparkling.png'), linear-gradient(115deg, transparent 0%, rgba(255, 100, 100, 0.25) ${rx - 25}%, rgba(100, 255, 100, 0.25) ${rx}%, rgba(100, 100, 255, 0.25) ${rx + 25}%, transparent 100%)`,
    backgroundSize: 'cover, 200% 200%',
    backgroundPosition: `center, ${rx}% ${ry}%`,
    mixBlendMode: 'color-dodge',
    opacity: 0.7
  }
})

const shineStyle = computed(() => {
  if (!isHovered.value) return {}
  const rx = mouseX.value
  return {
    background: `linear-gradient(105deg, rgba(255,255,255,0) 25%, rgba(255,255,255,0.35) ${rx}%, rgba(255,255,255,0) 75%)`,
    opacity: 0.8
  }
})

const distance = (x1, y1, x2, y2) => {
  return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2)
}

const generateStars = () => {
  const list = []
  let id = 0
  const maxAttempts = 120

  const tryAddStar = (group, size, getCoords, minDist) => {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const { x, y, angle } = getCoords()
      
      // Check distance to all already placed stars to avoid clumping
      let collision = false
      for (const existing of list) {
        if (distance(x, y, existing.x, existing.y) < minDist) {
          collision = true
          break
        }
      }
      
      if (!collision) {
        let duration = 0.8 + Math.random() * 1.2
        const delay = Math.random() * 1.5
        const rotation = Math.random() * 360
        
        let animationClass = 'animate-dust-float'
        let zIndex = 7
        let driftX = (Math.random() - 0.5) * 20
        let driftY = -(30 + Math.random() * 20)
        let driftRotate = 0
        
        let type = 'star'
        let shapeIndex = 0
        
        if (effectType.value === 'sparks') {
          // Sparks mode: override variables for fast elongated upward flight
          animationClass = 'animate-spark-fly'
          zIndex = 12
          driftX = (Math.random() - 0.5) * 45 // wider horizontal spread
          driftY = -(90 + Math.random() * 60) // high velocity upward drift
          const rotateAngle = Math.atan2(driftY, driftX) * 180 / Math.PI + 90 // align shape rotation to velocity vector
          driftRotate = rotateAngle
          shapeIndex = Math.floor(Math.random() * 3) // 0 (needle), 1 (tilted needle), 2 (ember)
          duration = 0.6 + Math.random() * 0.7 // fast duration 0.6s to 1.3s
          type = 'spark'
        } else if (group === 'large') {
          const animOptions = ['animate-fore-sparkle', 'animate-twinkle-pulse', 'animate-fast-shimmer']
          animationClass = animOptions[Math.floor(Math.random() * animOptions.length)]
          zIndex = 12
          driftX = (Math.random() - 0.5) * 12
          driftY = (Math.random() - 0.5) * 12
          const rotateDir = Math.random() > 0.5 ? 1 : -1
          driftRotate = rotateDir * (15 + Math.random() * 15)
          shapeIndex = Math.floor(Math.random() * 2)
          
          if (effectType.value === 'dust' || effectType.value === 'aurora') {
            type = 'dust'
          } else if (effectType.value === 'star') {
            type = 'star'
          } else {
            // stardust: 50% chance of dust, 50% chance of star
            type = Math.random() > 0.5 ? 'dust' : 'star'
          }
        } else if (group === 'medium') {
          const animOptions = ['animate-back-sparkle', 'animate-twinkle-pulse', 'animate-fast-shimmer', 'animate-slow-grow-fade']
          animationClass = animOptions[Math.floor(Math.random() * animOptions.length)]
          zIndex = 4
          driftX = (Math.random() - 0.5) * 6
          driftY = (Math.random() - 0.5) * 6
          
          if (effectType.value === 'star') {
            shapeIndex = Math.random() > 0.5 ? 0 : 2
            type = 'star'
          } else if (effectType.value === 'dust' || effectType.value === 'aurora') {
            shapeIndex = 1
            type = 'dust'
          } else {
            // stardust: 65% chance of dust, 35% chance of star (makes dust more visible)
            type = Math.random() < 0.65 ? 'dust' : 'star'
            if (type === 'dust') {
              shapeIndex = 1
            } else {
              shapeIndex = Math.random() > 0.5 ? 0 : 2
            }
          }
        } else {
          // Tiny dust stars strictly float upwards continuously (like evaporating steam)
          animationClass = 'animate-dust-float'
          zIndex = 7
          driftX = (Math.random() - 0.5) * 8 // small horizontal sway
          driftY = -(45 + Math.random() * 25) // strictly upward float by 45px to 70px
          
          if (effectType.value === 'star') {
            shapeIndex = 0
            type = 'star'
          } else if (effectType.value === 'dust' || effectType.value === 'aurora') {
            shapeIndex = 1
            type = 'dust'
          } else {
            // stardust: 70% chance of dust, 30% chance of star (makes dust more visible)
            type = Math.random() < 0.70 ? 'dust' : 'star'
            shapeIndex = type === 'dust' ? 1 : 0
          }
        }
        
        list.push({
          id: id++,
          group,
          x,
          y,
          shapeIndex,
          type,
          animationClass,
          outerStyle: {
            left: `${x}%`,
            top: `${y}%`,
            width: `${size}px`,
            height: `${size}px`,
            transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
            zIndex,
            '--dest-x': `${x - 50}%`,
            '--dest-y': `${y - 50}%`,
            '--entrance-delay': `${Math.random() * 0.45}s`
          },
          innerStyle: {
            width: '100%',
            height: '100%',
            animationDelay: `${delay}s`,
            animationDuration: `${duration}s`,
            '--drift-x': `${driftX}px`,
            '--drift-y': `${driftY}px`,
            '--drift-rotate': `${driftRotate ? `${driftRotate}deg` : '0deg'}`
          }
        })
        return true
      }
    }
    return false
  }

  // 1. Large Focus Stars (Circumference: size 22px-34px, radius 38% to 48%, min distance 9.5%)
  const largeCount = 20
  for (let i = 0; i < largeCount; i++) {
    tryAddStar('large', 22 + Math.random() * 12, () => {
      const angle = Math.random() * 360
      const radius = 38 + Math.random() * 10
      const x = 50 + Math.cos(angle * Math.PI / 180) * radius
      const y = 50 + Math.sin(angle * Math.PI / 180) * radius
      return { x, y, angle }
    }, 9.5)
  }

  // 2. Medium Stars (Circumference: size 12px-22px, radius 38% to 48% from center, min distance 7%)
  const mediumCount = 40
  for (let i = 0; i < mediumCount; i++) {
    tryAddStar('medium', 12 + Math.random() * 10, () => {
      const angle = Math.random() * 360
      const radius = 38 + Math.random() * 10
      const x = 50 + Math.cos(angle * Math.PI / 180) * radius
      const y = 50 + Math.sin(angle * Math.PI / 180) * radius
      return { x, y, angle }
    }, 7)
  }

  // 3. Tiny Dust Particles (Circumference: size 4px-10px, radius 43% to 48% from center, min distance 4.5%)
  const tinyCount = 80
  for (let i = 0; i < tinyCount; i++) {
    tryAddStar('tiny', 4 + Math.random() * 6, () => {
      const angle = Math.random() * 360
      const radius = 43 + Math.random() * 5 // strictly 43% to 48%
      const x = 50 + Math.cos(angle * Math.PI / 180) * radius
      const y = 50 + Math.sin(angle * Math.PI / 180) * radius
      return { x, y, angle }
    }, 4.5)
  }

  return list
}

const USER = useCookie('USER')
const TOKEN = useCookie('TOKEN')

const gachaStore = useGachaStore()
const {
  worldTour,
  customIntroBgColor,
  pointImageUrl,
  categoryImageUrl,
  pointName,
  hideCharacter,
  hideStoreDetail,
  isRedirect,
  popupLink,
  popupDescription,
  popupImage,
  pointCategoryIsFail,
  popupButton,

  characterImageUrl,
  charName,
  charDesc,
  raritySrc,
  charCategory,
  star1,
  star1Name,
  star2,
  star2Name,
  star3,
  star3Name,
  storeName,
  storeDescription,

  hideCharacterInfo,
  hideCharacterDetails,
  hideStoreDetails,
} = storeToRefs(gachaStore)

const disabledButton = ref(false)
const hasClicked = ref(false)

const playVideo = ref(false)
const isInstagram = ref(false)

const spinSlug = computed(() => {
  let slugRaw = route.params?.randomCode || route.params?.slug
  if (Array.isArray(slugRaw)) {
    slugRaw = slugRaw[0]
  }
  return slugRaw
})
const spinInterval = useState('spin_interval')

const handleClose = () => (isNotAllowed.value = false)
const handleShowDialog = () => (hasModal.value = true)
const handleCloseDialog = () => (hasModal.value = false)
const { encryptData, decryptData } = useEncryption()
const { t } = useI18n()

const handleCloseModalLogin = () => (modalLogin.value = false)

const handleButton = async () => {
  const showVideo =
    settings.value?.flow?.screens?.spin_gacha_2_screen?.show_spin_gacha_2_video
  const showPointScreen =
    settings.value?.flow?.screens?.spin_gacha_1_screen?.show_point_screen

  if (!hasClicked.value) {
    handleBtnIntroduce()
    return
  }

  if (showVideo && showPointScreen) {
    playVideo.value = true
    return
  }

  await handleGoToPoint()
}

const handleGoToPoint = async () => {
  const showPointScreen =
    settings.value?.flow?.screens?.spin_gacha_1_screen?.show_point_screen

  if (showPointScreen) {
    if (gachaType.value === 'external') {
      await navigateTo({
        path: `/spin/prize/point/${spinSlug.value}`,
        query: { ...route.query },
      })
    } else {
      await navigateTo(`/spin/point/${spinSlug.value}`)
    }
  } else {
    const afterGacha = gacha.value?.after_gacha_screen

    if (afterGacha?.option === '3') {
      modalLogin.value = true
    }

    if (!TOKEN.value && !USER.value) {
      handleShowDialog()
    } else {
      await navigateTo('/dashboard')
    }
  }
}

const goTo = async (url) => {
  await navigateTo(url)
}

const handleBtnIntroduce = () => {
  hasClicked.value = true
  opIntro.value = !opIntro.value
}

watchEffect(() => {
  if (
    !gacha.value?.spin_gacha_2_screen?.after_gacha_2_screen?.popup_icon &&
    !gacha.value?.spin_gacha_2_screen?.after_gacha_2_screen?.popup_text
  ) {
    isHiding.value = true
  }
})

const handleKeydown = (event) => {
  if (event.key === 'Enter') {
    handleButton()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)

  if (!import.meta.client) return

  stars.value = generateStars()

  // Resolve effect settings with priority:
  //   1. useState (set by spin page middleware on normal navigation flow)
  //   2. sessionStorage (persisted for refresh on character page)
  //   3. local default asset / 1.8 saturation
  const imgFromState = useState('effect_img').value
  const satFromState = useState('effect_saturation').value
  const showAnimFromState = useState('show_reward_animation').value

  showRewardAnimation.value =
    showAnimFromState ?? Number(sessionStorage.getItem('SHOW_REWARD_ANIMATION') || '0')

  effectImg.value =
    imgFromState ||
    sessionStorage.getItem('EFFECT_IMG') ||
    defaultEffectImg

  // API sends percentage (e.g. 180 = 180%), convert to CSS multiplier (÷ 100)
  // CSS saturate(1) = normal, saturate(1.8) = 180% vibrant
  const satVal = satFromState || Number(sessionStorage.getItem('EFFECT_SATURATION'))
  if (satVal) effectSaturation.value = satVal / 100

  // Decode after src is resolved in next tick to avoid "patah-patah" glitch
  nextTick(() => {
    if (effectImgRef.value) {
      effectImgRef.value
        .decode()
        .catch(() => {})
        .finally(() => {
          effectImageReady.value = true
        })
    } else {
      effectImageReady.value = true
    }
  })
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})

onMounted(async () => {
  await gachaStore.loadGachaData(spinSlug.value, gachaType.value === 'external', route.query)

  if (!settings.value?.flow?.screens?.show_user_tap_screen) {
    disabledButton.value = true
  }

  if (import.meta.client) {
    isInstagram.value = /Instagram/i.test(navigator.userAgent || '')
  }
})
</script>

<style scoped>
::v-deep(.p-dialog-header) {
  display: none;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-100%);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideOut {
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(-100%);
  }
}

.notif {
  position: absolute;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 5px 30px;
  border-bottom-left-radius: 10px;
  border-bottom-right-radius: 10px;
  top: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.638);

  animation: slideIn 0.3s ease-out forwards;
}

.notif.hide {
  animation: slideOut 0.3s ease-in forwards;
}

@keyframes sparkle {
  0%,
  100% {
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
}

.animate-sparkling {
  opacity: 0.4;
  transform-box: fill-box;
  transform-origin: center center;
  animation: sparkle 1s infinite cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes shimmerEffect {
  0%, 100% {
    opacity: 0.45;
  }
  50% {
    opacity: 1;
  }
}

.animate-shimmer {
  animation: shimmerEffect 2.5s ease-in-out infinite;
}
.bg-rainbow {
  background: transparent
    linear-gradient(
      113deg,
      #f8e500 0%,
      #56f800 18%,
      #00e2eb 40%,
      #3984ea 67%,
      #db35db 84%,
      #aa00b1 100%
    )
    0% 0% no-repeat padding-box;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
  opacity: 1;
  transform: translate(-50%, -78%) scale(1);
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translate(-50%, -60%) scale(0.95);
}

.with-scroll {
  scrollbar-width: thin;
  scrollbar-color: #9a9a9a transparent; /* thumb dan track */
}

.circle-mask {
  -webkit-mask-image: url('~/assets/images/circle.png');
  mask-image: url('~/assets/images/circle.png');
  -webkit-mask-size: contain;
  mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
}

.energy-particle-container {
  position: absolute;
}

.animate-twinkle {
  animation: twinkle 2s ease-in-out infinite;
}

@keyframes twinkle {
  0%, 100% {
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
}

/* The black organic ink splash background */
.ink-splash-bg {
  position: absolute;
  inset: -45%; /* slightly larger than the container to create clear border contrast */
  background-color: #000000;
  opacity: 0.95;
  filter: drop-shadow(0 1px 2px rgba(0,0,0,0.85));
}

/* 4-pointed spiky background */
.ink-splash-4 {
  clip-path: polygon(50% 0%, 56% 44%, 100% 50%, 56% 56%, 50% 100%, 44% 56%, 0% 50%, 44% 44%);
}

/* 8-pointed spiky background */
.ink-splash-8 {
  clip-path: polygon(
    50% 0%, 55% 38%, 
    85% 15%, 62% 45%, 
    100% 50%, 62% 55%, 
    85% 85%, 55% 62%, 
    50% 100%, 45% 62%, 
    15% 85%, 38% 55%, 
    0% 50%, 38% 45%, 
    15% 15%, 45% 38%
  );
}

/* Glowing Blue Energy Orb Core (4-pointed star) */
.energy-orb-core-4 {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, #ffffff 0%, rgba(200, 240, 255, 0.95) 25%, rgba(41, 128, 185, 0.8) 60%, rgba(41, 128, 185, 0) 90%);
  clip-path: polygon(50% 0%, 57% 43%, 100% 50%, 57% 57%, 50% 100%, 43% 57%, 0% 50%, 43% 43%);
  filter: drop-shadow(0 0 3px rgba(52, 152, 219, 0.95)) drop-shadow(0 0 6px rgba(41, 128, 185, 0.6));
}

/* Glowing Blue Energy Orb Core (8-pointed star) */
.energy-orb-core-8 {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, #ffffff 0%, rgba(200, 240, 255, 0.95) 25%, rgba(41, 128, 185, 0.8) 60%, rgba(41, 128, 185, 0) 90%);
  clip-path: polygon(
    50% 0%, 55% 38%, 
    85% 15%, 62% 45%, 
    100% 50%, 62% 55%, 
    85% 85%, 55% 62%, 
    50% 100%, 45% 62%, 
    15% 85%, 38% 55%, 
    0% 50%, 38% 45%, 
    15% 15%, 45% 38%
  );
  filter: drop-shadow(0 0 2px rgba(52, 152, 219, 0.95)) drop-shadow(0 0 5px rgba(41, 128, 185, 0.6));
}

/* Fainter tiny cross spark */
.energy-orb-core-tiny {
  position: absolute;
  inset: 15%;
  background-color: #ffffff;
  clip-path: polygon(50% 0%, 56% 44%, 100% 50%, 56% 56%, 50% 100%, 44% 56%, 0% 50%, 44% 44%);
  filter: drop-shadow(0 0 2px rgba(255, 255, 255, 0.95)) drop-shadow(0 0 4px rgba(52, 152, 219, 0.6));
}

@keyframes spin-slow {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.animate-spin-slow {
  animation: spin-slow 8s linear infinite;
}

@keyframes pulse-slow {
  0%, 100% {
    transform: scale(0.85);
    opacity: 0.8;
  }
  50% {
    transform: scale(1.1);
    opacity: 1;
  }
}

.animate-pulse-slow {
  animation: pulse-slow 3s ease-in-out infinite;
}

@keyframes goldSparkle {
  0%, 100% {
    opacity: 0;
    transform: scale(0.6) translate(0, 0) rotate(0deg);
  }
  50% {
    opacity: 1;
    transform: scale(1.1) translate(var(--drift-x, 4px), var(--drift-y, -6px)) rotate(var(--drift-rotate, 15deg));
  }
}

.animate-gold-sparkle {
  animation: goldSparkle 2.5s ease-in-out infinite;
}

.gold-star-sparkle {
  filter: drop-shadow(0 0 2px rgba(255, 215, 0, 0.8)) drop-shadow(0 0 5px rgba(255, 165, 0, 0.4));
}

@keyframes rotateRays {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.animate-rays-rotate {
  animation: rotateRays 40s linear infinite;
}

.light-rays {
  background: repeating-conic-gradient(
    from 0deg,
    rgba(255, 215, 0, 0) 0deg,
    rgba(255, 215, 0, 0.12) 12deg,
    rgba(255, 215, 0, 0) 24deg
  );
}


/* Foreground Sparkles: Twinkle + Fast drift */
@keyframes foreSparkle {
  0%, 100% {
    opacity: 0;
    transform: scale(0.6) translate(0, 0) rotate(0deg);
  }
  50% {
    opacity: 1;
    transform: scale(1.15) translate(var(--drift-x, -4px), var(--drift-y, 4px)) rotate(var(--drift-rotate, 15deg));
  }
}
.animate-fore-sparkle {
  animation: foreSparkle 1.8s ease-in-out infinite;
}

/* Background Sparkles: Twinkle + Slow drift + Blur */
@keyframes backSparkle {
  0%, 100% {
    opacity: 0;
    transform: scale(0.8) translate(0, 0);
  }
  50% {
    opacity: 0.6;
    transform: scale(1) translate(var(--drift-x, -2px), var(--drift-y, -2px));
  }
}
.animate-back-sparkle {
  animation: backSparkle 3.5s ease-in-out infinite;
}

/* Tiny Dust Particles: Slow floating upwards + Twinkle */
@keyframes floatDust {
  0% {
    opacity: 0;
    transform: translate(0, 0) scale(0.7);
  }
  30%, 70% {
    opacity: 0.55;
  }
  100% {
    opacity: 0;
    transform: translate(var(--drift-x, 10px), var(--drift-y, -40px)) scale(1.1);
  }
}
.animate-dust-float {
  animation: floatDust 4.5s ease-in-out infinite;
}

/* Staggered Flying-Burst Entrance Animation from behind Circle Center */
@keyframes starEntrance {
  0% {
    transform: translate(-50%, -50%) translate(calc(-1 * var(--dest-x)), calc(-1 * var(--dest-y))) scale(0);
    opacity: 0;
  }
  30% {
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) translate(0, 0) scale(1);
    opacity: 1;
  }
}

.animate-star-entrance {
  animation: starEntrance 1.4s cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: var(--entrance-delay, 0s);
}

/* Twinkle & Pulse (Scale + Opacity) */
@keyframes twinklePulse {
  0%, 100% {
    opacity: 0.1;
    transform: scale(0.5) translate(0, 0) rotate(0deg);
  }
  50% {
    opacity: 1;
    transform: scale(1.2) translate(var(--drift-x, -3px), var(--drift-y, 3px)) rotate(var(--drift-rotate, 10deg));
  }
}
.animate-twinkle-pulse {
  animation: twinklePulse 2s ease-in-out infinite;
}

/* Fast Shimmer (Rapid blinking + subtle scale) */
@keyframes fastShimmer {
  0%, 100% {
    opacity: 0.2;
    transform: scale(0.8) translate(0, 0);
  }
  50% {
    opacity: 1;
    transform: scale(1.05) translate(var(--drift-x, 2px), var(--drift-y, -2px));
  }
}
.animate-fast-shimmer {
  animation: fastShimmer 1.1s ease-in-out infinite;
}

/* Slow Grow & Fade (Slow scale pulse + slow opacity) */
@keyframes slowGrowFade {
  0%, 100% {
    opacity: 0;
    transform: scale(0.4) translate(0, 0);
  }
  40%, 60% {
    opacity: 0.85;
  }
  50% {
    transform: scale(1.15) translate(var(--drift-x, -2px), var(--drift-y, 2px));
  }
}
.animate-slow-grow-fade {
  animation: slowGrowFade 3.2s ease-in-out infinite;
}

/* Waving Aurora Mesh Gradient Effect */
.aurora-container {
  position: absolute;
  inset: 0;
  overflow: hidden;
  filter: blur(15px);
  opacity: 0.65;
  mix-blend-mode: normal;
}

.aurora-blob {
  position: absolute;
  width: 150%;
  height: 150%;
  top: -25%;
  left: -25%;
  background: radial-gradient(
    circle at 30% 20%,
    rgba(0, 243, 255, 0.45) 0%,
    rgba(168, 85, 247, 0.3) 25%,
    rgba(16, 185, 129, 0.4) 50%,
    rgba(255, 255, 255, 0) 80%
  );
  animation: auroraMove1 20s ease-in-out infinite alternate;
}

.aurora-blob-2 {
  position: absolute;
  width: 160%;
  height: 160%;
  top: -30%;
  left: -30%;
  background: radial-gradient(
    circle at 70% 80%,
    rgba(16, 185, 129, 0.45) 0%,
    rgba(59, 130, 246, 0.3) 30%,
    rgba(236, 72, 153, 0.25) 60%,
    rgba(255, 255, 255, 0) 90%
  );
  animation: auroraMove2 25s ease-in-out infinite alternate;
}

.aurora-blob-3 {
  position: absolute;
  width: 140%;
  height: 140%;
  top: -20%;
  left: -20%;
  background: radial-gradient(
    circle at 40% 70%,
    rgba(168, 85, 247, 0.45) 0%,
    rgba(0, 243, 255, 0.35) 40%,
    rgba(255, 255, 255, 0) 80%
  );
  animation: auroraMove3 18s ease-in-out infinite alternate;
}

@keyframes auroraMove1 {
  0% {
    transform: rotate(0deg) translate(0, 0) scale(1);
  }
  100% {
    transform: rotate(180deg) translate(5%, 8%) scale(1.1);
  }
}

@keyframes auroraMove2 {
  0% {
    transform: rotate(0deg) translate(0, 0) scale(1.1);
  }
  100% {
    transform: rotate(-120deg) translate(-8%, -5%) scale(0.9);
  }
}

@keyframes auroraMove3 {
  0% {
    transform: rotate(0deg) translate(0, 0) scale(1);
  }
  100% {
    transform: rotate(90deg) translate(4%, -6%) scale(1.15);
  }
}

/* Flying Sparks (Thin Motion-Blurred Embers) */
@keyframes flySpark {
  0% {
    opacity: 0;
    transform: translate(0, 0) scaleX(0.3) scaleY(0.3) rotate(0deg);
  }
  15% {
    opacity: 1;
    transform: translate(calc(var(--drift-x) * 0.15), calc(var(--drift-y) * 0.15)) scaleX(1) scaleY(1.6) rotate(var(--drift-rotate, 0deg));
  }
  100% {
    opacity: 0;
    transform: translate(var(--drift-x), var(--drift-y)) scaleX(0.08) scaleY(2.2) rotate(var(--drift-rotate, 0deg));
  }
}

.animate-spark-fly {
  animation: flySpark var(--spark-dur, 1.1s) cubic-bezier(0.1, 0.8, 0.3, 1) infinite;
}
</style>
