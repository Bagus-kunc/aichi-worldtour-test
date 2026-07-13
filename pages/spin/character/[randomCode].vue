<template>
  <div
    v-show="!playVideo"
    class="relative flex flex-col items-center !bg-no-repeat justify-center !bg-center !bg-cover grow"
    :class="['effect-tier-' + typeEffect, { 'animation-skipped': isAnimationSkipped }]"
    :style="{
      background:
        gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.background?.type === 'image'
          ? `url(${gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.background?.value})`
          : gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.background?.value,
    }"
    @touchmove="(e) => e.preventDefault()"
    @click="handleScreenTap"
  >
    <!-- White Flash Impact overlay (triggered at 100ms on load) -->
    <div 
      class="absolute inset-0 bg-white pointer-events-none z-[100]" 
      :class="isImageLoaded ? 'animate-flash-impact' : 'opacity-0'"
    ></div>
    
    <div 
      v-if="!hideCharacterInfo" 
      class="!absolute bottom-[12%] z-30"
      :class="isImageLoaded ? 'animate-btn-intro' : ''"
      style="opacity: 0;"
    >
      <Button
        @click.stop="handleBtnIntroduce"
        :class="[!introduceBgColor ? 'bg-rainbow' : '', effect ? 'animate-btn-float premium-glow-btn' : '']"
        :style="{ background: introduceBgColor || undefined }"
        class="text-white font-bold flex justify-center items-center rounded-full px-10 py-3 h-[14.222vw] w-auto min-w-[170px] max-h-[65px] text-[3vw] sm:text-[16px] overflow-hidden whitespace-nowrap"
      >
        <!-- Text wrapper: stays centered -->
        <span class="text-center pointer-events-none">
          {{ $t('characterIntroduction') }}
        </span>

        <!-- Sliding & morphing absolute icon wrapper (locked on the right) -->
        <div 
          class="absolute top-1/2 -translate-y-1/2 left-[calc(100%-31px)] sm:left-[calc(100%-35px)] transition-all duration-300 flex items-center justify-center pointer-events-none"
          :class="isMorphing ? 'morph-pulse-active' : ''"
          style="width: 21px; height: 21px;"
        >
          <!-- Plus icon: rotate out and fade when open -->
          <img
            :src="plusIcon"
            alt="plus icon"
            class="absolute object-contain w-full h-full transition-all duration-300 ease-out"
            :class="opIntro ? 'opacity-0 rotate-180 scale-50' : 'opacity-100 rotate-0 scale-100'"
          />
          <!-- Minus icon: rotate in and fade when open -->
          <img
            :src="minusIcon"
            alt="minus icon"
            class="absolute object-contain w-full h-full transition-all duration-300 ease-out"
            :class="opIntro ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-180 scale-50'"
          />
        </div>
      </Button>
    </div>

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

    <!-- VS Logo Wrapper -->
    <div v-if="worldTour" class="absolute top-[1%] z-10 left-1/2" :class="isImageLoaded ? 'animate-vs-intro' : ''" style="opacity: 0;">
      <img
        src="/assets/images/vs.png"
        alt="VS Logo Wrapper"
        class="w-[55vw] max-w-[260px] h-auto object-contain"
        :class="effect ? 'animate-vs-float' : ''"
        loading="eager"
        decoding="async"
        fetchpriority="high"
      />
    </div>
    
    <!-- Challenger Title Image Wrapper -->
    <div v-if="worldTour" class="absolute top-[15.5%] left-1/2 z-10" :class="isImageLoaded ? 'animate-title-intro' : ''" style="opacity: 0;">
      <img
        :src="gacha?.spin_gacha_2_screen?.after_gacha_2_screen?.get_character_title_image"
        alt="Challenger Title Image Wrapper"
        class="w-[82vw] max-w-[370px] h-auto object-contain"
        :class="effect ? 'animate-title-float' : ''"
        loading="eager"
        decoding="async"
        fetchpriority="high"
      />
    </div>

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
      <!-- Holographic Card Scene -->
      <div
        v-if="worldTour"
        ref="holoCardRef"
        class="holo-scene relative top-1/2 -translate-y-[50%] w-[75vw] h-[75vw] max-w-[350px] max-h-[350px] z-20"
        :class="`effect-tier-${typeEffect}`"
        @mousemove="onCardMove"
        @mouseenter="onCardEnter"
        @mouseleave="onCardReset"
        @touchmove.stop.passive="onCardTouchMove"
        @touchend.stop="onCardReset"
      >
        <!-- Spin Wrapper: handles the grand 3-second reveal rotation -->
        <div class="holo-spin-wrapper" :class="isImageLoaded ? 'animate-intro-spin' : ''">
          <!-- Ink swirl / background glow aura (Layer 3, z-[1] behind circle) -->
          <div 
            class="absolute inset-0 bg-[url('~/assets/images/circle-blur.png')] bg-no-repeat bg-center bg-contain opacity-55 pointer-events-none z-[1]"
            :class="effect ? 'animate-swirl-rotate ink-swirl-glow' : '' "
            style="transform: translateZ(-15px);"
          ></div>

          <!-- Mythic Celestial Light Rays (Only visible on Tier 5) -->
          <div 
            class="absolute inset-0 pointer-events-none z-[1]"
            :class="effect ? 'mythic-light-rays' : ''"
            style="transform: translateZ(-10px);"
          ></div>

          <div class="bg-[url('~/assets/images/circle.png')] bg-no-repeat bg-center bg-contain w-full h-full flex items-center justify-center relative z-[2]" :class="effect ? 'holo-card' : ''">
            <!-- Holographic Sheen Reflection -->
            <div class="pointer-events-none holo-sheen"></div>

            <!-- 3D stacked character: 3 layers di preserve-3d space (with zoom reveal intro) -->
            <div v-if="characterImageUrl" class="char-3d-wrap" :class="isImageLoaded ? 'animate-char-intro' : ''" style="opacity: 0;">
              <!-- Layer terdalam: shadow silhouette -->
              <img :src="characterImageUrl" alt="" class="char-layer char-shadow" aria-hidden="true" />
              <!-- Layer tengah: mid-depth, sedikit blur -->
              <img :src="characterImageUrl" alt="" class="char-layer char-mid" aria-hidden="true" />
              <!-- Layer depan: paling tajam, pop ke luar -->
              <img :src="characterImageUrl" alt="character" class="char-layer char-front" @load="handleImageLoad" />
            </div>

            <!-- Holographic Glare/Shine overlay on top of character -->
            <div class="pointer-events-none holo-glare"></div>

            <!-- Fizzy spots: continuous ambient stars (ditarik ke dalam sumbu Z belakang circle) -->
            <div 
              v-if="effect" 
              ref="fizzyContainer" 
              class="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-[-1] fizzy-container-vortex" 
              :class="isImageLoaded ? 'animate-stars-spin' : ''"
            ></div>

            <!-- Interactive Overlay to capture hold events reliably, bypassing WebKit 3D pointer issues -->
            <div 
              class="absolute inset-0 z-30 bg-transparent rounded-full cursor-pointer pointer-events-auto"
              style="transform: translateZ(50px);"
              @mousedown.stop="startHolding"
              @mouseup.stop="stopHolding"
              @mouseleave.stop="stopHolding"
              @touchstart.stop.prevent="startHolding"
              @touchend.stop="stopHolding"
              @touchcancel.stop="stopHolding"
            ></div>
          </div>
        </div>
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
        :typeEffect="typeEffect"
        width="100%"
        height="100%"
      />

      <!-- Character Name Box Wrapper: handles the smooth intro pop (z-30) -->
      <div
        v-if="
          settings?.flow?.screens?.spin_gacha_2_screen?.show_character_title && charName
        "
        class="absolute z-30 flex justify-center h-auto px-4 py-3 bg-white rounded-lg text-exd-gray-scorpion"
        style="opacity: 0;"
        :class="[
          isImageLoaded ? 'animate-name-intro' : '',
          effect ? 'effect-enabled' : '',
          hideCharacterInfo
            ? 'sm:bottom-[15%] bottom-[14.5%]'
            : 'sm:bottom-[23%] bottom-[22%]'
        ]"
      >
        <div :class="effect ? 'animate-name-float' : ''">
          <p class="text-[15px] max-w-[300px] text-center">{{ charName }}</p>
        </div>
      </div>
    </div>

    <div 
      class="absolute bottom-0 z-30 w-full" 
      :class="[
        isImageLoaded ? 'animate-cta-intro' : '',
        effect ? 'animate-arrow-nudge' : ''
      ]"
      style="opacity: 0;"
      @click.stop
    >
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
    class="grow"
    :trigger-play="playVideo"
    :src="gacha?.spin_gacha_2_screen?.gacha_2_video"
    :muted="isInstagram"
    @ended="handleGoToPoint"
  />
