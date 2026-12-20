import test from 'node:test'
import assert from 'node:assert/strict'
import { prepareOrder } from './order.js'

const products = [{ _id: 'volt', name: 'Volt Runner', price: 3999, sizes: [7, 8] }]
const customer = { name: 'Test Buyer', address: 'Example Street, Pune', phone: '9000000000', pin: '411001' }
const item = { productId: 'volt', size: 8, quantity: 2 }
const order = items => prepareOrder({ customer, items }, products)

test('uses database price and handles multiple sizes', () => {
  const result = order([{ ...item, price: 1 }, { ...item, size: 7, quantity: 1 }])
  assert.equal(result.total, 11997)
})
test('rejects invalid delivery details', () => {
  assert.throws(() => prepareOrder({ customer: { ...customer, pin: '123' }, items: [item] }, products))
})
test('rejects empty bags and duplicate lines', () => {
  assert.throws(() => order([]))
  assert.throws(() => order([item, item]))
})
test('rejects invalid sizes, product IDs and quantities', () => {
  for (const change of [{ size: 12 }, { productId: 'missing' }, { quantity: 0 }, { quantity: 1.5 }, { quantity: 11 }]) {
    assert.throws(() => order([{ ...item, ...change }]))
  }
})
