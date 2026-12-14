const store = require('../../utils/store.js')
const misc = require('../../utils/misc.js')

const app = getApp()

Page({
  data: {
    cases: []
  },
  onShow() {
    this.setData({ cases: store.listCases() })
  },
  viewCase(e) {
    const item = this.data.cases.find(function (x) { return x.id === e.currentTarget.dataset.id })
    if (!item) return
    wx.showModal({
      title: item.title + ' · ' + item.date,
      content: item.document,
      showCancel: false,
      confirmText: '关闭'
    })
  },
  removeCase(e) {
    const id = e.currentTarget.dataset.id
    const that = this
    wx.showModal({
      title: '删除案件',
      content: '删除后无法恢复，确定吗？',
      success(res) {
        if (res.confirm) {
          store.removeCase(id)
          that.setData({ cases: store.listCases() })
        }
      }
    })
  },
  newCase() {
    app.clearSession()
    wx.switchTab({ url: '/pages/index/index' })
  },
  showDisclaimer() {
    wx.navigateTo({ url: '/pages/agreement/agreement' })
  },
  goAgreement() {
    wx.navigateTo({ url: '/pages/agreement/agreement' })
  },
  goFeedback() {
    wx.navigateTo({ url: '/pages/feedback/feedback' })
  },
  goKnowledge() {
    wx.navigateTo({ url: '/pages/knowledge/knowledge' })
  },
  goTools() {
    wx.switchTab({ url: '/pages/tools/tools' })
  },
  goProgress() {
    wx.navigateTo({ url: '/pages/progress/progress' })
  },
  exportAll() {
    const data = {
      cases: store.listCases(),
      session: app.globalData.session,
      feedback: misc.listFeedback()
    }
    wx.setClipboardData({ data: JSON.stringify(data, null, 2) })
  },
  clearAll() {
    const that = this
    wx.showModal({
      title: '清除本地数据',
      content: '将删除所有已保存案件、当前会话和反馈记录，确定吗？',
      success(res) {
        if (res.confirm) {
          store.listCases().forEach(function (item) { store.removeCase(item.id) })
          misc.clearFeedback()
          app.clearSession()
          that.setData({ cases: [] })
          wx.showToast({ title: '已清除', icon: 'success' })
        }
      }
    })
  }
})
