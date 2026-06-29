import axiosClient from "../api/axiosClient";

const blogService = {
    getPosts: async () => {
        return await axiosClient.get("/Posts");
    },

    getAllPosts: async () => {
        return await axiosClient.get("/Posts");
    },

    getPostById: async (id) => {
        if (!id) {
            throw new Error("ID bài viết không hợp lệ.");
        }

        return await axiosClient.get(`/Posts/${id}`);
    },

    getBlogCategories: async () => {
        return await axiosClient.get("/Categories");
    }
};

export default blogService;