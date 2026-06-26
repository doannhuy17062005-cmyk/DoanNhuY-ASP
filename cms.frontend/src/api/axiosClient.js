import axios from "axios";

const axiosClient = axios.create({
    baseURL: "https://localhost:7192/api",
    headers: {
        "Content-Type": "application/json",
    },
    // BẮT BUỘC: Cho phép gửi và nhận Cookie/Session giữa Frontend và Backend
    withCredentials: true,
});

axiosClient.interceptors.response.use(
    (response) => response.data,
    (error) => {
        console.error("Lỗi gọi API:", error);
        return Promise.reject(error);
    }
);

export default axiosClient;