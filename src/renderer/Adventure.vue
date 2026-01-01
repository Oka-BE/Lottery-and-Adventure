<script setup>
import { defineEmits, onMounted, reactive, ref, watch } from 'vue'
import musicResource from '/audio/BLACKDD,PICK - Nefelibata.mp3'
import rewardMusicResource from '/audio/中奖音效2.MP3'

let config = []
let adventures = []
const emit = defineEmits(['switch'])
let cards = reactive([
  {
    shown: false,
    target: null,
    visible: false,
  },
  {
    shown: false,
    target: null,
    visible: false,
  },
  {
    shown: false,
    target: null,
    visible: false,
  },
  {
    shown: false,
    target: null,
    visible: false,
  },
])
const props = defineProps({
  on: {
    type: Boolean,
  },
})
watch(() => props.on, (newVal) => {
  if (newVal && wasPlaying) {
    audio.value.currentTime = 0
    audio.value.play()
  } else {
    audio.value.pause()
  }
})
const fileInput = ref(null)
let originalCardCount = 4
const cardCount = ref('4')
const audio = ref(null)
const rewardAudio = ref(null)

let isPlaying = false
let wasPlaying = true
onMounted(() => {
  audio.value.addEventListener('play', () => {
    isPlaying = true
  })
  audio.value.addEventListener('pause', () => {
    isPlaying = false
  })
  audio.value.addEventListener('ended', () => {
    audio.value.currentTime = 0
    audio.value.play()
  })
  audio.value.volume = 0.3
  rewardAudio.value.volume = 0.5
})

function checkCardCount(e) {
  const int = parseInt(e.target.value)
  if (int) {
    while (cards.length < originalCardCount) {
      cards.push({
        shown: false,
        target: null,
        visible: false,
      })
    }
    while (cards.length > originalCardCount) {
      cards.pop()
    }
    if (originalCardCount !== int) {
      setNextRound()
    }
    originalCardCount = int
  } else {
    cardCount.value = originalCardCount.toString()
  }
}

function foldCard(card) {
  if (card.shown) return
  card.shown = true
  if (card.target && card.target.type === 'reward') {
    console.log(card.target.text)
    card.target.count--
    rewardAudio.value.currentTime = 0
    rewardAudio.value.play()
    const originalVolume = audio.value.volume
    if (originalVolume !== 0) {
      audio.value.volume = 0
      const cb = () => {
        rewardAudio.value.removeEventListener('ended', cb)
        audio.value.volume = originalVolume
      }
      rewardAudio.value.addEventListener('ended', cb)
    }
  }
  setTimeout(() => {
    card.visible = true
  }, 150)
}

function update() {
  fileInput.value.click()
}

function saveConfig() {
  localStorage.setItem('Adventures', JSON.stringify(config))
}

onMounted(() => {
  fileInput.value.addEventListener('input', (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target.result
      const items = content.split(/\n|\r\n/)
      config = items.map(item => {
        if (item[0] === '*') {
          let numberStr = ''
          while (item[numberStr.length + 1] >= '0' && item[numberStr.length + 1] <= '9') {
            numberStr += item[numberStr.length + 1]
          }
          const count = parseInt(numberStr)
          const text = item.slice(1 + numberStr.length)
          return { type: 'reward', count, text }
        } else {
          return { type: 'punishment', text: item }
        }
      })
      adventures = reactive(JSON.parse(JSON.stringify(config)))
      setNextRound()
      saveConfig()
    }
    reader.readAsText(file)
  })
  const saved = localStorage.getItem('Adventures')
  if (saved) {
    config = JSON.parse(saved)
    adventures = reactive(JSON.parse(JSON.stringify(config)))
  }
  setNextRound()
})

