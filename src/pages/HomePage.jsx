import { useEffect, useState } from "react";
import CategoryItem from "../components/CategoryItem";
import FeaturedProducts from "../components/FeaturedProducts";
import api from "../lib/axios";

const categories = [
  {
    href: "jeans",
    name: "Jeans",
    imageUrl:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&h=800&fit=crop",
  },
  {
    href: "t-shirts",
    name: "T-shirts",
    imageUrl:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=800&fit=crop",
  },
  {
    href: "shoes",
    name: "Shoes",
    imageUrl:
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&h=800&fit=crop",
  },
  {
    href: "glasses",
    name: "Glasses",
    imageUrl:
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&h=800&fit=crop",
  },
  {
    href: "jackets",
    name: "Jackets",
    imageUrl:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&h=800&fit=crop",
  },
  {
    href: "suits",
    name: "Suits",
    imageUrl:
      "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=800&fit=crop",
  },
  {
    href: "bags",
    name: "Bags",
    imageUrl:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&h=800&fit=crop",
  },
];

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const { data } = await api.get("/products/featured");
        setFeaturedProducts(data);
      } catch (error) {
        console.log("Error fetching featured products:", error);
      }
    };
    fetchFeaturedProducts();
  }, []);

  return (
    <div className="relative min-h-screen text-white overflow-hidden">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-center text-5xl sm:text-6xl font-bold text-emerald-400 mb-4">
          Explore Our Categories
        </h1>
        <p className="text-center text-xl text-gray-300 mb-12">
          Discover the latest trends in eco-friendly fashion
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category) => (
            <CategoryItem category={category} key={category.name} />
          ))}
        </div>

        {featuredProducts.length > 0 && (
          <FeaturedProducts featuredProducts={featuredProducts} />
        )}
      </div>
    </div>
  );
};

export default HomePage;
