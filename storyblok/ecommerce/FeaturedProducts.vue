<script setup>
const props = defineProps({ blok: Object })

const gridClasses = computed(() => getGridClasses(props.blok.cols))
const { collectionSlug } = await useShopifyConfig()
const collectionId = ref(null)
const collectionProductIds = ref([])

if (collectionSlug) {
  const collection = await fetchShopifyCollectionByHandle(collectionSlug)
  collectionId.value = collection?.id ?? null
}

if (collectionId.value) {
  const products = await fetchShopifyProductsByCategory(collectionId.value)
  collectionProductIds.value = products.map((product) => product.id)
}

const filteredProducts = computed(() => {
  const selectedProducts = props.blok.products?.items || []

  if (!collectionProductIds.value.length) return selectedProducts

  return selectedProducts.filter((product) =>
    collectionProductIds.value.includes(product.id),
  )
})
</script>

<template>
  <section
    v-editable="blok"
    class="page-section featured-products-section"
    :class="'bg-' + blok.background_color"
  >
    <div class="container text-left">
      <Headline
        :color="blok.background_color === 'dark' ? 'white' : 'dark'"
        class="text-left"
        v-if="blok.headline"
      >
        {{ blok.headline }}
      </Headline>
      <Lead
        v-if="blok.lead"
        :class="blok.background_color === 'dark' ? 'text-white' : 'text-dark'"
      >
        {{ blok.lead }}
      </Lead>
      <div :class="gridClasses">
        <ProductCard
          v-for="product in filteredProducts"
          :key="product.id"
          :product-id="product.id"
          :section-bg-color="blok.background_color"
          :force-usd-price="true"
        />
      </div>
    </div>
  </section>
</template>
