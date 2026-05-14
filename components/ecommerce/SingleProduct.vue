<script setup>
/**
 * Note: This component is used to render both product-page-hero and product-page-default
 */

const props = defineProps({ blok: Object, productSlug: String })

const { addToCart } = useCart()
const sectionBackgroundColor = computed(
  () => props.blok.background_color || 'dark',
)
const darkBackground = computed(() => sectionBackgroundColor.value === 'dark')
const formattedProductPrice = computed(() => {
  const price = Number(product.value?.price)

  if (Number.isNaN(price)) return null

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price)
})

const product = ref(null)
const pending = ref(true)

try {
  product.value = await fetchShopifyProductByHandle(props.productSlug)
  pending.value = false
} catch (error) {
  console.log(error)
  pending.value = false
}

const button = computed(() => ({
  link: {
    linktype: 'url',
  },
  size: 'default',
  style: 'ghost',
  text_color: darkBackground.value ? 'dark' : 'light',
  background_color: darkBackground.value ? 'light' : 'dark',
}))
</script>
<template>
  <StoryblokComponent
    v-for="blok in blok.bloks_above"
    :key="blok._uid"
    :blok="blok"
  />
  <section
    v-editable="blok"
    class="page-section single-product"
    :class="'bg-' + sectionBackgroundColor"
  >
    <LoadingSpinner v-if="pending && !product" />
    <div
      v-if="!pending && product"
      class="container grid items-start gap-6 sm:gap-10 md:gap-12 lg:grid-cols-2"
      :id="product.slug"
    >
      <div>
        <img
          v-if="product"
          :src="product.image"
          :alt="product.title"
          class="pointer-events-none aspect-square w-full max-w-md rounded-lg object-cover shadow-2xl lg:aspect-auto lg:max-w-full"
        />
      </div>
      <div class="text-left">
        <Headline
          :color="darkBackground ? 'white' : 'dark'"
          class="text-left"
          v-if="blok.headline"
        >
          {{ blok.headline }}
        </Headline>
        <RichText
          :text="blok.description"
          :class="{ 'prose-invert': darkBackground }"
        />
        <div class="mt-12">
          <Headline :color="darkBackground ? 'white' : 'dark'" size="small">
            {{ product.title }}
          </Headline>
          <div
            class="prose"
            :class="{ 'prose-invert': darkBackground }"
            v-html="product.description"
          ></div>
        </div>
        <div class="mt-12 flex items-center space-x-8">
          <span
            v-if="formattedProductPrice"
            class="font-serif text-xl"
            :class="darkBackground ? 'text-white' : 'text-dark'"
          >
            {{ formattedProductPrice }}
          </span>
          <Button
            @click.prevent="addToCart(product.variantId)"
            :button="button"
          >
            Add to cart
          </Button>
        </div>
      </div>
    </div>
    <div v-else class="container">
      <Headline :color="darkBackground ? 'white' : 'dark'" class="text-left">
        Product
        <span :class="darkBackground ? 'text-light' : 'text-dark'">
          {{ productSlug }}
        </span>
        doesn't exist.
      </Headline>
    </div>
  </section>
  <StoryblokComponent
    v-for="blok in blok.bloks_below"
    :key="blok._uid"
    :blok="blok"
  />
</template>
