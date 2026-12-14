const agent = require('../../utils/agent.js')
const catalog = require('../../utils/catalog.js')
const diagnosis = require('../../utils/diagnosis.js')

const app = getApp()

Page({
  data: {
    session: null,
    input: '',
    scrollToView: '',
    quickReplies: ['有', '没有', '大约几千元', '不清楚'],
    progress: 0,
    riskTips: [],
    evidenceScore: null,
    aiLoading: false,
    aiSource: ''
  },
  onShow() {
    const session = app.globalData.session
    if (!session) {
      this.setData({ session: null, progress: 0, riskTips: [], evidenceScore: null })
      return
    }
    this.setData({
      session: session,
      progress: Math.round((session.step / catalog.get(session.type).questions.length) * 100),
      scrollToView: 'msg-' + (session.messages.length - 1),
      riskTips: diagnosis.riskTips(session),
      evidenceScore: diagnosis.evidenceScore(session.checklist)
    })
  },
  onInput(e) {
    this.setData({ input: e.detail.value })
  },
  quickFill(e) {
    this.setData({ input: e.currentTarget.dataset.text })
  },
  buildPayload(session, input, mode, templateName) {
    return {
      mode: mode || 'guide',
      type: session.type,
      title: session.title,
      step: session.step,
      answers: session.answers || {},
      checklist: session.checklist || [],
      messages: session.messages || [],
      input: input || '',
      templateName: templateName || ''
    }
  },
  send() {
    const text = this.data.input.trim()
    if (!text || !this.data.session || this.data.session.done || this.data.aiLoading) return

    const session = agent.reply(this.data.session, text)
    app.saveSession(session)
    this.setData({
      session: session,
      input: '',
      progress: Math.round((session.step / catalog.get(session.type).questions.length) * 100),
      scrollToView: 'msg-' + (session.messages.length - 1),
      riskTips: diagnosis.riskTips(session),
      evidenceScore: diagnosis.evidenceScore(session.checklist),
      aiLoading: true,
      aiSource: '正在请求模型...'
    })

    app.callAIChat(this.buildPayload(session, text, 'guide'))
      .then((res) => {
        const s = this.data.session
        s.messages[s.messages.length - 1] = {
          role: 'assistant',
          text: res.reply,
          source: res.source === 'model' ? ('AI模型' + (res.model ? ' · ' + res.model : '')) : '本地规则（模型不可用）'
        }
        app.saveSession(s)
        this.setData({
          session: s,
          scrollToView: 'msg-' + (s.messages.length - 1),
          aiSource: s.messages[s.messages.length - 1].source
        })
        if (res.degraded) {
          wx.showToast({ title: '模型暂不可用，已用本地规则', icon: 'none' })
        }
      })
      .catch(() => {
        this.setData({ aiSource: '本地规则（模型接口不可用）', aiLoading: false })
      })
      .finally(() => {
        this.setData({ aiLoading: false })
      })
  },
  aiAdvice() {
    const s = this.data.session
    if (!s || this.data.aiLoading) return
    s.messages.push({ role: 'user', text: '请根据已收集的信息，给出风险提示和维权路径建议。' })
    app.saveSession(s)
    this.setData({ session: s, aiLoading: true, aiSource: '正在请求模型...', scrollToView: 'msg-' + (s.messages.length - 1) })

    app.callAIChat(this.buildPayload(s, '请给出风险提示和维权路径建议。', 'advice'))
      .then((res) => {
        const cur = this.data.session
        cur.messages.push({
          role: 'assistant',
          text: res.reply,
          source: res.source === 'model' ? ('AI模型建议 · ' + (res.model || '')) : '本地规则（模型不可用）'
        })
        app.saveSession(cur)
        this.setData({ session: cur, scrollToView: 'msg-' + (cur.messages.length - 1), aiSource: cur.messages[cur.messages.length - 1].source })
      })
      .catch((err) => {
        const cur = this.data.session
        cur.messages.push({
          role: 'assistant',
          text: '模型建议暂不可用。当前版本仍可继续查看证据清单和文书草稿；涉及重大案件建议咨询执业律师。',
          source: '本地规则'
        })
        app.saveSession(cur)
        this.setData({ session: cur, scrollToView: 'msg-' + (cur.messages.length - 1), aiSource: '本地规则' })
      })
      .finally(() => {
        this.setData({ aiLoading: false })
      })
  },
  reset() {
    wx.showModal({
      title: '重新开始',
      content: '当前对话会被清除，确定吗？',
      success: (res) => {
        if (res.confirm) {
          app.clearSession()
          this.onShow()
        }
      }
    })
  },
  goHome() {
    wx.switchTab({ url: '/pages/index/index' })
  },
  goMaterials() {
    wx.switchTab({ url: '/pages/materials/materials' })
  },
  goDocuments() {
    wx.navigateTo({ url: '/pages/documents/documents' })
  },
  goProgress() {
    wx.navigateTo({ url: '/pages/progress/progress' })
  }
})
