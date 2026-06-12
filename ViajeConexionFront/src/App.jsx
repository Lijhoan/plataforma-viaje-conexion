import { useEffect, useMemo, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import api from './lib/api'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/destinos', label: 'Catálogo' },
  { to: '/carrito', label: 'Carrito' },
  { to: '/checkout', label: 'Checkout' },
  { to: '/reservas', label: 'Mis reservas' },
  { to: '/admin', label: 'Admin' },
]

const orderStatusLabels = {
  pendiente: 'Pendiente',
  procesado: 'Procesado',
  completado: 'Completado',
  cancelada: 'Cancelada',
}

const orderStatusOptions = Object.keys(orderStatusLabels)

function AppShell({ children }) {
  const { user, isAuthenticated, logout, loading } = useAuth()

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Viaje Conexión</p>
          <h1>Plataforma de viajes con flujo completo</h1>
        </div>

        <div className="topbar-actions">
          <nav className="nav">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                {item.label}
              </NavLink>
            ))}

            {!isAuthenticated ? (
              <>
                <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Login
                </NavLink>
                <NavLink to="/registro" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Registro
                </NavLink>
              </>
            ) : (
              <NavLink to="/perfil" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Perfil
              </NavLink>
            )}
          </nav>

          <div className="session-chip">
            {loading ? (
              <span>Cargando sesión...</span>
            ) : isAuthenticated ? (
              <>
                <span>{user?.nombre || user?.email || 'Usuario'}</span>
                <button className="button secondary small" type="button" onClick={logout}>
                  Salir
                </button>
              </>
            ) : (
              <span>Sesión no iniciada</span>
            )}
          </div>
        </div>
      </header>

      <main className="content">{children}</main>

      <footer className="footer">
        <span>React + Vite</span>
        <span>JWT, carrito, reservas y admin</span>
      </footer>
    </div>
  )
}

function Card({ children, className = '' }) {
  return <article className={`card ${className}`.trim()}>{children}</article>
}

function Price({ value }) {
  const amount = Number(value || 0)
  return <span>S/ {amount.toLocaleString('es-PE')}</span>
}

