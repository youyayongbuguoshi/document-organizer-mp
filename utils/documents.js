const agent = require('./agent.js')
const catalog = require('./catalog.js')

const TEMPLATES = [
  { key: 'default', name: '默认维权文书', type: 'all', desc: '根据智能体回答自动生成，适合快速使用' },
  { key: 'complaint', name: '投诉书', type: 'all', desc: '向监管部门或平台反映问题' },
  { key: 'arbitration', name: '劳动仲裁申请书', type: 'labor', desc: '工资、加班费、违法解除等劳动争议' },
  { key: 'civil', name: '民事起诉状', type: 'all', desc: '借贷、合同、侵权、租赁等民事案件' },
  { key: 'demand', name: '催告函 / 沟通函', type: 'all', desc: '正式要求对方履行义务，非律师出具' },
  { key: 'repayment', name: '还款协议', type: 'loan', desc: '约定分期还款、违约责任' },
  { key: 'mediation', name: '和解 / 调解协议', type: 'all', desc: '双方协商一致后签署' },
  { key: 'enforcement', name: '强制执行申请书', type: 'all', desc: '生效法律文书未履行时申请执行' },
  { key: 'appeal', name: '民事上诉状', type: 'all', desc: '不服一审判决或裁定时使用' },
  { key: 'answer', name: '民事答辩状', type: 'all', desc: '被起诉后提出答辩意见' },
  { key: 'preservation', name: '财产保全申请书', type: 'all', desc: '申请保全对方财产' },
  { key: 'evidence', name: '证据目录', type: 'all', desc: '整理证据名称、来源和证明目的' }
]

function titleOf(session, template) {
  const cfg = catalog.get(session.type)
  if (template.key === 'default') return cfg.docTitle
  return template.name + '（' + cfg.name + '草稿）'
}

function authorityOf(session, template) {
  const cfg = catalog.get(session.type)
  if (template.key === 'complaint') return cfg.authority
  if (template.key === 'arbitration') return '劳动人事争议仲裁委员会'
  if (template.key === 'civil' || template.key === 'appeal' || template.key === 'answer' || template.key === 'enforcement' || template.key === 'preservation') return '有管辖权的人民法院'
  if (template.key === 'demand' || template.key === 'repayment' || template.key === 'mediation') return '双方协商'
  return cfg.authority
}

function build(session, templateKey, checklist) {
  const template = TEMPLATES.find(function (x) { return x.key === templateKey }) || TEMPLATES[0]
  if (template.key === 'default') return agent.buildDocument(session)
  const cfg = catalog.get(session.type)
  const a = session.answers || {}
  const lines = []
  lines.push(titleOf(session, template))
  lines.push('')
  lines.push('申请人（原告）：__________  联系方式：__________')
  lines.push('被申请人（被告）：' + (a.party || '__________'))
  lines.push('')

  if (template.key === 'evidence') {
    lines.push('证据目录')
    const list = checklist || agent.buildChecklist(session)
    list.forEach(function (item, i) {
      lines.push((i + 1) + '. 证据名称：' + item.name)
      lines.push('   来源/形式：' + (item.file ? '已上传图片' : '待补充'))
      lines.push('   证明目的：' + (item.purpose || '证明相关事实'))
    })
  } else {
    lines.push('请求事项')
    if (template.key === 'demand') {
      lines.push('1. 请于收到本函后 ___ 日内履行：' + (a.goal || cfg.goalHint) + '；')
      lines.push('2. 逾期未履行的，本人将依法投诉、仲裁或起诉。')
    } else if (template.key === 'repayment') {
      lines.push('1. 确认欠款本金 ' + (a.amount || '__________') + '；')
      lines.push('2. 分期还款计划：____ 年 __ 月 __ 日前还 ___ 元，余款于 ____ 年 __ 月 __ 日前付清；')
      lines.push('3. 任一期逾期，债权人可要求一次性清偿全部剩余款项。')
    } else if (template.key === 'mediation') {
      lines.push('1. 双方确认争议事实；')
      lines.push('2. 对方同意：' + (a.goal || '履行相应义务') + '；')
      lines.push('3. 履行后双方就本争议不再追究。')
    } else if (template.key === 'enforcement') {
      lines.push('1. 请求强制执行已生效法律文书确定的义务；')
      lines.push('2. 请求被执行人承担执行费用。')
    } else if (template.key === 'appeal') {
      lines.push('1. 请求撤销或改判一审裁判；')
      lines.push('2. 依法支持上诉人原审诉讼请求。')
    } else if (template.key === 'answer') {
      lines.push('1. 请求驳回对方不当诉讼请求；')
      lines.push('2. 诉讼费用由对方承担。')
    } else if (template.key === 'preservation') {
      lines.push('1. 请求冻结/查封对方价值 ' + (a.amount || '__________') + ' 的财产；')
      lines.push('2. 申请人愿意依法提供担保。')
    } else {
      lines.push('1. ' + (a.goal || cfg.goalHint) + '；')
      lines.push('2. 由对方承担相关费用。')
    }
    lines.push('')
    lines.push('事实与理由')
    lines.push('本人于 ' + (a.time || '__________') + ' 遇到相关纠纷，涉及金额约 ' + (a.amount || '__________') + '。书面约定情况：' + (a.agreement || '暂无书面材料') + '。本人已尝试沟通，现依据相关法律法规提出本申请，恳请依法处理。')
    lines.push('')
    lines.push('证据清单')
    const list = checklist || agent.buildChecklist(session)
    list.forEach(function (item, i) {
      lines.push((i + 1) + '. ' + item.name)
    })
  }

  lines.push('')
  lines.push('此致')
  lines.push(authorityOf(session, template))
  lines.push('')
  lines.push('申请人：__________')
  lines.push(agent.today())
  lines.push('')
  lines.push('（本文书由工具根据你填写的信息生成，仅为草稿，非律师法律意见，不保证被受理或获得支持。）')
  return lines.join('\n')
}

function listFor(type) {
  return TEMPLATES.filter(function (x) { return x.type === 'all' || x.type === type })
}

module.exports = { TEMPLATES: TEMPLATES, build: build, listFor: listFor }
