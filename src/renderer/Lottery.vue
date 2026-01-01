<script setup>
import { ref, computed, onMounted, onUnmounted, reactive, watch } from 'vue'
import { Vector2, Vector3 } from './assets/scripts/Vector'
import Switch from './components/Switch.vue'
import SoftMusic from './assets/scripts/softMusic'
import Slider from './components/Slider.vue'
import musicResource from '/audio/lottery-selection-music.MP3'

const COLORS = [
  "#FF6B6B", // 珊瑚红
  "#4ECDC4", // 浅蓝绿
  "#FFD166", // 亮黄
  "#06D6A0", // 翡翠绿
  "#118AB2", // 深海蓝
  "#EF476F", // 玫红
  "#FF9A76", // 蜜桃色
  "#7BC950", // 草绿
  "#9D4EDD", // 紫罗兰
  "#FF5400", // 橙红
  "#00BBF9", // 天蓝
  "#F15BB5", // 粉红
  "#9B5DE5", // 亮紫
  "#00F5D4", // 青绿
  "#FF97B7", // 浅粉
  "#A663CC", // 薰衣草紫
  "#00A8E8", // 湛蓝
  "#FDE12D", // 柠檬黄
  "#E63946", // 朱红
  "#A8DADC", // 淡蓝
  "#457B9D", // 钢蓝
  "#1D3557", // 深蓝
  "#F4A261", // 沙橙
  "#2A9D8F", // 深青
  "#E76F51", // 陶土红
  "#264653", // 炭灰
  "#E9C46A", // 芥末黄
  "#2EC4B6", // 碧绿
  "#FFBF69", // 杏黄
  "#CBF3F0", // 冰蓝
  "#FF99C8", // 樱花粉
  "#E4C1F9", // 淡紫
  "#A0E7E5", // 薄荷绿
  "#FFAAA5", // 浅珊瑚
  "#B8F2E6", // 海沫绿
  "#95E1D3", // 水绿
  "#FCE38A", // 奶油黄
  "#EAFFD0", // 淡黄绿
  "#B5DEFF", // 婴儿蓝
  "#C5DEDD", // 灰蓝
  "#FFD3B6", // 桃色
  "#DCEDC1", // 淡绿
  "#D4A5A5", // 灰粉
  "#9FD8CB", // 绿松石
  "#F7B267", // 琥珀
  "#F79D65", // 暖橙
  "#70D6FF", // 冰蓝
  "#FF70A6", // 热粉
  "#E8F1DF", // 米白
  "#390099"  // 深紫
]

const emit = defineEmits(['switch'])

const selection = ref('ready?')
let originalNumberCount = 47
const numberCount = ref(originalNumberCount)
const onLottery = ref(false)
const mouseInButton = ref(false)
const numberRing = ref(10)
const numberSize = ref(1)
const canvas = ref(null)
let ctx = null
const confettis = []
const effects = reactive({
  rings: []
})
const nameListFileInput = ref(null)
let nameList = null
const index = ref('')
let originalAutoStopTime = null
const autoStopTime = ref(null)
const music = ref(null)
const onMusic = ref(true)
const softMusic = new SoftMusic(() => music.value)
softMusic.volumeRate = () => volumeRate.value
const volumeRate = ref(1)

const onButtonEffect = computed(() => {
  return mouseInButton.value || onLottery.value
})

// analyze music
let audioContext, analyser, musicDataArray, source
let volume = ref(0)
let averageVolume = ref(0)
let sampleCount = 0
const musicPlaying = ref(false)
const musicPower = computed(() => {
  return musicPlaying.value ? volume.value - averageVolume.value * volumeRate.value : 0
})
function initAudioAnalyser() {
  audioContext = new AudioContext()
  analyser = audioContext.createAnalyser()
  source = audioContext.createMediaElementSource(softMusic.audio())
  source.connect(analyser)
  analyser.connect(audioContext.destination)
  analyser.fftSize = 256
  const bufferLength = analyser.frequencyBinCount
  musicDataArray = new Uint8Array(bufferLength)
  requestAnimationFrame(updateVolume)
}
function updateVolume() {
  requestAnimationFrame(updateVolume)
  if (!softMusic.playing) return
  analyser.getByteFrequencyData(musicDataArray)
  let sum = 0
  for (let i = 0; i < musicDataArray.length; i++) {
    const amp = musicDataArray[i] / 256
    sum += amp
  }
  volume.value = sum / musicDataArray.length
  if (sampleCount < 9999999) {
    averageVolume.value += (volume.value / volumeRate.value - averageVolume.value) / (++sampleCount)
  }
}

