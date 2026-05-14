<script setup>
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Navigation } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'

const props = defineProps({ blok: Object })

const route = useRoute()
const storyblokApi = useStoryblokApi()
const modules = [Navigation]

const normalizeTags = (values = []) =>
  (Array.isArray(values) ? values : [])
    .map((value) => {
      if (typeof value === 'string') return value
      if (value && typeof value === 'object')
        return value.value || value.name || ''
      return ''
    })
    .filter(Boolean)

const selectedTags = computed(() => normalizeTags(props.blok.tags))
const selectedTagSet = computed(() => new Set(selectedTags.value))
const customContentStories = ref([])

const slug = Array.isArray(route.params.slug)
  ? route.params.slug
  : route.params.slug
    ? [route.params.slug]
    : null

let language = 'default'
if (slug) language = (await getLanguage(slug)) || 'default'

const fetchCustomContentStories = async () => {
  if (!selectedTagSet.value.size) {
    customContentStories.value = []
    return
  }

  const stories = []
  let page = 1
  let hasMoreStories = true

  while (hasMoreStories) {
    const { data } = await storyblokApi.get('cdn/stories/', {
      version: getVersion(),
      language: language,
      fallback_lang: 'default',
      page,
      per_page: 100,
    })

    const currentStories = data.stories || []

    stories.push(
      ...currentStories.filter(
        (story) =>
          story.is_startpage !== true &&
          story.content?.component === 'custom-content' &&
          normalizeTags(story.content.tags).some((tag) =>
            selectedTagSet.value.has(tag),
          ),
      ),
    )

    hasMoreStories = currentStories.length === 100
    page += 1
  }

  customContentStories.value = stories
}

watch(selectedTags, fetchCustomContentStories, { immediate: true })
</script>

<style scoped>
.swiper {
  --swiper-theme-color: var(--medium);
}
</style>

<template>
  <div
    v-if="selectedTags.length && customContentStories.length"
    v-editable="blok"
    class="customized-section"
  >
    <swiper
      :slides-per-view="1"
      :space-between="50"
      :navigation="true"
      :auto-height="true"
      :modules="modules"
      class="swiper"
    >
      <swiper-slide v-for="story in customContentStories" :key="story.uuid">
        <StoryblokComponent :blok="story.content" />
      </swiper-slide>
    </swiper>
  </div>
</template>
