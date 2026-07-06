<template>
  <div
    v-if="settings?.flow?.screens?.spin_gacha_1_screen?.show_point_screen"
    class="relative flex flex-col items-center justify-center !bg-no-repeat !bg-cover !bg-center grow"
    :style="{
      background:
        gacha?.spin_gacha_1_screen?.after_gacha_1_screen?.background?.type === 'image'
          ? `url(${gacha?.spin_gacha_1_screen?.after_gacha_1_screen?.background?.value})`
          : gacha?.spin_gacha_1_screen?.after_gacha_1_screen?.background?.value,
    }"
    @touchmove="(e) => e.preventDefault()"
    @click="handleScreenTap"
  >
    <SparkleStart v-if="!worldTour" className="top-3 z-30" />

    <!-- KO Logo Wrapper -->
    <div v-if="worldTour" class="ko-logo-wrap" :class="isImageLoaded ? 'animate-vs-intro' : ''">
      <img
        src="/assets/images/ko.png"
        alt="KO"
        class="w-[55vw] max-w-[270px] h-auto object-contain animate-vs-float"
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
      <!-- 3D Holographic Card Scene if effect is true -->
      <div
        v-if="worldTour && effect"
        ref="holoCardRef"
        class="holo-scene relative top-1/2 -translate-y-[50%] w-[75vw] h-[75vw] max-w-[350px] max-h-[350px] z-20"
        @mousemove="onCardMove"
        @mouseenter="onCardEnter"
        @mouseleave="onCardReset"
        @touchmove.stop.passive="onCardTouchMove"
        @touchend.stop="onCardReset"
      >
        <!-- Spin Wrapper -->
        <div class="holo-spin-wrapper" :class="isImageLoaded ? 'animate-intro-spin' : ''">
          <!-- Ink swirl -->
          <div 
            class="absolute inset-0 bg-[url('~/assets/images/circle-blur.png')] bg-no-repeat bg-center bg-contain opacity-55 animate-swirl-rotate pointer-events-none z-[1]"
            style="transform: translateZ(-15px);"
          ></div>

          <div class="holo-card bg-[url('~/assets/images/circle.png')] bg-no-repeat bg-center bg-contain w-full h-full flex items-center justify-center relative z-[2]">
            <!-- Holographic Sheen Reflection -->
            <div class="pointer-events-none holo-sheen"></div>

            <!-- 3D stacked character: 3 layers inside preserve-3d space -->
            <div v-if="pointImageUrl" class="char-3d-wrap" :class="isImageLoaded ? 'animate-char-intro' : ''">
              <!-- Shadow layer -->
              <img :src="pointImageUrl" alt="" class="char-layer char-shadow" aria-hidden="true" />
              <!-- Mid layer -->
              <img :src="pointImageUrl" alt="" class="char-layer char-mid" aria-hidden="true" />
              <!-- Front layer -->
              <img :src="pointImageUrl" alt="character" class="char-layer char-front" @load="handleImageLoad" />
            </div>

            <!-- Holographic Glare overlay -->
            <div class="pointer-events-none holo-glare"></div>

            <!-- Fizzy spots: continuous ambient stars -->
            <div 
              ref="fizzyContainer" 
              class="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-[-1] fizzy-container-vortex" 
              :class="isImageLoaded ? 'animate-stars-spin' : ''"
            ></div>

            <!-- Interactive Overlay to capture hold events reliably, bypassing WebKit 3D pointer issues -->
            <div 
              class="absolute inset-0 z-30 cursor-pointer pointer-events-auto bg-transparent rounded-full"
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

      <!-- Static circle if effect is false -->
      <div v-else-if="worldTour" class="relative top-1/2 -translate-y-[50%] bg-[url('~/assets/images/circle.png')] bg-no-repeat bg-center bg-contain w-[75vw] h-[75vw] max-w-[350px] max-h-[350px] flex items-center justify-center">
        <img v-if="pointImageUrl" :src="pointImageUrl" alt="character" class="w-[70%] h-[70%] object-contain" @load="handleImageLoad" />
      </div>

      <CircleSpinPoint
        v-if="!worldTour"
        class="relative top-1/2 -translate-y-[60%]"
        :imageSrc="pointImageUrl"
        :categorySrc="categoryImageUrl"
        width="100%"
        height="800"
        :showPointOnly="showPointOnly"
      />
      <div
        v-if="settings?.flow?.screens?.spin_gacha_1_screen?.show_point_title && pointName"
        class="absolute text-exd-gray-scorpion bg-white flex justify-center bottom-[20%] px-4 py-3 h-auto rounded-lg max-w-[50vw]"
      >
        <p class="text-[3.3vw] sm:text-[17px] break-words text-center">
          {{ pointName }}
        </p>
      </div>
    </div>
    <!-- <div class="absolute-10 top-1/2 translate-y-[80%]"></div> -->
    <!-- Main action button at bottom -->
    <div 
      v-if="worldTour"
      class="btn-wrap" 
      :class="isImageLoaded ? 'animate-cta-intro' : ''"
      @click.stop
    >
      <SolidButton
        :label="gacha?.spin_gacha_1_screen?.after_gacha_1_screen?.button_text"
        :on-click="() => handleButton()"
        has-bottom
        :disabled="disabledButton"
        :bgColor="
          gacha?.spin_gacha_1_screen?.after_gacha_1_screen?.button_and_text_color
            ?.background
        "
        :textColor="
          gacha?.spin_gacha_1_screen?.after_gacha_1_screen?.button_and_text_color?.color
        "
      />
    </div>

    <div v-if="!worldTour" class="w-full absolute bottom-0 z-[1100]">
      <SolidButton
        :label="gacha?.spin_gacha_1_screen?.after_gacha_1_screen?.button_text"
        :on-click="() => handleButton()"
        has-bottom
        :disabled="disabledButton"
        :bgColor="
          gacha?.spin_gacha_1_screen?.after_gacha_1_screen?.button_and_text_color
            ?.background
        "
        :textColor="
          gacha?.spin_gacha_1_screen?.after_gacha_1_screen?.button_and_text_color?.color
        "
      />
    </div>

    <ModalAfterSpin
      v-model:visible="hasModal"
      :is-redirect="isRedirect"
      :popup-button="popupButton"
      :popup-link="popupLink"
      :popup-description="popupDescription"
      :popup-image="popupImage"
      :point-category-is-fail="pointCategoryIsFail"
      @closeModalLogin="handleCloseModalLogin"
    />
    <ModalLogin v-model="modalLogin" />

    <!-- Particle container for grand reveal explosions -->
    <!-- <div 
      v-if="worldTour && effect" 
      ref="burstContainer" 
      class="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-[100]"
    ></div> -->
  </div>