onMounted(() => {
  // canvas size
  window.addEventListener('resize', resizeCanvas)
  resizeCanvas()

  // nameList input
  nameListFileInput.value.addEventListener('input', (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target.result
      const names = content.split(/\n|\r\n/)
      nameList = names
      numberCount.value = null
      index.value = 0
      selection.value = 'ready?'
      saveConfig()
    }
    reader.readAsText(file)
  })

  // storage
  // localStorage.clear()
  const info = localStorage.getItem('LotteryInfo')
  if (info) {
    const obj = JSON.parse(info)
    numberCount.value = obj.numberCount
    nameList = obj.nameList
  }

  // analyze music
  initAudioAnalyser()

  // music stop
  window.addEventListener('mousedown', () => {
    if (onLottery.value) return
    softMusic.pause()
    musicPlaying.value = false
  })
  music.value.addEventListener('ended', () => {
    musicPlaying.value = false
  })
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCanvas)
})

function saveConfig() {
  localStorage.setItem('LotteryInfo', JSON.stringify({
    numberCount: numberCount.value,
    nameList: nameList,
  }))
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio
  canvas.value.width = canvas.value.clientWidth * dpr
  canvas.value.height = canvas.value.clientHeight * dpr
  ctx = canvas.value.getContext('2d')
  ctx.scale(dpr, dpr)
}

function checkNumberCount(e) {
  const value = e.target.value
  if (value.match(/^\d+$/)) {
    originalNumberCount = numberCount.value
    nameListFileInput.value.value = ''
    saveConfig()
  } else {
    numberCount.value = originalNumberCount
  }
}
function checkAutoStopTime(e) {
  const value = e.target.value
  if (value.match(/^\d+(\.\d+)?$/)) {
    originalAutoStopTime = autoStopTime.value
  } else {
    autoStopTime.value = originalAutoStopTime
  }
}

watch(onMusic, (newVal) => {
  if (!newVal) {
    softMusic.pause()
    musicPlaying.value = false
  }
})

const FLASH_TIME = 10
let lastFlashTime = 0
let endTime = null
const preMusicTime = 3550
let lastOpLotteryTime = 0
function lottery() {
  onLottery.value = !onLottery.value
  const now = Date.now()
  lastOpLotteryTime = now
  if (onLottery.value) {
    requestAnimationFrame(doLottery)
    endTime = autoStopTime.value ? Date.now() + autoStopTime.value * 1000 : null

    if (autoStopTime.value && onMusic.value) {
      const time2Start = autoStopTime.value * 1000 - preMusicTime
      setTimeout(() => {
        if (lastOpLotteryTime !== now) return
        softMusic.audio().currentTime = time2Start > 0 ? 0 : -time2Start / 1000
        if (audioContext && audioContext.state === 'suspended') audioContext.resume()
        softMusic.play()
        musicPlaying.value = true
      }, time2Start)
    }
  } else {
    endTime = null
    if (onMusic.value) {
      softMusic.audio().currentTime = preMusicTime / 1000
      if (audioContext && audioContext.state === 'suspended') audioContext.resume()
      softMusic.play()
      musicPlaying.value = true
    }
  }
}
function doLottery() {
  // for interval
  if (Date.now() - lastFlashTime < FLASH_TIME) {
    requestAnimationFrame(doLottery)
    return
  }
  lastFlashTime = Date.now()

  // for auto stop
  if (endTime && Date.now() >= endTime) {
    onLottery.value = false
    endTime = null
    requestAnimationFrame(doLottery)
  }

  if (numberCount.value !== null) {
    index.value = Math.ceil(Math.random() * numberCount.value)
    selection.value = `${index.value}`
  } else {
    index.value = Math.ceil(Math.random() * nameList.length)
    selection.value = nameList[index.value - 1]
  }
  numberRing.value = Math.random() * 30 + 6
  numberSize.value = 0.8 + (Math.random() - 0.5) * 1
  if (onLottery.value) {
    requestAnimationFrame(doLottery)
  } else {
    numberRing.value = 50
    numberSize.value = 2.5
    launchConfettis()
    foldoutRing()
  }
}

