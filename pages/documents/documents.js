const documents = require('../../utils/documents.js')
const agent = require('../../utils/agent.js')
const store = require('../../utils/store.js')

const app = getApp()

Page({
  data: {
    session: null,
    templates: [],
    selected: 'default',
    document: '',
    selectedName: '',
    aiLoading: false,
    aiSource: ''
  },
  onShow() {
    const session = app.globalData.session
    if (!session) {
      this.setData({ session: null, templates: [], document: '', aiSource: '' })
      return
    }
    const templates = documents.listFor(session.type)
    this.setData({ session: session, templates: templates, selected: 'default', document: '', aiSource: '' })
    this.generate()
  },
  select(e) {
    this.setData({ selected: e.currentTarget.dataset.key })
    this.generate()
  },
  generate() {
    const s = this.data.session
    if (!s) return
    const doc = documents.build(s, this.data.selected, s.checklist)
    const current = this.data.templates.find(function (x) { return x.key === this.data.selected }.bind(this))
    this.setData({ document: doc, selectedName: current ? current.name : '文书', aiSource: '本地模板生成' })
  },
  generateAI() {
    const s = this.data.session
    if (!s || this.data.aiLoading) return
    this.setData({ aiLoading: true, aiSource: '正在请求模型生成...' })
    app.callAIChat({
      mode: 'document',
      type: s.type,
      title: s.title,
      step: s.step,
      answers: s.answers || {},
      checklist: s.checklist || [],
      messages: s.messages || [],
      input: '请根据已收集事实生成或润色所选文书。',
      templateName: this.data.selectedName
    }).then((res) => {
      this.setData({
        document: res.reply,
        aiSource: res.source === 'model' ? ('AI模型 · ' + (res.model || '')) : '本地模板（模型不可用）'
      })
      if (res.degraded) {
        wx.showToast({ title: '模型暂不可用，已用本地模板', icon: 'none' })
      }
    }).catch(() => {
      this.setData({ aiSource: '本地模板（模型接口不可用）' })
    }).finally(() => {
      this.setData({ aiLoading: false })
    })
  },
  copy() {
    if (!this.data.document) return
    wx.setClipboardData({ data: this.data.document })
  },
  saveCase() {
    const s = this.data.session
    if (!s || !s.done) {
      wx.showToast({ title: '请先完成智能体问答', icon: 'none' })
      return
    }
    store.saveCase({
      id: String(Date.now()),
      type: s.type,
      title: s.title + ' · ' + this.data.selectedName,
      date: agent.today(),
      answers: s.answers,
      checklist: s.checklist,
      document: this.data.document
    })
    wx.showToast({ title: '已保存到我的案件', icon: 'success' })
  },
  goMaterials() {
    wx.switchTab({ url: '/pages/materials/materials' })
  }
})
