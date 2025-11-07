import { useSelector, useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { addToast } from '../store/toastSlice';
import { formatCurrency } from '../helpers/currency';
import LoadingSkeleton from '../components/LoadingSkeleton';

function Home() {
  const dispatch = useDispatch();
  const { items: products, loading, error } = useSelector((state) => state.products);
  const itemLoading = useSelector((state) => state.cart.itemLoading);

  const handleAddToCart = async (product) => {
    try {
      await dispatch(addToCart({ productId: product._id, qty: 1 })).unwrap();
      dispatch(addToast({
        message: `${product.name} added to cart!`,
        type: 'success',
      }));
    } catch (error) {
      dispatch(addToast({
        message: error || 'Failed to add to cart',
        type: 'error',
      }));
    }
  };

  if (loading) {
    return (
      <div>
        <h1 className="text-3xl font-bold mb-8">Our Products</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <LoadingSkeleton count={8} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 text-lg">{error}</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 text-lg">No products available.</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
        Our Products
      </h1>
      <p className="text-gray-600 mb-8">Discover our amazing collection</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product, index) => (
          <div 
            key={product._id} 
            className="card overflow-hidden group animate-scale-in"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="relative overflow-hidden rounded-t-2xl">
              <img 
                src={product.image} 
                alt={product.name}
                className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <div className="p-5">
              <h3 className="text-lg font-semibold mb-2 text-gray-800 group-hover:text-primary-600 transition-colors">
                {product.name}
              </h3>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2 min-h-[2.5rem]">
                {product.description}
              </p>
              <div className="flex items-center justify-between gap-3">
                <span className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
                  {formatCurrency(product.price)}
                </span>
                <button
                  onClick={() => handleAddToCart(product)}
                  disabled={itemLoading[product._id]}
                  className="btn btn-primary text-sm px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label={`Add ${product.name} to cart`}
                >
                  {itemLoading[product._id] ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Adding...
                    </span>
                  ) : (
                    'Add to Cart'
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;