import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { setError } from '../store/authSlice'
import { api } from '../utils/api'

const Person = ({ person, children }) => (
  <div className='flex justify-between items-center gap-3'>
    <div className='flex gap-4 items-center min-w-0'>
      <img className='w-10 h-10 rounded-full shrink-0' src={person.photoURL} alt='' />
      <div className='min-w-0'>
        <h3 className='text-white font-bold text-[14px] truncate'>{person.username}</h3>
        <p className='text-textDim text-[12px] truncate'>{person.firstName} {person.lastName}</p>
      </div>
    </div>
    {children}
  </div>
)

const button = 'bg-primary text-white text-xs px-4 py-2 rounded-lg shrink-0'

// The people you follow, and a search by username.
// With onPick, each friend gets an Add button, which is hidden for the people in memberIds.
const FriendsComponent = ({ onPick, memberIds = [] }) => {
  const [search, setSearch] = useState('')
  const [found, setFound] = useState(null)
  const [friends, setFriends] = useState([])
  const dispatch = useDispatch()

  useEffect(() => {
    api('GET', '/user/following')
      .then(data => setFriends(data.map(one => one.following)))
      .catch(error => dispatch(setError(error.message)))
  }, [dispatch])

  // Wait for a pause in typing, and ignore an answer that comes after a newer search
  useEffect(() => {
    setFound(null)
    const username = search.trim().toLowerCase()
    if (!username) return
    let current = true
    const timer = setTimeout(() => {
      api('GET', `/user/user/${encodeURIComponent(username)}`)
        .then(data => current && setFound(data.user))
        .catch(() => current && setFound(false))
    }, 300)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [search])

  const change = async (action) => {
    try {
      await action()
    } catch (error) {
      dispatch(setError(error.message))
    }
  }

  const follow = (person) => change(async () => {
    await api('GET', `/follow/${encodeURIComponent(person.username)}`)
    setFriends(old => [...old, person])
  })

  const unfollow = (person) => change(async () => {
    await api('DELETE', `/unfollow/${encodeURIComponent(person.username)}`)
    setFriends(old => old.filter(friend => friend.id !== person.id))
  })

  return (
    <aside className='w-full lg:w-[30%] bg-backgroundShade p-5 rounded-lg lg:sticky top-10 lg:h-[500px] overflow-y-auto no-scrollbar mt-10 lg:mt-0'>
      <h2 className='text-base text-white mb-4'>Friends</h2>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        type='text'
        aria-label='Find a person by username'
        placeholder='Find by exact username'
        className='bg-gray-200 px-5 py-3 outline-none rounded-lg w-full text-background text-xs' />

      {search.trim() && found !== null && (
        <div className='p-4 bg-background rounded-lg my-4 text-textDim text-sm'>
          {found ? (
            <Person person={found}>
              {friends.some(friend => friend.id === found.id)
                ? <button className={button} onClick={() => unfollow(found)}>Unfollow</button>
                : <button className={button} onClick={() => follow(found)}>Follow</button>}
            </Person>
          ) : 'No user has this username'}
        </div>
      )}

      <div className='flex flex-col gap-6 mt-6'>
        {friends.length === 0 && <p className='text-textDim text-sm'>Follow someone to add them to a group.</p>}
        {friends.map(friend => (
          <Person key={friend.id} person={friend}>
            {onPick && !memberIds.includes(friend.id) && (
              <button className={button} aria-label={`Add ${friend.username}`} onClick={() => onPick(friend)}>Add</button>
            )}
          </Person>
        ))}
      </div>
    </aside>
  )
}

export default FriendsComponent
