import { Router } from 'express'
import { Product, Order } from './models.js'
import { prepareOrder } from './order.js'

export const api = Router()

api.get('/products', async (req, res) => {
  const products = await Product.find().lean()
  res.json(products)
})

api.get('/products/:id', async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product) return res.status(404).json({ message: 'Shoe not found.' })
  res.json(product)
})

api.post('/orders', async (req, res) => {
  const products = await Product.find().lean()
  let order
  try {
    order = prepareOrder(req.body, products)
  } catch (error) {
    return res.status(400).json({ message: error.message })
  }
  const saved = await Order.create(order)
  res.status(201).json({ id: saved._id, total: saved.total })
})
