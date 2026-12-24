import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Balances from '../src/components/group/Balances'
import ExpenseForm from '../src/components/group/ExpenseForm'
import { api } from '../src/utils/api'
import { formatMoney, readPaise } from '../src/utils/money'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const members = [{ id: 1, username: 'asha' }, { id: 2, username: 'ravi' }]
const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const addButton = () => screen.getByRole('button', { name: 'Add expense' })

describe('money', () => {
  it('is shown and read exactly', () => {
    expect(formatMoney(10000050)).toBe('₹1,00,000.50')
    expect([readPaise('19.99'), readPaise(' 5 '), readPaise('0.1')]).toEqual([1999, 500, 10])
    expect(['', '-1', '1.234', 'abc', '1,000'].map(readPaise)).toEqual([null, null, null, null, null])
  })
})

describe('the expense form', () => {
  it('sends an equal split, without the people who are not ticked', async () => {
    const onAdd = vi.fn(async () => true)
    render(<ExpenseForm members={members} userId={1} currency='INR' onAdd={onAdd} />)
    expect(addButton().disabled).toBe(true)
    type('What was it for', 'Cab')
    type('Amount', '120.50')
    fireEvent.click(screen.getByLabelText('ravi'))
    fireEvent.click(addButton())
    await waitFor(() => expect(screen.getByLabelText('Amount').value).toBe(''))
    expect(onAdd).toHaveBeenCalledWith({ description: 'Cab', amount: '120.50', paidById: 1, members: [1] })
  })

  it('needs custom parts to add up', async () => {
    const onAdd = vi.fn(async () => true)
    render(<ExpenseForm members={members} userId={1} currency='INR' onAdd={onAdd} />)
    type('What was it for', 'Dinner')
    type('Amount', '100')
    fireEvent.click(screen.getByLabelText('Set each part myself'))
    type('Part of asha', '60')
    screen.getByText('₹40.00 still to share')
    expect(addButton().disabled).toBe(true)
    type('Part of ravi', '50')
    screen.getByText('₹10.00 too much')
    type('Part of ravi', '40')
    fireEvent.click(addButton())
    await waitFor(() => expect(onAdd).toHaveBeenCalled())
    expect(onAdd.mock.calls[0][0].shares).toEqual([{ userId: 1, amount: '60.00' }, { userId: 2, amount: '40.00' }])
  })

  it('keeps what was typed when saving fails', async () => {
    const onAdd = vi.fn(async () => false)
    render(<ExpenseForm members={members} userId={1} currency='INR' onAdd={onAdd} />)
    type('What was it for', 'Cab')
    type('Amount', '10')
    fireEvent.click(addButton())
    await waitFor(() => expect(onAdd).toHaveBeenCalled())
    expect(screen.getByLabelText('Amount').value).toBe('10')
  })
})

describe('settling up', () => {
  it('offers a button only for your own payments', async () => {
    const onPay = vi.fn(async () => true)
    const ledger = {
      currency: 'INR',
      balances: [{ userId: 1, paise: 500 }, { userId: 2, paise: -300 }, { userId: 3, paise: -200 }],
      settle: [{ from: 2, to: 1, amountPaise: 300 }, { from: 3, to: 1, amountPaise: 200 }],
    }
    render(<Balances ledger={ledger} userId={2} nameOf={(id) => `P${id}`} onPay={onPay} />)
    screen.getByText('Gets back ₹5.00')
    expect(screen.getAllByRole('button')).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: 'I have paid' }))
    await waitFor(() => expect(onPay).toHaveBeenCalledWith({ senderId: 2, receiverId: 1, amount: '3.00', paymentMethod: 'UPI' }))
  })
})

describe('requests', () => {
  it('give the reason from the server when they fail', async () => {
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ message: 'Settle up first.' }), { status: 400 }))
    await expect(api('DELETE', '/group/remove', {})).rejects.toThrow('Settle up first.')
    vi.stubGlobal('fetch', async () => { throw new TypeError('offline') })
    await expect(api('GET', '/user/groups')).rejects.toThrow('could not be reached')
  })
})
