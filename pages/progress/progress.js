const timeline = require('../../utils/timeline.js')

const app = getApp()

Page({
  data: {
    session: null,
    stages: timeline.STAGES,
    current: 0,
    todos: [],
    reminders: [],
    events: [],
    title: '',
    date: '',
    note: ''
  },
  onShow() {
    const s = app.globalData.session
    if (!s) {
      this.setData({ session: null })
      return
    }
    const t = timeline.ensure(s)
    app.saveSession(s)
    this.refresh(s, t)
  },
  refresh(s, t) {
    const tl = t || timeline.ensure(s)
    this.setData({
      session: s,
      current: tl.stage,
      todos: timeline.getTodos(s),
      reminders: timeline.getReminders(s),
      events: tl.events
    })
  },
  setStage(e) {
    const s = this.data.session
    if (!s) return
    const t = timeline.setStage(s, Number(e.currentTarget.dataset.index))
    app.saveSession(s)
    this.refresh(s, t)
  },
  onField(e) {
    this.setData({ [e.currentTarget.dataset.field]: e.detail.value })
  },
  addEvent() {
    const s = this.data.session
    if (!s || !this.data.title.trim()) {
      wx.showToast({ title: '请输入节点标题', icon: 'none' })
      return
    }
    const t = timeline.addEvent(s, {
      title: this.data.title,
      date: this.data.date || new Date().toLocaleDateString(),
      note: this.data.note
    })
    app.saveSession(s)
    this.setData({ title: '', note: '' })
    this.refresh(s, t)
    wx.showToast({ title: '节点已添加', icon: 'success' })
  },
  goMaterials() {
    wx.switchTab({ url: '/pages/materials/materials' })
  }
})