function setNextRound() {
  for (const card of cards) {
    card.shown = false
    card.target = null
    setTimeout(() => {
      card.visible = false
    }, 150)
  }
  setTimeout(() => {
    const rewards = adventures.filter(item => item.type === 'reward' && item.count > 0)
    const punishments = adventures.filter(item => item.type === 'punishment')
    for (const card of cards) {
      card.target = punishments[Math.floor(Math.random() * punishments.length)]
    }
    if (rewards.length > 0) {
      const rewardCard = cards[Math.floor(Math.random() * cards.length)]
      rewardCard.target = rewards[Math.floor(Math.random() * rewards.length)]
    }
  }, 150)
}
function reset() {
  adventures = reactive(JSON.parse(JSON.stringify(config)))
  setNextRound()
}

function switchPage() {
  wasPlaying = isPlaying
  audio.value.pause()
  emit('switch')
}

</script>

<template>
  <video src="/background/边缘行者.mp4" muted loop autoplay
    class="absolute size-full object-cover scale-105 brightness-40 z--999"></video>
  <audio :src="rewardMusicResource" ref="rewardAudio"></audio>
  <div
    class="absolute size-full px-10em pt-4em pb-4em flex flex-col items-center gap-2em font-size-[calc(min(3vw,3vh))] select-none">
    <div
      class="font-size-2.4em mb--0.6em font-[play-write] bg-#3a8ce9 color-transparent select-none cursor-pointer title"
      @click="switchPage">Adventure
    </div>
    <div class="size-full flex gap-1.2em" style="perspective: 800px;">
      <div v-for="card in cards" class="relative size-full"
        :class="{ 'unshown-card': !card.shown, 'shown-card': card.shown }" @click="foldCard(card)">
        <div class="absolute size-full card-normal-flow rounded-0.3em" :class="{
          'blur-30px': card.visible && card.target && card.target.type === 'reward',
          'blur-14px': card.visible && card.target && card.target.type === 'punishment',
          'blur-3px': !card.visible,
          'reward-flow': card.visible && card.target && card.target.type === 'reward',
          'punishment-flow': card.visible && card.target && card.target.type === 'punishment',
        }"></div>
        <div class="absolute size-full rounded-0.3em card-normal-flow" :class="{
          'reward-flow': card.visible && card.target && card.target.type === 'reward',
          'punishment-flow': card.visible && card.target && card.target.type === 'punishment',
        }"></div>
        <div class="absolute size-full rounded-0.3em p-1px">
          <div class="size-full card rounded-0.3em flex items-center justify-center p-0.6em" :class="{
            'shown-reward-card-bg-flow': card.visible && card.target && card.target.type === 'reward',
            'shown-punishment-card-bg-flow': card.visible && card.target && card.target.type === 'punishment',
          }">
            <span v-show="card.visible" class="font-size-1.3em write-vertical-left" :class="{
              'color-#999 op-70 text-shadow-[0_0_0.2em_#2b2b2b]': card.target && card.target.type === 'punishment',
              'color-#a0701c op-80 text-shadow-[0_0_0.2em_#a7532f]': card.target && card.target.type === 'reward',
            }">{{ card.target ? card.target.text : '' }}</span>
            <span v-show="!card.visible" class="color-#555 op-30 font-size-2.4em scale-y-160 scale-x--100">?</span>
          </div>
        </div>
      </div>
    </div>
    <div class="flex flex-col justify-center mt-1.2em gap-0.6em font-size-0.4em">
      <div class="flex justify-center color-#ffd700 op-60">{{adventures.reduce((acc, adventure) => acc +
        (adventure.type === 'reward' ? adventure.count : 0), 0)}} rewards left</div>
      <div class="flex justify-center gap-0.3em">
        <input type="file" class="hidden" ref="fileInput">
        <div
          class="w-5em h-2.4em rounded flex justify-center items-center select-none color-#3a8ce9 cursor-pointer shadow shadow-#3a8ce9 hover:brightness-120 transition-filter"
          @click="update">
          Update
        </div>
        <div
          class="w-5em h-2.4em rounded flex justify-center items-center select-none color-#3a8ce9 cursor-pointer shadow shadow-#3a8ce9 hover:brightness-120 transition-filter"
          @click="setNextRound">
          Next
        </div>
        <div
          class="w-5em h-2.4em rounded flex justify-center items-center select-none color-#3a8ce9 cursor-pointer shadow shadow-#3a8ce9 hover:brightness-120 transition-filter"
          @click="reset">
          Reborn
        </div>
      </div>
      <div class="flex justify-center gap-0.3em color-#3a8ce9">
        <div class="h-2.4em">
          <span>Count</span>
          <input
            class="ml-0.3em w-3em h-1.6em rounded px-0.4em bg-#2b2b2b bg-op-30 border-none outline-none color-#3a8ce9 text-align-center"
            v-model="cardCount" @focusout="checkCardCount">
        </div>
      </div>
    </div>
  </div>
  <audio ref="audio" :src="musicResource" controls
    class="absolute op-5 hover:op-60 right-0 bottom-0 transition-opacity"></audio>
