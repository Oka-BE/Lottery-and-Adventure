import { nextTick } from "vue"
import { ease } from "./TimingFunctions"

export default class SoftMusic {
  audio = () => null
  duration = 800
  _op = [null, 0, 0] // [operation, lastVolume, timestamp]
  volume = 0
  volumeRate = () => 1
  playing = false

  constructor(audio) {
    this.audio = audio
    requestAnimationFrame(this.adjustVolume.bind(this))

    nextTick(() => {
      audio().addEventListener('ended', () => {
        this.pause()
      })
    })
  }
  play() {
    this.audio().play()
    const now = Date.now()
    this._op = ['play', this.volume, now]
    this.playing = true
  }
  pause() {
    const now = Date.now()
    this._op = ['pause', this.volume, now]
    setTimeout(() => {
      if (this._op[2] === now) {
        this.audio().pause()
      }
    }, this.duration)
    this.playing = false
  }
  adjustVolume() {
    const now = Date.now()
    if (now > this._op[2] + this.duration) {
      requestAnimationFrame(this.adjustVolume.bind(this))
      return
    }
    if (this._op[0] === 'play') {
      const t = Math.min(1, (now - this._op[2]) / this.duration)
      this.audio().volume = this.volume = (this._op[1] + ease(t) * (1 - this._op[1])) * this.volumeRate()
    } else if (this._op[0] === 'pause') {
      const t = Math.min(1, (now - this._op[2]) / this.duration)
      this.audio().volume = this.volume =  (this._op[1] - ease(t) * this._op[1]) * this.volumeRate()
    }
    requestAnimationFrame(this.adjustVolume.bind(this))
  }
}