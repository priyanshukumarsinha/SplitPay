import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, useNavigate } from 'react-router-dom'
import ErrorComponent from '../components/ErrorComponent.jsx'
import FriendsComponent from '../components/FriendsComponent.jsx'
import HeaderHomePage from '../components/HeaderHomePage.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { setError, setSuccess } from '../store/authSlice.js'
import { api } from '../utils/api.js'

const field = 'bg-backgroundShade text-white rounded-lg p-4 outline-none w-full'

const MakeaGroupPage = () => {
  const user = useSelector(state => state.auth.user?.user)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [members, setMembers] = useState([])
  const [saving, setSaving] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  if (!user) return <Navigate to='/' />

  const createGroup = async (e) => {
    e.preventDefault()
    if (!name.trim() || saving) return
    setSaving(true)
    try {
      const group = await api('POST', '/group/create', {
        name: name.trim(), description: description.trim(), currency, members: members.map(member => member.id),
      })
      dispatch(setSuccess('Group created'))
      navigate(`/group/${group.id}`)
    } catch (error) {
      dispatch(setError(error.message))
      setSaving(false)
    }
  }

  return (
    <div className='bg-background min-h-screen'>
      <HeaderHomePage />
      <ErrorComponent />
      <main className='w-full pb-10 px-[5%] md:px-[7%] lg:px-[10%] flex flex-col lg:flex-row gap-10 justify-between'>
        <form onSubmit={createGroup} className='w-full lg:w-[65%] flex flex-col gap-4'>
          <h1 className='text-3xl font-bold text-white'>New group</h1>
          <input className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={191}
            aria-label='Group name' placeholder='Group name, such as Goa trip' />
          <input className={field} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={191}
            aria-label='Description' placeholder='Description (optional)' />
          <select className={field} value={currency} onChange={(e) => setCurrency(e.target.value)} aria-label='Currency'>
            <option value='INR'>Indian rupee</option>
            <option value='USD'>US dollar</option>
          </select>

          <SectionTitle>Members</SectionTitle>
          <ul className='bg-backgroundShade p-5 rounded-xl flex flex-col gap-4 text-sm text-white'>
            <li>You</li>
            {members.map(member => (
              <li key={member.id} className='flex justify-between'>
                {member.username}
                <button type='button' className='text-textDim hover:text-white' aria-label={`Remove ${member.username}`}
                  onClick={() => setMembers(old => old.filter(one => one.id !== member.id))}>Remove</button>
              </li>
            ))}
          </ul>
          <button disabled={!name.trim() || saving} className='self-end bg-primary text-white font-bold p-3 px-5 rounded-lg disabled:opacity-40'>
            {saving ? 'Creating...' : 'Create group'}
          </button>
        </form>
        <FriendsComponent memberIds={members.map(member => member.id)} onPick={(friend) => setMembers(old => [...old, friend])} />
      </main>
    </div>
  )
}

export default MakeaGroupPage
