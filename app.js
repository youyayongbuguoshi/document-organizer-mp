App({
  globalData: {
    session: null,
    useRemote: true,
    apiBase: 'http://127.0.0.1:8000'
  },
  onLaunch() {
    try {
      const cached = wx.getStorageSync('legal_agent_session')
      if (cached && cached.type) this.globalData.session = cached
    } catch (e) {
      this.globalData.session = null
    }
  },
  saveSession(session) {
    this.globalData.session = session
    try {
      wx.setStorageSync('legal_agent_session', session)
    } catch (e) {}
  },
  clearSession() {
    this.globalData.session = null
    try {
      wx.removeStorageSync('legal_agent_session')
    } catch (e) {}
  },
  callAIChat(payload) {
    return new Promise((resolve, reject) => {
      if (!this.globalData.useRemote) {
        reject(new Error('远程智能体未启用'))
        return
      }
      wx.request({
        url: this.globalData.apiBase + '/api/chat',
        method: 'POST',
        timeout: 45000,
        header: {
          'content-type': 'application/json'
        },
        data: payload,
        success(res) {
          if (res.statusCode === 200 && res.data && res.data.reply) {
            resolve(res.data)
          } else {
            reject(new Error((res.data && res.data.error) || ('接口异常：' + res.statusCode)))
          }
        },
        fail(err) {
          reject(err)
        }
      })
    })
  }
})
