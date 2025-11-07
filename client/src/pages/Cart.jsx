import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { updateCartItem, removeFromCart } from '../store/cartSlice';
import { addToast } from '../store/toastSlice';
import { formatCurrency } from '../helpers/currency';

function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, subtotal, tax, total, loading } = useSelector((state) => state.cart);

  const handleUpdateQty = async (productId, newQty) => {
    if (newQty < 1 || newQty > 10) return;
    
    try {
      await dispatch(updateCartItem({ productId, qty: newQty })).unwrap();
    } catch (error) {
      dispatch(addToast({
        message: error || 'Failed to update quantity',
        type: 'error',
      }));
    }
  };

  const handleRemove = async (productId, productName) => {
    try {
      await dispatch(removeFromCart(productId)).unwrap();
      dispatch(addToast({
        message: `${productName} removed from cart`,
        type: 'info',
      }));
    } catch (error) {
      dispatch(addToast({
        message: error || 'Failed to remove item',
        type: 'error',
      }));
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-16 animate-fade-in">
        <div className="mb-6 inline-block">
          <svg 
            className="w-32 h-32 mx-auto text-gray-300 animate-bounce-in" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={1.5} 
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" 
            />
          </svg>
        </div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent mb-4">
          Your cart is empty
        </h2>
        <p className="text-gray-600 mb-8 text-lg">Add some products to get started!</p>
        <Link to="/" className="btn btn-primary inline-flex items-center gap-2">
          <span>Browse Products</span>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
        Shopping Cart
      </h1>
      <p className="text-gray-600 mb-8">{items.length} {items.length === 1 ? 'item' : 'items'} in your cart</p>

      <div className="space-y-4 mb-8">
        {items.map((item, index) => (
          <div 
            key={item.id} 
            className="card p-5 animate-scale-in"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex items-center gap-4">
              <div className="relative overflow-hidden rounded-xl">
                <img 
                  src={item.image} 
                  alt={item.name}
                  className="w-24 h-24 object-cover transition-transform duration-300 hover:scale-110"
                />
              </div>
              
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-1 text-gray-800">{item.name}</h3>
                <p className="text-gray-600">{formatCurrency(item.price)} each</p>
              </div>

              <div className="flex items-center gap-2 bg-gray-50 rounded-xl p-1">
                <button
                  onClick={() => handleUpdateQty(item.productId, item.qty - 1)}
                  disabled={item.qty <= 1}
                  className="w-10 h-10 flex items-center justify-center bg-white rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-110 active:scale-95 shadow-sm"
                  aria-label="Decrease quantity"
                >
                  <span className="text-lg font-bold text-gray-700">−</span>
                </button>
                <span className="w-12 text-center font-bold text-gray-800" aria-live="polite">
                  {item.qty}
                </span>
                <button
                  onClick={() => handleUpdateQty(item.productId, item.qty + 1)}
                  disabled={item.qty >= 10}
                  className="w-10 h-10 flex items-center justify-center bg-white rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-110 active:scale-95 shadow-sm"
                  aria-label="Increase quantity"
                >
                  <span className="text-lg font-bold text-gray-700">+</span>
                </button>
              </div>

              <div className="text-right min-w-[100px]">
                <p className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
                  {formatCurrency(item.lineTotal)}
                </p>
              </div>

              <button
                onClick={() => handleRemove(item.productId, item.name)}
                className="text-red-500 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-all duration-200 transform hover:scale-110 active:scale-95"
                aria-label={`Remove ${item.name} from cart`}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-6 animate-fade-in">
        <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
          Order Summary
        </h2>
        <div className="space-y-3 mb-6">
          <div className="flex justify-between items-center py-2">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-semibold text-gray-800">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-gray-600">Tax (10%):</span>
            <span className="font-semibold text-gray-800">{formatCurrency(tax)}</span>
          </div>
          <div className="border-t-2 border-gray-200 pt-4 flex justify-between items-center">
            <span className="text-xl font-bold text-gray-800">Total:</span>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
              {formatCurrency(total)}
            </span>
          </div>
        </div>
        <button
          onClick={() => navigate('/checkout')}
          className="btn btn-primary w-full text-lg py-4"
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}

export default Cart;