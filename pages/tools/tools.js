const tools = require('../../utils/tools.js')

const TOOLS = [
  { key: 'fee', name: '诉讼费计算', desc: '按标的额预估案件受理费' },
  { key: 'economic', name: '经济补偿金', desc: 'N / N+1 / 2N 计算' },
  { key: 'overtime', name: '加班费计算', desc: '工作日 / 休息日 / 节假日' },
  { key: 'interest', name: '借贷利息', desc: '单利与逾期利息估算' },
  { key: 'traffic', name: '交通事故赔偿', desc: '多项损失合计' },
  { key: 'support', name: '抚养费估算', desc: '按收入比例估算' },
  { key: 'deadline', name: '期限计算', desc: '从某日起算 N 天后' }
]

Page({
  data: {
    tools: TOOLS,
    active: 'fee',
    form: {},
    result: '',
    modes: ['N', 'N+1', '2N'],
    modeIndex: 0,
    overtimeKinds: ['工作日延长', '休息日', '法定节假日'],
    overtimeIndex: 0
  },
  select(e) {
    this.setData({ active: e.currentTarget.dataset.key, form: {}, result: '' })
  },
  onField(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ ['form.' + field]: e.detail.value })
  },
  onMode(e) {
    this.setData({ modeIndex: Number(e.detail.value) })
  },
  onOvertimeKind(e) {
    this.setData({ overtimeIndex: Number(e.detail.value) })
  },
  calculate() {
    const f = this.data.form
    let r = { text: '请填写完整信息' }
    if (this.data.active === 'fee') r = tools.calcLitigationFee(f.amount)
    else if (this.data.active === 'economic') r = tools.calcEconomic(f.monthly, f.years, this.data.modes[this.data.modeIndex])
    else if (this.data.active === 'overtime') {
      const kind = ['weekday', 'weekend', 'holiday'][this.data.overtimeIndex]
      r = tools.calcOvertime(f.monthly, kind, f.hours)
    } else if (this.data.active === 'interest') r = tools.calcInterest(f.principal, f.rate, f.days)
    else if (this.data.active === 'traffic') r = tools.calcTraffic(f)
    else if (this.data.active === 'support') r = tools.calcChildSupport(f.income, f.children)
    else if (this.data.active === 'deadline') r = tools.addDays(f.date, f.days)
    this.setData({ result: r.text })
  },
  copy() {
    if (!this.data.result) return
    wx.setClipboardData({ data: this.data.result })
  }
})
