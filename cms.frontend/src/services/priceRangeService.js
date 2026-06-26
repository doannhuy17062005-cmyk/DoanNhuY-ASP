
import axiosClient from "../api/axiosClient";

const priceRangeService = {
    getAll() {
        return axiosClient.get("/price-ranges");
    },

    getAllForAdmin() {
        return axiosClient.get("/price-ranges/admin");
    },

    create(data) {
        return axiosClient.post(
            "/price-ranges",
            data
        );
    },

    update(id, data) {
        return axiosClient.put(
            `/ price - ranges / ${ id } `,
            data
        );
    },

    remove(id) {
        return axiosClient.delete(
            `/ price - ranges / ${ id } `
        );
    }
};

export default priceRangeService;

