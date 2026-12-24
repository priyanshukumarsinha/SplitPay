import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import ErrorComponent from '../components/ErrorComponent'
import FriendsComponent from '../components/FriendsComponent'
import HeaderHomePage from '../components/HeaderHomePage'
import SectionTitle from '../components/SectionTitle'
import SuccessComponent from '../components/SuccessComponent'
import { setError } from '../store/authSlice'
import { api } from '../utils/api'
import { formatMoney } from '../utils/money'

const Home = () => {
  const user = useSelector(state => state.auth.user?.user)
  const [groups, setGroups] = useState(null)
  const dispatch = useDispatch()

  useEffect(() => {
    api('GET', '/user/groups')
      .then(setGroups)
      .catch(error => dispatch(setError(error.message)))
  }, [dispatch])

  return (
    <div className='bg-background min-h-screen'>
      <HeaderHomePage />
      <ErrorComponent />
      <SuccessComponent />
      <main className='w-full pb-10 px-[5%] md:px-[7%] lg:px-[10%]'>
        <div className='flex flex-col lg:flex-row gap-10 justify-between'>
          <div className='w-full lg:w-[65%] min-w-0'>
            <h1 className='text-3xl font-bold px-5 text-white break-words'>Welcome back, <span className='text-primary'>{user?.username}</span></h1>
            <Link to='/add-group' className='inline-block text-white font-bold m-5 p-3 px-5 bg-backgroundShade rounded-lg'>
              <span className='text-xl text-primary pr-3'>+</span>Add group
            </Link>

            <SectionTitle>Your groups</SectionTitle>
            <div className='bg-backgroundShade w-full p-5 rounded-xl mt-3 flex flex-col gap-5'>
              {groups?.length === 0 && <p className='text-textDim'>You are not in a group yet.</p>}
              {groups?.map(({ id, name, members, currecy, yourBalancePaise }) => (
                <Link key={id} to={`/group/${id}`} className='flex justify-between items-center gap-4 border-l-2 border-primary pl-4 py-1'>
                  <div className='min-w-0'>
                    <h3 className='text-white font-bold truncate'>{name}</h3>
                    <p className='text-textDim text-xs mt-1 truncate'>{members.map(member => member.username).join(', ')}</p>
                  </div>
                  <span className={`shrink-0 text-sm font-semibold ${yourBalancePaise > 0 ? 'text-successMsg' : yourBalancePaise < 0 ? 'text-primaryShade' : 'text-textDim'}`}>
                    {yourBalancePaise === 0 ? 'Settled' : `${yourBalancePaise > 0 ? 'You get' : 'You owe'} ${formatMoney(Math.abs(yourBalancePaise), currecy)}`}
                  </span>
                </Link>
              ))}
            </div>
          </div>
          <FriendsComponent />
        </div>
      </main>
    </div>
  )
}

export default Home
