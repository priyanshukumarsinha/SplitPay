import { useState } from 'react'
import { formatMoney } from '../../utils/money'

const METHODS = { UPI: 'UPI', Cash: 'Cash', Debit_Card: 'Debit card', Credit_Card: 'Credit card' }

// Who is owed, who owes, and the fewest payments that clear it
const Balances = ({ ledger, userId, nameOf, onPay }) => {
  const [method, setMethod] = useState('UPI')
  const [saving, setSaving] = useState(false)
  const { balances, settle, currency } = ledger

  const pay = async (payment) => {
    setSaving(true)
    await onPay({
      senderId: payment.from,
      receiverId: payment.to,
      amount: (payment.amountPaise / 100).toFixed(2),
      paymentMethod: method,
    })
    setSaving(false)
  }

  return (
    <div className='bg-backgroundShade w-full p-5 rounded-xl mt-3 flex flex-col gap-6 text-sm text-white'>
      <ul className='flex flex-col gap-3'>
        {balances.map(({ userId: id, paise }) => (
          <li key={id} className='flex justify-between gap-3'>
            <span className='truncate'>{nameOf(id)}</span>
            <span className={paise > 0 ? 'text-successMsg' : paise < 0 ? 'text-primaryShade' : 'text-textDim'}>
              {paise === 0 ? 'Settled' : `${paise > 0 ? 'Gets back' : 'Owes'} ${formatMoney(Math.abs(paise), currency)}`}
            </span>
          </li>
        ))}
      </ul>

      {settle.length > 0 && (
        <div className='border-t border-white/10 pt-5 flex flex-col gap-4'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <h3 className='font-semibold'>To settle up</h3>
            <label className='text-textDim flex items-center gap-2'>
              Paid with
              <select value={method} onChange={(e) => setMethod(e.target.value)} className='bg-background text-white rounded-lg p-2 outline-none'>
                {Object.entries(METHODS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
          {settle.map(payment => (
            <div key={`${payment.from}-${payment.to}`} className='flex flex-wrap items-center justify-between gap-3'>
              <span>{nameOf(payment.from)} → {nameOf(payment.to)}: <b>{formatMoney(payment.amountPaise, currency)}</b></span>
              {[payment.from, payment.to].includes(userId) && (
                <button disabled={saving} onClick={() => pay(payment)} className='bg-primary font-semibold py-2 px-4 rounded-lg disabled:opacity-40'>
                  {payment.from === userId ? 'I have paid' : 'I got this'}
                </button>
              )}
            </div>
          ))}
          <p className='text-textDim text-xs'>SplitPay only keeps the record. Pay each other outside the app first.</p>
        </div>
      )}
    </div>
  )
}

export default Balances
