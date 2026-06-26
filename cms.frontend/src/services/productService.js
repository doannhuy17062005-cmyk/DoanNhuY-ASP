import axiosClient from "../api/axiosClient";

const productService = {
    getAllProducts: () => {
        return axiosClient.get("/products");
    },

    getProductById: (id) => {
        return axiosClient.get(`/products/${id}`);
    },
};

export default productService;