</template>

<script setup>
import { storeToRefs } from 'pinia'
import useGachaStore from '~/composables/useGachaStore'
import { gsap } from 'gsap'
import useRegister from '~/composables/useRegister'
import iconGift from '/icons/icon-gift.svg'
import { useI18n } from 'vue-i18n'
import charImg from '~/public/images/character.png'
import plusIcon from '~/assets/icons/plus.png'
import minusIcon from '~/assets/icons/minus.png'
import StarRating from '~/components/StarRating.vue'
import moment from 'moment'

definePageMeta({
  middleware: 'valid-password',
  layout: 'gacha-machine',
})

const route = useRoute()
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

const showRewardAnimation = useState('show_reward_animation', () => {
  if (import.meta.client) {
    const persisted = sessionStorage.getItem('SHOW_REWARD_ANIMATION')
    return persisted ? Number(persisted) : 0
  }
  return 0
})

const effect = computed(() => {
  return showRewardAnimation.value === 1 || showRewardAnimation.value === true || String(showRewardAnimation.value) === '1'
})

// Dynamic rarity animation tier: 1 (Common), 2 (Rare), 3 (Epic), 4 (Legendary), 5 (Mythic)
// Adjust this value to test different dynamic styles
const typeEffect = ref(5)


const fizzyContainer = ref(null)
const isGathered = ref(false)
let starAnimations = []
let currentPlaybackRate = 1.0
let speedTween = null
let scaleTween = null
let rotateTween = null

const animateGather = (toGather) => {
  if (speedTween) speedTween.kill()
  if (scaleTween) scaleTween.kill()
  if (rotateTween) rotateTween.kill()
  
  if (toGather) {
    // 1. Draw in: scale to 0.58 (orbit just outside the circle) and start rotating, preserving z-depth layer
    scaleTween = gsap.to(fizzyContainer.value, {
      scale: 0.58,
      z: -35,
      duration: 1.2,
      ease: "power2.out"
    })
    
    rotateTween = gsap.to(fizzyContainer.value, {
      rotation: "+=360",
      z: -35,
      duration: 3.5, // Slowed down rotation from 1.5s to 3.5s
      repeat: -1,
      ease: "none"
    })
    
    // 2. Slow down speed: transition playbackRate of all stars to 0.45
    const speedObj = { value: currentPlaybackRate }
    speedTween = gsap.to(speedObj, {
      value: 0.45,
      duration: 0.6,
      ease: "power2.out",
      onUpdate: () => {
        currentPlaybackRate = speedObj.value
        starAnimations.forEach(anim => {
          try { anim.playbackRate = currentPlaybackRate } catch (e) {}
        })
      }
    })
  } else {
    // 1. Release: fling back with overshoot back ease, rotate back to 0, preserving z-depth layer
    scaleTween = gsap.to(fizzyContainer.value, {
      scale: 1.0,
      z: -35,
      duration: 0.8,
      ease: "back.out(2.5)"
    })
    
    // 2. Playback speed spike and decay:
    // Instantly spike to 2.5, then decay back to 1.0
    const speedObj = { value: currentPlaybackRate }
    speedTween = gsap.to(speedObj, {
      value: 2.5,
      duration: 0.1,
      ease: "power1.in",
      onUpdate: () => {
        currentPlaybackRate = speedObj.value
        starAnimations.forEach(anim => {
          try { anim.playbackRate = currentPlaybackRate } catch (e) {}
        })
      },
      onComplete: () => {
        // Decay back to 1.0
        speedTween = gsap.to(speedObj, {
          value: 1.0,
          duration: 0.5,
          ease: "power2.out",
          onUpdate: () => {
            currentPlaybackRate = speedObj.value
            starAnimations.forEach(anim => {
              try { anim.playbackRate = currentPlaybackRate } catch (e) {}
            })
          }
        })
      }
    })
  }
}

const isHolding = ref(false)

const startHolding = (e) => {
  if (!isImageLoaded.value) return
  
  isHolding.value = true
  isGathered.value = true
  animateGather(true)
  
  window.addEventListener('mouseup', globalReleaseHandler)
  window.addEventListener('touchend', globalReleaseHandler)
}

const stopHolding = () => {
  if (!isHolding.value) return
  isHolding.value = false
  isGathered.value = false
  animateGather(false)
  
  window.removeEventListener('mouseup', globalReleaseHandler)
  window.removeEventListener('touchend', globalReleaseHandler)
}

const globalReleaseHandler = () => {
  stopHolding()
}

