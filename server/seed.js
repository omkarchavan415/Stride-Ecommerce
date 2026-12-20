import { Product } from './models.js'
import { catalog } from './products.js'

// Add missing products on startup without overwriting existing records.
export async function seedProducts() {
  for (const product of catalog) {
    await Product.updateOne(
      { _id: product._id },
      { $setOnInsert: product },
      { upsert: true }
    )
  }
}
