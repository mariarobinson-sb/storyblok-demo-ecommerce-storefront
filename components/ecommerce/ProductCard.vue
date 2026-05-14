<script setup>
const props = defineProps({
  productId: String,
  sectionBgColor: String,
  forceUsdPrice: Boolean,
})

const productId = computed(() => props.productId)
const product = ref(null)
const pending = ref(true)
const formattedPrice = computed(() => {
  if (!product.value?.price) return null

  if (!props.forceUsdPrice) {
    return `${product.value.price} ${product.value.priceCurrency}`
  }

  const price = Number(product.value.price)

  if (Number.isNaN(price)) return null

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price)
})

watchEffect(async () => {
  try {
    product.value = await fetchShopifyProductByID(productId.value)
    pending.value = false
  } catch (error) {
    console.log(error)
    pending.value = false
  }
})
</script>

<template>
  <LoadingSpinner v-if="pending && !product" />
  <NuxtLink
    :to="`/products/${product.slug}`"
    v-if="!pending && product"
    class="group flex h-full w-full max-w-md transform flex-col overflow-hidden rounded-lg transition-all duration-300"
  >
    <div class="aspect-square w-full overflow-hidden">
      <img
        v-if="product.image"
        :src="product.image"
        :alt="product.title"
        class="pointer-events-none h-full w-full transform object-cover transition-all duration-700 group-hover:scale-110"
      />
    </div>
    <div class="mt-4 flex grow justify-between text-left">
      <div>
        <h3
          class="text-xl"
          :class="sectionBgColor === 'dark' ? 'text-white' : 'text-dark'"
        >
          {{ product.title }}
        </h3>
        <span
          v-if="formattedPrice"
          :class="sectionBgColor === 'dark' ? 'text-white' : 'text-medium'"
        >
          {{ formattedPrice }}
        </span>
      </div>
    </div>
  </NuxtLink>
  <LoadingSpinner v-else />
</template>