function launchConfettis() {
  const maxHeight = canvas.value.height * 1

  let count = Math.floor(Math.random() * 200 + 180)
  let index = 0
  while (count--) {
    const axes = [
      new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().mul(Math.random() * 7 + 2),
      null
    ]
    axes[1] = new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).cross(axes[0]).normalize().mul(Math.random() * 8 + 2)
    const obj = {
      position: new Vector3(Math.random() * canvas.value.width + (Math.random() - 0.5) * 600, -maxHeight + Math.random() * maxHeight - 60, 0),
      velocity: new Vector2((Math.random() - 0.5) * 200, Math.random() * 300 + 50),
      axes,
      rotationAxis: new Vector3(Math.random(), Math.random(), Math.random()).normalize(),
      rotationSpeed: (Math.random() - 0.5) * 50,
      color: [
        COLORS[Math.floor(Math.random() * COLORS.length)],
        COLORS[Math.floor(Math.random() * COLORS.length)]
      ],
      finished: false,
    }
    while (index < confettis.length && !confettis[index].finished) {
      index++
    }
    if (index === confettis.length) {
      confettis.push(obj)
    } else {
      confettis[index] = obj
    }
  }
}

let lastUpdateTime = Date.now()
function updateConfettis() {
  const past = Date.now() - lastUpdateTime
  for (let i = 0; i < confettis.length; i++) {
    if (!confettis[i].finished) {
      confettis[i].position.doAdd(confettis[i].velocity.mul(past / 1000))
      confettis[i].velocity.y += 1.2
      confettis[i].axes[0] = confettis[i].axes[0].rotate(confettis[i].rotationAxis, confettis[i].rotationSpeed * past / 1000)
      confettis[i].axes[1] = confettis[i].axes[1].rotate(confettis[i].rotationAxis, confettis[i].rotationSpeed * past / 1000)
    }
  }
  lastUpdateTime = Date.now()
  drawConfettis()
  requestAnimationFrame(updateConfettis)
}
requestAnimationFrame(updateConfettis)

function drawConfettis() {
  ctx.clearRect(0, 0, canvas.value.width, canvas.value.height)
  for (const confetti of confettis) {
    if (confetti.finished) continue
    ctx.fillStyle = confetti.color[confetti.axes[0].cross(confetti.axes[1]).z > 0 ? 0 : 1]
    const points = [
      confetti.position.add(confetti.axes[0]).add(confetti.axes[1]),
      confetti.position.add(confetti.axes[0]).sub(confetti.axes[1]),
      confetti.position.sub(confetti.axes[0]).sub(confetti.axes[1]),
      confetti.position.sub(confetti.axes[0]).add(confetti.axes[1])
    ]
    ctx.beginPath()
    ctx.moveTo(points[0].x, points[0].y)
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y)
    }
    ctx.closePath()
    ctx.fill()
  }
}

const foldoutRingInterval = 3539
function foldoutRing() {
  const now = lastOpLotteryTime
  const timestamp = Date.now()
  effects.rings.push(timestamp)
  setTimeout(() => {
    effects.rings.splice(0, 1)
  }, 3000)
  setTimeout(() => {
    if (now !== lastOpLotteryTime || !softMusic.playing) return
    foldoutRing()
  }, foldoutRingInterval)
}

