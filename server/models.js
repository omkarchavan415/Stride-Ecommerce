import mongoose from 'mongoose'

export const Product = mongoose.model('Product', {
  _id: String,
  name: String,
  category: String,
  price: Number,
  color: String,
  description: String,
  tag: String,
  sizes: { type: [Number], default: [5, 6, 7, 8, 9, 10, 11] }
})

// Save the name and price at checkout so future catalog changes don't affect old orders.
export const Order = mongoose.model('Order', new mongoose.Schema({
  customer: { name: String, phone: String, address: String, pin: String },
  items: [{ productId: String, name: String, price: Number, size: Number, quantity: Number }],
  total: Number
}, { timestamps: true }))
