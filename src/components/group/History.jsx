import { formatMoney } from '../../utils/money'

// Expenses and payments together, newest first
const History = ({ ledger, userId, adminId, nameOf, onDelete }) => {
  const { expenses, payments, currency } = ledger
  const entries = [
    ...expenses.map(expense => ({ kind: 'expense', ...expense })),
    ...payments.map(payment => ({ kind: 'payment', ...payment })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  if (entries.length === 0) {
    return <p className='bg-backgroundShade p-5 rounded-xl mt-3 text-textDim text-sm'>Nothing yet. Add the first expense above.</p>
  }

  return (
    <ul className='bg-backgroundShade w-full p-5 rounded-xl mt-3 flex flex-col gap-5 text-sm'>
      {entries.map(entry => {
        const yours = entry.shares?.find(share => share.userId === userId)
        const canDelete = entry.kind === 'expense' && [entry.addedById, entry.paidById, adminId].includes(userId)
        return (
          <li key={`${entry.kind}-${entry.id}`} className='flex justify-between gap-4 border-l-2 border-primary pl-4'>
            <div className='min-w-0'>
              <h3 className='text-white font-bold break-words'>
                {entry.kind === 'expense' ? entry.description : `${nameOf(entry.senderId)} paid ${nameOf(entry.receiverId)}`}
              </h3>
              <p className='text-textDim text-xs mt-1'>
                {entry.kind === 'expense' && `Paid by ${nameOf(entry.paidById)} · `}
                {entry.kind === 'expense' && (yours ? `Your part ${formatMoney(yours.sharePaise, currency)} · ` : 'You are not part of this · ')}
                {new Date(entry.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
            <div className='text-right shrink-0'>
              <p className={entry.kind === 'expense' ? 'text-white font-semibold' : 'text-successMsg font-semibold'}>
                {formatMoney(entry.amountPaise, currency)}
              </p>
              {canDelete && (
                <button onClick={() => window.confirm(`Delete "${entry.description}"?`) && onDelete(entry.id)}
                  aria-label={`Delete ${entry.description}`} className='text-textDim hover:text-errorMsg text-xs mt-1'>
                  Delete
                </button>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default History
