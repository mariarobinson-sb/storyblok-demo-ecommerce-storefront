import mkcert from 'vite-plugin-mkcert'

export default defineNuxtConfig({
  modules: [
    [
      '@storyblok/nuxt',
      {
        /*
        If you would like to use this as a template for your project, simply provide the access token here.
        Also please remove line 14 (usePlugin) as well as the file plugins/storyblok.js.
        */
        // accessToken: process.env.STORYBLOK_TOKEN,
        usePlugin: false,
      },
    ],
    '@nuxtjs/tailwindcss',
    '@tresjs/nuxt',
  ],
  ssr: false,
  css: ['@/assets/css/fonts.css'],
  components: [{ path: '~/components/ecommerce' }, '~/components'],
  imports: {
    dirs: ['composables', 'composables/ecommerce'],
  },
  runtimeConfig: {
    public: {
      templateToken: process.env.STORYBLOK_TOKEN,
      customParent: process.env.STORYBLOK_CUSTOM_PARENT,
      shopifyDomain: process.env.SHOPIFY_DOMAIN,
      shopifyToken: process.env.SHOPIFY_TOKEN,
    },
  },
  devServer: {
    ...(process.env.HTTPS === 'true' && {
      https: {
        key: './localhost-key.pem',
        cert: './localhost.pem',
      },
    }),
  },
  vite: {
    optimizeDeps: { exclude: ['fsevents'] },
    plugins: [mkcert()],
  },
})
