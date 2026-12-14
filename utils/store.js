const KEY = 'legal_agent_cases'

function listCases() {
  try {
    return wx.getStorageSync(KEY) || []
  } catch (e) {
    return []
  }
}

function saveCase(record) {
  const cases = listCases()
  const exists = cases.findIndex(function (item) { return item.id === record.id })
  if (exists >= 0) cases[exists] = record
  else cases.unshift(record)
  try {
    wx.setStorageSync(KEY, cases)
  } catch (e) {}
  return cases
}

function removeCase(id) {
  const cases = listCases().filter(function (item) { return item.id !== id })
  try {
    wx.setStorageSync(KEY, cases)
  } catch (e) {}
  return cases
}

module.exports = { listCases: listCases, saveCase: saveCase, removeCase: removeCase }
