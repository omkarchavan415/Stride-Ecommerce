// Accept only the fields the customer controls. Prices come from MongoDB.
export function prepareOrder(body, products) {
  const { customer, items } = body ?? {}
  const clean = value => typeof value === 'string' ? value.trim() : ''
  const name = clean(customer?.name)
  const address = clean(customer?.address)
  const phone = clean(customer?.phone)
  const pin = clean(customer?.pin)

  if (name.length < 2 || name.length > 80 || address.length < 10 || address.length > 300) {
    throw new Error('Enter a full name and complete delivery address.')
  }
  if (!/^[6-9]\d{9}$/.test(phone) || !/^[1-9]\d{5}$/.test(pin)) {
    throw new Error('Enter a valid Indian mobile number and PIN code.')
  }
  if (!Array.isArray(items) || !items.length || items.length > 100) {
    throw new Error('Check the items in your bag.')
  }

  const seen = new Set()
  const lines = items.map(item => {
    const { productId, size, quantity } = item ?? {}
    const product = products.find(p => p._id === productId)
    if (!product || !product.sizes.includes(size)) {
      throw new Error('This shoe or size is unavailable.')
    }
    const key = productId + '-' + size
    if (seen.has(key) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      throw new Error('Choose 1 to 10 pairs per size.')
    }
    seen.add(key)
    return { productId, name: product.name, price: product.price, size, quantity }
  })

  const total = lines.reduce((sum, item) => sum + item.price * item.quantity, 0)
  return { customer: { name, address, phone, pin }, items: lines, total }
}
