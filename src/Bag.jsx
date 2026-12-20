import { useState } from 'react'
import { CheckCircle, Minus, Plus, Trash2 } from 'lucide-react'
import { Dialog, money } from './Product'

export default function Bag({ lines, setCart, close }) {
  const [checkout, setCheckout] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState(null)
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  const items = lines.map(({ productId, quantity, size }) => ({ productId, quantity, size }))

  function change(index, quantity) {
    items[index].quantity = quantity
    setCart(items.filter(item => item.quantity > 0))
  }

  async function placeOrder(event) {
    event.preventDefault()
    const customer = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    setBusy(true)
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer, items })
      })
      const result = await response.json()
      if (!response.ok) return setError(result.message)
      setReceipt(result)
      setCart([])
    } catch {
      setError('Could not confirm the order. Check your connection.')
    } finally {
      setBusy(false)
    }
  }

  if (receipt) return <Dialog title="Order placed" close={close}>
    <div className="empty">
      <CheckCircle size={45} color="green" />
      <h2>Order placed!</h2>
      <p>Order ID: {receipt.id}</p>
      <strong>{money(receipt.total)} due on delivery</strong>
      <p>This is a demo. No payment or shipment will be made.</p>
      <button className="primary" onClick={close}>Continue shopping</button>
    </div>
  </Dialog>

  return <Dialog title={checkout ? 'Checkout' : 'Shopping bag'} close={close} busy={busy}>
    <h2>{checkout ? 'Checkout' : 'Shopping bag'}</h2>
    {!lines.length ? <div className="empty">
      <p>Your bag is empty.</p>
      <button className="primary" onClick={close}>Continue shopping</button>
    </div> : <>
      {checkout ? <form id="delivery" onSubmit={placeOrder}>
        <p>Demo checkout · Use sample details only.</p>
        <label>Full name<input required name="name" minLength={2} maxLength={80} /></label>
        <label>Mobile number<input required name="phone" inputMode="numeric" pattern="[6-9][0-9]{9}" placeholder="10-digit Indian mobile number" /></label>
        <label>Delivery address<textarea required name="address" minLength={10} maxLength={300} placeholder="Street, city and state" /></label>
        <label>PIN code<input required name="pin" inputMode="numeric" pattern="[1-9][0-9]{5}" placeholder="6 digits" /></label>
        <strong>Cash on delivery · Free shipping</strong>
        {error && <p role="alert">{error}</p>}
      </form> : lines.map(({ product, quantity, size }, index) =>
        <div className="line" key={product._id + '-' + size}>
          <div className="photo"><img src={'/' + product._id + '.webp'} alt="" /></div>
          <div>
            <h3>{product.name}</h3>
            <p>UK {size} · {money(product.price)}</p>
            <div className="stepper">
              <button aria-label="Decrease quantity" disabled={quantity === 1} onClick={() => change(index, quantity - 1)}><Minus size={15} /></button>
              {quantity}
              <button aria-label="Increase quantity" disabled={quantity === 10} onClick={() => change(index, quantity + 1)}><Plus size={15} /></button>
            </div>
          </div>
          <button aria-label={'Remove ' + product.name} onClick={() => change(index, 0)}><Trash2 size={18} /></button>
        </div>
      )}
      <div className="total">Total <strong>{money(total)}</strong></div>
      {checkout ? <>
        <button form="delivery" className="primary" disabled={busy}>{busy ? 'Saving…' : 'Place order'}</button>
        <button className="back" disabled={busy} onClick={() => setCheckout(false)}>Back to bag</button>
      </> : <button className="primary" onClick={() => setCheckout(true)}>Checkout</button>}
    </>}
  </Dialog>
}