const initFizzySpots = () => {
  if (!fizzyContainer.value) return
  fizzyContainer.value.innerHTML = ''
  starAnimations = []
  
  const fragment = document.createDocumentFragment()
  
  // Mobile device check to cap particles and prevent lag
  const isMobile = import.meta.client && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  
  // Dynamic particle count based on typeEffect (capped on mobile)
  let totalStars = 50
  if (typeEffect.value === 2) totalStars = isMobile ? 50 : 100
  else if (typeEffect.value === 3) totalStars = isMobile ? 80 : 180
  else if (typeEffect.value === 4) totalStars = isMobile ? 100 : 250
  else if (typeEffect.value === 5) totalStars = isMobile ? 120 : 350
  
  for (let i = 0; i < totalStars; i++) {
    const star = document.createElement('div')
    star.textContent = '✦'
    const angleDeg = i * (360 / totalStars)
    const angleRad  = angleDeg * (Math.PI / 180)
    
    // Mulai dekat dari pusat tengah lingkaran (radius 15px - 50px)
    const startR    = 15 + Math.random() * 35
    // Berakhir jauh di luar lingkaran (radius 195px - 335px)
    const endR      = startR + 180 + Math.random() * 150
    
    const size      = Math.floor(Math.random() * 10) + 12
    const duration  = (2400 + Math.random() * 1000) * (typeEffect.value === 1 ? 1.5 : typeEffect.value === 5 ? 0.75 : 1) // slow/fast base speed
    const delay     = Math.random() * 800
    const sx = Math.cos(angleRad) * startR
    const sy = Math.sin(angleRad) * startR
    const ex = Math.cos(angleRad) * endR
    const ey = Math.sin(angleRad) * endR
    
    // Dynamic color schemes based on typeEffect
    let starColor = '#ffffff'
    let textShadow = ''
    
    if (typeEffect.value === 1) {
      // Tier 1: Common (Bronze / Earthy)
      const colorRand = Math.random()
      if (colorRand < 0.5) {
        starColor = '#CD7F32' // Bronze
        textShadow = `0 0 4px #ffffff, 0 0 10px #CD7F32, -1px -1px 3px rgba(205, 127, 50, 0.6)`
      } else {
        starColor = '#E6E6E6' // Subtle White/Gray
        textShadow = `0 0 4px #ffffff, 0 0 8px #cccccc`
      }
    } else if (typeEffect.value === 2) {
      // Tier 2: Rare (Cyan Wind / Ice Blue)
      const colorRand = Math.random()
      if (colorRand < 0.6) {
        starColor = '#00E2EB' // Cyan
        textShadow = `0 0 4px #ffffff, 0 0 10px #00E2EB, -2px -2px 6px rgba(0, 226, 235, 0.7)`
      } else {
        starColor = '#A5F2F3' // Soft light blue
        textShadow = `0 0 4px #ffffff, 0 0 8px #A5F2F3`
      }
    } else if (typeEffect.value === 3) {
      // Tier 3: Epic (Flame Ruby - Crimson Red / Magenta)
      const colorRand = Math.random()
      if (colorRand < 0.6) {
        starColor = '#FF4500' // Orange Red
        textShadow = `0 0 4px #ffffff, 0 0 10px #FF4500, -2px -2px 6px rgba(255, 69, 0, 0.8), 2px 2px 6px rgba(255, 0, 127, 0.6)`
      } else {
        starColor = '#FF007F' // Hot Pink / Magenta
        textShadow = `0 0 4px #ffffff, 0 0 10px #FF007F`
      }
    } else if (typeEffect.value === 4) {
      // Tier 4: Legendary (Golden Star - Gold / Warm Yellow)
      const colorRand = Math.random()
      if (colorRand < 0.6) {
        starColor = '#FFE875' // Gold
        const goldHue = 35 + Math.floor(Math.random() * 15)
        textShadow = `0 0 4px #ffffff, 0 0 10px #FFD700, -2px -2px 6px hsla(${goldHue}, 100%, 50%, 0.8), 2px 2px 6px hsla(${(goldHue + 20) % 360}, 100%, 65%, 0.6)`
      } else {
        starColor = '#FFFFFF'
        textShadow = `0 0 4px #ffffff, 0 0 10px #ffffff`
      }
    } else if (typeEffect.value === 5) {
      // Tier 5: Mythic (Cosmic Nebula - Deep Purple / Magenta / Neon Pink)
      const colorRand = Math.random()
      if (colorRand < 0.4) {
        starColor = '#B235D8' // Purple
        const purpleHue = 270 + Math.floor(Math.random() * 30)
        textShadow = `0 0 4px #ffffff, 0 0 10px #E0B0FF, -2px -2px 6px hsla(${purpleHue}, 100%, 65%, 0.8), 2px 2px 6px hsla(${(purpleHue + 40) % 360}, 100%, 60%, 0.6)`
      } else if (colorRand < 0.8) {
        starColor = '#FF007F' // Neon Pink
        textShadow = `0 0 4px #ffffff, 0 0 12px #FF007F, -2px -2px 6px rgba(255, 0, 127, 0.8)`
      } else {
        starColor = '#00FFFF' // Cosmic Cyan
        textShadow = `0 0 4px #ffffff, 0 0 10px #00FFFF, 2px 2px 6px rgba(0, 255, 255, 0.6)`
      }
    }
    
    star.style.cssText = `position:absolute;left:50%;top:50%;width:${size}px;height:${size}px;font-size:${size}px;margin-left:${-size/2}px;margin-top:${-size/2}px;color:${starColor};opacity:0;pointer-events:none;display:flex;align-items:center;justify-content:center;line-height:1;text-shadow:${textShadow}; transform-style: preserve-3d; will-change: transform, opacity;`
    
    const anim = star.animate(
      [
        { opacity: 0,    transform: `translate3d(${sx}px,${sy}px,-10px) scale(0.4) rotate(0deg)` },
        { opacity: 0.95, offset: 0.15 },
        { opacity: 0.95, offset: 0.85 },
        { opacity: 0,    transform: `translate3d(${ex}px,${ey}px,10px) scale(1.3) rotate(270deg)` },
      ],
      { duration, delay, fill: 'none', easing: 'cubic-bezier(0.25, 1, 0.5, 1)', iterations: Infinity }
    )
    
    anim.playbackRate = currentPlaybackRate
    
    starAnimations.push(anim)
    fragment.appendChild(star)
  }
  fizzyContainer.value.appendChild(fragment)
}


// === Holographic card with spring physics & elastic swing ===
const holoCardRef = ref(null)
const isHovered = ref(false)
const hasOrientationData = ref(false)

// Physics variables
let currentX = 0
let currentY = 0
let targetX = 0
let targetY = 0
let velocityX = 0
let velocityY = 0
let loopRafId = null

let smoothBeta = 0
let smoothGamma = 0
let isCalibrated = false
let baseBeta = 0
let baseGamma = 0

// Spring constants
const stiffness = 0.15 // Kekuatan pegas (lebih besar agar gerakan mengikuti lebih cepat & ringan)
const damping = 0.82   // Friksi/hambatan (respons cepat dengan kestabilan tinggi)

const handleDeviceOrientation = (e) => {
  if (e.beta === null || e.gamma === null) return

  // Calibrate the initial posture on the first event receipt
  if (!isCalibrated) {
    baseBeta = e.beta
    baseGamma = e.gamma
    isCalibrated = true
  }

  // Calculate differences from calibrated baseline
  const deltaBeta = e.beta - baseBeta
  const deltaGamma = e.gamma - baseGamma

  // Clamping range: delta beta [-30, 30], delta gamma [-30, 30]
  const beta = Math.min(Math.max(deltaBeta, -30), 30)
  const gamma = Math.min(Math.max(deltaGamma, -30), 30)

  // Low pass filter (0.25 filterFactor) untuk respon yang jauh lebih cepat dan ringan tanpa jitter
  smoothBeta = smoothBeta * 0.75 + beta * 0.25
  smoothGamma = smoothGamma * 0.75 + gamma * 0.25

  // Map phone tilt angles to targetX (vertical tilt) and targetY (horizontal tilt)
  targetX = (smoothBeta / 30) * 16
  targetY = (smoothGamma / 30) * 20

  hasOrientationData.value = true
}

