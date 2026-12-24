import { useEffect } from 'react'
import { MdErrorOutline } from 'react-icons/md'
import { useDispatch, useSelector } from 'react-redux'
import { setError } from '../store/authSlice'

const ErrorComponent = () => {
  const error = useSelector(state => state.auth.error)
  const dispatch = useDispatch()

  useEffect(() => {
    if (!error) return
    const timer = setTimeout(() => dispatch(setError('')), 5000)
    return () => clearTimeout(timer)
  }, [error, dispatch])

  if (!error) return null
  return (
    <div role='alert' className='rounded-lg bg-errorMsg text-white fixed top-3 right-3 z-[60] p-5 flex items-center gap-3 max-w-[90%]'>
      <MdErrorOutline className='shrink-0' />
      {error}
    </div>
  )
}

export default ErrorComponent
