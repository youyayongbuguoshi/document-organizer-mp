const catalog = require('./catalog.js')

const KEYWORDS = {
  labor: ['工资', '拖欠工资', '加班', '辞退', '开除', '劳动合同', '社保', '劳动', '公司', '老板', '离职', '赔偿金'],
  loan: ['借条', '借钱', '借款', '欠款', '还钱', '贷款', '利息', '转账', '催收', '债务人'],
  consumer: ['退款', '退货', '商家', '购物', '买到', '假货', '虚假宣传', '12315', '消费', '客服', '订单'],
  traffic: ['车祸', '交通事故', '撞车', '肇事', '交警', '认定书', '医疗费', '修车', '保险公司'],
  rent: ['租房', '房东', '押金', '租金', '退房', '房屋', '中介', '租赁合同', '漏水'],
  tort: ['名誉', '肖像', '造谣', '侮辱', '诽谤', '照片', '侵权', '平台', '删除', '隐私'],
  family: ['离婚', '结婚', '抚养', '孩子', '财产分割', '家暴', '配偶', '婚姻', '彩礼', '继承'],
  contract: ['合同', '违约', '货款', '服务', '履行', '解除', '违约金', '定金', '合作', '工程']
}

const LIMITS = {
  labor: { years: 1, label: '劳动仲裁时效一般为 1 年', note: '从知道或应当知道权利被侵害之日起算；劳动关系存续期间拖欠劳动报酬有特殊规则。' },
  loan: { years: 3, label: '普通诉讼时效一般为 3 年', note: '约定还款期的，从到期日起算；催收、承认债务可能导致时效中断。' },
  consumer: { years: 3, label: '普通诉讼时效一般为 3 年', note: '发现质量问题后应尽快维权，并保留购买和沟通记录。' },
  traffic: { years: 3, label: '人身损害赔偿诉讼时效一般为 3 年', note: '以事故认定、治疗终结等时间节点综合判断。' },
  rent: { years: 3, label: '普通诉讼时效一般为 3 年', note: '押金返还通常从约定返还期限届满起算。' },
  tort: { years: 3, label: '普通诉讼时效一般为 3 年', note: '侵权内容持续存在的，建议尽早固定证据。' },
  family: { years: 0, label: '婚姻家事案件需结合具体诉求判断', note: '不同诉求规则不同，建议咨询律师。' },
  contract: { years: 3, label: '普通诉讼时效一般为 3 年', note: '从违约事实发生或约定期限届满起算。' }
}

function parseDate(text) {
  if (!text) return null
  const s = String(text)
  let m = s.match(/(\d{4})[年\-/.](\d{1,2})[月\-/.](\d{1,2})/)
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return null
}

function formatDate(d) {
  if (!d) return '未知'
  return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日'
}

function diagnose(text) {
  const s = String(text || '')
  const results = []
  Object.keys(KEYWORDS).forEach(function (key) {
    let score = 0
    const matched = []
    KEYWORDS[key].forEach(function (word) {
      if (s.indexOf(word) >= 0) {
        score += word.length >= 3 ? 3 : 2
        matched.push(word)
      }
    })
    if (score > 0) {
      const cfg = catalog.get(key)
      results.push({ key: key, name: cfg.name, score: score, matched: matched })
    }
  })
  results.sort(function (a, b) { return b.score - a.score })
  if (!results.length) {
    return { key: '', name: '未识别', confidence: 0, matched: [], all: [] }
  }
  const total = results.reduce(function (sum, item) { return sum + item.score }, 0)
  results.forEach(function (item) {
    item.confidence = Math.round((item.score / total) * 100)
  })
  return { key: results[0].key, name: results[0].name, confidence: results[0].confidence, matched: results[0].matched, all: results }
}