</template>

<style scoped>
.card-normal-flow {
  background: conic-gradient(from var(--angle), rgb(0, 255, 234), rgb(0, 162, 255), rgb(4, 0, 255), rgb(76, 0, 255), rgb(4, 0, 255), rgb(0, 162, 255), rgb(0, 255, 234));
  animation: border-flow linear 10000ms infinite;
}

.reward-flow {
  background: conic-gradient(from var(--angle), #fffaf0, #fff3b0, #ffd700, #ffbf00, #ffd700, #fff3b0, #fffaf0) !important;
  box-shadow:
    0 0 0.8em rgba(255, 198, 10, 0.8),
    0 0 2.5em rgba(255, 76, 0, 0.25),
    0 -4em 2em rgba(255, 128, 0, 0.25),
    0 -8em 3em rgba(255, 221, 0, 0.25),
    0 4em 2em rgba(255, 128, 0, 0.25),
    0 8em 3em rgba(255, 221, 0, 0.25);
  animation: border-flow linear 10000ms infinite;
}

.punishment-flow {
  background: conic-gradient(from var(--angle), rgb(255, 76, 0), rgb(255, 0, 162), rgb(162, 0, 255), rgb(76, 0, 255), rgb(162, 0, 255), rgb(255, 0, 162), rgb(255, 76, 0)) !important;
  animation: border-flow linear 10000ms infinite;
}

.title {
  background-clip: text;
  background-image: linear-gradient(to right, rgb(0, 255, 234), rgb(47, 0, 255), rgb(0, 255, 234), rgb(47, 0, 255), rgb(0, 255, 234));
  background-size: 200%;
  text-shadow: rgb(47, 160, 255) 0 0 20px;
  animation: title-flow linear 3000ms infinite;
  transition: transform ease 200ms;
}

.title:hover {
  transform: scale(1.08) translateY(-0.1em);
}

.shown-card {
  transition: transform 300ms ease;
}

.unshown-card {
  transition: transform 200ms ease;
  transform: rotateY(180deg) scaleY(0.6);
}

.unshown-card:hover {
  transform: scale(1.02) rotateY(180deg) scaleY(0.6);
  cursor: pointer;
}

.card {
  background-image: linear-gradient(to right bottom, rgb(41, 40, 48), rgb(65, 64, 68), rgb(41, 40, 48), rgb(65, 64, 68), rgb(41, 40, 48));
  background-size: 200% 200%;
  animation: card-normal-flow 10s linear infinite;
}

.shown-reward-card-bg-flow {
  background-image: linear-gradient(to right bottom, rgb(247, 244, 217), rgb(186, 174, 146), rgb(247, 244, 217), rgb(186, 174, 146), rgb(247, 244, 217));
}

.shown-punishment-card-bg-flow {
  background-image: linear-gradient(to right bottom, rgb(114, 124, 148), rgb(66, 72, 87), rgb(114, 124, 148), rgb(66, 72, 87), rgb(114, 124, 148));
}

@keyframes title-flow {
  from {
    background-position: 0;
  }

  to {
    background-position: 100%;
  }
}

@keyframes card-normal-flow {
  from {
    background-position: 0 0;
  }

  to {
    background-position: 100% 100%;
  }
}

@property --angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}

@keyframes border-flow {
  from {
    --angle: 0deg;
  }

  to {
    --angle: 360deg;
  }
}
</style>