const requestOrientationPermission = async () => {
  if (
    typeof DeviceOrientationEvent !== 'undefined' &&
    typeof DeviceOrientationEvent.requestPermission === 'function'
  ) {
    try {
      const permissionState = await DeviceOrientationEvent.requestPermission()
      if (permissionState === 'granted') {
        window.addEventListener('deviceorientation', handleDeviceOrientation)
      }
    } catch (err) {
      console.warn('DeviceOrientation permission denied or failed:', err)
    }
  }
}

const updateCardPhysics = () => {
  const el = holoCardRef.value
  if (!el) {
    loopRafId = requestAnimationFrame(updateCardPhysics)
    return
  }

  // Jika tidak di-hover dan tidak ada input giroskop, berayun lambat seperti pendulum gantung
  if (!isHovered.value) {
    if (!hasOrientationData.value) {
      const time = Date.now() * 0.0018
      targetX = Math.sin(time) * 9.5          // Ayunan ke atas-bawah lebih lebar
      targetY = Math.sin(time * 0.7 + 1.2) * 11.5 // Ayunan ke kiri-kanan lebih elastis
    }
  }

  // Spring physics integration when hovered, smooth transition back without bounce when released
  if (!isHovered.value) {
    currentX += (targetX - currentX) * 0.1
    currentY += (targetY - currentY) * 0.1
    velocityX = 0
    velocityY = 0
  } else {
    const forceX = (targetX - currentX) * stiffness
    const forceY = (targetY - currentY) * stiffness

    velocityX = (velocityX + forceX) * damping
    velocityY = (velocityY + forceY) * damping

    currentX += velocityX
    currentY += velocityY
  }

  el.style.setProperty('--rotateX', `${currentX}deg`)
  el.style.setProperty('--rotateY', `${currentY}deg`)
  el.style.setProperty('--rawX', currentX)
  el.style.setProperty('--rawY', currentY)

  loopRafId = requestAnimationFrame(updateCardPhysics)
}

const onCardEnter = () => {
  isHovered.value = true
}

const onCardMove = (e) => {
  const el = holoCardRef.value
  if (!el) return
  isHovered.value = true

  const rect = el.getBoundingClientRect()
  const px = Math.min(Math.max((e.clientX - rect.left) / rect.width,  0), 1)
  const py = Math.min(Math.max((e.clientY - rect.top)  / rect.height, 0), 1)

  // Target rotasi tilt maksimal
  targetY =  (px - 0.5) * 34
  targetX = -(py - 0.5) * 26
}

const onCardReset = () => {
  isHovered.value = false
}

const onCardTouchMove = (e) => {
  if (e.touches.length) {
    onCardMove({ clientX: e.touches[0].clientX, clientY: e.touches[0].clientY })
  }
}
// ========================

// Pastikan inisialisasi bintang terpicu begitu DOM container ter-render
watch(fizzyContainer, (newVal) => {
  if (newVal) {
    initFizzySpots()
  }
})


const opIntro = ref(false)
const isMorphing = ref(false)
const isImageLoaded = ref(false)

const isAnimationSkipped = ref(false)
const isAnimationFinished = ref(false)
const burstContainer = ref(null)

let burstTimeoutId = null
let finishTimeoutId = null

const triggerParticleBurst = () => {
  if (!burstContainer.value) return
  
  // Kosongkan burst container jika sudah terisi sebelumnya
  burstContainer.value.innerHTML = ''
  
  // Dynamic burst particle count based on typeEffect
  let count = 10
  if (typeEffect.value === 2) count = 16
  else if (typeEffect.value === 3) count = 24
  else if (typeEffect.value === 4) count = 36
  else if (typeEffect.value === 5) count = 50

  const fragment = document.createDocumentFragment()
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div')
    el.className = 'burst-particle'
    el.textContent = '✦'
    
    // Distribusi sudut sebar radial (360 derajat / jumlah partikel + sedikit acak)
    const angle = (i * (360 / count) + (Math.random() * 15 - 7.5)) * (Math.PI / 180)
    const distance = 90 + Math.random() * 60 // sebar radial antara 90px - 150px
    const dx = Math.cos(angle) * distance
    const dy = Math.sin(angle) * distance
    
    el.style.setProperty('--dx', `${dx}px`)
    el.style.setProperty('--dy', `${dy}px`)
    
    const size = 14 + Math.floor(Math.random() * 12)
    
    // Dynamic burst color logic
    let particleColor = '#ffffff'
    let textShadow = ''
    if (typeEffect.value === 1) {
      particleColor = '#CD7F32'
      textShadow = '0 0 5px #CD7F32'
    } else if (typeEffect.value === 2) {
      particleColor = '#00E2EB'
      textShadow = '0 0 8px #00E2EB'
    } else if (typeEffect.value === 3) {
      particleColor = '#FF4500'
      textShadow = '0 0 10px #FF4500, 0 0 15px #FF007F'
    } else if (typeEffect.value === 4) {
      particleColor = '#FFD700'
      textShadow = '0 0 12px #FFD700, 0 0 20px #ffffff'
    } else if (typeEffect.value === 5) {
      particleColor = '#B235D8'
      textShadow = '0 0 12px #B235D8, 0 0 20px #FF007F, 0 0 30px #00FFFF'
    }
    
    el.style.color = particleColor
    el.style.textShadow = textShadow
    el.style.fontSize = `${size}px`
    
    fragment.appendChild(el)
  }
  burstContainer.value.appendChild(fragment)
}

const handleImageLoad = () => {
  if (isImageLoaded.value) return
  isImageLoaded.value = true
  
  nextTick(() => {
    initFizzySpots()
    
    // Dynamic entry animation delays per tier
    let burstDelay = 1350
    let finishDelay = 2200
    if (typeEffect.value === 1) {
      burstDelay = 400
      finishDelay = 1000
    } else if (typeEffect.value === 2) {
      burstDelay = 700
      finishDelay = 1500
    } else if (typeEffect.value === 3) {
      burstDelay = 1350
      finishDelay = 2200
    } else if (typeEffect.value === 4) {
      burstDelay = 1600
      finishDelay = 2800
    } else if (typeEffect.value === 5) {
      burstDelay = 2200
      finishDelay = 3500
    }

    // Ledakan bintang radial
    burstTimeoutId = setTimeout(() => {
      triggerParticleBurst()
    }, burstDelay)
    
    // Selesai seluruh timeline masuk
    finishTimeoutId = setTimeout(() => {
      isAnimationFinished.value = true
    }, finishDelay)
  })
}