function updateNameList() {
  nameListFileInput.value.click()
}

function switchPage() {
  emit('switch')
}

</script>

<template>
  <video src="/background/飞吧   横屏.mp4" muted loop autoplay
    class="absolute size-full object-cover scale-105 brightness-40" :style="{
      filter: `brightness(${0.4 + musicPower * 0.2})`
    }"></video>
  <audio :src="musicResource" ref="music"></audio>
  <div class="absolute size-full flex justify-center items-center font-size-[calc(min(3vw,3vh))]">
    <div class="w-74% h-74% rounded-2xl shadow-2xl backdrop-blur-16px grid grid-rows-[2fr_1fr] shadow-[#ffb67b55]"
      :style="{
        transform: `translateY(${musicPower * 1.1}em)`,
        boxShadow:
          `
            0 0 3em 0 rgba(255, 182, 123, ${musicPower * 2.6 + 0.4}),
            0 0 0.8em rgba(255, 100, 100, ${musicPower * 3 + 0.2})
          `,
      }">
      <div class="flex flex-col">
        <div @click="switchPage"
          class="text-align-center font-size-2em font-700 py-0.3em select-none hover:translate-[0,-3px] hover:scale-105 hover:brightness-120 transition-[transform,shadow,filter] title cursor-pointer">
          Lottery
        </div>
        <div class="px-1em w-full h-full">
          <div ref="selectionField"
            class="panel size-full rounded-xl flex justify-center items-center relative overflow-hidden select-none">
            <div
              class="absolute left-50% top-50% translate-[-46%,-45%] color-[rgba(255,182,123,0.1)] font-[bit-count] blur-10px whitespace-nowrap font-size-18em">
              {{ selection === 'ready?' ? 'IIIII' : index }}</div>
            <div
              class="absolute left-50% top-50% translate-[-46%,-45%] color-[rgba(255,182,123,0.1)] font-[bit-count] font-thin whitespace-nowrap font-size-18em">
              {{ selection === 'ready?' ? 'IIIII' : index }}</div>
            <div v-for="ring in effects.rings" :key="ring" class="effects-ring" :style="{
              display: ring === -1 ? 'none' : 'block',
            }"></div>
            <span class="color-[rgb(235,216,174)] font-[science-gothic]" :style="{
              textShadow: `rgb(255,116,74) 1px 1px ${numberRing + musicPower * 500}px`,
              fontSize: `${numberSize * 8 / (selection.length <= 3 ? 3 : selection.length)}em`,
            }">{{ selection === null ? '00' : selection }}</span>
          </div>
        </div>
      </div>
      <div class="grid grid-rows-[1em_1fr] p-0.6em">
        <div class="flex items-center flex-col gap-0.1em color-[rgba(255,182,123,0.6)] font-size-0.5em">
          <div class="flex items-center gap-0.6em">
            <div class="flex items-center op-70 hover:op-100 transition-opacity gap-0.2em">
              <span class="select-none text-align-center">Count</span>
              <input class="outline-none border-none bg-[rgba(30,30,30,0.2)] rounded w-3em color-#ccc text-align-center"
                v-model="numberCount" @focusout="checkNumberCount"></input>
            </div>
            <div class="flex items-center op-70 hover:op-100 transition-opacity gap-0.2em">
              <span class="select-none text-align-center">AutoStop</span>
              <input class="outline-none border-none bg-[rgba(30,30,30,0.2)] rounded w-3em color-#ccc text-align-center"
                v-model="autoStopTime" @focusout="checkAutoStopTime"></input>
              <span class="select-none text-align-center op-50">s</span>
            </div>
            <div class="flex items-center op-70 hover:op-100 transition-opacity gap-0.2em">
              <span class="select-none text-align-center">Music</span>
              <Switch background-color="rgba(30,30,30,0.2)" handle-off-color="rgba(30,30,30,0.5)"
                handle-on-color="rgba(255,182,123,0.4)" v-model="onMusic"></Switch>
            </div>
            <div class="flex items-center op-70 hover:op-100 transition-opacity gap-0.2em">
              <input ref="nameListFileInput" type="file" class="hidden"></input>
              <span class="select-none">UpdateList</span>
              <div @click="updateNameList"
                class="h-20px w-40px border-solid border-1px border-color-[rgba(255,182,123,0.1)] rounded bg-[rgba(255,182,123,0.05)] font-size-0.7em flex items-center justify-center select-none cursor-pointer">
                Select</div>
            </div>
          </div>
          <div class="flex items-center gap-0.6em">
            <div class="flex items-center op-70 hover:op-100 transition-opacity gap-0.2em">
              <span class="select-none">Volume</span>
              <Slider v-model="volumeRate" bg-color="rgba(30,30,30,0.2)" fill-color="rgba(255,182,123,0.1)" handle-color="#856149"></Slider>
            </div>
          </div>
        </div>
        <div class="flex justify-center items-center">
          <button class="button w-8em h-3em outline-none border-none rounded-2 cursor-pointer overflow-hidden relative"
            :class="{ 'brightness-110 scale-110': onButtonEffect }" @click="lottery" @mouseenter="mouseInButton = true"
            @mouseleave="mouseInButton = false">
            <div
              class="absolute left-0 top-0 w-full h-200% transition-transform transition-ease-out transition-500 select-none"
              :style="{
                transform: `translateY(${onLottery ? -50 : 0}%)`
              }">
              <div
                class="absolute left-0 top-0 w-full h-50% font-size-1.1em color-#ddd flex justify-center items-center">
                Begin</div>
              <div
                class="absolute left-0 top-50% w-full h-50% font-size-1.3em color-#ddd flex justify-center items-center">
                Stop</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  </div>
  <canvas ref="canvas" class="absolute left-0 top-0 pointer-events-none size-full"></canvas>
