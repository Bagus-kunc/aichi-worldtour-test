import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import moment from 'moment'

const useGachaStore = defineStore('useGachaStore', () => {
  const { t } = useI18n()

  // State Refs
  const worldTour = ref(true)
  const customIntroBgColor = ref('#B235D8')
  const pointImageUrl = ref<string | null>(null)
  const categoryImageUrl = ref<string | null>(null)
  const pointName = ref<string | null>(null)
  const hideCharacter = ref(false)
  const hideStoreDetail = ref(false)
  const isRedirect = ref(false)
  const popupLink = ref('')
  const popupDescription = ref('')
  const popupImage = ref('')
  const pointCategoryIsFail = ref(false)
  const popupButton = ref('')

  const characterImageUrl = ref<string | null>(null)
  const charName = ref<string | null>(null)
  const charDesc = ref<string | null>(null)
  const raritySrc = ref<string | null>(null)
  const charCategory = ref<string | null>(null)
  
  const star1 = ref<number | null>(null)
  const star1Name = ref<string | null>(null)
  const star2 = ref<number | null>(null)
  const star2Name = ref<string | null>(null)
  const star3 = ref<number | null>(null)
  const star3Name = ref<string | null>(null)
  const storeName = ref<string | null>(null)
  const storeDescription = ref<string | null>(null)

  const hideCharacterInfo = ref(true)
  const hideCharacterDetails = ref(true)
  const hideStoreDetails = ref(true)

  const calculateStar = (characterStar: any) => {
    const starMapping: Record<number, number> = {
      1: 0,
      2: 0.5,
      3: 1,
      4: 1.5,
      5: 2,
      6: 2.5,
      7: 3,
      8: 3.5,
      9: 4,
      10: 4.5,
      11: 5,
    }

    return starMapping[Number(characterStar)] ?? 0
  }

  const futureDateFromMinutes = (minutes: number) => {
    const now = new Date()
    const date = new Date(now.getTime() + minutes * 60 * 1000)
    return date.toISOString()
  }

  const populateState = (storage: any) => {
    pointImageUrl.value = storage.point_image
    categoryImageUrl.value = storage.popup_image || ''
    pointName.value = storage.point_name || ''
    hideCharacter.value = storage.hide_character
    hideStoreDetail.value = storage.hide_store_details
    isRedirect.value = storage.is_redirect
    popupLink.value = storage.redirect_link
    popupDescription.value = storage.popup_description
    popupImage.value = storage.popup_image
    pointCategoryIsFail.value = storage.point_category_is_fail

    characterImageUrl.value = storage.character_image
    charName.value = storage.character_name
    raritySrc.value = storage.character_rarity
    charDesc.value = storage.character_description
    charCategory.value = storage.character_category
    star1.value = calculateStar(storage.character_star1)
    star1Name.value = storage.character_star_name1
    star2.value = calculateStar(storage.character_star2)
    star2Name.value = storage.character_star_name2
    star3.value = calculateStar(storage.character_star3)
    star3Name.value = storage.character_star_name3
    storeName.value = storage.store_name
    storeDescription.value = storage.store_description

    hideCharacterInfo.value = storage.hide_character_info
    hideStoreDetails.value = storage.hide_store_details
    hideCharacterDetails.value = storage.hide_character_details

    if (storage.point_category_is_fail) {
      popupButton.value = t('playAgain')
    } else {
      popupButton.value = t('formHere')
    }

    // Preload result assets to avoid blank white screens on transitions
    if (import.meta.client) {
      if (storage.character_image) fetchAndCacheImage(storage.character_image)
      if (storage.point_image) fetchAndCacheImage(storage.point_image)
      if (storage.popup_image) fetchAndCacheImage(storage.popup_image)
      if (storage.character_rarity) fetchAndCacheImage(storage.character_rarity)
    }
  }

  const loadGachaData = async (slugRaw: string, isExternal: boolean, queryParams?: any) => {
    const { encryptData, decryptData } = useEncryption()
    const TOKEN = useCookie('TOKEN')
    const USER = useCookie('USER')
    const settings = useState<any>('settings')
    const spinInterval = useState<any>('spin_interval')

    const slug = String(slugRaw).toUpperCase()
    const slugStorageName = `${slug}_GACHA`
    const slugDataRaw = localStorage.getItem(slugStorageName)
    const slugData = slugDataRaw ? decryptData(slugDataRaw) : null

    const spinType = useState<any>('spin_type').value
    const now = new Date().getTime()

    // 1. Check if localStorage has valid already-spun data
    if (slugData) {
      const spinTypeVal = spinType ? Number(spinType) : 0
      let isValid = false

      if (isExternal) {
        isValid = true
      } else if (spinTypeVal === 1) {
        const spinDate = new Date(slugData.spin_date)
        if (!isNaN(spinDate.getTime())) {
          const expired_date = moment(spinDate)
            .add(1, 'days')
            .startOf('day')
            .valueOf()

          if (now < expired_date) {
            isValid = true
          }
        }
      } else if (spinTypeVal === 3) {
        isValid = true
      } else if ((spinTypeVal === 4 || spinTypeVal === 5) && slugData.spin_date_interval) {
        const intervalDate = new Date(slugData.spin_date_interval)
        if (!isNaN(intervalDate.getTime())) {
          if (intervalDate.getTime() > now) {
            isValid = true
          }
        }
      } else {
        isValid = true
      }

      if (isValid) {
        populateState(slugData)
        localStorage.setItem(slugStorageName, encryptData({ ...slugData }))
        return
      }
    }

    // 2. Fetch new spin data from API
    let storage: any = null

    if (TOKEN.value && USER.value) {
      if (isExternal) {
        const { data: prizeData } = await useFetchApi('POST', 'external-prize/spin', {
          body: { external_gacha_slug: slug, prize_id: queryParams?.prize_id },
        })

        const externalPrize = prizeData?.external_prize
        const spinType = useState('spin_type')

        sessionStorage.setItem('IS_ALREADY_SPIN', prizeData?.is_already_spin)
        sessionStorage.setItem('SPIN_TYPE', spinType.value)
        sessionStorage.setItem(
          'READY_SPIN_AFTER_DATE',
          prizeData?.ready_spin_after_date || ''
        )

        storage = {
          location_id: prizeData?.userPoint?.location?.id ?? null,
          point_id: externalPrize?.id ?? null,
          point_image: externalPrize?.image ?? null,
          point_name: externalPrize?.name ?? null,
          character_id: prizeData?.userCollection?.gacha_character?.id ?? null,
          character_image: prizeData?.userCollection?.gacha_character?.image ?? null,
          character_name: prizeData?.userCollection?.gacha_character?.name ?? null,
          character_category: prizeData?.userCollection?.gacha_character?.category ?? null,
          character_description: prizeData?.userCollection?.gacha_character?.description ?? null,
          character_rarity:
            prizeData?.userCollection?.gacha_character?.rarity_image_during_gacha ?? null,
          character_star1: prizeData?.userCollection?.gacha_character?.star1 ?? null,
          character_star2: prizeData?.userCollection?.gacha_character?.star2 ?? null,
          character_star3: prizeData?.userCollection?.gacha_character?.star3 ?? null,
          character_star_name1: prizeData?.userCollection?.gacha_character?.star_name1 ?? null,
          character_star_name2: prizeData?.userCollection?.gacha_character?.star_name2 ?? null,
          character_star_name3: prizeData?.userCollection?.gacha_character?.star_name3 ?? null,
          store_name: prizeData?.userCollection?.gacha_character?.store_name ?? null,
          store_description: prizeData?.userCollection?.gacha_character?.store_description ?? null,
          is_redirect: !!prizeData?.is_redirect,
          button_name: prizeData?.button_name ?? null,
          popup_image: externalPrize?.category?.image ?? null,
          popup_description: prizeData?.popup_description ?? null,
          redirect_link: prizeData?.redirect_link ?? null,
          point_category_is_fail: !!externalPrize?.category?.point_category_is_fail,
          hide_character:
            !settings.value?.flow?.screens?.spin_gacha_2_screen
              ?.show_character_screen,
          hide_character_info:
            !settings.value?.flow?.screens?.spin_gacha_2_screen
              ?.show_character_details,
          hide_store_details:
            !settings.value?.flow?.screens?.spin_gacha_2_screen
              ?.display_character_introduction?.store_details,
          hide_character_details:
            !settings.value?.flow?.screens?.spin_gacha_2_screen
              ?.display_character_introduction?.character_details,
        }
      } else {
        const storedData = useCookie('VALID_PASSWORD')
        const payload = decryptData(storedData.value || '{}') || {}

        const { data } = await useFetchApi('POST', 'gacha/spin', {
          body: { ...payload },
        })

        const spinType = useState('spin_type')

        sessionStorage.setItem('IS_ALREADY_SPIN', data.is_already_spin)
        sessionStorage.setItem('SPIN_TYPE', spinType.value)
        sessionStorage.setItem(
          'READY_SPIN_AFTER_DATE',
          data?.ready_spin_after_date || ''
        )

        storage = {
          location_id: data.userPoint?.location.id,
          point_id: data.userPoint?.point?.id,
          point_image: data.userPoint?.point?.image,
          point_name: data.userPoint?.point?.name,
          character_id: data.userCollection?.gacha_character.id,
          character_image: data.userCollection?.gacha_character.image,
          character_name: data.userCollection?.gacha_character.name,
          character_category: data.userCollection?.gacha_character.category,
          character_description: data.userCollection?.gacha_character.description,
          character_rarity:
            data.userCollection?.gacha_character.rarity_image_during_gacha,
          character_star1: data.userCollection?.gacha_character.star1,
          character_star2: data.userCollection?.gacha_character.star2,
          character_star3: data.userCollection?.gacha_character.star3,
          character_star_name1: data.userCollection?.gacha_character.star_name1,
          character_star_name2: data.userCollection?.gacha_character.star_name2,
          character_star_name3: data.userCollection?.gacha_character.star_name3,
          store_name: data.userCollection?.gacha_character.store_name,
          store_description:
            data.userCollection?.gacha_character.store_description,
          is_redirect: data.is_redirect,
          button_name: data.button_name,
          popup_image: data.userPoint?.point?.point_category_image,
          popup_description: data.popup_description,
          redirect_link: data.redirect_link,
          hide_character:
            !settings.value?.flow?.screens?.spin_gacha_2_screen
              ?.show_character_screen,
          hide_character_info:
            !settings.value?.flow?.screens?.spin_gacha_2_screen
              ?.show_character_details,
          hide_store_details:
            !settings.value?.flow?.screens?.spin_gacha_2_screen
              ?.display_character_introduction?.store_details,
          hide_character_details:
            !settings.value?.flow?.screens?.spin_gacha_2_screen
              ?.display_character_introduction?.character_details,
        }
      }
    } else {
      if (isExternal) return

      const storedData = useCookie('VALID_PASSWORD')
      const parsedData = decryptData(storedData.value || '{}')

      const { data } = await useFetchApi('GET', 'gacha/spin', {
        params: {
          slug: parsedData.slug,
          password: parsedData.password,
        },
      })

      storage = {
        location_id: data.location?.id ?? null,

        point_id: data.point?.id ?? null,
        point_image: data.point?.image ?? null,
        point_name: data.point?.name ?? null,
        popup_image: data.point?.point_category_image ?? null,
        popup_description: data.point?.point_category_description ?? null,
        redirect_link: data.point?.point_category_link ?? null,
        point_category_is_fail: !!data.point?.point_category_is_fail,

        character_id: data.character?.id ?? null,
        character_image: data.character?.image ?? null,
        character_name: data.character?.name ?? null,
        character_description: data.character?.description ?? null,
        character_category: data.character?.category ?? null,
        character_rarity: data.character?.rarity_image_during_gacha ?? null,
        character_star1: data.character?.star1 ?? null,
        character_star2: data.character?.star2 ?? null,
        character_star3: data.character?.star3 ?? null,
        character_star_name1: data.character?.star_name1 ?? null,
        character_star_name2: data.character?.star_name2 ?? null,
        character_star_name3: data.character?.star_name3 ?? null,
        store_name: data.character?.store_name ?? null,
        store_description: data.character?.store_description ?? null,
        log_id: data.log_id ?? null,

        spin_interval: spinInterval?.value ?? null,
        spin_date_interval: spinInterval?.value
          ? futureDateFromMinutes(spinInterval.value)
          : null,
        is_redirect: true,
        button_name: data.button_name,
        spin_date: new Date().toISOString(),
        hide_character:
          !settings.value?.flow?.screens?.spin_gacha_2_screen
            ?.show_character_screen,
        hide_character_info:
          !settings.value?.flow?.screens?.spin_gacha_2_screen
            ?.show_character_details,
        hide_store_details:
          !settings.value?.flow?.screens?.spin_gacha_2_screen
            ?.display_character_introduction?.store_details,
        hide_character_details:
          !settings.value?.flow?.screens?.spin_gacha_2_screen
            ?.display_character_introduction?.character_details,
      }
    }

    if (storage) {
      localStorage.setItem(slugStorageName, encryptData(storage))
      populateState(storage)
    }
  }

  return {
    pointImageUrl,
    categoryImageUrl,
    pointName,
    worldTour,
    customIntroBgColor,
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

    loadGachaData,
  }
})

export default useGachaStore
