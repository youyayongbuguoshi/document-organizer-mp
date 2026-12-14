const misc = require('../../utils/misc.js')

Page({
  data: {
    content: '',
    list: []
  },
  onShow() {
    this.setData({ list: misc.listFeedback() })
  },
  onInput(e) {
    this.setData({ content: e.detail.value })
  },
  submit() {
    if (!this.data.content.trim()) {
      wx.showToast({ title: '请输入反馈内容', icon: 'none' })
      return
    }
    this.setData({ list: misc.addFeedback(this.data.content.trim()), content: '' })
    wx.showToast({ title: '已记录反馈', icon: 'success' })
  },
  clear() {
    const that = this
    wx.showModal({
      title: '清空反馈',
      content: '确定清空本地反馈记录吗？',
      success(res) {
        if (res.confirm) {
          misc.clearFeedback()
          that.setData({ list: [] })
        }
      }
    })
  },
  goHome() {
    wx.switchTab({ url: '/pages/index/index' })
  }
})