const handleScreenTap = () => {
  requestOrientationPermission()
  // Hanya ijinkan tap-to-skip jika gambar telah termuat dan animasi masuk sedang aktif
  if (!isImageLoaded.value || isAnimationFinished.value) return
  
  // Batalkan seluruh timeout tertunda
  if (burstTimeoutId) clearTimeout(burstTimeoutId)
  if (finishTimeoutId) clearTimeout(finishTimeoutId)
  
  isAnimationSkipped.value = true
  isAnimationFinished.value = true
  
  // Pastikan partikel burst meledak sekali saat dilewati
  triggerParticleBurst()
}

// Trigger morph pulse animation when opIntro toggles
watch(opIntro, () => {
  isMorphing.value = true
  setTimeout(() => {
    isMorphing.value = false
  }, 500)
})

const hasModal = ref(false)
const errorMessages = ref('')
const modalLogin = ref(false)
const isNotAllowed = ref(false)
const isVisible = ref(false)
const isHiding = ref(false)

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
  requestOrientationPermission()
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
  window.addEventListener('deviceorientation', handleDeviceOrientation)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('deviceorientation', handleDeviceOrientation)
  isCalibrated = false
  if (loopRafId) cancelAnimationFrame(loopRafId)
  if (burstTimeoutId) clearTimeout(burstTimeoutId)
  if (finishTimeoutId) clearTimeout(finishTimeoutId)
  if (speedTween) speedTween.kill()
  if (scaleTween) scaleTween.kill()
  if (rotateTween) rotateTween.kill()
  window.removeEventListener('mouseup', globalReleaseHandler)
  window.removeEventListener('touchend', globalReleaseHandler)
})

onMounted(async () => {
  await gachaStore.loadGachaData(spinSlug.value, gachaType.value === 'external', route.query)

  await nextTick()
  
  // Start the physical tilt/sway loop
  loopRafId = requestAnimationFrame(updateCardPhysics)

  // Fallback pengaman jika event @load gambar tidak terpicu (misal gambar diambil langsung dari cache browser)
  setTimeout(() => {
    if (!isImageLoaded.value) {
      handleImageLoad()
    }
  }, 1200)

  if (!settings.value?.flow?.screens?.show_user_tap_screen) {
    disabledButton.value = true
  }

  if (import.meta.client) {
    isInstagram.value = /Instagram/i.test(navigator.userAgent || '')
  }
})
</script>

<style lang="scss" scoped>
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

/* Premium Glow & Shimmer Button Style */
.premium-glow-btn {
  position: relative;
  overflow: hidden;
  box-shadow: 
    0 4px 15px rgba(0, 0, 0, 0.3),
    0 0 10px rgba(57, 132, 234, 0.4),
    inset 0 1px 1px rgba(255, 255, 255, 0.3);
  transition: all 0.4s cubic-bezier(0.25, 1, 0.5, 1);
  border: 1px solid rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(4px);
}

.premium-glow-btn:hover {
  transform: translateY(-2px) scale(1.05);
  box-shadow: 
    0 8px 25px rgba(0, 0, 0, 0.4),
    0 0 20px rgba(219, 53, 219, 0.8),
    inset 0 1px 2px rgba(255, 255, 255, 0.5);
  border-color: rgba(255, 255, 255, 0.6);
}

.premium-glow-btn:active {
  transform: translateY(1px) scale(0.98);
}

/* Shimmer Sweep Overlay */
.premium-glow-btn::after {
  content: '';
  position: absolute;
  top: -50%;
  left: -75%;
  width: 40%;
  height: 200%;
  background: linear-gradient(
    to right,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.55) 50%,
    rgba(255, 255, 255, 0) 100%
  );
  transform: rotate(28deg);
  animation: btnShimmerSweep 5s cubic-bezier(0.25, 1, 0.5, 1) infinite;
  pointer-events: none;
}

/* Keyframes untuk ayunan dan kilatan */
@keyframes buttonFloating {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-5px);
  }
}

@keyframes btnShimmerSweep {
  0% {
    left: -75%;
  }
  15%, 100% {
    left: 135%;
  }
}

/* Morph pulse animation */
.morph-pulse-active {
  animation: morphPulse 0.5s cubic-bezier(0.25, 1, 0.5, 1) forwards;
}

@keyframes morphPulse {
  0%, 100% {
    transform: translateY(-50%) scale(1);
  }
  50% {
    transform: translateY(-50%) scale(1.68); /* membesar di tengah jalan */
  }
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

/* Holographic Card Effect */
.holo-scene {
  perspective: 900px;
  perspective-origin: 50% 50%;
  --posx: 50%;
  --posy: 50%;
  --rotateX: 0deg;
  --rotateY: 0deg;
  --hyp: 0;
  --holo-opacity: 0;
  filter: drop-shadow(0 30px 50px rgba(0,0,0,0.55));
}

.holo-card {
  border-radius: 50%;
  transform: rotateX(var(--rotateX)) rotateY(var(--rotateY));
  transform-style: preserve-3d;
  will-change: transform;
}


/* Holographic Sheen (Rainbow Foil) */
.holo-sheen {
  position: absolute;
  inset: 15px;
  border-radius: 50%;
  z-index: 5;
  background: linear-gradient(
    115deg,
    rgba(0, 231, 255, 0) 10%,
    rgba(0, 231, 255, 0.25) 30%,
    rgba(235, 139, 255, 0.3) 45%,
    rgba(255, 0, 127, 0.35) 50%,
    rgba(0, 231, 255, 0.3) 65%,
    rgba(255, 230, 0, 0.25) 80%,
    rgba(0, 231, 255, 0) 90%
  );
  background-size: 200% 200%;
  background-position: calc(50% + var(--rawY, 0) * 1.5%) calc(50% - var(--rawX, 0) * 1.5%);
  mix-blend-mode: overlay;
  opacity: 0;
  pointer-events: none;
  transform: translateZ(5px);
  will-change: background-position;
  transition: opacity 500ms ease-out;
}

.animate-intro-spin .holo-sheen {
  opacity: 0.8;
}

/* Holographic Glare (White Reflection Ray) */
.holo-glare {
  position: absolute;
  inset: 15px;
  border-radius: 50%;
  z-index: 20; /* On top of character */
  background: linear-gradient(
    115deg,
    rgba(168, 85, 247, 0) 25%,
    rgba(168, 85, 247, 0.2) 45%,
    rgba(192, 132, 252, 0.5) 50%,
    rgba(168, 85, 247, 0.2) 55%,
    rgba(168, 85, 247, 0) 75%
  );
  background-size: 200% 200%;
  background-position: calc(50% + var(--rawY, 0) * 2%) calc(50% - var(--rawX, 0) * 2%);
  mix-blend-mode: overlay;
  opacity: 0;
  pointer-events: none;
  transform: translateZ(25px); /* In front of 3D character front layer */
  will-change: background-position;
  transition: opacity 500ms ease-out;
}

.animate-intro-spin .holo-glare {
  opacity: 0.85;
}


/* 3D Stacked Character */
.char-3d-wrap {
  position: relative;
  width: 70%;
  height: 70%;
  transform-style: preserve-3d;
  z-index: 10;
}

.char-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  user-select: none;
  -webkit-user-drag: none;
}

/* Layer 1: drop-shadow silhouette — paling dalam */
.char-shadow {
  transform: translateZ(-22px) translate(6px, 10px) scale(1.04);
  filter: brightness(0) blur(7px) opacity(0.55);
}

