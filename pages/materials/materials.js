const agent = require('../../utils/agent.js')
const store = require('../../utils/store.js')
const diagnosis = require('../../utils/diagnosis.js')

const app = getApp()

Page({
  data: {
    session: null,
    tab: 'checklist',
    checklist: [],
    document: '',
    doneCount: 0,
    score: null,
    riskTips: [],
    newEvidence: ''
  },
  onShow() {
    const session = app.globalData.session
    if (!session) {
      this.setData({ session: null, checklist: [], document: '', score: null, riskTips: [] })
      return
    }
    if (!session.checklist) {
      session.checklist = agent.buildChecklist(session)
      app.saveSession(session)
    }
    const done = session.checklist.filter(function (item) { return item.checked }).length
    this.setData({
      session: session,
      checklist: session.checklist,
      document: session.done ? agent.buildDocument(session) : '',
      doneCount: done,
      score: diagnosis.evidenceScore(session.checklist),
      riskTips: diagnosis.riskTips(session)
    })
  },
  switchTab(e) {
    this.setData({ tab: e.currentTarget.dataset.tab })
  },
  refreshScore() {
    const s = this.data.session
    if (!s) return
    s.checklist = this.data.checklist
    app.saveSession(s)
    this.setData({
      doneCount: this.data.checklist.filter(function (item) { return item.checked }).length,
      score: diagnosis.evidenceScore(this.data.checklist)
    })
  },
  toggleCheck(e) {
    const index = e.currentTarget.dataset.index
    const key = 'checklist[' + index + '].checked'
    const patch = {}
    patch[key] = !this.data.checklist[index].checked
    this.setData(patch, () => {
      this.refreshScore()
    })
  },
  upload(e) {
    const index = e.currentTarget.dataset.index
    const that = this
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success(res) {
        const path = res.tempFiles[0].tempFilePath
        that.setData({ ['checklist[' + index + '].file']: path }, () => {
          that.refreshScore()
          wx.showToast({ title: '已关联证据图片', icon: 'success' })
        })
      }
    })
  },
  onNewEvidence(e) {
    this.setData({ newEvidence: e.detail.value })
  },
  addEvidence() {
    const name = this.data.newEvidence.trim()
    if (!name) {
      wx.showToast({ title: '请输入证据名称', icon: 'none' })
      return
    }
    const list = this.data.checklist.concat([{ name: name, checked: false, file: '', purpose: '自定义补充证据' }])
    this.setData({ checklist: list, newEvidence: '' }, () => this.refreshScore())
    wx.showToast({ title: '已添加', icon: 'success' })
  },
  exportDirectory() {
    const lines = ['证据目录', '案件类型：' + (this.data.session ? this.data.session.title : ''), '']
    this.data.checklist.forEach(function (item, i) {
      lines.push((i + 1) + '. ' + item.name)
      lines.push('   来源/形式：' + (item.file ? '已上传图片' : '待补充'))
      lines.push('   证明目的：' + (item.purpose || '证明相关事实'))
    })
    wx.setClipboardData({ data: lines.join('\n') })
  },
  copyDocument() {
    if (!this.data.document) return
    wx.setClipboardData({ data: this.data.document })
  },
  saveCase() {
    const s = this.data.session
    if (!s || !s.done) {
      wx.showToast({ title: '请先完成智能体问答', icon: 'none' })
      return
    }
    s.checklist = this.data.checklist
    const record = {
      id: String(s.updatedAt || Date.now()),
      type: s.type,
      title: s.title,
      date: agent.today(),
      answers: s.answers,
      checklist: s.checklist,
      document: agent.buildDocument(s),
      timeline: s.timeline || null
    }
    store.saveCase(record)
    wx.showToast({ title: '案件已保存', icon: 'success' })
  },
  goChat() {
    wx.switchTab({ url: '/pages/chat/chat' })
  },
  goDocuments() {
    wx.navigateTo({ url: '/pages/documents/documents' })
  },
  goProgress() {
    wx.navigateTo({ url: '/pages/progress/progress' })
  }
})
