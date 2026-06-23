import React, { useState, useEffect } from 'react';
import { Order, Product } from '../types';
import api from '../services/api';
import { 
  TrendingUp, ShoppingBag, Loader, AlertTriangle, 
  Settings, RefreshCw, Plus, Edit, Trash2, X 
} from 'lucide-react';

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    name: 'Premium Chicken Breast',
    description: 'Fresh, boneless, and skinless chicken breasts. High in protein and low in fat, perfect for healthy meals.',
    price: 350.00,
    stockQuantity: 150,
    imageUrl: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=400',
    category: 'Fresh Cuts',
    isAvailable: true
  },
  {
    id: 'd4e5f6a7-b8c9-0d1e-2f3a-4b5c6d7e8f9a',
    name: 'Organic Chicken Thighs',
    description: 'Juicy, bone-in chicken thighs with skin. Packed with flavor and perfect for roasting or grilling.',
    price: 280.00,
    stockQuantity: 120,
    imageUrl: 'https://images.unsplash.com/photo-1587593817642-59996151042a?auto=format&fit=crop&q=80&w=400',
    category: 'Fresh Cuts',
    isAvailable: true
  },
  {
    id: 'e5f6a7b8-c9d0-1e2f-3a4b-5c6d7e8f9a0b',
    name: 'Spicy Tandoori Wings',
    description: 'Wings marinated in a blend of yogurt and aromatic tandoori spices. Ready to grill or bake.',
    price: 320.00,
    stockQuantity: 8, // triggers low stock warning
    imageUrl: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&q=80&w=400',
    category: 'Marinated',
    isAvailable: true
  }
];

