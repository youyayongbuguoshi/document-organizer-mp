const DISPUTES = [
  {
    key: 'labor',
    name: '劳动争议',
    desc: '工资拖欠 / 违法解除 / 加班费',
    docTitle: '劳动维权申请书（草稿）',
    authority: '劳动监察大队或劳动人事争议仲裁委员会',
    goalHint: '补发工资、支付加班费、违法解除赔偿、恢复劳动关系',
    questions: [
      { key: 'time', text: '事情大约发生在什么时候？' },
      { key: 'amount', text: '涉及的金额大约是多少？' },
      { key: 'party', text: '对方是谁？公司全称或个人姓名？' },
      { key: 'agreement', text: '是否签了劳动合同或有书面约定？' },
      { key: 'goal', text: '你希望达到什么结果？' }
    ],
    evidence: [
      '劳动合同 / 入职Offer / 工牌',
      '工资条、银行流水或微信转账记录',
      '考勤记录、排班表、加班审批',
      '解除通知、辞退聊天记录',
      '社保与公积金缴纳记录',
      '工作沟通记录、邮件、录音文字稿'
    ]
  },
  {
    key: 'loan',
    name: '民间借贷',
    desc: '借条 / 转账 / 催收',
    docTitle: '民事起诉状（借贷纠纷草稿）',
    authority: '有管辖权的人民法院',
    goalHint: '偿还本金、利息、逾期违约金',
    questions: [
      { key: 'time', text: '借款发生在什么时候？约定何时归还？' },
      { key: 'amount', text: '借款本金和约定利息各是多少？' },
      { key: 'party', text: '借款人姓名、身份证号或联系方式是否知道？' },
      { key: 'agreement', text: '有没有借条、借款合同或聊天确认记录？' },
      { key: 'goal', text: '你希望对方承担什么责任？' }
    ],
    evidence: [
      '借条 / 借款合同原件照片',
      '银行转账凭证、微信或支付宝转账记录',
      '聊天记录中关于借款和还款承诺的内容',
      '催收记录（短信、微信、通话录音文字稿）',
      '对方身份信息（身份证复印件、住址、联系方式）',
      '已还款项记录（如有）'
    ]
  },
  {
    key: 'consumer',
    name: '消费维权',
    desc: '退款 / 赔偿 / 虚假宣传',
    docTitle: '投诉书（消费维权草稿）',
    authority: '12315平台或市场监督管理部门',
    goalHint: '退货退款、赔偿损失、下架虚假宣传',
    questions: [
      { key: 'time', text: '购买或发现问题的时间是？' },
      { key: 'amount', text: '商品或服务的金额是多少？' },
      { key: 'party', text: '商家名称、店铺链接或订单号是什么？' },
      { key: 'agreement', text: '商家承诺过什么？有无聊天或页面截图？' },
      { key: 'goal', text: '你希望商家怎么处理？' }
    ],
    evidence: [
      '订单截图、发票、收据',
      '商品问题照片或视频',
      '商品页面宣传截图',
      '与商家的沟通记录',
      '物流签收记录',
      '检测报告或鉴定意见（如有）'
    ]
  },
  {
    key: 'traffic',
    name: '交通事故',
    desc: '人身损害 / 财产损失',
    docTitle: '交通事故赔偿起诉状（草稿）',
    authority: '公安机关交通管理部门 / 人民法院',
    goalHint: '医疗费、误工费、护理费、车辆维修费',
    questions: [
      { key: 'time', text: '事故发生的时间和地点？' },
      { key: 'amount', text: '目前花费的医疗或维修费用大约多少？' },
      { key: 'party', text: '对方驾驶人、车牌号和保险公司信息？' },
      { key: 'agreement', text: '交警是否出具了事故认定书？责任如何划分？' },
      { key: 'goal', text: '你希望主张哪些赔偿？' }
    ],
    evidence: [
      '道路交通事故认定书',
      '病历、诊断证明、医疗费票据',
      '误工证明与收入流水',
      '车辆维修发票、定损单、损失照片',
      '肇事方驾驶证、行驶证、保险单信息',
      '护理费、交通费票据'
    ]
  },
  {
    key: 'rent',
    name: '房屋租赁',
    desc: '押金 / 租金 / 房屋损坏',
    docTitle: '租赁纠纷维权文书（草稿）',
    authority: '人民法院或住房租赁监管部门',
    goalHint: '退还押金、返还租金、赔偿损坏',
    questions: [
      { key: 'time', text: '租赁起止时间和纠纷发生时间？' },
      { key: 'amount', text: '押金和月租金各是多少？争议金额多少？' },
      { key: 'party', text: '房东或中介的姓名与联系方式？房屋地址？' },
      { key: 'agreement', text: '是否签订租赁合同？合同如何约定押金退还？' },
      { key: 'goal', text: '你希望对方履行什么义务？' }
    ],
    evidence: [
      '房屋租赁合同',
      '押金、租金支付凭证',
      '交房与退房的交接单、钥匙记录',
      '房屋现状照片和视频',
      '维修通知与费用票据',
      '与房东或中介的聊天记录'
    ]
  },
  {
    key: 'tort',
    name: '侵权损害',
    desc: '名誉 / 肖像 / 网络侵权',
    docTitle: '侵权纠纷起诉状（草稿）',
    authority: '有管辖权的人民法院',
    goalHint: '停止侵害、删除内容、赔礼道歉、赔偿损失',
    questions: [
      { key: 'time', text: '侵权行为发生或被发现的时间？' },
      { key: 'amount', text: '你主张的赔偿金额大约多少？' },
      { key: 'party', text: '侵权账号、平台或主体是谁？' },
      { key: 'agreement', text: '侵权内容是什么？发布在哪个平台？' },
      { key: 'goal', text: '你希望对方做什么？' }
    ],
    evidence: [
      '侵权内容截图、链接与发布时间',
      '公证或可信时间戳证据',
      '平台投诉记录与处理结果',
      '损害后果证明（就医、收入减少等）',
      '侵权主体身份或账号注册信息',
      '沟通或警告记录'
    ]
  },
  {
    key: 'family',
    name: '婚姻家庭',
    desc: '离婚 / 抚养 / 财产分割',
    docTitle: '婚姻家事纠纷文书（草稿）',
    authority: '人民法院或婚姻登记机关',
    goalHint: '解除婚姻关系、子女抚养、财产分割、经济补偿',
    questions: [
      { key: 'time', text: '结婚时间和矛盾发生时间？' },
      { key: 'amount', text: '涉及财产的大致价值？' },
      { key: 'party', text: '对方姓名和基本信息？子女年龄？' },
      { key: 'agreement', text: '是否签过婚内财产协议或离婚协议？' },
      { key: 'goal', text: '你最希望解决的事项是什么？' }
    ],
    evidence: [
      '结婚证、户口本、子女出生证明',
      '房产、车辆、存款等财产证明',
      '收入证明与银行流水',
      '家暴、出轨等过错证据（录音、照片、报警回执）',
      '子女抚养现状与教育支出凭证',
      '双方沟通记录'
    ]
  },
  {
    key: 'contract',
    name: '合同纠纷',
    desc: '违约 / 货款 / 服务未履行',
    docTitle: '合同纠纷起诉状（草稿）',
    authority: '有管辖权的人民法院',
    goalHint: '继续履行、解除合同、支付违约金、赔偿损失',
    questions: [
      { key: 'time', text: '合同签订时间和违约发生时间？' },
      { key: 'amount', text: '合同金额和损失金额？' },
      { key: 'party', text: '合同相对方是谁？' },
      { key: 'agreement', text: '合同中对违约责任如何约定？' },
      { key: 'goal', text: '你希望对方承担什么责任？' }
    ],
    evidence: [
      '合同文本及补充协议',
      '付款凭证、发票、交付记录',
      '违约事实证据（照片、聊天、邮件）',
      '催告履行记录',
      '损失计算明细与凭证',
      '对方主体资格信息'
    ]
  }
]

function all() {
  return DISPUTES
}

function get(key) {
  return DISPUTES.find(function (item) { return item.key === key }) || DISPUTES[0]
}

module.exports = { all: all, get: get }
