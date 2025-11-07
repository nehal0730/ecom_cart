import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { checkout } from '../store/cartSlice';
import { addToast } from '../store/toastSlice';
import { formatCurrency } from '../helpers/currency';
import Modal from '../components/Modal';

function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, subtotal, tax, total } = useSelector((state) => state.cart);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    if (items.length === 0) {
      dispatch(addToast({
        message: 'Your cart is empty',
        type: 'error',
      }));
      navigate('/');
      return;
    }

    setLoading(true);

    try {
      const result = await dispatch(checkout({
        name: formData.name.trim(),
        email: formData.email.trim(),
      })).unwrap();

      setReceipt(result);
      dispatch(addToast({
        message: 'Order placed successfully!',
        type: 'success',
      }));
    } catch (error) {
      dispatch(addToast({
        message: error || 'Checkout failed',
        type: 'error',
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleStartNewOrder = () => {
    setReceipt(null);
    setFormData({ name: '', email: '' });
    navigate('/');
  };

  if (items.length === 0 && !receipt) {
    navigate('/');
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
        Checkout
      </h1>
      <p className="text-gray-600 mb-8">Complete your order</p>

      <div className="card p-6 mb-6 animate-scale-in">
        <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
          Order Summary
        </h2>
        <div className="space-y-2 mb-4">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-gray-600">
                {item.name} × {item.qty}
              </span>
              <span className="font-semibold">{formatCurrency(item.lineTotal)}</span>
            </div>
          ))}
        </div>
        <div className="border-t pt-2 space-y-1">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-semibold">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Tax (10%):</span>
            <span className="font-semibold">{formatCurrency(tax)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold">
            <span>Total:</span>
            <span className="text-primary-600">{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 animate-scale-in" style={{ animationDelay: '0.1s' }}>
        <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
          Customer Information
        </h2>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`input ${errors.name ? 'border-red-500' : ''}`}
              placeholder="John Doe"
              aria-invalid={errors.name ? 'true' : 'false'}
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            {errors.name && (
              <p id="name-error" className="text-red-500 text-sm mt-1" role="alert">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`input ${errors.email ? 'border-red-500' : ''}`}
              placeholder="john@example.com"
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && (
              <p id="email-error" className="text-red-500 text-sm mt-1" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : 'Place Order'}
          </button>
        </div>
      </form>

      <Modal 
        isOpen={!!receipt} 
        onClose={handleStartNewOrder}
        title="Order Confirmed!"
      >
        {receipt && <ReceiptContent receipt={receipt} onClose={handleStartNewOrder} />}
      </Modal>
    </div>
  );
}

function ReceiptContent({ receipt, onClose }) {
  return (
    <div className="animate-fade-in">
      <div className="mb-6 text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg animate-bounce-in">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent mb-2">
          Thank you for your order!
        </h3>
        <p className="text-gray-600">
          A confirmation email has been sent to <strong className="text-primary-600">{receipt.customer.email}</strong>
        </p>
      </div>

      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-5 mb-6 border border-gray-200 shadow-sm">
        <div className="flex justify-between text-sm mb-3">
          <span className="text-gray-600 font-medium">Receipt ID:</span>
          <span className="font-mono font-bold text-primary-600">{receipt.receiptId}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 font-medium">Date:</span>
          <span className="font-semibold text-gray-800">
            {new Date(receipt.timestamp).toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className="mb-6">
        <h4 className="font-semibold mb-3">Order Items</h4>
        <div className="space-y-2">
          {receipt.items.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-gray-600">
                {item.name} × {item.qty}
              </span>
              <span className="font-semibold">{formatCurrency(item.lineTotal)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t-2 border-gray-200 pt-4 space-y-3 mb-6">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Subtotal:</span>
          <span className="font-semibold text-gray-800">{formatCurrency(receipt.subtotal)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Tax (10%):</span>
          <span className="font-semibold text-gray-800">{formatCurrency(receipt.tax)}</span>
        </div>
        <div className="flex justify-between items-center text-xl font-bold pt-2">
          <span className="text-gray-800">Total:</span>
          <span className="bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent text-2xl">
            {formatCurrency(receipt.total)}
          </span>
        </div>
      </div>

      <button
        onClick={onClose}
        className="btn btn-primary w-full"
      >
        Start New Order
      </button>
    </div>
  );
}

export default Checkout;