function quickRoute(type, amountText, hasEvidence) {
  const cfg = catalog.get(type)
  const amount = Number(String(amountText || '').replace(/[^\d.]/g, '')) || 0
  const route = cfg.key === 'labor' ? '劳动仲裁 / 劳动监察投诉' : cfg.key === 'consumer' ? '平台投诉 / 12315' : '协商 → 调解 / 投诉 → 诉讼'
  const steps = [
    '先固定证据并整理时间线',
    cfg.key === 'labor' ? '准备仲裁申请书，向用工所在地仲裁委申请' : cfg.key === 'consumer' ? '通过平台或 12315 提交投诉' : '发送书面催告，保留送达记录',
    amount < 10000 ? '金额较小可优先考虑协商或调解' : '金额较大建议咨询律师复核材料',
    hasEvidence ? '按证据清单补强缺失项' : '先补齐关键证据再提交'
  ]
  return { route: route, steps: steps, reason: '基于纠纷类型、金额和证据情况给出的初步建议，不构成法律意见。' }
}

function checkLimitation(type, dateText) {
  const rule = LIMITS[type] || LIMITS.contract
  const start = parseDate(dateText)
  if (!start || !rule.years) {
    return { status: '需人工判断', label: rule.label, note: rule.note, deadline: '需结合具体诉求判断', remaining: null }
  }
  const deadline = new Date(start.getFullYear() + rule.years, start.getMonth(), start.getDate())
  const remaining = Math.ceil((deadline.getTime() - Date.now()) / 86400000)
  let status = '时间较充裕'
  if (remaining < 0) status = '可能已超过时效'
  else if (remaining <= 30) status = '时间紧迫'
  else if (remaining <= 180) status = '建议尽快处理'
  return { status: status, label: rule.label, note: rule.note, deadline: formatDate(deadline), remaining: remaining }
}

function evidenceScore(list) {
  const arr = list || []
  if (!arr.length) return { percent: 0, level: '未整理', done: 0, total: 0 }
  const done = arr.filter(function (x) { return x.checked }).length
  const percent = Math.round((done / arr.length) * 100)
  let level = '较弱'
  if (percent >= 80) level = '较充分'
  else if (percent >= 50) level = '一般'
  return { percent: percent, level: level, done: done, total: arr.length }
}

function jurisdiction(type, city) {
  const cfg = catalog.get(type)
  const base = city ? '你填写的地区：' + city : '你的所在地'
  const map = {
    labor: base + '的劳动人事争议仲裁委员会',
    consumer: base + '的市场监督管理部门或 12315 平台',
    traffic: '事故发生地或被告所在地的公安机关交通管理部门 / 人民法院',
    rent: '房屋所在地人民法院',
    family: '被告住所地或婚姻登记地人民法院',
    contract: '被告住所地或合同履行地人民法院',
    tort: '侵权行为地或被告住所地人民法院',
    loan: '被告住所地或接收货币一方所在地人民法院'
  }
  return { authority: cfg.authority, suggestion: map[type] || map.contract, note: '管辖规则较复杂，提交前请核实最新规定和当地要求。' }
}

function riskTips(session) {
  const tips = []
  if (!session) return tips
  const a = session.answers || {}
  if (!a.time) tips.push('未填写发生时间，无法初判诉讼时效。')
  if (!a.party) tips.push('对方主体信息不完整，可能导致无法立案或送达。')
  if (!a.amount) tips.push('金额不明确，诉求和诉讼费计算可能不准确。')
  const check = checkLimitation(session.type, a.time)
  if (check.status === '可能已超过时效') tips.push('按填写时间计算可能超过时效，请核实是否存在中断情形。')
  if (a.agreement && a.agreement.indexOf('没有') >= 0) tips.push('缺少书面约定，需重点准备聊天记录、转账记录等间接证据。')
  return tips
}

module.exports = {
  diagnose: diagnose,
  quickRoute: quickRoute,
  checkLimitation: checkLimitation,
  evidenceScore: evidenceScore,
  jurisdiction: jurisdiction,
  riskTips: riskTips,
  parseDate: parseDate,
  formatDate: formatDate
}
