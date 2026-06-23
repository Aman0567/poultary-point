import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, ShoppingBag, Plus, Minus, CreditCard, ShieldCheck } from 'lucide-react';

export const Cart: React.FC = () => {
  const { cart, updateQuantity, removeFromCart, cartTotal, checkout } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successOrder, setSuccessOrder] = useState<any>(null);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!address.trim() || !phone.trim()) {
      setError('Please fill in your shipping details.');
      return;
    }

    try {
      setLoading(true);
      const order = await checkout(address, phone);
      setSuccessOrder(order);
    } catch (err: any) {
      setError(err.message || 'Checkout failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const deliveryFee = cartTotal > 50 ? 0 : 5.00;
  const tax = cartTotal * 0.05;
  const finalTotal = cartTotal + deliveryFee + tax;

  if (successOrder) {
    return (
      <div className="main-content" style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '60px 5%',
      }}>
        <div className="glass-panel" style={{
          width: '100%',
          maxWidth: '550px',
          borderRadius: 'var(--border-radius-lg)',
          padding: '40px',
          textAlign: 'center',
          border: '1px solid rgba(50, 205, 50, 0.3)',
        }}>
          <div style={{
            width: '70px',
            height: '70px',
            background: 'rgba(50, 205, 50, 0.15)',
            borderRadius: '50%',
            display: 'inline-flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: '#32cd32',
            marginBottom: '20px',
          }}>
            <ShieldCheck size={40} />
          </div>
          
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '10px' }}>
            Order Placed Successfully!
          </h2>
          
          <p style={{ color: 'var(--text-secondary)', marginBottom: '25px' }}>
            Thank you for shopping with us. Your chicken delicacies are being prepared.
          </p>

          <div className="glass-card" style={{
            padding: '20px',
            textAlign: 'left',
            marginBottom: '30px',
            borderRadius: 'var(--border-radius-md)',
            background: 'rgba(255, 255, 255, 0.02)',
          }}>
            <h4 style={{ marginBottom: '12px', color: 'var(--accent-secondary)' }}>Order Summary</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Order ID:</span>
              <span style={{ fontWeight: 600 }}>{successOrder.id?.substring(0, 8)}...</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Status:</span>
              <span className="badge-status badge-pending">{successOrder.status}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Shipping To:</span>
              <span style={{ fontWeight: 600 }}>{successOrder.shippingAddress}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '8px', marginTop: '8px' }}>
              <span style={{ fontWeight: 600 }}>Total Amount:</span>
              <span style={{ fontWeight: 800, color: 'var(--accent-secondary)' }}>₹{successOrder.totalAmount?.toFixed(2)}</span>
            </div>
          </div>

          <Link to="/" className="btn-primary">
            Back to Menu Catalog
          </Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="main-content" style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '100px 5%',
        textAlign: 'center',
      }}>
        <div style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
          <ShoppingBag size={64} />
        </div>
        <h2 style={{ marginBottom: '10px' }}>Your Shopping Cart is Empty</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '30px', maxWidth: '400px' }}>
          Looks like you haven't added any products yet. Take a look at our fresh cuts menu!
        </p>
        <Link to="/" className="btn-primary">
          Explore Chicken Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="main-content" style={{ padding: '40px 5%' }}>
      <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '30px' }}>Your Shopping Cart</h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.6fr 1fr',
        gap: '40px',
        alignItems: 'start',
      }}>
        {/* Cart Items List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {cart.map((item) => (
            <div key={item.product.id} className="glass-panel" style={{
              display: 'flex',
              padding: '20px',
              borderRadius: 'var(--border-radius-lg)',
              alignItems: 'center',
              gap: '20px',
            }}>
              {/* Product Thumbnail */}
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: 'var(--border-radius-md)',
                overflow: 'hidden',
                background: '#1a1d26',
              }}>
                <img
                  src={item.product.imageUrl}
                  alt={item.product.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              {/* Product Title / Category */}
              <div style={{ flexGrow: 1 }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-secondary)', fontWeight: 600 }}>
                  {item.product.category}
                </span>
                <h4 style={{ fontSize: '1.1rem', margin: '2px 0 6px' }}>{item.product.name}</h4>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  ₹{item.product.price.toFixed(2)} each
                </span>
              </div>

              {/* Quantity Controls */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-glass)',
                borderRadius: '30px',
                padding: '6px 12px',
              }}>
                <button
                  onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    display: 'flex',
                  }}
                >
                  <Minus size={14} />
                </button>
                <span style={{ fontWeight: 700, fontSize: '0.95rem', width: '20px', textAlign: 'center' }}>
                  {item.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    display: 'flex',
                  }}
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Total Price & Delete */}
              <div style={{ textAlign: 'right', minWidth: '100px' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '6px' }}>
                  ₹{(item.product.price * item.quantity).toFixed(2)}
                </div>
                <button
                  onClick={() => removeFromCart(item.product.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    transition: 'var(--transition-smooth)',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-primary)'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Checkout & Summary Section */}
        <div className="glass-panel" style={{
          padding: '30px',
          borderRadius: 'var(--border-radius-lg)',
          boxShadow: 'var(--shadow-premium)',
        }}>
          <h3 style={{ fontSize: '1.4rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '15px', marginBottom: '20px' }}>
            Order Summary
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px', fontSize: '0.95rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
              <span>₹{cartTotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Delivery Fee</span>
              <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>VAT / Sales Tax (5%)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '1.2rem',
              fontWeight: 800,
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              paddingTop: '15px',
              marginTop: '5px',
            }}>
              <span>Total Amount</span>
              <span style={{ color: 'var(--accent-secondary)' }}>₹{finalTotal.toFixed(2)}</span>
            </div>
          </div>

          <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
            <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '5px' }}>Shipping Details</h4>
            
            {error && (
              <div style={{ color: 'var(--accent-primary)', fontSize: '0.85rem' }}>
                {error}
              </div>
            )}

            <div>
              <input
                type="text"
                required
                placeholder="Shipping Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="form-input"
                style={{ fontSize: '0.9rem', padding: '12px' }}
              />
            </div>
            <div>
              <input
                type="text"
                required
                placeholder="Contact Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="form-input"
                style={{ fontSize: '0.9rem', padding: '12px' }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{
                width: '100%',
                justifyContent: 'center',
                marginTop: '15px',
                height: '46px',
              }}
            >
              <CreditCard size={18} />
              {loading ? 'Processing Order...' : isAuthenticated ? 'Place Order' : 'Sign in to Checkout'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