</template>

<style scoped>
.title {
  --shadow-ring: 0.6em;
  background-image: linear-gradient(to right, rgb(255, 182, 123), rgb(255, 116, 74), rgb(255, 182, 123), rgb(255, 116, 74));
  background-size: 300% 100%;
  background-clip: text;
  color: transparent;
  animation: text-background-flow 3s linear infinite;
  font-family: 'play-write';
}

.button {
  --shadow-ring: 0.6em;
  background-image: linear-gradient(to right, rgb(255, 182, 123), rgb(255, 116, 74), rgb(255, 182, 123), rgb(255, 116, 74));
  background-size: 300% 100%;
  animation: background-flow 3s linear infinite;
  transition: all 250ms ease;
  font-family: 'play-write';
}

@keyframes text-background-flow {
  0% {
    background-position: 0% 50%;
    text-shadow: rgb(255, 60, 0) 1px 0 var(--shadow-ring);
  }

  50% {
    background-position: 50% 50%;
    text-shadow: rgb(255, 115, 0) 1px 0 var(--shadow-ring * 0.5);
  }

  100% {
    background-position: 100% 50%;
    text-shadow: rgb(255, 60, 0) 1px 0 var(--shadow-ring);
  }
}

@keyframes background-flow {
  0% {
    background-position: 0% 50%;
    box-shadow: rgb(255, 60, 0) 1px 0 var(--shadow-ring);
  }

  50% {
    background-position: 50% 50%;
    box-shadow: rgb(255, 115, 0) 1px 0 var(--shadow-ring);
  }

  100% {
    background-position: 100% 50%;
    box-shadow: rgb(255, 60, 0) 1px 0 var(--shadow-ring);
  }
}

.panel {
  box-shadow: 2px 1px 6px inset rgba(30, 30, 30, 0.3)
}

.effects-ring {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(255, 115, 50, 0.6);
  animation: ring-foldout 1000ms ease-out;
  border-radius: 100%;
}

@keyframes ring-foldout {
  from {
    width: 5em;
    height: 5em;
    opacity: 0.7;
    background-color: aliceblue;
  }

  to {
    width: 40em;
    height: 40em;
    opacity: 0;
    background-color: tomato;
  }
}
</style>