import axiosClient from "../api/axiosClient";

const categoryProductService = {
    getAllCategoryProducts: () => {
        return axiosClient.get("/categoriesproducts");
    },

    getCategoryProductById: (id) => {
        return axiosClient.get(`/categoriesproducts/${id}`);
    },
};

export default categoryProductService;