import React from 'react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { ShoppingCart } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const isOutOfStock = product.stockQuantity === 0;
  const isLowStock = product.stockQuantity > 0 && product.stockQuantity <= 10;

  return (
    <div className="glass-card" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
      borderRadius: 'var(--border-radius-lg)',
      position: 'relative',
    }}>
      {/* Category Badge */}
      <span style={{
        position: 'absolute',
        top: '12px',
        left: '12px',
        background: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(4px)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        color: 'var(--accent-secondary)',
        fontSize: '0.75rem',
        fontWeight: 600,
        padding: '4px 10px',
        borderRadius: '20px',
        zIndex: 1,
      }}>
        {product.category}
      </span>

      {/* Product Image */}
      <div style={{
        height: '200px',
        width: '100%',
        overflow: 'hidden',
        background: '#1a1d26',
        position: 'relative',
      }}>
        <img
          src={product.imageUrl}
          alt={product.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'var(--transition-smooth)',
          }}
          onError={(e) => {
            // fallback image in case unsplash fails
            e.currentTarget.src = 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=400';
          }}
          className="product-image-hover"
        />
        {isOutOfStock && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.7)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'var(--accent-primary)',
            fontWeight: 800,
            fontSize: '1.2rem',
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
          }}>
            Sold Out
          </div>
        )}
      </div>

      {/* Product Body */}
      <div style={{
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1,
      }}>
        <h3 style={{
          fontSize: '1.2rem',
          fontWeight: 700,
          marginBottom: '8px',
          color: 'var(--text-primary)',
        }}>
          {product.name}
        </h3>
        
        <p style={{
          fontSize: '0.88rem',
          color: 'var(--text-secondary)',
          marginBottom: '15px',
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          height: '56px',
        }}>
          {product.description}
        </p>

        {/* Stock Status */}
        <div style={{
          marginBottom: '15px',
          fontSize: '0.8rem',
          fontWeight: 600,
        }}>
          {isOutOfStock ? (
            <span style={{ color: 'var(--accent-primary)' }}>Out of Stock</span>
          ) : isLowStock ? (
            <span style={{ color: 'var(--accent-secondary)' }}>Only {product.stockQuantity} items left!</span>
          ) : (
            <span style={{ color: '#32cd32' }}>In Stock</span>
          )}
        </div>

        {/* Footer: Price and Cart Action */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 'auto',
        }}>
          <div>
            <span style={{
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              display: 'block',
              marginBottom: '-2px',
            }}>
              Price
            </span>
            <span style={{
              fontSize: '1.4rem',
              fontWeight: 800,
              color: 'var(--text-primary)',
            }}>
              ₹{product.price.toFixed(2)}
            </span>
          </div>

          <button
            onClick={() => addToCart(product)}
            disabled={isOutOfStock}
            className="btn-primary"
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--border-radius-md)',
              opacity: isOutOfStock ? 0.5 : 1,
              cursor: isOutOfStock ? 'not-allowed' : 'pointer',
              boxShadow: isOutOfStock ? 'none' : '0 4px 12px rgba(255, 62, 62, 0.2)',
            }}
          >
            <ShoppingCart size={18} />
            Add
          </button>
        </div>
      </div>
    </div>
  );
};
