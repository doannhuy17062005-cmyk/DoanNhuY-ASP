import axiosClient from "../api/axiosClient";

const contactService = {
    sendContact: async (data) => {
        return await axiosClient.post("/contact-messages", data);
    }
};

export default contactService;