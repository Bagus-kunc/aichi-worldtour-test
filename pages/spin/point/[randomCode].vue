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
  >
    <SparkleStart v-if="!worldTour" className="top-3 z-30" />

    <img
      v-if="worldTour"
      src="/assets/images/ko.png"
      alt="KO"
      class="absolute top-[5%] left-1/2 transform -translate-x-1/2 w-[55vw] max-w-[270px] h-auto object-contain z-20"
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
      <div v-if="worldTour" class="relative top-1/2 -translate-y-[50%] bg-[url('~/assets/images/circle.png')] bg-no-repeat bg-center bg-contain w-[75vw] h-[75vw] max-w-[350px] max-h-[350px] flex items-center justify-center">
        <img v-if="pointImageUrl" :src="pointImageUrl" alt="character" class="w-[70%] h-[70%] object-contain" />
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
    <div class="w-full absolute bottom-0 z-[1100]">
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
  </div>
</template>

<script setup>
import { storeToRefs } from 'pinia'
import useGachaStore from '~/composables/useGachaStore'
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

const handleKeydown = (event) => {
  if (hasModal.value) return
  if (event.key === 'Enter') {
    handleButton()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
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
</style>
