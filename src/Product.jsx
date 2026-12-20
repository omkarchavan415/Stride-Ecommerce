import { useEffect, useRef, useState } from 'react'
import { Heart, Plus, ShoppingBag, X } from 'lucide-react'

export const money = amount => '₹' + amount.toLocaleString('en-IN')

export function Dialog({ title, close, children, busy = false }) {
  const ref = useRef(null)
  useEffect(() => { ref.current.showModal() }, [])
  return <dialog ref={ref} aria-label={title} onCancel={e => {
    e.preventDefault()
    if (!busy) close()
  }} onClick={e => { if (!busy && e.target === ref.current) close() }}>
    <div className="panel">
      <button className="close circle" aria-label="Close" disabled={busy} onClick={close}><X size={21} /></button>
      {children}
    </div>
  </dialog>
}

export function ProductCard({ product, open, saved, toggle }) {
  return <article>
    <button className="card" onClick={open} aria-label={'View ' + product.name}>
      <div className="photo">
        <img src={'/' + product._id + '.webp'} alt={product.color} />
        {product.tag && <span className="tag">{product.tag}</span>}
      </div>
      <div className="info">
        <h3>{product.name}</h3>
        <p>{product.category} · {product.color}</p>
        <strong>{money(product.price)}</strong>
        <span className="circle"><Plus size={19} /></span>
      </div>
    </button>
    <button className="save circle" aria-label={'Save ' + product.name} aria-pressed={saved} onClick={toggle}>
      <Heart size={19} fill={saved ? 'currentColor' : 'none'} />
    </button>
  </article>
}

export function ProductDetails({ product, cart, add, close }) {
  const [size, setSize] = useState(null)
  const full = cart.some(line => line.productId === product._id && line.size === size && line.quantity >= 10)
  return <Dialog title={product.name} close={close}>
    <div className="photo preview"><img src={'/' + product._id + '.webp'} alt={product.color} /></div>
    <h2>{product.name}</h2>
    <p>{product.category} · {product.color}</p>
    <strong>{money(product.price)}</strong>
    <p>{product.description}</p>
    <h3>Select size (UK)</h3>
    <div className="sizes">
      {product.sizes.map(n => <button key={n} aria-pressed={size === n} onClick={() => setSize(n)}>{n}</button>)}
    </div>
    <button className="primary" disabled={!size || full} onClick={() => add(size)}>
      <ShoppingBag size={18} /> {full ? 'Limit reached for this size' : 'Add to bag'}
    </button>
  </Dialog>
}
