// The server sends money as whole paise. Turn it into text only when showing it.
export const formatMoney = (paise, currency = 'INR') =>
  new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency }).format(paise / 100)

// Reads what someone typed as paise, or null when it is not a clear amount
export const readPaise = (text) => {
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(text.trim())) return null
  const [whole, part = ''] = text.trim().split('.')
  return Number(whole) * 100 + Number(part.padEnd(2, '0'))
}
