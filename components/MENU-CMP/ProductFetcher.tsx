import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";

export interface IcardProduct {
  map(arg0: (product: IcardProduct) => React.JSX.Element): React.ReactNode;
  _id: string;
  name: string;
  price: number;
  quantity: number;
  brand: string;
  description: string;
  thumbnail: string;
  images: string[];
}

export interface IcardApiRes {
  status: string;
  data: {
    products: IcardProduct[];
    total_pages: number;
  };
}

interface ProductFetcherProps {
  subcategoryId: string;
  categoryId: string;
  limit?: number;
  onFetchSuccess: (products: IcardProduct[], totalPages: number) => void;
  onFetchError: (error: string) => void;
}

const ProductFetcher: React.FC<ProductFetcherProps> = ({
  subcategoryId,
  categoryId,
  limit = 9,
  onFetchSuccess,
  onFetchError,
}) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [currentPage] = useState<number>(1);

  const fetchProducts = useCallback(
    async (page: number) => {
      setLoading(true);
      try {
        const response = await axios.get<IcardApiRes>(
          `http://localhost:8000/api/products?page=${page}&limit=${limit}&fields=-rating,-createdAt,-updatedAt,-__v&sort=price&quantity[gte]=8&subcategory=${subcategoryId}&category=${categoryId}`
        );
        if (response.data.status === "success") {
          onFetchSuccess(
            response.data.data.products,
            response.data.data.total_pages
          );
        }
      } catch (error) {
        console.error("Failed to fetch products:", error);
        onFetchError("Failed to fetch products");
      } finally {
        setLoading(false);
      }
    },
    [categoryId, limit, onFetchError, onFetchSuccess, subcategoryId]
  );

  useEffect(() => {
    fetchProducts(currentPage);
  }, [currentPage, fetchProducts]);
  if (loading) {
    return <div>Loading...</div>;
  }

  return null;
};

export default ProductFetcher;
