import { useEffect, useState } from "react";
import api from "../lib/axios";
import ProductCard from "./ProductCard";
import LoadingSpinner from "./LoadingSpinner";
import toast from "react-hot-toast";

const PeopleAlsoBought = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const { data } = await api.get("/products/recommendations");
        if (!cancel) setRecommendations(data);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Could not fetch recommendations"
        );
      } finally {
        if (!cancel) setIsLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="mt-6 sm:mt-8">
      <h3 className="text-xl font-semibold text-brand-400 sm:text-2xl">
        People also bought
      </h3>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
        {recommendations.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default PeopleAlsoBought;
