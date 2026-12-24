import { useCallback, useEffect, useRef, useState } from 'react'
import { IoIosSend } from 'react-icons/io'
import { useDispatch } from 'react-redux'
import { setError } from '../../store/authSlice'
import { api } from '../../utils/api'

const Messages = ({ groupId }) => {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const list = useRef(null)
  const dispatch = useDispatch()

  const load = useCallback(async () => setMessages(await api('GET', `/message/${groupId}`)), [groupId])

  useEffect(() => {
    load().catch(error => dispatch(setError(error.message)))
  }, [load, dispatch])

  // keep the newest message in view
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight
  }, [messages])

  const send = async (e) => {
    e.preventDefault()
    if (!text.trim() || sending) return
    setSending(true)
    try {
      await api('POST', '/message/create', { groupId, message: text.trim() })
      setText('')
      await load()
    } catch (error) {
      dispatch(setError(error.message))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className='bg-backgroundShade p-5 rounded-xl mt-3 flex flex-col gap-5'>
      <div ref={list} className='overflow-y-auto max-h-[400px] no-scrollbar flex flex-col gap-4'>
        {messages.length === 0 && <p className='text-textDim text-sm'>No messages yet.</p>}
        {messages.map(message => (
          <div key={message.id}>
            <h3 className='text-white font-bold text-[14px]'>{message.sender.username}</h3>
            <p className='text-white bg-background/50 p-3 my-1 rounded-lg text-sm break-words'>{message.message}</p>
          </div>
        ))}
      </div>
      <form onSubmit={send} className='flex gap-3'>
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={191} aria-label='Message' placeholder='Message...'
          className='text-white text-sm rounded-lg bg-background/50 p-3 outline-none w-full' />
        <button aria-label='Send' disabled={!text.trim() || sending} className='p-3 bg-primary text-white px-5 rounded-lg disabled:opacity-40'>
          <IoIosSend className='text-xl' />
        </button>
      </form>
    </div>
  )
}

export default Messages
