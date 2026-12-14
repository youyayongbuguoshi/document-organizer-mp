const catalog = require('../../utils/catalog.js')
const agent = require('../../utils/agent.js')

const app = getApp()

Page({
  data: {
    disputes: catalog.all(),
    cases: 0
  },
  onShow() {
    const cases = require('../../utils/store.js').listCases()
    this.setData({ cases: cases.length })
  },
  start(e) {
    const type = e.currentTarget.dataset.type
    const session = agent.createSession(type)
    app.saveSession(session)
    wx.switchTab({ url: '/pages/chat/chat' })
  },
  goCases() {
    wx.switchTab({ url: '/pages/mine/mine' })
  },
  goDiagnose() {
    wx.navigateTo({ url: '/pages/diagnose/diagnose' })
  },
  goTools() {
    wx.switchTab({ url: '/pages/tools/tools' })
  },
  goKnowledge() {
    wx.navigateTo({ url: '/pages/knowledge/knowledge' })
  }
})