</template>

<script setup>
import { storeToRefs } from 'pinia'
import useGachaStore from '~/composables/useGachaStore'
import { gsap } from 'gsap'
import moment from 'moment'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const route = useRoute()

const apiPoint = ref(null)
const USER = useCookie('USER')
const TOKEN = useCookie('TOKEN')
const playVideo = ref(false)
const { encryptData, decryptData } = useEncryption()

const gachaStore = useGachaStore()
const {
  pointImageUrl,
  categoryImageUrl,
  pointName,
  worldTour,
  hideCharacter,
  hideStoreDetail,
  isRedirect,
  popupLink,
  popupDescription,
  popupImage,
  pointCategoryIsFail,
  popupButton,
} = storeToRefs(gachaStore)

const giftType = ref(null)
const spinInterval = useState('spin_interval')

const disabledButton = ref(false)
const hasModal = ref(false)
const handleShowDialog = () => (hasModal.value = true)
const handleCloseDialog = () => (hasModal.value = false)

const modalLogin = ref(false)
const showPointOnly = ref(false)

const settings = useState('settings')
const gachaType = computed(() => {
  return route.path.startsWith('/spin/prize/') ? 'external' : 'internal'
})
const gachaSettings = computed(() =>
  gachaType.value === 'external' ? settings.value?.external_gacha : settings.value?.gacha
)
const gacha = computed(() => gachaSettings.value)
const isInstagram = ref(false)

const { t } = useI18n()

const handleCloseModalLogin = () => (modalLogin.value = false)

definePageMeta({
  middleware: 'valid-password',
  layout: 'gacha-machine',
})

const reportMultipleSpin = async ({ gift_id, character_id, location_id }) => {
  try {
    const response = await useFetchApi('POST', 'gacha/report', {
      body: { gift_id, character_id, location_id },
    })
  } catch (error) {
    console.log('Error report multiple spin', error)
  }
}

