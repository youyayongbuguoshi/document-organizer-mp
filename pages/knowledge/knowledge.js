const kb = require('../../utils/knowledge.js')

Page({
  data: {
    tab: 'flow',
    keyword: '',
    flows: kb.FLOWS,
    faq: kb.FAQ,
    terms: kb.TERMS,
    laws: kb.LAWS,
    cases: kb.CASES,
    results: []
  },
  switchTab(e) {
    this.setData({ tab: e.currentTarget.dataset.tab })
  },
  onInput(e) {
    this.setData({ keyword: e.detail.value })
  },
  search() {
    this.setData({ results: kb.search(this.data.keyword) })
  },
  showFlow(e) {
    const item = this.data.flows[e.currentTarget.dataset.index]
    wx.showModal({ title: item.title, content: item.content, showCancel: false })
  },
  showFaq(e) {
    const item = this.data.faq[e.currentTarget.dataset.index]
    wx.showModal({ title: item.q, content: item.a, showCancel: false })
  },
  showTerm(e) {
    const item = this.data.terms[e.currentTarget.dataset.index]
    wx.showModal({ title: item.t, content: item.d, showCancel: false })
  },
  showLaw(e) {
    const item = this.data.laws[e.currentTarget.dataset.index]
    wx.showModal({ title: item.title, content: item.content + '\n\n' + item.tip, showCancel: false })
  },
  showCase(e) {
    const item = this.data.cases[e.currentTarget.dataset.index]
    wx.showModal({ title: item.title, content: item.content, showCancel: false })
  },
  showResult(e) {
    const item = this.data.results[e.currentTarget.dataset.index]
    wx.showModal({ title: item.title, content: item.content, showCancel: false })
  }
})