/* Layer 2: soft mid copy — kedalaman sedang */
.char-mid {
  transform: translateZ(-8px) translate(2px, 4px) scale(1.015);
  filter: brightness(0.55) saturate(0.4) blur(1px);
  opacity: 0.7;
  mix-blend-mode: multiply;
}

/* Layer 3: sharp front copy — paling depan, paling terang */
.char-front {
  transform: translateZ(18px);
  filter: brightness(1.08) drop-shadow(0 -4px 12px rgba(255,255,255,0.25));
}
/* end 3d character */

/* White Flash Impact Animation overlay */
.animate-flash-impact {
  animation: flashImpact 400ms ease-out 100ms forwards;
}
@keyframes flashImpact {
  0% { opacity: 0; }
  25% { opacity: 0.35; }
  100% { opacity: 0; }
}

/* Character 3D Image Pop Intro (Punch-In at 1150ms) */
.animate-char-intro {
  animation: charPunchIn 350ms cubic-bezier(0.2, 0.9, 0.3, 1.2) 1150ms forwards;
  opacity: 0;
  will-change: transform, opacity;
}

@keyframes charPunchIn {
  0% {
    opacity: 0;
    transform: scale(1.6) translateZ(18px);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateZ(18px);
  }
}

/* VS Logo Animations (Overshoot scale 3x -> 1x at 200ms with end shake) */
.animate-vs-intro {
  animation: vsIntro 450ms cubic-bezier(0.17, 0.9, 0.4, 1.4) 200ms forwards;
  will-change: transform, opacity;
  opacity: 0;
}

.animate-vs-float {
  animation: vsFloat 3.8s ease-in-out infinite 2200ms;
  will-change: transform;
}

@keyframes vsIntro {
  0% { 
    opacity: 0; 
    transform: translate(-50%, -5vh) scale(3) skewX(-15deg); 
  }
  70% { 
    opacity: 1; 
    transform: translate(-50%, 0) scale(1) skewX(0); 
  }
  80% { transform: translate(-50%, 0) scale(1) translate(-2px, 1px); }
  90% { transform: translate(-50%, 0) scale(1) translate(2px, -1px); }
  95% { transform: translate(-50%, 0) scale(1) translate(-1px, -1px); }
  100% { 
    opacity: 1; 
    transform: translate(-50%, 0) scale(1) translate(0, 0); 
  }
}

@keyframes vsFloat {
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(4px) scale(1.025);
  }
}

/* Challenger Title Animations (Slide up at 550ms) */
.animate-title-intro {
  animation: titleIntro 500ms cubic-bezier(0.2, 0.8, 0.3, 1) 550ms forwards;
  will-change: transform, opacity;
  opacity: 0;
}

.animate-title-float {
  animation: titleFloat 4s ease-in-out infinite 2200ms;
  will-change: transform;
}

@keyframes titleIntro {
  0% {
    opacity: 0;
    transform: translate(-50%, 12vh) scale(0.85);
  }
  100% {
    opacity: 1;
    transform: translate(-50%, 0) scale(1);
  }
}

@keyframes titleFloat {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}

/* Character Name (charName) Card Animation (Slide down from circle at 850ms) */
.animate-name-intro {
  animation: nameIntro 500ms cubic-bezier(0.2, 0.8, 0.3, 1) 850ms forwards;
  will-change: transform, opacity;
  opacity: 0;
}

.animate-name-float {
  animation: nameFloat 3.5s ease-in-out infinite 2200ms;
  will-change: transform;
}

