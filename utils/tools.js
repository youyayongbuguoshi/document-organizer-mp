function num(v) {
  const n = Number(String(v === undefined || v === null ? '' : v).replace(/[^\d.-]/g, ''))
  return isNaN(n) ? 0 : n
}

function money(n) {
  return (Math.round(n * 100) / 100).toFixed(2)
}

function calcLitigationFee(amountText) {
  const x = num(amountText)
  const brackets = [
    [10000, 0, 50],
    [100000, 0.025, 0],
    [200000, 0.02, 0],
    [500000, 0.015, 0],
    [1000000, 0.01, 0],
    [2000000, 0.009, 0],
    [5000000, 0.008, 0],
    [10000000, 0.007, 0],
    [20000000, 0.006, 0],
    [Infinity, 0.005, 0]
  ]
  let last = 0
  let fee = 0
  for (let i = 0; i < brackets.length; i++) {
    const upper = brackets[i][0]
    const rate = brackets[i][1]
    const fixed = brackets[i][2]
    const part = Math.min(Math.max(x - last, 0), upper - last)
    if (part > 0) {
      fee += fixed > 0 && i === 0 ? fixed : part * rate
    }
    if (x <= upper) break
    last = upper === Infinity ? x : upper
  }
  if (x <= 0) return { fee: 0, text: '请输入金额' }
  return { fee: money(fee), text: '预估案件受理费约 ' + money(fee) + ' 元（财产案件，简易或调解结案可能减半）' }
}

function calcEconomic(monthlyText, yearsText, mode) {
  const monthly = num(monthlyText)
  const years = num(yearsText)
  let n = Math.floor(years)
  const remainder = years - n
  if (remainder >= 0.5) n += 1
  else if (remainder >= 0.25) n += 0.5
  let result = 0
  if (mode === '2N') result = monthly * n * 2
  else if (mode === 'N+1') result = monthly * (n + 1)
  else result = monthly * n
  return { value: money(result), text: mode + ' 经济补偿金预估：' + money(result) + ' 元（未考虑当地社平工资三倍封顶等特殊规则）' }
}

function calcOvertime(monthlyText, kind, hoursText) {
  const hourly = num(monthlyText) / 21.75 / 8
  const hours = num(hoursText)
  const rate = kind === 'holiday' ? 3 : kind === 'weekend' ? 2 : 1.5
  const value = hourly * hours * rate
  const label = kind === 'holiday' ? '法定节假日' : kind === 'weekend' ? '休息日' : '工作日延长'
  return { value: money(value), text: label + '加班费预估：' + money(value) + ' 元（按月薪/21.75/8 计算）' }
}

function calcInterest(principalText, rateText, daysText) {
  const p = num(principalText)
  const r = num(rateText) / 100
  const d = num(daysText)
  const value = p * r * d / 365
  return { value: money(value), text: '简单利息预估：' + money(value) + ' 元（按单利计算，约定优先）' }
}

function calcTraffic(data) {
  const items = [
    ['医疗费', num(data.medical)],
    ['误工费', num(data.lost)],
    ['护理费', num(data.nursing)],
    ['交通费', num(data.transport)],
    ['车辆维修费', num(data.repair)],
    ['其他损失', num(data.other)]
  ]
  const total = items.reduce(function (s, x) { return s + x[1] }, 0)
  const detail = items.map(function (x) { return x[0] + ' ' + money(x[1]) + ' 元' }).join('，')
  return { value: money(total), text: '赔偿项目合计：' + money(total) + ' 元（' + detail + '；责任比例需另行扣除）' }
}

function calcChildSupport(incomeText, childrenText) {
  const income = num(incomeText)
  const children = num(childrenText)
  let ratio = children <= 1 ? 0.25 : 0.4
  const value = income * ratio
  return { value: money(value), text: '抚养费月额预估：' + money(value) + ' 元（一般按收入 20%—30%，两个子女以上可适当提高，最高通常不超过 50%）' }
}

function addDays(dateText, daysText) {
  const d = require('./diagnosis.js').parseDate(dateText)
  const days = num(daysText)
  if (!d) return { text: '请输入有效日期' }
  d.setDate(d.getDate() + days)
  return { text: require('./diagnosis.js').formatDate(d) }
}

module.exports = {
  num: num,
  money: money,
  calcLitigationFee: calcLitigationFee,
  calcEconomic: calcEconomic,
  calcOvertime: calcOvertime,
  calcInterest: calcInterest,
  calcTraffic: calcTraffic,
  calcChildSupport: calcChildSupport,
  addDays: addDays
}
