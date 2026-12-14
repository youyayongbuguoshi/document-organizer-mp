const catalog = require('./catalog.js')

function pad(n) {
  return n < 10 ? '0' + n : '' + n
}

function today() {
  const d = new Date()
  return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日'
}

function createSession(type) {
  const cfg = catalog.get(type)
  const first = cfg.questions[0]
  return {
    type: cfg.key,
    title: cfg.name,
    step: 0,
    answers: {},
    done: false,
    updatedAt: Date.now(),
    messages: [
      {
        role: 'assistant',
        text: '已选择「' + cfg.name + '」。我会问 ' + cfg.questions.length + ' 个问题，帮你把事实和证据整理清楚。请注意：我不会承诺胜诉，结果取决于证据和法律认定。\n\n' + first.text
      }
    ]
  }
}

function reply(session, input) {
  if (!session || session.done) return session
  const cfg = catalog.get(session.type)
  const question = cfg.questions[session.step]
  const text = String(input || '').trim()
  if (!text) return session

  session.answers[question.key] = text
  session.messages.push({ role: 'user', text: text })
  session.step += 1
  session.updatedAt = Date.now()

  if (session.step < cfg.questions.length) {
    session.messages.push({
      role: 'assistant',
      text: '收到。接下来：' + cfg.questions[session.step].text
    })
  } else {
    session.done = true
    session.messages.push({
      role: 'assistant',
      text: '信息已收集完成。请到「材料文书」页查看证据清单和草稿；确认无误后可在「我的」页保存案件。建议提交前由专业律师复核。'
    })
  }
  return session
}

function buildChecklist(session) {
  const cfg = catalog.get(session.type)
  return cfg.evidence.map(function (name) {
    return { name: name, checked: false, file: '' }
  })
}

function buildDocument(session) {
  const cfg = catalog.get(session.type)
  const a = session.answers || {}
  const lines = []
  lines.push(cfg.docTitle)
  lines.push('')
  lines.push('申请人（原告）：__________  联系方式：__________')
  lines.push('被申请人（被告）：' + (a.party || '__________'))
  lines.push('')
  lines.push('一、请求事项')
  lines.push('1. ' + (a.goal || cfg.goalHint) + '；')
  lines.push('2. 由对方承担本案相关费用。')
  lines.push('')
  lines.push('二、事实与理由')
  lines.push('本人于 ' + (a.time || '__________') + ' 遇到上述纠纷，涉及金额约 ' + (a.amount || '__________') + '。关于书面约定：' + (a.agreement || '暂无书面材料') + '。本人已尝试沟通，现依据相关法律法规向' + cfg.authority + '提出本申请，恳请依法处理。')
  lines.push('')
  lines.push('三、证据清单')
  cfg.evidence.forEach(function (item, i) {
    lines.push((i + 1) + '. ' + item)
  })
  lines.push('')
  lines.push('此致')
  lines.push(cfg.authority)
  lines.push('')
  lines.push('申请人：__________')
  lines.push(today())
  lines.push('')
  lines.push('（本文书由AI根据你提供的信息生成，仅为草稿，不构成法律意见，不保证获得支持。）')
  return lines.join('\n')
}

module.exports = {
  createSession: createSession,
  reply: reply,
  buildChecklist: buildChecklist,
  buildDocument: buildDocument,
  today: today
}
