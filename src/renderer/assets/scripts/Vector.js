
export class Vector2 {
    x
    y
    constructor(x = 0, y = 0) {
        this.x = x
        this.y = y
    }
    add(v) {
        return new Vector2(this.x + v.x, this.y + v.y)
    }
    doAdd(v) {
        this.x += v.x
        this.y += v.y
        return this
    }
    sub(v) {
        return new Vector2(this.x - v.x, this.y - v.y)
    }
    mul(s) {
        return new Vector2(this.x * s, this.y * s)
    }
    div(s) {
        return new Vector2(this.x / s, this.y / s)
    }
    doMul(s) {
        this.x *= s
        this.y *= s
        return this
    }
    doDiv(s) {
        this.x /= s
        this.y /= s
        return this
    }
    dot(v) {
        return this.x * v.x + this.y * v.y
    }
    length() {
        return Math.hypot(this.x, this.y)
    }
    normalize() {
        const len = this.length()
        return len === 0 ? new Vector2(0, 0) : this.div(len)
    }
    doNormalize() {
        const len = this.length()
        if (len === 0) {
            this.x = 0
            this.y = 0
            return this
        }
        return this.doDiv(len)
    }
    angle() {
        return Math.atan2(this.y, this.x)
    }
    rotate(angle) {
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        return new Vector2(this.x * cos - this.y * sin, this.x * sin + this.y * cos)
    }
    distanceTo(v) {
        return this.sub(v).length()
    }
    clone() {
        return new Vector2(this.x, this.y)
    }
    copy(v) {
        this.x = v.x
        this.y = v.y
        return this
    }
    set(x, y) {
        this.x = x
        this.y = y
        return this
    }
    equals(v, eps = 1e-6) {
        return Math.abs(this.x - v.x) <= eps && Math.abs(this.y - v.y) <= eps
    }
    toArray() {
        return [this.x, this.y]
    }
    static fromArray(arr, offset = 0) {
        return new Vector2(arr[offset] || 0, arr[offset + 1] || 0)
    }
    lerp(v, t) {
        return new Vector2(this.x + (v.x - this.x) * t, this.y + (v.y - this.y) * t)
    }
    toString() {
        return `Vector2(${this.x}, ${this.y})`
    }
}

export class Vector3 {
    x
    y
    z
    constructor(x = 0, y = 0, z = 0) {
        this.x = x
        this.y = y
        this.z = z
    }
    set(x, y, z) {
        this.x = x
        this.y = y
        this.z = z
        return this
    }
    copy(v) {
        this.x = v.x
        this.y = v.y
        this.z = v.z
        return this
    }
    add(v) {
        return new Vector3(this.x + v.x, this.y + v.y, this.z + v.z)
    }
    doAdd(v) {
        this.x += v.x
        this.y += v.y
        this.z += v.z
        return this
    }
    sub(v) {
        return new Vector3(this.x - v.x, this.y - v.y, this.z - v.z)
    }
    doSub(v) {
        this.x -= v.x
        this.y -= v.y
        this.z -= v.z
        return this
    }
    mul(s) {
        return new Vector3(this.x * s, this.y * s, this.z * s)
    }
    doMul(s) {
        this.x *= s
        this.y *= s
        this.z *= s
        return this
    }
    div(s) {
        return new Vector3(this.x / s, this.y / s, this.z / s)
    }
    doDiv(s) {
        this.x /= s
        this.y /= s
        this.z /= s
        return this
    }
    dot(v) {
        return this.x * v.x + this.y * v.y + this.z * v.z
    }
    cross(v) {
        return new Vector3(
            this.y * v.z - this.z * v.y,
            this.z * v.x - this.x * v.z,
            this.x * v.y - this.y * v.x
        )
    }
    rotate(axis, angle) {
        const unitAxis = axis.normalize()
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        const dot = this.dot(unitAxis)
        const cross = this.cross(unitAxis)
        const base = unitAxis.mul(dot)
        return base.add(this.sub(base).mul(cos).add(cross.mul(sin)))
    }
    length() {
        return Math.hypot(this.x, this.y, this.z)
    }
    distanceTo(v) {
        return this.sub(v).length()
    }
    normalize() {
        const len = this.length()
        return len === 0 ? new Vector3(0, 0, 0) : this.div(len)
    }
    doNormalize() {
        const len = this.length()
        if (len === 0) {
            this.x = this.y = this.z = 0
            return this
        }
        return this.doDiv(len)
    }
    clone() {
        return new Vector3(this.x, this.y, this.z)
    }
    equals(v, eps = 1e-6) {
        return (
            Math.abs(this.x - v.x) <= eps &&
            Math.abs(this.y - v.y) <= eps &&
            Math.abs(this.z - v.z) <= eps
        )
    }
    toArray() {
        return [this.x, this.y, this.z]
    }
    static fromArray(arr, offset = 0) {
        return new Vector3(arr[offset] || 0, arr[offset + 1] || 0, arr[offset + 2] || 0)
    }
    toString() {
        return `Vector3(${this.x}, ${this.y}, ${this.z})`
    }
}

