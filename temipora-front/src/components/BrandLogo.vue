<script setup>
import logoFinal from '../assets/fondos/logoFinal.webp'
import logoAlt2 from '../assets/fondos/logoAlt2.webp'
</script>

<template>
  <picture>
    <source :srcset="logoAlt2" media="(max-width: 639px)" />
    <img
      :src="logoFinal"
      alt=""
      aria-hidden="true"
      class="h-9 w-auto max-w-36 shrink-0 object-contain sm:h-10"
    />
  </picture>
</template>
