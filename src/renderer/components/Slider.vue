<script setup>
import { computed, defineProps, ref } from 'vue'

const props = defineProps({
  width: {
    type: Number,
    default: 5,
  },
  height: {
    type: Number,
    default: 1.2,
  },
  gap: {
    type: Number,
    default: 0.15,
  },
  bgColor: {
    type: String,
    default: '#ccc',
  },
  fillColor: {
    type: String,
    default: '#42b983',
  },
  handleColor: {
    type: String,
    default: '#fff',
  },
})

const handleRadius = computed(() => {
  return Math.min(props.height, props.width) / 2 - props.gap
})
const value = defineModel({
  default: 0.5
})
const handle = ref(null)
const track = ref(null)

let mouse2center
function ondrag(e) {
  const rect = handle.value.getBoundingClientRect()
  const center = rect.left + rect.width / 2
  mouse2center = center - e.clientX
  window.addEventListener('mousemove', onmove)
  window.addEventListener('mouseup', onup)
  document.body.classList.add('cursor-pointer')
}
function onmove(e) {
  const centerPos = e.clientX + mouse2center
  const trackRect = track.value.getBoundingClientRect()
  value.value = Math.min(Math.max((centerPos - trackRect.left) / trackRect.width, 0), 1)
}
function onup() {
  window.removeEventListener('mousemove', onmove)
  window.removeEventListener('mouseup', onup)
  document.body.classList.remove('cursor-pointer')
}

</script>

<template>
  <div class="relative rounded-full flex justify-center items-center select-none" :style="{
    width: `${width}rem`,
    height: `${height}rem`,
    backgroundColor: bgColor,
  }">
    <div class="absolute rounded-full overflow-hidden" :style="{
      left: `${gap * 1.1}rem`,
      top: `${gap * 1.1}rem`,
      width: `${width - gap * 2.2}rem`,
      height: `${height - gap * 2.2}rem`,
    }">
      <div :style="{
        backgroundColor: fillColor,
        width: width > height ? `${handleRadius + (width - gap * 2 - handleRadius * 2) * value}rem` : `${width - gap * 2}rem`,
        height: width > height ? `${height - gap * 2}rem` : `${handleRadius + (height - gap * 2 - handleRadius * 2) * value}rem`,
      }"></div>
    </div>
    <div ref="track" class="relative" :style="{
      width: `${width - gap * 2 - handleRadius * 2}rem`,
      height: `${height - gap * 2 - handleRadius * 2}rem`,
      backgroundColor: fillColor,
      borderRadius: `${handleRadius}rem`,
    }">
      <div ref="handle" class="absolute top-0 rounded-full translate-[-50%,-50%] cursor-pointer" :style="{
        width: `${handleRadius * 2}rem`,
        height: `${handleRadius * 2}rem`,
        left: `${value * 100}%`,
        backgroundColor: handleColor,
      }" @mousedown="ondrag"></div>
    </div>
  </div>
</template>