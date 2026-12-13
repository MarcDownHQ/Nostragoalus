<script setup lang="ts">
import { starfield } from './starfield'

const props = defineProps<{ density?: number }>()
const canvas = ref<HTMLCanvasElement>()
let cleanup: (() => void) | undefined

onMounted(() => {
  if (canvas.value) cleanup = starfield(canvas.value, () => document.documentElement.classList.contains('app-dark'), props.density)
})
onBeforeUnmount(() => cleanup?.())
</script>

<template>
  <canvas ref="canvas" class="fixed inset-0 -z-10 pointer-events-none" />
</template>
