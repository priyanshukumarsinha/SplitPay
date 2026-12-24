import { useEffect } from 'react'
import { MdCheckCircleOutline } from 'react-icons/md'
import { useDispatch, useSelector } from 'react-redux'
import { setSuccess } from '../store/authSlice'

const SuccessComponent = () => {
  const success = useSelector(state => state.auth.success)
  const dispatch = useDispatch()

  useEffect(() => {
    if (!success) return
    const timer = setTimeout(() => dispatch(setSuccess('')), 3000)
    return () => clearTimeout(timer)
  }, [success, dispatch])

  if (!success) return null
  return (
    <div role='status' className='rounded-lg bg-successMsg text-background fixed top-3 right-3 z-[60] p-5 flex items-center gap-3 max-w-[90%]'>
      <MdCheckCircleOutline className='shrink-0' />
      {success}
    </div>
  )
}

export default SuccessComponent