const FALLBACK_ORDERS: Order[] = [
  {
    id: 'order-1',
    status: 'PENDING',
    totalAmount: 980.00,
    shippingAddress: '123 Main St, New York',
    phoneNumber: '555-0199',
    createdAt: new Date().toISOString(),
    orderItems: [
      { product: FALLBACK_PRODUCTS[0], quantity: 2, priceAtOrder: 350.00 },
      { product: FALLBACK_PRODUCTS[1], quantity: 1, priceAtOrder: 280.00 }
    ]
  },
  {
    id: 'order-2',
    status: 'PREPARING',
    totalAmount: 320.00,
    shippingAddress: '456 Oak Ave, California',
    phoneNumber: '555-0177',
    createdAt: new Date().toISOString(),
    orderItems: [
      { product: FALLBACK_PRODUCTS[2], quantity: 1, priceAtOrder: 320.00 }
    ]
  }
];

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'orders'>('analytics');
  
  // States
  const [stats, setStats] = useState({
    totalSales: 50.46,
    orderCount: 2,
    pendingCount: 1,
    activeCount: 1,
    lowStockCount: 1
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  // Edit / Add product states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: 0,
    stockQuantity: 0,
    imageUrl: '',
    category: 'Fresh Cuts',
    isAvailable: true
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, ordersRes, productsRes] = await Promise.all([
        api.get('/admin/dashboard/stats'),
        api.get('/admin/orders'),
        api.get('/products')
      ]);

      setStats(statsRes.data);
      setOrders(ordersRes.data);
      setProducts(productsRes.data);
      setIsDemo(false);
    } catch (err) {
      console.warn('API error, falling back to local sandbox mock dashboard data.');
      
      // Read shared mock products
      const savedProducts = localStorage.getItem('mock_products');
      let currentProducts = FALLBACK_PRODUCTS;
      if (savedProducts) {
        currentProducts = JSON.parse(savedProducts);
      } else {
        localStorage.setItem('mock_products', JSON.stringify(FALLBACK_PRODUCTS));
      }
      setProducts(currentProducts);

      // Read shared mock orders
      const savedOrders = localStorage.getItem('mock_orders');
      let currentOrders = FALLBACK_ORDERS;
      if (savedOrders) {
        currentOrders = JSON.parse(savedOrders);
      } else {
        localStorage.setItem('mock_orders', JSON.stringify(FALLBACK_ORDERS));
      }
      setOrders(currentOrders);

      // Calculate stats locally from mock database
      const totalSales = currentOrders
        .filter(o => o.status !== 'CANCELLED')
        .reduce((sum, o) => sum + o.totalAmount, 0);
      const orderCount = currentOrders.length;
      const pendingCount = currentOrders.filter(o => o.status === 'PENDING').length;
      const activeCount = currentOrders.filter(o => o.status === 'PREPARING' || o.status === 'READY').length;
      const lowStockCount = currentProducts.filter(p => p.stockQuantity <= 10).length;

      setStats({
        totalSales,
        orderCount,
        pendingCount,
        activeCount,
        lowStockCount
      });

      setIsDemo(true);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      if (isDemo) {
        const updatedOrders = orders.map(o => {
          if (o.id === orderId) {
            // Restore stock if transitioning to CANCELLED
            if (status === 'CANCELLED' && o.status !== 'CANCELLED') {
              const savedProducts = JSON.parse(localStorage.getItem('mock_products') || '[]');
              const restoredProducts = savedProducts.map((p: any) => {
                const item = o.orderItems.find(oi => oi.product?.id === p.id);
                if (item) {
                  p.stockQuantity += item.quantity;
                }
                return p;
              });
              localStorage.setItem('mock_products', JSON.stringify(restoredProducts));
              setProducts(restoredProducts);
            }
            return { ...o, status };
          }
          return o;
        });

        setOrders(updatedOrders);
        localStorage.setItem('mock_orders', JSON.stringify(updatedOrders));

        // Re-calculate stats
        const currentProducts = JSON.parse(localStorage.getItem('mock_products') || '[]');
        const totalSales = updatedOrders
          .filter(o => o.status !== 'CANCELLED')
          .reduce((sum, o) => sum + o.totalAmount, 0);
        const orderCount = updatedOrders.length;
        const pendingCount = updatedOrders.filter(o => o.status === 'PENDING').length;
        const activeCount = updatedOrders.filter(o => o.status === 'PREPARING' || o.status === 'READY').length;
        const lowStockCount = currentProducts.filter((p: any) => p.stockQuantity <= 10).length;

        setStats({ totalSales, orderCount, pendingCount, activeCount, lowStockCount });
        return;
      }
      await api.put(`/admin/orders/${orderId}/status`, { status });
      loadDashboardData();
    } catch (err) {
      alert('Failed to update status: ' + err);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        // Edit flow
        if (isDemo) {
          const updatedProducts = products.map(p => p.id === editingProduct.id ? editingProduct : p);
          setProducts(updatedProducts);
          localStorage.setItem('mock_products', JSON.stringify(updatedProducts));
          setEditingProduct(null);
          
          // Re-calculate stats
          const lowStockCount = updatedProducts.filter(p => p.stockQuantity <= 10).length;
          setStats(prev => ({ ...prev, lowStockCount }));
          return;
        }
        await api.put(`/admin/products/${editingProduct.id}`, editingProduct);
      } else {
        // Create flow
        if (isDemo) {
          const mockNew: Product = {
            id: 'mock-' + Math.random().toString(36).substr(2, 9),
            ...newProduct
          };
          const updatedProducts = [...products, mockNew];
          setProducts(updatedProducts);
          localStorage.setItem('mock_products', JSON.stringify(updatedProducts));
          setIsAddModalOpen(false);
          setNewProduct({
            name: '', description: '', price: 0, stockQuantity: 0, imageUrl: '', category: 'Fresh Cuts', isAvailable: true
          });
          
          // Re-calculate stats
          const lowStockCount = updatedProducts.filter(p => p.stockQuantity <= 10).length;
          setStats(prev => ({ ...prev, lowStockCount }));
          return;
        }
        await api.post('/admin/products', newProduct);
      }
      setEditingProduct(null);
      setIsAddModalOpen(false);
      loadDashboardData();
    } catch (err) {
      alert('Failed to save product: ' + err);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      if (isDemo) {
        const updatedProducts = products.filter(p => p.id !== productId);
        setProducts(updatedProducts);
        localStorage.setItem('mock_products', JSON.stringify(updatedProducts));
        
        // Re-calculate stats
        const lowStockCount = updatedProducts.filter(p => p.stockQuantity <= 10).length;
        setStats(prev => ({ ...prev, lowStockCount }));
        return;
      }
      await api.delete(`/admin/products/${productId}`);
      loadDashboardData();
    } catch (err) {
      alert('Failed to delete product: ' + err);
    }
  };

  return (
    <div className="main-content" style={{ padding: '40px 5%' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '35px',
      }}>
        <div>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800 }}>Admin Operations Panel</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Real-time catalog pricing management and order preparation flows
          </p>
        </div>
        
        <button className="btn-secondary" onClick={loadDashboardData} style={{ padding: '10px 15px' }}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {isDemo && (
        <div className="glass-panel" style={{
          padding: '12px 20px',
          borderRadius: 'var(--border-radius-md)',
          background: 'rgba(245, 166, 35, 0.08)',
          borderLeft: '4px solid var(--accent-secondary)',
          color: 'var(--accent-secondary)',
          fontWeight: 600,
          marginBottom: '30px',
          fontSize: '0.9rem',
        }}>
          Using Sandbox Environment: Modifications are stored in local client state for testing.
        </div>
      )}

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '15px',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        paddingBottom: '15px',
        marginBottom: '35px',
      }}>
        {(['analytics', 'products', 'orders'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              background: activeTab === tab ? 'rgba(255, 62, 62, 0.1)' : 'transparent',
              color: activeTab === tab ? 'var(--accent-primary)' : 'var(--text-secondary)',
              border: 'none',
              borderBottom: activeTab === tab ? '2px solid var(--accent-primary)' : 'none',
              padding: '10px 20px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '1rem',
              textTransform: 'capitalize',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
          <Loader className="spinner" style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      ) : (
        <>
          {/* Analytics View */}
          {activeTab === 'analytics' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '20px',
              }}>
                {/* Total Sales */}
                <div className="glass-panel" style={{ padding: '25px', borderRadius: 'var(--border-radius-lg)', display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <div style={{ background: 'rgba(50, 205, 50, 0.1)', padding: '15px', borderRadius: 'var(--border-radius-md)', color: '#32cd32' }}>
                    <TrendingUp size={28} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Total Sales</span>
                    <span style={{ fontSize: '1.8rem', fontWeight: 800 }}>₹{stats.totalSales?.toFixed(2)}</span>
                  </div>
                </div>

                {/* Orders Volume */}
                <div className="glass-panel" style={{ padding: '25px', borderRadius: 'var(--border-radius-lg)', display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <div style={{ background: 'rgba(0, 191, 255, 0.1)', padding: '15px', borderRadius: 'var(--border-radius-md)', color: '#00bfff' }}>
                    <ShoppingBag size={28} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Total Orders</span>
                    <span style={{ fontSize: '1.8rem', fontWeight: 800 }}>{stats.orderCount}</span>
                  </div>
                </div>

                {/* Pending Confirmation */}
                <div className="glass-panel" style={{ padding: '25px', borderRadius: 'var(--border-radius-lg)', display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <div style={{ background: 'rgba(245, 166, 35, 0.1)', padding: '15px', borderRadius: 'var(--border-radius-md)', color: 'var(--accent-secondary)' }}>
                    <Settings size={28} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Pending</span>
                    <span style={{ fontSize: '1.8rem', fontWeight: 800 }}>{stats.pendingCount}</span>
                  </div>
                </div>

                {/* Low Stock Warn */}
                <div className="glass-panel" style={{ padding: '25px', borderRadius: 'var(--border-radius-lg)', display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <div style={{ background: 'rgba(255, 62, 62, 0.1)', padding: '15px', borderRadius: 'var(--border-radius-md)', color: 'var(--accent-primary)' }}>
                    <AlertTriangle size={28} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Low Stock Items</span>
                    <span style={{ fontSize: '1.8rem', fontWeight: 800, color: stats.lowStockCount > 0 ? 'var(--accent-primary)' : 'inherit' }}>
                      {stats.lowStockCount}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Products Catalog Management */}
          {activeTab === 'products' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
                <button className="btn-primary" onClick={() => setIsAddModalOpen(true)}>
                  <Plus size={16} />
                  Add New Product
                </button>
              </div>

              <div className="glass-panel" style={{ borderRadius: 'var(--border-radius-lg)', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      <th style={{ padding: '15px 20px' }}>Product</th>
                      <th style={{ padding: '15px 20px' }}>Category</th>
                      <th style={{ padding: '15px 20px' }}>Price</th>
                      <th style={{ padding: '15px 20px' }}>Stock</th>
                      <th style={{ padding: '15px 20px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.95rem' }}>
                        <td style={{ padding: '15px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img src={p.imageUrl} alt={p.name} style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />
                          <div>
                            <span style={{ fontWeight: 600, display: 'block' }}>{p.name}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.id?.substring(0,8)}...</span>
                          </div>
                        </td>
                        <td style={{ padding: '15px 20px' }}>{p.category}</td>
                        <td style={{ padding: '15px 20px', fontWeight: 600 }}>₹{p.price.toFixed(2)}</td>
                        <td style={{ padding: '15px 20px' }}>
                          <span style={{
                            color: p.stockQuantity <= 10 ? 'var(--accent-primary)' : 'inherit',
                            fontWeight: p.stockQuantity <= 10 ? 700 : 'normal'
                          }}>
                            {p.stockQuantity} units
                          </span>
                        </td>
                        <td style={{ padding: '15px 20px' }}>
                          <div style={{ display: 'flex', gap: '10px' }}>
                            <button 
                              onClick={() => setEditingProduct(p)}
                              style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                            >
                              <Edit size={16} />
                            </button>
                            <button 
                              onClick={() => handleDeleteProduct(p.id)}
                              style={{ background: 'transparent', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer' }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Orders Tracking View */}
          {activeTab === 'orders' && (
            <div className="glass-panel" style={{ borderRadius: 'var(--border-radius-lg)', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    <th style={{ padding: '15px 20px' }}>Order ID</th>
                    <th style={{ padding: '15px 20px' }}>User Details</th>
                    <th style={{ padding: '15px 20px' }}>Amount</th>
                    <th style={{ padding: '15px 20px' }}>Status</th>
                    <th style={{ padding: '15px 20px' }}>Items Summary</th>
                    <th style={{ padding: '15px 20px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.95rem' }}>
                      <td style={{ padding: '15px 20px', fontWeight: 600 }}>{o.id?.substring(0, 8)}...</td>
                      <td style={{ padding: '15px 20px' }}>
                        <div>{o.shippingAddress}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Ph: {o.phoneNumber}</div>
                      </td>
                      <td style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--accent-secondary)' }}>
                        ₹{o.totalAmount?.toFixed(2)}
                      </td>
                      <td style={{ padding: '15px 20px' }}>
                        <span className={`badge-status badge-${o.status.toLowerCase()}`}>
                          {o.status}
                        </span>
                      </td>
                      <td style={{ padding: '15px 20px', fontSize: '0.85rem' }}>
                        {o.orderItems.map((item, idx) => (
                          <div key={idx}>
                            • {item.product?.name || 'Item'} x {item.quantity}
                          </div>
                        ))}
                      </td>
                      <td style={{ padding: '15px 20px' }}>
                        <select
                          value={o.status}
                          onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as Order['status'])}
                          style={{
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid var(--border-glass)',
                            color: 'var(--text-primary)',
                            padding: '6px 10px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="PREPARING">PREPARING</option>
                          <option value="READY">READY</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Edit Product Dialog */}
      {editingProduct && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 10000
        }}>
          <div className="glass-panel" style={{ padding: '30px', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h3>Edit Catalog Details</h3>
              <button onClick={() => setEditingProduct(null)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ fontSize: '0.85rem', display: 'block', marginBottom: '5px' }}>Product Name</label>
                <input 
                  type="text" 
                  value={editingProduct.name} 
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })} 
                  className="form-input" 
                />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', display: 'block', marginBottom: '5px' }}>Price (₹)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={editingProduct.price} 
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) })} 
                    className="form-input" 
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', display: 'block', marginBottom: '5px' }}>Stock Level</label>
                  <input 
                    type="number" 
                    value={editingProduct.stockQuantity} 
                    onChange={(e) => setEditingProduct({ ...editingProduct, stockQuantity: parseInt(e.target.value) })} 
                    className="form-input" 
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', display: 'block', marginBottom: '5px' }}>Category</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  className="form-input"
                  style={{ background: '#1a1d26' }}
                >
                  <option value="Fresh Cuts">Fresh Cuts</option>
                  <option value="Marinated">Marinated</option>
                  <option value="Ready to Cook">Ready to Cook</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', display: 'block', marginBottom: '5px' }}>Description</label>
                <textarea 
                  value={editingProduct.description} 
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })} 
                  className="form-input" 
                  rows={3}
                  style={{ resize: 'none' }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Save Pricing & Inventory
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Product Dialog */}
      {isAddModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 10000
        }}>
          <div className="glass-panel" style={{ padding: '30px', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h3>Add Product to Catalog</h3>
              <button onClick={() => setIsAddModalOpen(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ fontSize: '0.85rem', display: 'block', marginBottom: '5px' }}>Product Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Honey Glazed Drumsticks"
                  value={newProduct.name} 
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} 
                  className="form-input" 
                />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', display: 'block', marginBottom: '5px' }}>Price (₹)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    required
                    placeholder="10.99"
                    value={newProduct.price || ''} 
                    onChange={(e) => setNewProduct({ ...newProduct, price: parseFloat(e.target.value) || 0 })} 
                    className="form-input" 
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', display: 'block', marginBottom: '5px' }}>Stock Quantity</label>
                  <input 
                    type="number" 
                    required
                    placeholder="100"
                    value={newProduct.stockQuantity || ''} 
                    onChange={(e) => setNewProduct({ ...newProduct, stockQuantity: parseInt(e.target.value) || 0 })} 
                    className="form-input" 
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', display: 'block', marginBottom: '5px' }}>Category</label>
                <select
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  className="form-input"
                  style={{ background: '#1a1d26' }}
                >
                  <option value="Fresh Cuts">Fresh Cuts</option>
                  <option value="Marinated">Marinated</option>
                  <option value="Ready to Cook">Ready to Cook</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', display: 'block', marginBottom: '5px' }}>Image URL</label>
                <input 
                  type="text" 
                  placeholder="https://unsplash.com/..."
                  value={newProduct.imageUrl} 
                  onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })} 
                  className="form-input" 
                />
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', display: 'block', marginBottom: '5px' }}>Description</label>
                <textarea 
                  placeholder="Enter details..."
                  value={newProduct.description} 
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} 
                  className="form-input" 
                  rows={3}
                  style={{ resize: 'none' }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Publish Product
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
