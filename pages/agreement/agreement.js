const misc = require('../../utils/misc.js')

Page({
  data: {
    tab: 'agreement',
    agreement: misc.USER_AGREEMENT,
    privacy: misc.PRIVACY,
    disclaimer: misc.DISCLAIMER
  },
  switchTab(e) {
    this.setData({ tab: e.currentTarget.dataset.tab })
  }
})
