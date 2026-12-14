const diagnosis = require('../../utils/diagnosis.js')
const agent = require('../../utils/agent.js')
const catalog = require('../../utils/catalog.js')

const app = getApp()

Page({
  data: {
    input: '',
    result: null,
    quickType: 'labor',
    types: [],
    typeIndex: 0,
    amount: '',
    hasEvidence: true,
    route: null,
    limitation: null
  },
  onLoad() {
    const types = catalog.all()
    this.setData({
      types: types,
      quickType: types[0].key
    })
  },
  onInput(e) {
    this.setData({ input: e.detail.value })
  },
  run() {
    if (!this.data.input.trim()) {
      wx.showToast({ title: '请先描述你的问题', icon: 'none' })
      return
    }
    const result = diagnosis.diagnose(this.data.input)
    this.setData({ result: result })
    if (result.key) {
      const limitation = diagnosis.checkLimitation(result.key, this.extractDate(this.data.input))
      this.setData({ limitation: limitation })
    }
  },
  extractDate(text) {
    const m = String(text).match(/(\d{4})[年\-/.](\d{1,2})[月\-/.](\d{1,2})/)
    return m ? m[0] : ''
  },
  onTypeChange(e) {
    const idx = Number(e.detail.value)
    this.setData({ typeIndex: idx, quickType: this.data.types[idx].key })
  },
  onAmount(e) {
    this.setData({ amount: e.detail.value })
  },
  toggleEvidence(e) {
    this.setData({ hasEvidence: e.detail.value })
  },
  quickRun() {
    const route = diagnosis.quickRoute(this.data.quickType, this.data.amount, this.data.hasEvidence)
    const limitation = diagnosis.checkLimitation(this.data.quickType, '')
    this.setData({ route: route, limitation: limitation })
  },
  startChat() {
    const key = this.data.result && this.data.result.key ? this.data.result.key : this.data.quickType
    if (!key) return
    const session = agent.createSession(key)
    app.saveSession(session)
    wx.switchTab({ url: '/pages/chat/chat' })
  },
  goKnowledge() {
    wx.navigateTo({ url: '/pages/knowledge/knowledge' })
  }
})
