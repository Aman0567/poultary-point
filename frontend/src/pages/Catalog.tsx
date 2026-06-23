import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import api from '../services/api';
import { Search, Flame, Award, ShieldAlert } from 'lucide-react';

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
    stockQuantity: 80,
    imageUrl: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&q=80&w=400',
    category: 'Marinated',
    isAvailable: true
  },
  {
    id: 'f6a7b8c9-d0e1-2f3a-4b5c-6d7e8f9a0b1c',
    name: 'Garlic Herb Chicken Drumsticks',
    description: 'Tender chicken drumsticks infused with garlic, rosemary, and olive oil marinade.',
    price: 300.00,
    stockQuantity: 95,
    imageUrl: 'https://images.unsplash.com/photo-1598515214211-89d3e73ae83b?auto=format&fit=crop&q=80&w=400',
    category: 'Marinated',
    isAvailable: true
  },
  {
    id: 'a7b8c9d0-e1f2-3a4b-5c6d-7e8f9a0b1c2d',
    name: 'Crispy Chicken Nuggets',
    description: 'Bite-sized chicken breast pieces coated in crispy golden breadcrumbs. Kids favorite!',
    price: 220.00,
    stockQuantity: 200,
    imageUrl: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&q=80&w=400',
    category: 'Ready to Cook',
    isAvailable: true
  },
  {
    id: 'b8c9d0e1-f2a3-4b5c-6d7e-8f9a0b1c2d3e',
    name: 'Gourmet Chicken Burgers',
    description: 'Juicy ground chicken patties seasoned with fresh herbs and spices. Pack of 4.',
    price: 180.00,
    stockQuantity: 60,
    imageUrl: 'https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?auto=format&fit=crop&q=80&w=400',
    category: 'Ready to Cook',
    isAvailable: true
  }
];

export const Catalog: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(['All', 'Fresh Cuts', 'Marinated', 'Ready to Cook']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [apiFailed, setApiFailed] = useState(false);

  useEffect(() => {
    fetchCatalog();
  }, []);

  const fetchCatalog = async () => {
    try {
      setLoading(true);
      const prodRes = await api.get('/products');
      setProducts(prodRes.data);
      
      const catRes = await api.get('/products/categories');
      if (catRes.data && catRes.data.length > 0) {
        setCategories(['All', ...catRes.data]);
      }
      setApiFailed(false);
    } catch (err) {
      console.warn('API error, reverting to sandbox client demo mode.', err);
      // Read shared mock products
      const savedProducts = localStorage.getItem('mock_products');
      if (savedProducts) {
        setProducts(JSON.parse(savedProducts));
      } else {
        setProducts(FALLBACK_PRODUCTS);
        localStorage.setItem('mock_products', JSON.stringify(FALLBACK_PRODUCTS));
      }
      setApiFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === 'All' || 
      product.category.toLowerCase() === selectedCategory.toLowerCase();
    
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch && product.isAvailable;
  });

  return (
    <div className="main-content" style={{ padding: '40px 5%' }}>
      {/* Premium Hero Section */}
      <div className="glass-panel" style={{
        padding: '50px 40px',
        borderRadius: 'var(--border-radius-lg)',
        marginBottom: '40px',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, rgba(25, 28, 41, 0.9) 0%, rgba(11, 12, 16, 0.9) 100%)',
        border: '1px solid rgba(255, 62, 62, 0.2)',
      }}>
        {/* Decorative ambient lights */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'rgba(255, 62, 62, 0.15)',
          filter: 'blur(60px)',
          zIndex: 0,
        }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: '650px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(245, 166, 35, 0.12)',
            color: 'var(--accent-secondary)',
            padding: '6px 14px',
            borderRadius: '20px',
            fontSize: '0.8rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            marginBottom: '20px',
            letterSpacing: '0.05em',
          }}>
            <Flame size={14} /> Hot & Fresh Everyday
          </div>
          
          <h1 style={{
            fontSize: '3rem',
            fontWeight: 800,
            lineHeight: 1.1,
            marginBottom: '15px',
            background: 'linear-gradient(to right, #ffffff, #f5a623)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            Farm-to-Table Fresh Poultry & Delicacies
          </h1>
          
          <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', marginBottom: '25px' }}>
            Choose from organic whole cuts, premium boneless chicken breast, or our signature pre-marinated options crafted by master chefs. Quick order, clean preparation.
          </p>

          <div style={{ display: 'flex', gap: '20px', color: 'var(--text-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Award size={18} color="var(--accent-secondary)" />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>100% Halal & Organic</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Flame size={18} color="var(--accent-primary)" />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Freshly Prepared Daily</span>
            </div>
          </div>
        </div>
      </div>

      {apiFailed && (
        <div className="glass-panel" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '15px',
          padding: '16px 24px',
          borderRadius: 'var(--border-radius-md)',
          marginBottom: '30px',
          borderLeft: '4px solid var(--accent-secondary)',
          background: 'rgba(245, 166, 35, 0.08)',
        }}>
          <ShieldAlert size={20} color="var(--accent-secondary)" />
          <div>
            <strong style={{ color: 'var(--accent-secondary)' }}>Demo Environment Sandbox</strong>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Backend service is offline. Using local client mock state for full feature evaluations.
            </p>
          </div>
        </div>
      )}

      {/* Catalog Search & Category Filters */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '20px',
        marginBottom: '40px',
      }}>
        {/* Categories */}
        <div style={{
          display: 'flex',
          gap: '10px',
          overflowX: 'auto',
          paddingBottom: '5px',
          maxWidth: '100%',
        }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                background: selectedCategory === cat ? 'var(--accent-primary)' : 'rgba(255, 255, 255, 0.05)',
                color: selectedCategory === cat ? 'white' : 'var(--text-secondary)',
                border: '1px solid',
                borderColor: selectedCategory === cat ? 'var(--accent-primary)' : 'var(--border-glass)',
                padding: '10px 20px',
                borderRadius: '30px',
                fontFamily: 'var(--font-primary)',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer',
                transition: 'var(--transition-smooth)',
              }}
              onMouseEnter={(e) => {
                if (selectedCategory !== cat) {
                  e.currentTarget.style.borderColor = 'rgba(255, 62, 62, 0.4)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedCategory !== cat) {
                  e.currentTarget.style.borderColor = 'var(--border-glass)';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div style={{
          position: 'relative',
          width: '100%',
          maxWidth: '350px',
        }}>
          <input
            type="text"
            placeholder="Search our delicious range..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-input"
            style={{
              paddingLeft: '45px',
              height: '46px',
            }}
          />
          <Search size={18} style={{
            position: 'absolute',
            left: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)',
          }} />
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
          <div className="spinner" style={{
            border: '4px solid rgba(255, 255, 255, 0.1)',
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            borderLeftColor: 'var(--accent-primary)',
            animation: 'spin 1s linear infinite',
          }} />
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      ) : filteredProducts.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '30px',
        }}>
          {filteredProducts.map((product) => (
            <div key={product.id}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-panel" style={{
          padding: '60px',
          textAlign: 'center',
          borderRadius: 'var(--border-radius-lg)',
          color: 'var(--text-secondary)',
        }}>
          <p style={{ fontSize: '1.2rem', marginBottom: '10px' }}>No products found matching your search filters.</p>
          <button className="btn-secondary" onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}>
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