@keyframes nameIntro {
  0% {
    opacity: 0;
    transform: translateY(-8vh) scale(0.7);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes nameFloat {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
}

/* Introduce Button Intro Animation (Slide up at 1700ms) */
.animate-btn-intro {
  animation: btnIntro 350ms cubic-bezier(0.2, 0.8, 0.3, 1) 1700ms forwards;
  will-change: transform, opacity;
  opacity: 0;
}

.animate-btn-float {
  animation: buttonFloating 3.6s ease-in-out infinite 2200ms;
  will-change: transform;
}

@keyframes btnIntro {
  0% {
    opacity: 0;
    transform: translateY(40px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* CTA Main Button Intro Animation (Slide up at 1850ms) */
.animate-cta-intro {
  animation: ctaIntro 350ms cubic-bezier(0.2, 0.8, 0.3, 1) 1850ms forwards;
  will-change: transform, opacity;
  opacity: 0;
}

@keyframes ctaIntro {
  0% {
    opacity: 0;
    transform: translateY(50px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* CTA Arrow Nudge Idle Animation (Nudges X right-left continuously) */
::v-deep(.animate-arrow-nudge svg) {
  animation: arrowNudge 1.2s ease-in-out infinite 2200ms;
}

@keyframes arrowNudge {
  0%, 100% {
    transform: rotate(180deg) translateX(0);
  }
  50% {
    transform: rotate(180deg) translateX(-6px);
  }
}

/* Circle Gacha Reveal Vortex Animation (Iris Wipe starting at 850ms) */
.holo-spin-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  transform-style: preserve-3d;
  opacity: 0;
  will-change: transform, opacity;
}

.animate-intro-spin {
  animation: cardIrisWipe 500ms cubic-bezier(0.2, 0.8, 0.3, 1) 850ms forwards;
  opacity: 0;
}

@keyframes cardIrisWipe {
  0% {
    opacity: 0;
    clip-path: circle(0% at 50% 50%);
  }
  100% {
    opacity: 1;
    clip-path: circle(150% at 50% 50%);
  }
}

/* Ink Swirl Rotate Animation (Starts at 850ms) */
.animate-swirl-rotate {
  animation: swirlSpin 6s linear infinite 850ms;
  will-change: transform;
}

@keyframes swirlSpin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Stars Vortex Trail Animation (Fade-in over 400ms on load) */
.animate-stars-spin {
  animation: starsFadeIn 400ms ease-out forwards;
  will-change: opacity;
}

@keyframes starsFadeIn {
  0% { opacity: 0; }
  100% { opacity: 1; }
}

/* One-shot Particle Radial Burst */
.burst-particle {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0px;
  height: 0px;
  opacity: 0;
  transform: translate(-50%, -50%) scale(1);
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: burst-out 700ms cubic-bezier(0.15, 0.6, 0.3, 1) forwards;
  pointer-events: none;
  user-select: none;
}

@keyframes burst-out {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) translate(0, 0) scale(1) rotate(0deg);
  }
  15% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) translate(var(--dx), var(--dy)) scale(0.3) rotate(180deg);
  }
}

/* --- TAP TO SKIP OVERRIDES --- */
.animation-skipped .animate-vs-intro,
.animation-skipped .animate-title-intro,
.animation-skipped .animate-name-intro,
.animation-skipped .animate-btn-intro,
.animation-skipped .animate-char-intro,
.animation-skipped .animate-intro-spin,
.animation-skipped .animate-stars-spin,
.animation-skipped .animate-cta-intro {
  animation-delay: 0s !important;
  animation-duration: 0s !important;
  opacity: 1 !important;
  transform: none !important;
  clip-path: none !important;
}
.animation-skipped .animate-vs-float { animation-delay: 0s !important; }
.animation-skipped .animate-title-float { animation-delay: 0s !important; }
.animation-skipped .animate-name-float { animation-delay: 0s !important; }
.animation-skipped .animate-btn-float { animation-delay: 0s !important; }
.animation-skipped ::v-deep(.animate-arrow-nudge svg) { animation-delay: 0s !important; }

/* --- PREFERS REDUCED MOTION --- */
@media (prefers-reduced-motion: reduce) {
  .animate-vs-intro,
  .animate-title-intro,
  .animate-name-intro,
  .animate-btn-intro,
  .animate-char-intro,
  .animate-intro-spin,
  .animate-stars-spin,
  .animate-cta-intro,
  .burst-particle {
    animation-delay: 0s !important;
    animation-duration: 200ms !important;
    transform: none !important;
    clip-path: none !important;
  }
  .animate-vs-float,
  .animate-title-float,
  .animate-name-float,
  .animate-btn-float,
  ::v-deep(.animate-arrow-nudge svg) {
    animation: none !important;
  }
}

/* Block browser menus on image long-press/hold */
img {
  pointer-events: none !important;
  user-select: none !important;
  -webkit-user-drag: none !important;
  -webkit-touch-callout: none !important;
}

/* Vortex/Fling effect for ambient stars container */
.fizzy-container-vortex {
  transform: translateZ(-35px) scale(1) rotate(0deg);
  transform-style: preserve-3d;
}

/* --- DYNAMIC RARITY TIER EFFECTS (TIER 1 - 5) --- */

/* TIER 1: Common - Bronze/Earthy */
.effect-tier-1 {
  .holo-card {
    box-shadow: 0 0 15px rgba(205, 127, 50, 0.4), inset 0 0 10px rgba(205, 127, 50, 0.2);
  }
  .holo-sheen {
    background: linear-gradient(
      115deg,
      rgba(205, 127, 50, 0) 10%,
      rgba(255, 255, 255, 0.15) 30%,
      rgba(205, 127, 50, 0.2) 50%,
      rgba(255, 255, 255, 0.15) 70%,
      rgba(205, 127, 50, 0) 90%
    );
  }
  .ink-swirl-glow {
    filter: grayscale(100%) brightness(0.6) sepia(50%) !important;
    opacity: 0.25 !important;
  }
}

/* TIER 2: Rare - Cyan Wind/Ice */
.effect-tier-2 {
  .holo-card {
    box-shadow: 0 0 25px rgba(0, 226, 235, 0.5), inset 0 0 15px rgba(0, 226, 235, 0.25);
    border: 1px solid rgba(0, 226, 235, 0.3);
  }
  .holo-sheen {
    background: linear-gradient(
      115deg,
      rgba(0, 226, 235, 0) 15%,
      rgba(0, 226, 235, 0.2) 35%,
      rgba(165, 242, 243, 0.3) 50%,
      rgba(0, 226, 235, 0.2) 65%,
      rgba(0, 226, 235, 0) 85%
    );
  }
  .ink-swirl-glow {
    filter: hue-rotate(180deg) saturate(1.5) !important;
    opacity: 0.55 !important;
  }
}

/* TIER 3: Epic - Crimson Fire */
.effect-tier-3 {
  .holo-card {
    box-shadow: 0 0 35px rgba(255, 69, 0, 0.65), inset 0 0 20px rgba(255, 0, 127, 0.35);
    border: 1px solid rgba(255, 69, 0, 0.4);
    animation: pulse-glow-epic 2.5s infinite ease-in-out;
  }
  .holo-sheen {
    background: linear-gradient(
      115deg,
      rgba(255, 69, 0, 0) 10%,
      rgba(255, 69, 0, 0.3) 35%,
      rgba(255, 0, 127, 0.35) 50%,
      rgba(255, 69, 0, 0.3) 65%,
      rgba(255, 69, 0, 0) 90%
    );
  }
  .ink-swirl-glow {
    filter: hue-rotate(330deg) saturate(2) !important;
    opacity: 0.7 !important;
  }
}

/* TIER 4: Legendary - Gold Star */
.effect-tier-4 {
  .holo-card {
    box-shadow: 0 0 45px rgba(255, 215, 0, 0.8), inset 0 0 25px rgba(255, 215, 0, 0.4);
    border: 1px solid rgba(255, 215, 0, 0.5);
    animation: pulse-glow-legendary 3s infinite ease-in-out;
  }
  .holo-sheen {
    background: linear-gradient(
      115deg,
      rgba(255, 215, 0, 0) 10%,
      rgba(255, 255, 255, 0.3) 30%,
      rgba(255, 215, 0, 0.45) 50%,
      rgba(255, 255, 255, 0.3) 70%,
      rgba(255, 215, 0, 0) 90%
    );
  }
  .ink-swirl-glow {
    filter: sepia(100%) saturate(3.5) hue-rotate(10deg) !important;
    opacity: 0.85 !important;
  }
}

/* TIER 5: Mythic - Celestial Nebula */
.effect-tier-5 {
  .holo-card {
    box-shadow: 0 0 60px rgba(178, 53, 216, 0.85), inset 0 0 30px rgba(255, 0, 127, 0.5);
    border: 1.5px solid rgba(178, 53, 216, 0.6);
    animation: pulse-glow-mythic 1.8s infinite ease-in-out, chromatic-glitch-border 4s infinite;
  }
  .holo-sheen {
    background: linear-gradient(
      115deg,
      rgba(178, 53, 216, 0) 10%,
      rgba(0, 255, 255, 0.35) 30%,
      rgba(255, 0, 127, 0.4) 50%,
      rgba(178, 53, 216, 0.35) 70%,
      rgba(0, 255, 255, 0) 90%
    );
  }
  .ink-swirl-glow {
    filter: hue-rotate(275deg) saturate(2.8) contrast(1.25) !important;
    opacity: 0.95 !important;
  }
}

/* Animation Keyframes */
@keyframes pulse-glow-epic {
  0%, 100% {
    box-shadow: 0 0 35px rgba(255, 69, 0, 0.65), inset 0 0 20px rgba(255, 0, 127, 0.35);
  }
  50% {
    box-shadow: 0 0 50px rgba(255, 69, 0, 0.85), inset 0 0 25px rgba(255, 0, 127, 0.5);
  }
}

@keyframes pulse-glow-legendary {
  0%, 100% {
    box-shadow: 0 0 45px rgba(255, 215, 0, 0.8), inset 0 0 25px rgba(255, 215, 0, 0.4);
  }
  50% {
    box-shadow: 0 0 65px rgba(255, 215, 0, 0.95), inset 0 0 35px rgba(255, 215, 0, 0.6);
  }
}

@keyframes pulse-glow-mythic {
  0%, 100% {
    box-shadow: 0 0 55px rgba(178, 53, 216, 0.8), inset 0 0 25px rgba(255, 0, 127, 0.45);
    transform: rotateX(var(--rotateX)) rotateY(var(--rotateY)) scale(1);
  }
  50% {
    box-shadow: 0 0 80px rgba(255, 0, 127, 0.95), inset 0 0 35px rgba(178, 53, 216, 0.6);
    transform: rotateX(var(--rotateX)) rotateY(var(--rotateY)) scale(1.02);
  }
}

@keyframes chromatic-glitch-border {
  0%, 100% {
    border-color: rgba(178, 53, 216, 0.6);
  }
  33% {
    border-color: rgba(255, 0, 127, 0.7);
  }
  66% {
    border-color: rgba(0, 255, 255, 0.7);
  }
}

/* --- DYNAMIC ANIMATION TIMINGS & OVERRIDES BY TIER --- */

/* TIER 1: Common (Instant/Rapid Reveal) */
.effect-tier-1 {
  .animate-vs-intro {
    animation-delay: 150ms !important;
    animation-duration: 200ms !important;
  }
  .animate-title-intro {
    animation-delay: 200ms !important;
    animation-duration: 250ms !important;
  }
  .animate-intro-spin {
    animation-delay: 200ms !important;
    animation-duration: 300ms !important;
  }
  .animate-char-intro {
    animation-delay: 300ms !important;
    animation-duration: 200ms !important;
  }
  .animate-name-intro {
    animation-delay: 350ms !important;
    animation-duration: 200ms !important;
  }
  .animate-btn-intro {
    animation-delay: 500ms !important;
    animation-duration: 200ms !important;
  }
  .animate-cta-intro {
    animation-delay: 600ms !important;
    animation-duration: 200ms !important;
  }
  .animate-flash-impact {
    animation-duration: 200ms !important;
  }
}

/* TIER 2: Rare (Quick Reveal) */
.effect-tier-2 {
  .animate-vs-intro {
    animation-delay: 200ms !important;
    animation-duration: 300ms !important;
  }
  .animate-title-intro {
    animation-delay: 400ms !important;
    animation-duration: 300ms !important;
  }
  .animate-intro-spin {
    animation-delay: 350ms !important;
    animation-duration: 350ms !important;
  }
  .animate-char-intro {
    animation-delay: 550ms !important;
    animation-duration: 250ms !important;
  }
  .animate-name-intro {
    animation-delay: 650ms !important;
    animation-duration: 250ms !important;
  }
  .animate-btn-intro {
    animation-delay: 850ms !important;
    animation-duration: 250ms !important;
  }
  .animate-cta-intro {
    animation-delay: 950ms !important;
    animation-duration: 250ms !important;
  }
}

/* TIER 3: Epic (Standard delays, no overrides needed) */

/* TIER 4: Legendary (Majestic & Dramatic Build-up) */
.effect-tier-4 {
  .animate-vs-intro {
    animation-delay: 300ms !important;
    animation-duration: 500ms !important;
  }
  .animate-title-intro {
    animation-delay: 700ms !important;
    animation-duration: 600ms !important;
  }
  .animate-intro-spin {
    animation-delay: 950ms !important;
    animation-duration: 600ms !important;
  }
  .animate-char-intro {
    animation-delay: 1300ms !important;
    animation-duration: 450ms !important;
  }
  .animate-name-intro {
    animation-delay: 1000ms !important;
    animation-duration: 500ms !important;
  }
  .animate-btn-intro {
    animation-delay: 2000ms !important;
    animation-duration: 400ms !important;
  }
  .animate-cta-intro {
    animation-delay: 2200ms !important;
    animation-duration: 400ms !important;
  }
}

/* TIER 5: Mythic (Cinematic Cosmic Vortex Reveal) */
.effect-tier-5 {
  .animate-vs-intro {
    animation-delay: 400ms !important;
    animation-duration: 650ms !important;
    animation-timing-function: cubic-bezier(0.25, 1, 0.5, 1) !important;
  }
  .animate-title-intro {
    animation-delay: 850ms !important;
    animation-duration: 750ms !important;
  }
  .animate-intro-spin {
    animation-delay: 1200ms !important;
    animation-duration: 900ms !important;
  }
  .animate-char-intro {
    animation-delay: 1800ms !important;
    animation-duration: 650ms !important;
  }
  .animate-name-intro {
    animation-delay: 1400ms !important;
    animation-duration: 650ms !important;
  }
  .animate-btn-intro {
    animation-delay: 2500ms !important;
    animation-duration: 500ms !important;
  }
  .animate-cta-intro {
    animation-delay: 2700ms !important;
    animation-duration: 500ms !important;
  }
  /* Subtle cosmic screen shake during mythic reveal */
  .holo-spin-wrapper {
    animation: cardIrisWipe 900ms cubic-bezier(0.2, 0.8, 0.3, 1) 1200ms forwards, mythic-shake 0.5s ease-in-out 1800ms;
  }
}

@keyframes mythic-shake {
  0%, 100% { transform: scale(1) rotate(0deg); }
  20% { transform: scale(1.05) translate(-4px, 2px) rotate(-1deg); }
  40% { transform: scale(1.05) translate(4px, -2px) rotate(1deg); }
  60% { transform: scale(1.03) translate(-2px, -2px) rotate(-0.5deg); }
  80% { transform: scale(1.01) translate(2px, 2px) rotate(0.5deg); }
}

/* --- TIER 5 MYTHIC SPECIAL EFFECTS --- */
.effect-tier-5 .animate-flash-impact {
  background: radial-gradient(circle, rgba(178, 53, 216, 0.8) 0%, rgba(255, 0, 127, 0.4) 100%) !important;
  animation: flashImpact 700ms ease-out 100ms forwards !important;
}

.mythic-light-rays {
  display: none;
  background: repeating-conic-gradient(
    from 0deg,
    rgba(178, 53, 216, 0.12) 0deg 15deg,
    transparent 15deg 30deg
  );
  border-radius: 50%;
  opacity: 0.85;
  mix-blend-mode: color-dodge;
  position: absolute;
  width: 250vw;
  height: 250vh;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) translate3d(0, 0, -10px);
  will-change: transform;
  backface-visibility: hidden;
  animation: mythic-rays-spin 20s linear infinite;
}

.effect-tier-5 .mythic-light-rays {
  display: block;
}

@keyframes mythic-rays-spin {
  0% { transform: translate(-50%, -50%) rotate(0deg) translate3d(0, 0, -10px); }
  100% { transform: translate(-50%, -50%) rotate(360deg) translate3d(0, 0, -10px); }
}

.effect-tier-5 .animate-name-intro.effect-enabled {
  background: rgba(10, 5, 20, 0.85) !important;
  border: 1px solid rgba(178, 53, 216, 0.5) !important;
  box-shadow: 0 0 20px rgba(178, 53, 216, 0.6) !important;
  backdrop-filter: blur(8px);
}

.effect-tier-5 .animate-name-intro.effect-enabled p {
  color: #ffffff !important;
  text-shadow: 2px 0 0 rgba(255, 0, 127, 0.6), -2px 0 0 rgba(0, 255, 255, 0.6) !important;
  font-weight: bold;
  letter-spacing: 1px;
}
</style>

