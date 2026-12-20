import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronDown, Heart, Search, ShoppingBag, X } from 'lucide-react'
import { ProductCard, ProductDetails } from './Product'
import Bag from './Bag'

function useSavedList(key) {
  const [list, setList] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      return Array.isArray(saved) ? saved : []
    } catch {
      return []
    }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(list)) }
    catch { /* Keep shopping in memory if storage is disabled. */ }
  }, [key, list])
  return [list, setList]
}

export default function App() {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('Loading sneakers…')
  const [section, setSection] = useState('Home')
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('Featured')
  const [selected, setSelected] = useState(null)
  const [bagOpen, setBagOpen] = useState(false)
  const [cart, setCart] = useSavedList('stride-cart')
  const [favorites, setFavorites] = useSavedList('stride-favorites')

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch('/api/products')
        if (!response.ok) throw new Error()
        const data = await response.json()
        setProducts(data)
        setStatus('')
      } catch {
        setStatus('Could not load sneakers. Check the server and try again.')
      }
    }
    loadProducts()
  }, [])

  const featured = products.find(p => p._id === 'volt')
  const lines = cart.map(item => ({
    ...item, product: products.find(p => p._id === item.productId)
  })).filter(line => line.product)
  const count = lines.reduce((sum, line) => sum + line.quantity, 0)

  const visible = products.filter(p => {
    if (section === 'Wishlist' && !favorites.includes(p._id)) return false
    if (section === 'New Arrivals' && p.tag !== 'New') return false
    if (section === 'Bestsellers' && p.tag !== 'Bestseller') return false
    if (category !== 'All' && p.category !== category) return false
    return [p.name, p.color, p.category].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  })
  if (sort === 'Price: Low to High') visible.sort((a, b) => a.price - b.price)
  if (sort === 'Price: High to Low') visible.sort((a, b) => b.price - a.price)

  function browse(page) {
    setSection(page)
    setCategory('All')
    setQuery('')
    setSort('Featured')
    window.scrollTo(0, 0)
  }

  function toggleFavorite(id) {
    setFavorites(favorites.includes(id) ? favorites.filter(x => x !== id) : [...favorites, id])
  }

  function addToCart(size) {
    const productId = selected._id
    const existing = cart.find(line => line.productId === productId && line.size === size)
    if (existing) {
      setCart(cart.map(line => line === existing ? { ...line, quantity: line.quantity + 1 } : line))
    } else {
      setCart([...cart, { productId, size, quantity: 1 }])
    }
    setSelected(null)
    setBagOpen(true)
  }

  return <>
    <header>
      <div className="wrap topbar">
        <button className="brand" onClick={() => browse('Home')}><img src="/stride.svg" alt="" />STRIDE</button>
        <nav>
          {['Home', 'Shop', 'New Arrivals', 'Bestsellers'].map(page =>
            <button key={page} className={section === page ? 'active' : ''} onClick={() => browse(page)}>{page}</button>
          )}
        </nav>
        <div className="actions">
          <label className="search">
            <Search size={19} />
            <input aria-label="Search sneakers" placeholder="Search sneakers" value={query}
              onChange={e => setQuery(e.target.value)} />
            {query && <button aria-label="Clear search" onClick={() => setQuery('')}><X size={16} /></button>}
          </label>
          <button className="icon" aria-label="Wishlist" onClick={() => browse('Wishlist')}>
            <Heart fill={section === 'Wishlist' ? 'currentColor' : 'none'} />
            {!!favorites.length && <b>{favorites.length}</b>}
          </button>
          <button className="icon" aria-label="Shopping bag" onClick={() => setBagOpen(true)}>
            <ShoppingBag /><b>{count}</b>
          </button>
        </div>
      </div>
    </header>
    <main className="wrap">
      {section === 'Home' && !query && <section className="hero">
        <div className="rings" aria-hidden="true" />
        <div className="pitch">
          <div className="kicker">New arrival</div>
          <h1>Step into<br/>motion<span>.</span></h1>
          <button className="primary" onClick={() => document.getElementById('shop').scrollIntoView({behavior: 'smooth'})}>
            Shop now <ArrowRight size={20} />
          </button>
        </div>
        <button className="hero-shoe" disabled={!featured} onClick={() => setSelected(featured)}>
          <img src="/hero.webp" alt="View Volt Runner" />
        </button>
        {featured && <button className="hotspot" onClick={() => setSelected(featured)}>
          Volt Runner <ArrowUpRight size={17} />
        </button>}
      </section>}
      <section id="shop">
        <div className="toolbar">
          <h2>{query ? 'Search results' : ['Home', 'Shop'].includes(section) ? 'Shop Sneakers' : section}</h2>
          <div className="filters">
            {['All', 'Running', 'Lifestyle', 'Basketball'].map(type =>
              <button key={type} aria-pressed={category === type} onClick={() => setCategory(type)}>{type}</button>
            )}
          </div>
          <label className="sort">
            <select aria-label="Sort by" value={sort} onChange={e => setSort(e.target.value)}>
              <option value="Featured">Sort by</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
            </select>
            <ChevronDown size={16} />
          </label>
        </div>
        <div className="grid">
          {visible.map(p => <ProductCard key={p._id} product={p} open={() => setSelected(p)}
            saved={favorites.includes(p._id)} toggle={() => toggleFavorite(p._id)} />)}
        </div>
        {!visible.length && <div className="empty" role="status">
          <p>{status || (section === 'Wishlist' && !favorites.length ? 'Save your favorites with the heart on each shoe.' : 'No sneakers match these filters.')}</p>
          {status.startsWith('Could') && <button className="primary" onClick={() => location.reload()}>Retry</button>}
          {!status && <button className="primary" onClick={() => browse('Shop')}>View all sneakers</button>}
        </div>}
      </section>
    </main>
    <footer className="wrap"><strong>STRIDE</strong> <button onClick={() => browse('Home')}>Back to home ↑</button></footer>
    {selected && <ProductDetails product={selected} cart={cart} add={addToCart} close={() => setSelected(null)} />}
    {bagOpen && <Bag lines={lines} setCart={setCart} close={() => setBagOpen(false)} />}
  </>
}
