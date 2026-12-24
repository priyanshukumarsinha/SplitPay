import { FaUser } from 'react-icons/fa'
import { useSelector } from 'react-redux'
import { logout } from '../store/authSlice';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

const SideBar = () => {
    const user = useSelector(state => state.auth?.user?.user)
    const status = useSelector(state => state.auth?.status)
    // shows only the start of the address, such as priy****@example.com
    const [name = '', host = ''] = (user?.email ?? '').split('@')
    const shown = Math.ceil(name.length / 2)
    const email = `${name.slice(0, shown)}${'*'.repeat(name.length - shown)}@${host}`

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const logoutUser = async() => {
        // forget the person here even if the server cannot be reached
        await api('POST', '/user/logout').catch(() => {})
        localStorage.clear()
        dispatch(logout())
        navigate('/')
    }

    if(status) return (
    <div className='bg-[#161a1f] py-10 absolute right-0 top-14 w-full lg:w-[400px] z-50 rounded-t-2xl rounded-b-lg flex flex-col gap-5'>
        <div className='flex gap-5 px-10'>
            <FaUser className='text-white text-xl'/>
            <p className='text-white'>
                Profile
            </p>
        </div>

        <div className='bg-primary h-[1px] my-5 w-full'></div>

        <div className='flex gap-5 px-10'>
            <p className='text-white'>
                {email}
            </p>
        </div>


        <button 
        onClick={() => logoutUser()}
        className='flex justify-center items-center'>
            <p className='text-white w-[80%] bg-backgroundShade p-5 rounded-lg'>
                Logout
            </p>
        </button>

    </div>
  )
  return null
}

export default SideBar