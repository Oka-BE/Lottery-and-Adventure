<script setup>
import { reactive, ref } from 'vue';
import Lottery from './Lottery.vue'
import Adventure from './Adventure.vue';

const lottery = reactive({
  slidingIn: false,
  slidingOut: false,
  hidden: false,
})
const adventure = reactive({
  slidingIn: false,
  slidingOut: false,
  hidden: true,
})

function slide(target) {
  if (target.slidingIn || target.slidingOut) return
  const another = target === lottery ? adventure : lottery
  target.slidingOut = true
  another.slidingIn = true
  another.hidden = false
  setTimeout(() => {
    target.slidingOut = false
    another.slidingIn = false
    target.hidden = true
  }, 1000)
  // if (target === lottery) {
  //   setTimeout(() => {
  //     slide(adventure)
  //   }, 3000)
  // }
}
</script>

<template>
  <div class="absolute left-0 top-0 w-100vw h-100vh overflow-hidden">
    <div class="absolute size-full transition-all duration-800 ease-in" :class="{
      'sliding-in': lottery.slidingIn,
      'sliding-out': lottery.slidingOut,
      'hidden': lottery.hidden,
      'z-999': lottery.slidingIn,
    }">
      <Lottery @switch="slide(lottery)"></Lottery>
    </div>
    <div class="absolute size-full transition-all duration-800 ease-in" :class="{
      'sliding-in': adventure.slidingIn,
      'sliding-out': adventure.slidingOut,
      'hidden': adventure.hidden,
      'z-999': adventure.slidingIn,
    }">
      <Adventure @switch="slide(adventure)" :on="!adventure.hidden"></Adventure>
    </div>
    <!-- <Adventure></Adventure> -->
    <!-- <Lottery></Lottery> -->
  </div>
</template>

<style scoped>
.sliding-out {
  animation: slidingOut 800ms cubic-bezier(0.7, 0, 0.3, 1);
}

.sliding-in {
  animation: slidingIn 800ms cubic-bezier(0.7, 0, 0.3, 1);
}

@keyframes slidingOut {
  from {
    transform: scale(1);
  }

  to {
    transform: scale(1.5);
  }
}

@keyframes slidingIn {
  from {
    transform: scale(1.5);
    opacity: 0;
  }

  to {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
