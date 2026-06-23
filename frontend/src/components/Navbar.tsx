import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, LogOut, LayoutDashboard, User as UserIcon, ChefHat } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass-panel" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      height: '80px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '0 5%',
      zIndex: 1000,
    }}>
      {/* Brand Logo */}
      <Link to="/" style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        textDecoration: 'none',
        color: 'inherit',
      }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
          width: '44px',
          height: '44px',
          borderRadius: '50%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          boxShadow: '0 4px 15px rgba(255, 62, 62, 0.3)',
        }}>
          <ChefHat size={24} color="#000" />
        </div>
        <div>
          <span style={{
            fontSize: '1.4rem',
            fontWeight: 800,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            background: 'linear-gradient(135deg, #fff 40%, var(--accent-secondary) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            Poultary Point
          </span>
          <div style={{
            fontSize: '0.65rem',
            color: 'var(--accent-primary)',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            fontWeight: 700,
            marginTop: '-4px',
          }}>
            Premium Chicken
          </div>
        </div>
      </Link>

      {/* Nav Links */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '30px',
      }}>
        <Link to="/" style={{
          color: 'var(--text-primary)',
          textDecoration: 'none',
          fontWeight: 500,
          transition: 'var(--transition-smooth)',
        }} className="nav-link-hover">
          Menu
        </Link>

        {isAdmin && (
          <Link to="/admin" style={{
            color: 'var(--accent-secondary)',
            textDecoration: 'none',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'var(--transition-smooth)',
          }}>
            <LayoutDashboard size={18} />
            Dashboard
          </Link>
        )}

        <Link to="/cart" style={{
          position: 'relative',
          color: 'var(--text-primary)',
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <ShoppingCart size={22} />
          {cartCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-8px',
              right: '-10px',
              background: 'var(--accent-primary)',
              color: 'white',
              fontSize: '0.7rem',
              fontWeight: 800,
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              boxShadow: '0 2px 5px rgba(0,0,0,0.5)',
            }}>
              {cartCount}
            </span>
          )}
        </Link>

        <span style={{
          width: '1px',
          height: '24px',
          background: 'rgba(255,255,255,0.15)',
        }} />

        {isAuthenticated ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '15px',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
            }}>
              <UserIcon size={16} />
              <span style={{ maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.email}
              </span>
            </div>
            <button
              onClick={handleLogout}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.9rem',
                transition: 'var(--transition-smooth)',
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-primary)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}>
            <Link to="/login" style={{
              color: 'var(--text-primary)',
              textDecoration: 'none',
              fontSize: '0.95rem',
              fontWeight: 500,
            }}>
              Login
            </Link>
            <Link to="/register" className="btn-primary" style={{
              padding: '8px 16px',
              fontSize: '0.9rem',
              borderRadius: 'var(--border-radius-sm)',
              boxShadow: 'none',
            }}>
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};
