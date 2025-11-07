function LoadingSkeleton({ count = 1, className = '' }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`animate-pulse ${className}`}>
          <div className="bg-gray-300 rounded-lg h-48 mb-4"></div>
          <div className="bg-gray-300 rounded h-4 w-3/4 mb-2"></div>
          <div className="bg-gray-300 rounded h-4 w-1/2"></div>
        </div>
      ))}
    </>
  );
}

export default LoadingSkeleton;