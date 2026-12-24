import { useState } from 'react'
import { formatMoney, readPaise } from '../../utils/money'

const field = 'bg-background/50 text-white text-sm rounded-lg p-3 outline-none w-full'

// Adds an expense. Everyone who is ticked shares it, equally or with their own amounts.
const ExpenseForm = ({ members, userId, currency, onAdd }) => {
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [paidById, setPaidById] = useState(userId)
  const [isCustom, setIsCustom] = useState(false)
  const [leftOut, setLeftOut] = useState([])
  const [parts, setParts] = useState({})
  const [saving, setSaving] = useState(false)

  const total = readPaise(amount)
  const sharing = members.filter(member => !leftOut.includes(member.id))
  const partOf = (id) => (parts[id]?.trim() ? readPaise(parts[id]) : 0)
  const partsAreClear = sharing.every(member => partOf(member.id) !== null)
  const missing = total === null ? null : total - sharing.reduce((sum, member) => sum + (partOf(member.id) ?? 0), 0)

  const isReady = description.trim() && total > 0 && sharing.length > 0 && !saving
    && (!isCustom || (partsAreClear && missing === 0))

  const submit = async (e) => {
    e.preventDefault()
    if (!isReady) return
    setSaving(true)
    const split = isCustom
      ? { shares: sharing.map(member => ({ userId: member.id, amount: (partOf(member.id) / 100).toFixed(2) })) }
      : { members: sharing.map(member => member.id) }
    const added = await onAdd({ description, amount: amount.trim(), paidById, ...split })
    setSaving(false)
    if (added) {
      setDescription('')
      setAmount('')
      setParts({})
    }
  }

  return (
    <form onSubmit={submit} className='bg-backgroundShade w-full p-5 rounded-xl mt-3 flex flex-col gap-4'>
      <div className='flex flex-col sm:flex-row gap-3'>
        <input className={field} value={description} onChange={(e) => setDescription(e.target.value)}
          maxLength={191} aria-label='What was it for' placeholder='What was it for?' />
        <input className={`${field} sm:w-40`} value={amount} onChange={(e) => setAmount(e.target.value)}
          inputMode='decimal' aria-label='Amount' placeholder='Amount' />
      </div>

      <label className='text-textDim text-sm flex items-center gap-3'>
        <span className='shrink-0'>Paid by</span>
        <select className={field} value={paidById} onChange={(e) => setPaidById(Number(e.target.value))}>
          {members.map(member => (
            <option key={member.id} value={member.id} className='bg-background'>
              {member.id === userId ? 'You' : member.username}
            </option>
          ))}
        </select>
      </label>

      <fieldset className='flex flex-col gap-2'>
        <legend className='text-textDim text-sm mb-2'>Shared by</legend>
        {members.map(member => (
          <div key={member.id} className='flex items-center justify-between gap-3 text-white text-sm min-h-10'>
            <label className='flex items-center gap-3 min-w-0'>
              <input type='checkbox' className='accent-primary w-4 h-4 shrink-0'
                checked={!leftOut.includes(member.id)}
                onChange={() => setLeftOut(old => old.includes(member.id) ? old.filter(id => id !== member.id) : [...old, member.id])} />
              <span className='truncate'>{member.id === userId ? 'You' : member.username}</span>
            </label>
            {isCustom && !leftOut.includes(member.id) && (
              <input className='bg-background/50 rounded-lg p-2 w-28 text-right outline-none' inputMode='decimal' placeholder='0'
                aria-label={`Part of ${member.username}`} value={parts[member.id] ?? ''}
                onChange={(e) => setParts(old => ({ ...old, [member.id]: e.target.value }))} />
            )}
          </div>
        ))}
      </fieldset>

      <label className='flex items-center gap-3 text-textDim text-sm'>
        <input type='checkbox' className='accent-primary w-4 h-4' checked={isCustom} onChange={(e) => setIsCustom(e.target.checked)} />
        Set each part myself
      </label>
      {isCustom && total !== null && missing !== 0 && (
        <p className='text-yellow-400 text-sm'>
          {missing > 0 ? `${formatMoney(missing, currency)} still to share` : `${formatMoney(-missing, currency)} too much`}
        </p>
      )}

      <button disabled={!isReady} className='self-end bg-primary text-white font-semibold p-3 px-5 rounded-lg disabled:opacity-40'>
        {saving ? 'Adding...' : 'Add expense'}
      </button>
    </form>
  )
}

export default ExpenseForm
