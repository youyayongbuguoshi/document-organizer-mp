const diagnosis = require('./diagnosis.js')

const STAGES = ['协商沟通', '投诉举报', '仲裁/调解', '一审', '二审', '执行']

function ensure(session) {
  if (!session.timeline) {
    session.timeline = { stage: 0, events: [] }
  }
  if (!session.timeline.events) session.timeline.events = []
  return session.timeline
}

function addEvent(session, event) {
  const t = ensure(session)
  t.events.push({
    id: String(Date.now()),
    title: event.title || '新节点',
    date: event.date || diagnosis.formatDate(new Date()),
    note: event.note || '',
    stage: event.stage !== undefined ? event.stage : t.stage
  })
  t.events.sort(function (a, b) {
    return new Date(a.date.replace('年', '-').replace('月', '-').replace('日', '')).getTime() - new Date(b.date.replace('年', '-').replace('月', '-').replace('日', '')).getTime()
  })
  return t
}

function setStage(session, index) {
  const t = ensure(session)
  t.stage = index
  return t
}

function getTodos(session) {
  const t = ensure(session)
  const stage = STAGES[t.stage] || STAGES[0]
  const map = {
    '协商沟通': ['整理事实时间线', '发送书面催告', '保存对方回复'],
    '投诉举报': ['选择投诉渠道', '提交投诉材料', '记录受理编号'],
    '仲裁/调解': ['准备仲裁/调解申请', '整理证据目录', '按时参加程序'],
    '一审': ['提交起诉状与证据', '确认开庭时间', '准备原件核对'],
    '二审': ['在上诉期内提交上诉状', '补充新证据', '等待二审安排'],
    '执行': ['提供被执行人财产线索', '提交强制执行申请', '跟进执行进展']
  }
  return map[stage] || []
}

function getReminders(session) {
  const tips = []
  const a = session.answers || {}
  const lim = diagnosis.checkLimitation(session.type, a.time)
  if (lim.status === '时间紧迫' || lim.status === '可能已超过时效') tips.push(lim.label + '：' + lim.status)
  const t = ensure(session)
  if (t.stage === 0) tips.push('协商阶段注意保留催告记录，可为时效中断提供线索。')
  if (t.stage === 3) tips.push('收到判决后注意上诉期，逾期可能丧失上诉权利。')
  if (t.stage === 5) tips.push('申请强制执行通常应在法定期限内提出。')
  return tips
}

module.exports = { STAGES: STAGES, ensure: ensure, addEvent: addEvent, setStage: setStage, getTodos: getTodos, getReminders: getReminders }
