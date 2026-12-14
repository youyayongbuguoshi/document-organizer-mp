const KEY = 'legal_assistant_feedback'

const USER_AGREEMENT = [
  '一、服务说明',
  '本小程序提供法律纠纷信息整理、证据清单生成、文书草稿辅助和法律工具计算功能。本工具不是律师事务所，不构成律师法律服务。',
  '',
  '二、使用限制',
  '你应保证填写的信息真实、合法、准确。请勿利用本工具生成虚假材料、虚假陈述或用于违反法律法规的目的。',
  '',
  '三、责任限制',
  '本工具不承诺胜诉、不保证文书被受理或获得支持。结果取决于事实、证据、法律适用和相关机关认定。',
  '',
  '四、专业建议',
  '涉及重大财产、人身关系、诉讼时效或复杂案件，请及时咨询执业律师。',
  '',
  '五、协议更新',
  '本工具可能根据法律法规和产品调整更新本协议，继续使用即视为接受更新后的协议。'
].join('\n')

const PRIVACY = [
  '一、信息收集',
  '本小程序会在你主动使用后收集你填写的纠纷事实、证据图片、计算参数等信息，用于生成本地清单和草稿。',
  '',
  '二、设备权限',
  '上传证据时，我们会在你主动选择后访问相册或摄像头；如后续支持语音输入，会在你授权后使用麦克风。拒绝授权不影响浏览其他功能。',
  '',
  '三、智能体服务',
  '当你使用智能问答、AI建议或AI文书生成功能时，纠纷类型、你填写的事实、对话记录、证据名称和证据准备状态会发送到你部署的后端服务，并由后端转发给所配置的大模型服务商，用于生成回答、建议和文书草稿。API Key 仅保存在服务端环境变量中，不会下发到小程序前端。',
  '',
  '四、数据存储',
  '案件和会话数据优先保存在你的设备本地。使用联网智能体功能时，相关数据会经过后端服务处理；具体保存期限以服务部署方的设置为准。',
  '',
  '五、数据删除',
  '你可以在“我的”页面删除案件，也可以清除小程序缓存。删除后本地数据无法恢复；已发送至第三方模型服务的数据，以该服务商的留存规则为准。',
  '',
  '六、敏感信息',
  '请尽量不要在本工具中填写身份证号、银行卡号、密码、验证码等敏感信息。',
  '',
  '七、未成年人',
  '未成年人应在监护人指导下使用本工具。'
].join('\n')

const DISCLAIMER = [
  '本小程序是信息整理与文书草稿辅助工具，不是律师事务所或律师服务，不构成法律意见。',
  '',
  '本工具不承诺胜诉、不保证投诉或诉讼结果。所有文书、计算、时效提示和路径建议均需你自行核对。',
  '',
  '法律规则和地区标准可能变化，具体案件请咨询执业律师或以相关机关最新要求为准。'
].join('\n')

function listFeedback() {
  try {
    return wx.getStorageSync(KEY) || []
  } catch (e) {
    return []
  }
}

function addFeedback(content) {
  const list = listFeedback()
  list.unshift({ id: String(Date.now()), content: content, date: new Date().toLocaleString() })
  try {
    wx.setStorageSync(KEY, list)
  } catch (e) {}
  return list
}

function clearFeedback() {
  try {
    wx.removeStorageSync(KEY)
  } catch (e) {}
}

module.exports = {
  USER_AGREEMENT: USER_AGREEMENT,
  PRIVACY: PRIVACY,
  DISCLAIMER: DISCLAIMER,
  listFeedback: listFeedback,
  addFeedback: addFeedback,
  clearFeedback: clearFeedback
}