const handleButton = async () => {
  requestOrientationPermission()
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

// === Holographic card with spring physics & elastic swing ===
const effect = computed(() => {
  return true
})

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

const onCardMove = (e) => {
  const el = holoCardRef.value
  if (!el) return

  const rect = el.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  const px = x / rect.width
  const py = y / rect.height

  targetY = (px - 0.5) * 30
  targetX = -(py - 0.5) * 24
}

const onCardEnter = () => {
  isHovered.value = true
}

const onCardReset = () => {
  isHovered.value = false
  targetX = 0
  targetY = 0
}

const onCardTouchMove = (e) => {
  const el = holoCardRef.value
  if (!el || !e.touches[0]) return

  const rect = el.getBoundingClientRect()
  const x = e.touches[0].clientX - rect.left
  const y = e.touches[0].clientY - rect.top
  const px = x / rect.width
  const py = y / rect.height

  targetY = (px - 0.5) * 30
  targetX = -(py - 0.5) * 24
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
  const totalStars = 250
  for (let i = 0; i < totalStars; i++) {
    const star = document.createElement('div')
    star.textContent = '✦'
    const angleDeg = i * (360 / totalStars)
    const angleRad  = angleDeg * (Math.PI / 180)
    
    const startR    = 15 + Math.random() * 35
    const endR      = startR + 180 + Math.random() * 150
    
    const size      = Math.floor(Math.random() * 10) + 12
    const duration  = 2400 + Math.random() * 1000
    const delay     = Math.random() * 800
    const sx = Math.cos(angleRad) * startR
    const sy = Math.sin(angleRad) * startR
    const ex = Math.cos(angleRad) * endR
    const ey = Math.sin(angleRad) * endR
    
    // Randomize color schemes: Gold, Purple, and sparkling White
    let starColor = '#ffffff'
    let textShadow = ''
    const colorRand = Math.random()
    
    if (colorRand < 0.38) {
      // Gold Star
      starColor = '#FFE875'
      const goldHue = 35 + Math.floor(Math.random() * 15)
      textShadow = `0 0 4px #ffffff, 0 0 10px #FFD700, -2px -2px 6px hsla(${goldHue}, 100%, 50%, 0.8), 2px 2px 6px hsla(${(goldHue + 20) % 360}, 100%, 65%, 0.6)`
    } else if (colorRand < 0.76) {
      // Purple Star
      starColor = '#F3D2FF'
      const purpleHue = 270 + Math.floor(Math.random() * 30)
      textShadow = `0 0 4px #ffffff, 0 0 10px #E0B0FF, -2px -2px 6px hsla(${purpleHue}, 100%, 65%, 0.8), 2px 2px 6px hsla(${(purpleHue + 40) % 360}, 100%, 60%, 0.6)`
    } else {
      // Shiny White Star
      starColor = '#FFFFFF'
      const cyanHue = 180 + Math.floor(Math.random() * 40)
      textShadow = `0 0 4px #ffffff, 0 0 10px #ffffff, -2px -2px 6px hsla(${cyanHue}, 100%, 75%, 0.7), 2px 2px 6px hsla(${(cyanHue + 100) % 360}, 100%, 70%, 0.5)`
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

const isImageLoaded = ref(false)
const isAnimationSkipped = ref(false)
const isAnimationFinished = ref(false)
const burstContainer = ref(null)

let burstTimeoutId = null
let finishTimeoutId = null

const triggerParticleBurst = () => {
  if (!burstContainer.value) return
  burstContainer.value.innerHTML = ''
  
  const count = 16
  const fragment = document.createDocumentFragment()
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div')
    el.className = 'burst-particle'
    el.textContent = '✦'
    
    const angle = (i * (360 / count) + (Math.random() * 15 - 7.5)) * (Math.PI / 180)
    const distance = 90 + Math.random() * 60
    const dx = Math.cos(angle) * distance
    const dy = Math.sin(angle) * distance
    
    el.style.setProperty('--dx', `${dx}px`)
    el.style.setProperty('--dy', `${dy}px`)
    
    fragment.appendChild(el)
  }
  burstContainer.value.appendChild(fragment)
}

const handleImageLoad = () => {
  if (!effect.value) {
    isImageLoaded.value = true
    isAnimationFinished.value = true
    return
  }
  if (isImageLoaded.value) return
  isImageLoaded.value = true
  
  nextTick(() => {
    initFizzySpots()
    
    burstTimeoutId = setTimeout(() => {
      triggerParticleBurst()
    }, 1350)
    
    finishTimeoutId = setTimeout(() => {
      isAnimationFinished.value = true
    }, 2200)
  })
}

const handleScreenTap = () => {
  if (!effect.value) return
  requestOrientationPermission()
  if (!isImageLoaded.value || isAnimationFinished.value) return
  
  if (burstTimeoutId) clearTimeout(burstTimeoutId)
  if (finishTimeoutId) clearTimeout(finishTimeoutId)
  
  isAnimationSkipped.value = true
  isAnimationFinished.value = true
  
  triggerParticleBurst()
}

const handleKeydown = (event) => {
  if (hasModal.value) return
  if (event.key === 'Enter') {
    handleButton()
  }
}

const createShootingStar = (e) => {
  if (!import.meta.client) return
  const clickX = e.clientX
  const clickY = e.clientY

  const colors = [
    { main: '#FFE875', glow: '#FFB400' }, // Gold
    { main: '#E391FF', glow: '#BA00FF' }, // Purple
    { main: '#ffffff', glow: '#DCF0FF' }  // White
  ]
  const selected = colors[Math.floor(Math.random() * colors.length)]

  const star = document.createElement('div')
  star.className = 'shooting-star-fx'
  star.style.setProperty('--star-color', selected.main)
  star.style.setProperty('--star-glow', selected.glow)
  document.body.appendChild(star)

  const startX = clickX + 150 + window.scrollX
  const startY = clickY - 100 + window.scrollY
  const endX = clickX - 150 + window.scrollX
  const endY = clickY + 100 + window.scrollY

  gsap.set(star, {
    x: startX,
    y: startY,
    rotation: 146.3,
    opacity: 0,
    scaleX: 0.1,
  })

  gsap.to(star, {
    x: endX,
    y: endY,
    opacity: 1,
    scaleX: 1,
    duration: 0.5,
    ease: 'power2.out',
  })

  gsap.to(star, {
    opacity: 0,
    scaleX: 0.1,
    delay: 0.35,
    duration: 0.25,
    ease: 'power2.in',
    onComplete: () => {
      star.remove()
    }
  })
}

const handleGlobalClick = (e) => {
  createShootingStar(e)
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  if (effect.value) {
    window.addEventListener('deviceorientation', handleDeviceOrientation)
  }
  window.addEventListener('click', handleGlobalClick)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  if (effect.value) {
    window.removeEventListener('deviceorientation', handleDeviceOrientation)
  }
  window.removeEventListener('click', handleGlobalClick)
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
  const screens = settings.value?.flow?.screens || {}

  const showPointScreen = screens.spin_gacha_1_screen?.show_point_screen
  const showCharScreen = screens.spin_gacha_2_screen?.show_character_screen
  const showTapScreen = screens.show_user_tap_screen

  if (!showPointScreen && !showCharScreen) {
    if (showTapScreen) {
      navigateTo('/')
      return
    } else {
      navigateTo('/not-found')
      return
    }
  }

  await gachaStore.loadGachaData(route.params.randomCode || route.params.slug, gachaType.value === 'external', route.query)

  await nextTick()

  if (effect.value) {
    loopRafId = requestAnimationFrame(updateCardPhysics)
  }

  // Safety fallback timeout to trigger intro finishes if @load fails (e.g. cached images)
  setTimeout(() => {
    if (!isImageLoaded.value) {
      handleImageLoad()
    }
  }, 1200)

  disabledButton.value = !(showTapScreen || showCharScreen)
})

onMounted(() => {
  if (import.meta.client) {
    isInstagram.value = /Instagram/i.test(navigator.userAgent || '')
  }
})
</script>

<style scoped>
@keyframes sparkle {
  0%,
  100% {
    opacity: 0;
  }

  50% {
    opacity: 1;
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.animate-sparkling {
  opacity: 0.4;
  transform-box: fill-box;
  transform-origin: center center;
  animation: sparkle 1s infinite cubic-bezier(0.4, 0, 0.2, 1);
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

/* Holographic Glare (Purple Reflection Ray) */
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


/* Animating wrappers initial hidden states */
.ko-logo-wrap {
  position: absolute;
  top: 5%;
  left: 50%;
  z-index: 20;
  opacity: 0;
}

.btn-wrap {
  position: absolute;
  bottom: 0;
  z-index: 30;
  width: 100%;
  opacity: 0;
}


/* 3D Stacked Character */
.char-3d-wrap {
  position: relative;
  width: 70%;
  height: 70%;
  transform-style: preserve-3d;
  z-index: 10;
  opacity: 0; /* Initial state before animation */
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

/* VS/KO Logo Animations (Overshoot scale 3x -> 1x at 200ms with end shake) */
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
::v-deep(.animate-cta-intro svg) {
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
.animation-skipped ::v-deep(.animate-cta-intro svg) { animation-delay: 0s !important; }

/* --- PREFERS REDUCED MOTION --- */
@media (prefers-reduced-motion: reduce) {
  .animate-vs-intro,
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
  ::v-deep(.animate-cta-intro svg) {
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
</style>

<style>
.shooting-star-fx {
  position: absolute;
  left: 0;
  top: 0;
  width: 100px;
  height: 2px;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, var(--star-color) 70%, #ffffff 100%);
  transform-origin: right center;
  pointer-events: none;
  z-index: 9999;
  filter: drop-shadow(0 0 3px var(--star-color)) drop-shadow(0 0 6px var(--star-glow));
  will-change: transform, opacity;
}
.shooting-star-fx::after {
  content: '✦';
  position: absolute;
  right: -6px;
  top: -8px;
  color: #fff;
  font-size: 14px;
  text-shadow: 0 0 4px #fff, 0 0 8px var(--star-color);
}
</style>
