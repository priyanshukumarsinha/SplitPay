import { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import ErrorComponent from '../components/ErrorComponent.jsx'
import FriendsComponent from '../components/FriendsComponent.jsx'
import HeaderHomePage from '../components/HeaderHomePage.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import SuccessComponent from '../components/SuccessComponent.jsx'
import Balances from '../components/group/Balances.jsx'
import ExpenseForm from '../components/group/ExpenseForm.jsx'
import History from '../components/group/History.jsx'
import Messages from '../components/group/Messages.jsx'
import { setError, setSuccess } from '../store/authSlice.js'
import { api } from '../utils/api.js'
import { formatMoney } from '../utils/money.js'

const GroupPage = () => {
  const groupId = Number(useParams().id)
  const userId = useSelector(state => state.auth.user?.user?.id)
  const [group, setGroup] = useState(null)
  const [ledger, setLedger] = useState(null)
  const [problem, setProblem] = useState('')
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const load = useCallback(async () => {
    const [newGroup, newLedger] = await Promise.all([api('GET', `/group/${groupId}`), api('GET', `/group/${groupId}/balances`)])
    setGroup(newGroup)
    setLedger(newLedger)
  }, [groupId])

  useEffect(() => {
    load().catch(error => setProblem(error.message))
  }, [load])

  // Makes one change, then reads the new balances from the server. Returns true if it worked.
  const change = async (method, path, body, message) => {
    try {
      await api(method, path, body)
      await load()
      dispatch(setSuccess(message))
      return true
    } catch (error) {
      dispatch(setError(error.message))
      return false
    }
  }

  const leave = async () => {
    if (!window.confirm('Leave this group?')) return
    try {
      await api('DELETE', '/group/remove', { userId, groupId })
      navigate('/')
    } catch (error) {
      dispatch(setError(error.message))
    }
  }

  if (!userId) return <Navigate to='/' />

  const isAdmin = group?.adminId === userId
  const nameOf = (id) => (id === userId ? 'You' : ledger.people.find(person => person.id === id)?.username ?? 'Someone')
  const memberIds = group?.members.map(member => member.id) ?? []

  return (
    <div className='bg-background min-h-screen'>
      <HeaderHomePage />
      <ErrorComponent />
      <SuccessComponent />
      <main className='w-full pb-10 px-[5%] md:px-[7%] lg:px-[10%]'>
        {!ledger ? (
          <p className='text-white p-5'>{problem || 'Loading the group...'}</p>
        ) : (
          <div className='flex flex-col lg:flex-row gap-10 justify-between'>
            <div className='w-full lg:w-[65%] min-w-0'>
              <h1 className='text-3xl font-bold px-5 text-white break-words'>{group.name}</h1>
              {group.description && <p className='px-5 pt-2 text-textDim break-words'>{group.description}</p>}
              <p className='px-5 pt-2 text-white'>Spent together: <b>{formatMoney(ledger.totalPaise, ledger.currency)}</b></p>

              <SectionTitle>Who owes whom</SectionTitle>
              <Balances ledger={ledger} userId={userId} nameOf={nameOf}
                onPay={(payment) => change('POST', '/payment/create', { groupId, ...payment }, 'Payment recorded')} />

              <SectionTitle>Add an expense</SectionTitle>
              <ExpenseForm members={group.members} userId={userId} currency={ledger.currency}
                onAdd={(expense) => change('POST', '/expense/create', { groupId, ...expense }, 'Expense added')} />

              <SectionTitle>History</SectionTitle>
              <History ledger={ledger} userId={userId} adminId={group.adminId} nameOf={nameOf}
                onDelete={(id) => change('DELETE', `/expense/${id}`, undefined, 'Expense deleted')} />

              <SectionTitle>Members</SectionTitle>
              <ul className='bg-backgroundShade p-5 rounded-xl mt-3 flex flex-col gap-4 text-sm text-white'>
                {group.members.map(member => (
                  <li key={member.id} className='flex justify-between items-center gap-3 min-h-9'>
                    <span className='truncate'>{nameOf(member.id)}{member.id === group.adminId && <span className='text-textDim'> · admin</span>}</span>
                    {member.id !== group.adminId && (member.id === userId
                      ? <button onClick={leave} className='text-textDim hover:text-white'>Leave</button>
                      : isAdmin && (
                        <button aria-label={`Remove ${member.username}`} className='text-textDim hover:text-white'
                          onClick={() => change('DELETE', '/group/remove', { userId: member.id, groupId }, `${member.username} removed`)}>
                          Remove
                        </button>
                      ))}
                  </li>
                ))}
              </ul>

              <SectionTitle>Messages</SectionTitle>
              <Messages groupId={groupId} />
            </div>

            <FriendsComponent memberIds={memberIds}
              onPick={(friend) => change('POST', '/group/add', { userId: friend.id, groupId }, `${friend.username} added`)} />
          </div>
        )}
      </main>
    </div>
  )
}

export default GroupPage