function usePublications() {
  const [publications, setPublications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = async () => {
    setLoading(true)
    setError('')

    try {
      const { data } = await api.get('/api/publicaciones')
      setPublications(data)
    } catch (err) {
      setError(err?.response?.data?.error || 'No se pudo cargar el catálogo')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  return { publications, loading, error, setError, refresh }
}

function useCart() {
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = async () => {
    setLoading(true)
    setError('')

    try {
      const { data } = await api.get('/api/carrito')
      setCart(data)
    } catch (err) {
      setError(err?.response?.data?.error || 'No se pudo cargar el carrito')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  return { cart, loading, error, setError, refresh }
}

function useOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = async () => {
    setLoading(true)
    setError('')

    try {
      const { data } = await api.get('/api/ordenes')
      setOrders(data)
    } catch (err) {
      setError(err?.response?.data?.error || 'No se pudieron cargar tus reservas')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  return { orders, loading, error, setError, refresh }
}

function Hero() {
  return (
    <section className="hero card">
      <div>
        <p className="eyebrow">Fase 2</p>
        <h2>Catálogo, carrito, checkout y reservas consumen la API real</h2>
        <p>
          Esta versión ya trabaja sobre PostgreSQL mediante la API. Login y registro quedan como base, y ahora el flujo de usuario
          se completa con catálogo, detalle, carrito y órdenes.
        </p>
      </div>

      <div className="hero-metrics">
        <article>
          <strong>7</strong>
          <span>tablas base</span>
        </article>
        <article>
          <strong>API</strong>
          <span>conectada</span>
        </article>
        <article>
          <strong>JWT</strong>
          <span>activo</span>
        </article>
      </div>
    </section>
  )
}

function PublicationCard({ publication, onAddToCart, onFavorite }) {
  return (
    <Card className="destination-card">
      <div className="destination-badge">{publication.categoria || 'General'}</div>
      <h3>{publication.titulo}</h3>
      <p>{publication.descripcion || 'Sin descripción disponible.'}</p>
      <div className="card-footer">
        <Price value={publication.precio} />
        <NavLink to={`/destinos/${publication.id}`} className="button secondary">
          Ver detalle
        </NavLink>
      </div>
      <div className="button-row wrap">
        <button className="button" type="button" onClick={() => onAddToCart(publication.id)}>
          Agregar al carrito
        </button>
        <button className="button secondary" type="button" onClick={() => onFavorite(publication.id)}>
          Favoritos
        </button>
      </div>
    </Card>
  )
}

function HomePage() {
  const { publications, loading, error, setError } = usePublications()
  const featured = useMemo(() => publications.slice(0, 3), [publications])

  const addToCart = async (publicationId) => {
    try {
      await api.post('/api/carrito', { publicacion_id: publicationId, cantidad: 1 })
      setError('')
    } catch (err) {
      setError(err?.response?.data?.error || 'Debes iniciar sesión para agregar al carrito')
    }
  }

  const addFavorite = async (publicationId) => {
    try {
      await api.post('/api/favoritos', { publicacion_id: publicationId })
      setError('')
    } catch (err) {
      setError(err?.response?.data?.error || 'Debes iniciar sesión para agregar favoritos')
    }
  }

  return (
    <div className="stack">
      <Hero />

      <section>
        <div className="section-head">
          <div>
            <p className="eyebrow">Destinos destacados</p>
            <h2>Catálogo inicial desde la API</h2>
          </div>
          <NavLink to="/destinos" className="button">
            Ver catálogo completo
          </NavLink>
        </div>

        {error && <p className="form-error">{error}</p>}

        {loading ? (
          <Card className="empty-state">
            <p>Cargando publicaciones...</p>
          </Card>
        ) : (
          <div className="grid">
            {featured.map((publication) => (
              <PublicationCard key={publication.id} publication={publication} onAddToCart={addToCart} onFavorite={addFavorite} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function CatalogPage() {
  const { publications, loading, error, setError } = usePublications()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')

  const categories = useMemo(() => {
    return ['', ...new Set(publications.map((publication) => publication.categoria).filter(Boolean))]
  }, [publications])

  const filteredPublications = useMemo(() => {
    return publications.filter((publication) => {
      const text = `${publication.titulo} ${publication.descripcion || ''}`.toLowerCase()
      const matchesQuery = text.includes(query.toLowerCase())
      const matchesCategory = !category || publication.categoria === category
      return matchesQuery && matchesCategory
    })
  }, [publications, query, category])

  const addToCart = async (publicationId) => {
    try {
      await api.post('/api/carrito', { publicacion_id: publicationId, cantidad: 1 })
      setError('')
    } catch (err) {
      setError(err?.response?.data?.error || 'Debes iniciar sesión para agregar al carrito')
    }
  }

  const addFavorite = async (publicationId) => {
    try {
      await api.post('/api/favoritos', { publicacion_id: publicationId })
      setError('')
    } catch (err) {
      setError(err?.response?.data?.error || 'Debes iniciar sesión para agregar favoritos')
    }
  }

  return (
    <section className="stack">
      <div className="section-head">
        <div>
          <p className="eyebrow">Catálogo público</p>
          <h2>Destinos disponibles</h2>
        </div>
      </div>

      <div className="filters card">
        <label>
          Buscar
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cusco, selva, playa..." />
        </label>
        <label>
          Categoría
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => (
              <option key={item || 'todas'} value={item}>
                {item || 'Todas'}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <Card className="empty-state">
          <p>Cargando catálogo...</p>
        </Card>
      ) : filteredPublications.length === 0 ? (
        <Card className="empty-state">
          <p>No hay destinos que coincidan con los filtros actuales.</p>
        </Card>
      ) : (
        <div className="grid">
          {filteredPublications.map((publication) => (
            <PublicationCard key={publication.id} publication={publication} onAddToCart={addToCart} onFavorite={addFavorite} />
          ))}
        </div>
      )}
    </section>
  )
}

function DetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [publication, setPublication] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadPublication = async () => {
      try {
        setLoading(true)
        const { data } = await api.get(`/api/publicaciones/${id}`)
        if (active) {
          setPublication(data)
        }
      } catch (err) {
        if (active) {
          setError(err?.response?.data?.error || 'No se pudo cargar el destino')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadPublication()

    return () => {
      active = false
    }
  }, [id])

  const addToCart = async () => {
    try {
      await api.post('/api/carrito', { publicacion_id: Number(id), cantidad: 1 })
      navigate('/carrito')
    } catch (err) {
      setError(err?.response?.data?.error || 'Debes iniciar sesión para agregar al carrito')
    }
  }

  const addFavorite = async () => {
    try {
      await api.post('/api/favoritos', { publicacion_id: Number(id) })
      setError('')
    } catch (err) {
      setError(err?.response?.data?.error || 'Debes iniciar sesión para agregar favoritos')
    }
  }

  if (loading) {
    return (
      <Card className="empty-state">
        <p>Cargando detalle...</p>
      </Card>
    )
  }

  if (error || !publication) {
    return (
      <Card className="empty-state">
        <p>{error || 'Destino no encontrado'}</p>
      </Card>
    )
  }

  return (
    <section className="detail-layout card">
      <div>
        <p className="eyebrow">Detalle de paquete</p>
        <h2>{publication.titulo}</h2>
        <p>{publication.descripcion || 'Sin descripción disponible.'}</p>
        <div className="detail-meta">
          <span className="destination-badge">{publication.categoria || 'General'}</span>
          <strong>{publication.autor ? `Autor: ${publication.autor}` : 'Paquete activo'}</strong>
        </div>
      </div>

      <aside className="detail-panel">
        <span className="destination-badge">ID {publication.id}</span>
        <strong>
          <Price value={publication.precio} />
        </strong>
        <p>Desde aquí se puede agregar al carrito o guardar en favoritos.</p>
        <div className="button-row">
          <button className="button" type="button" onClick={addToCart}>
            Agregar al carrito
          </button>
          <button className="button secondary" type="button" onClick={addFavorite}>
            Favoritos
          </button>
        </div>
      </aside>
    </section>
  )
}

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <Card className="empty-state">
        <p>Cargando sesión...</p>
      </Card>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

function RoleRoute({ children, role }) {
  const { user, isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <Card className="empty-state">
        <p>Cargando sesión...</p>
      </Card>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (role && user?.rol !== role) {
    return (
      <Card className="empty-state">
        <p>No tienes permisos para ver esta sección.</p>
      </Card>
    )
  }

  return children
}

function CartItem({ item, onChange }) {
  return (
    <article className="cart-item card">
      <div>
        <h3>{item.titulo}</h3>
        <p>{item.categoria || 'General'}</p>
      </div>

      <div className="cart-item-controls">
        <button className="button secondary small" type="button" onClick={() => onChange(item.id, item.cantidad - 1)}>
          -
        </button>
        <strong>{item.cantidad}</strong>
        <button className="button secondary small" type="button" onClick={() => onChange(item.id, item.cantidad + 1)}>
          +
        </button>
      </div>

      <Price value={item.precio * item.cantidad} />
    </article>
  )
}

function CartPage() {
  const { cart, loading, error, setError, refresh } = useCart()

  const changeQuantity = async (itemId, quantity) => {
    try {
      await api.put(`/api/carrito/${itemId}`, { cantidad: quantity })
      await refresh()
    } catch (err) {
      setError(err?.response?.data?.error || 'No se pudo actualizar el carrito')
    }
  }

  const clearCart = async () => {
    try {
      await api.delete('/api/carrito')
      await refresh()
    } catch (err) {
      setError(err?.response?.data?.error || 'No se pudo vaciar el carrito')
    }
  }

  return (
    <ProtectedRoute>
      <section className="stack">
        <div className="section-head">
          <div>
            <p className="eyebrow">Carrito</p>
            <h2>Gestión de ítems</h2>
          </div>

          <button className="button secondary" type="button" onClick={clearCart}>
            Vaciar carrito
          </button>
        </div>

        {error && <p className="form-error">{error}</p>}

        {loading ? (
          <Card className="empty-state">
            <p>Cargando carrito...</p>
          </Card>
        ) : cart?.items?.length ? (
          <div className="stack">
            {cart.items.map((item) => (
              <CartItem key={item.id} item={item} onChange={changeQuantity} />
            ))}

            <Card className="summary-card">
              <div>
                <p className="eyebrow">Total</p>
                <h2>
                  <Price value={cart.total} />
                </h2>
              </div>
              <NavLink to="/checkout" className="button">
                Ir a checkout
              </NavLink>
            </Card>
          </div>
        ) : (
          <Card className="empty-state">
            <p>Tu carrito está vacío.</p>
          </Card>
        )}
      </section>
    </ProtectedRoute>
  )
}

function CheckoutPage() {
  const { user } = useAuth()
  const { cart, loading, error, setError, refresh } = useCart()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)

  const confirmPurchase = async () => {
    try {
      setSubmitting(true)
      await api.post('/api/ordenes')
      await refresh()
      navigate('/reservas')
    } catch (err) {
      setError(err?.response?.data?.error || 'No se pudo confirmar la compra')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <ProtectedRoute>
      <section className="stack">
        <div className="section-head">
          <div>
            <p className="eyebrow">Checkout</p>
            <h2>Confirmar compra</h2>
          </div>
        </div>

        <div className="checkout-layout">
          <Card className="checkout-card">
            <p className="eyebrow">Datos del usuario</p>
            <h3>{user?.nombre || 'Usuario autenticado'}</h3>
            <p>{user?.email}</p>
            <p>El checkout usa el carrito actual y crea una orden en estado pendiente.</p>
          </Card>

          <Card className="checkout-card">
            <p className="eyebrow">Resumen</p>
            {error && <p className="form-error">{error}</p>}
            {loading ? <p>Cargando carrito...</p> : <h2><Price value={cart?.total || 0} /></h2>}
            <button className="button" type="button" onClick={confirmPurchase} disabled={submitting || !cart?.items?.length}>
              {submitting ? 'Procesando...' : 'Confirmar compra'}
            </button>
          </Card>
        </div>
      </section>
    </ProtectedRoute>
  )
}

function ReservationCard({ order, onCancel }) {
  const details = Array.isArray(order.detalle) ? order.detalle.filter(Boolean) : []

  return (
    <Card className="reservation-card">
      <div className="reservation-head">
        <div>
          <p className="eyebrow">Orden #{order.id}</p>
          <h3>{orderStatusLabels[order.status] || order.status}</h3>
        </div>
        <Price value={order.total} />
      </div>

      <p>{details.length} ítem(s) en la orden</p>

      <div className="button-row">
        {order.status === 'pendiente' && (
          <button className="button secondary" type="button" onClick={() => onCancel(order.id)}>
            Cancelar orden
          </button>
        )}
      </div>
    </Card>
  )
}

function ReservationsPage() {
  const { orders, loading, error, setError, refresh } = useOrders()

  const cancelOrder = async (orderId) => {
    try {
      await api.put(`/api/ordenes/${orderId}/cancelar`)
      await refresh()
    } catch (err) {
      setError(err?.response?.data?.error || 'No se pudo cancelar la orden')
    }
  }

  return (
    <ProtectedRoute>
      <section className="stack">
        <div className="section-head">
          <div>
            <p className="eyebrow">Mis reservas</p>
            <h2>Historial de órdenes</h2>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}

        {loading ? (
          <Card className="empty-state">
            <p>Cargando órdenes...</p>
          </Card>
        ) : orders.length === 0 ? (
          <Card className="empty-state">
            <p>Aún no tienes órdenes registradas.</p>
          </Card>
        ) : (
          <div className="grid reservations-grid">
            {orders.map((order) => (
              <ReservationCard key={order.id} order={order} onCancel={cancelOrder} />
            ))}
          </div>
        )}
      </section>
    </ProtectedRoute>
  )
}

function AdminPage() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState('')

  const refresh = async () => {
    setLoading(true)
    setError('')

    try {
      const { data } = await api.get('/api/admin/ordenes')
      setOrders(data)
    } catch (err) {
      setError(err?.response?.data?.error || 'No se pudieron cargar las órdenes del sistema')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  const updateStatus = async (orderId, status) => {
    try {
      setUpdatingId(orderId)
      await api.put(`/api/admin/ordenes/${orderId}/estado`, { estado: status })
      await refresh()
    } catch (err) {
      setError(err?.response?.data?.error || 'No se pudo actualizar el estado')
    } finally {
      setUpdatingId('')
    }
  }

  if (user?.rol !== 'admin') {
    return (
      <Card className="empty-state">
        <p>Solo un usuario admin puede acceder a este panel.</p>
      </Card>
    )
  }

  return (
    <RoleRoute role="admin">
      <section className="stack">
        <div className="section-head">
          <div>
            <p className="eyebrow">Panel administrativo</p>
            <h2>Órdenes del sistema</h2>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}

        {loading ? (
          <Card className="empty-state">
            <p>Cargando órdenes...</p>
          </Card>
        ) : orders.length === 0 ? (
          <Card className="empty-state">
            <p>No hay órdenes registradas.</p>
          </Card>
        ) : (
          <div className="stack">
            {orders.map((order) => (
              <Card key={order.id} className="admin-order-card">
                <div className="reservation-head">
                  <div>
                    <p className="eyebrow">Orden #{order.id}</p>
                    <h3>{order.usuario_nombre || order.usuario_email}</h3>
                    <p>{order.usuario_email}</p>
                  </div>
                  <Price value={order.total} />
                </div>

                <div className="button-row wrap">
                  {orderStatusOptions.map((status) => (
                    <button
                      key={status}
                      className={`button secondary ${order.status === status ? 'active-pill' : ''}`}
                      type="button"
                      disabled={updatingId === order.id}
                      onClick={() => updateStatus(order.id, status)}
                    >
                      {orderStatusLabels[status]}
                    </button>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </RoleRoute>
  )
}

function AuthForm({ mode }) {
  const navigate = useNavigate()
  const auth = useAuth()
  const [formData, setFormData] = useState({ nombre: '', email: '', password: '', avatar_url: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isRegister = mode === 'register'

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      if (isRegister) {
        await auth.register(formData)
      } else {
        await auth.login(formData.email, formData.password)
      }

      navigate('/perfil')
    } catch (err) {
      setError(err?.response?.data?.error || 'No se pudo completar la operación')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-card card">
      <div className="auth-copy">
        <p className="eyebrow">{isRegister ? 'Crear cuenta' : 'Iniciar sesión'}</p>
        <h2>{isRegister ? 'Registro de usuario' : 'Acceso al sistema'}</h2>
        <p>
          {isRegister
            ? 'Crea tu cuenta para probar el flujo real con JWT, catálogo, carrito y reservas.'
            : 'Ingresa con tu email y contraseña para obtener el token y usar las rutas privadas.'}
        </p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        {isRegister && (
          <label>
            Nombre
            <input name="nombre" value={formData.nombre} onChange={handleChange} required />
          </label>
        )}

        <label>
          Email
          <input type="email" name="email" value={formData.email} onChange={handleChange} required />
        </label>

        <label>
          Contraseña
          <input type="password" name="password" value={formData.password} onChange={handleChange} required />
        </label>

        {isRegister && (
          <label>
            Avatar URL
            <input name="avatar_url" value={formData.avatar_url} onChange={handleChange} placeholder="Opcional" />
          </label>
        )}

        {error && <p className="form-error">{error}</p>}

        <button className="button" type="submit" disabled={submitting}>
          {submitting ? 'Procesando...' : isRegister ? 'Registrarme' : 'Ingresar'}
        </button>
      </form>
    </section>
  )
}

function ProfilePage() {
  const { user, isAuthenticated, loading } = useAuth()

  if (loading) {
    return <Card className="empty-state"><p>Cargando sesión autenticada...</p></Card>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <section className="card profile-card">
      <div>
        <p className="eyebrow">Perfil de usuario</p>
        <h2>{user?.nombre || 'Usuario autenticado'}</h2>
        <p>{user?.email}</p>
      </div>

      <div className="profile-grid">
        <article>
          <span>Rol</span>
          <strong>{user?.rol || 'user'}</strong>
        </article>
        <article>
          <span>Estado</span>
          <strong>Token activo</strong>
        </article>
      </div>
    </section>
  )
}

function NotFoundPage() {
  return <Card className="empty-state"><p>Ruta no encontrada</p></Card>
}

function ProtectedRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/destinos" element={<CatalogPage />} />
      <Route path="/destinos/:id" element={<DetailPage />} />
      <Route path="/login" element={<AuthForm mode="login" />} />
      <Route path="/registro" element={<AuthForm mode="register" />} />
      <Route path="/perfil" element={<ProfilePage />} />
      <Route path="/carrito" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
      <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
      <Route path="/reservas" element={<ProtectedRoute><ReservationsPage /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AppShell>
      <ProtectedRoutes />
    </AppShell>
  )
}