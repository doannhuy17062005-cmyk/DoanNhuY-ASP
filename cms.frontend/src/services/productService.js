import axiosClient from "../api/axiosClient";

const productService = {
    getAllProducts: () => {
        return axiosClient.get("/products");
    },

    getProductById: (id) => {
        return axiosClient.get(`/products/${id}`);
    },

    searchProducts: (keyword) => {
        return axiosClient.get("/products/search", { params: { keyword } });
    },

    getProductsByCategory: (categoryId) => {
        return axiosClient.get(`/products/category/${categoryId}`);
    },

    getLatestProducts: () => {
        return axiosClient.get("/products/latest");
    },

    getBestSellers: () => {
        return axiosClient.get("/products/best-sellers");
    },

    filterProducts: (params) => {
        return axiosClient.get("/products/filter", { params });
    }
};

export default productService;