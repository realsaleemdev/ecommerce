const LoadingSpinner = () => (
  <div className="flex h-screen items-center justify-center bg-gray-900">
    <div className="relative">
      <div className="h-20 w-20 rounded-full border-2 border-emerald-200" />
      <div className="absolute top-0 left-0 h-20 w-20 animate-spin rounded-full border-2 border-t-emerald-500 border-transparent" />
    </div>
  </div>
);

export default LoadingSpinner;
