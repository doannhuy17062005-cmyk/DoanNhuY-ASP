import { useState } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import API_URL from "./config";
function ContactPage() {
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        content: ""
    });

    const [sending, setSending] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setMessage("");
        setMessageType("");

        const fullName = formData.fullName.trim();
        const email = formData.email.trim();
        const phone = formData.phone.trim();
        const content = formData.content.trim();

        if (!fullName || !email || !phone || !content) {
            setMessage("Vui lòng nhập đầy đủ thông tin.");
            setMessageType("error");
            return;
        }

        if (!email.includes("@")) {
            setMessage("Email không đúng định dạng.");
            setMessageType("error");
            return;
        }

        if (!/^[0-9]{9,11}$/.test(phone)) {
            setMessage("Số điện thoại phải có từ 9 đến 11 chữ số.");
            setMessageType("error");
            return;
        }

        try {
            setSending(true);

            const response = await fetch(
                `${API_URL}/api/contact-messages`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        fullName,
                        email,
                        phone,
                        content
                    })
                }
            );

            let data = {};

            try {
                data = await response.json();
            } catch {
                data = {};
            }

            if (!response.ok) {
                setMessage(
                    data.message ||
                    "Không thể gửi liên hệ. Vui lòng thử lại."
                );

                setMessageType("error");
                return;
            }

            setMessage(
                data.message ||
                "Gửi liên hệ thành công. Chúng tôi sẽ phản hồi sớm."
            );

            setMessageType("success");

            setFormData({
                fullName: "",
                email: "",
                phone: "",
                content: ""
            });
        } catch (error) {
            console.error("Lỗi gửi liên hệ:", error);

            setMessage(
                "Không thể kết nối đến máy chủ. Vui lòng thử lại."
            );

            setMessageType("error");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="contact-page">
            <Header />
            <main className="contact-main">
                <section className="contact-heading">
                    <span>LIÊN HỆ VỚI CHÚNG TÔI</span>

                    <h1>Chúng tôi luôn sẵn sàng hỗ trợ bạn</h1>

                    <p>
                        Gửi thông tin cần tư vấn về linh kiện,
                        đơn hàng hoặc sản phẩm IoT. Nhân viên
                        sẽ liên hệ lại trong thời gian sớm nhất.
                    </p>
                </section>

                <section className="contact-layout">
                    <div className="contact-information">
                        <h2>Thông tin liên hệ</h2>

                        <div className="contact-info-item">
                            <div className="contact-info-icon">
                                📍
                            </div>

                            <div>
                                <h3>Địa chỉ</h3>
                                <p>Thành phố Hồ Chí Minh</p>
                            </div>
                        </div>

                        <div className="contact-info-item">
                            <div className="contact-info-icon">
                                ☎
                            </div>

                            <div>
                                <h3>Hotline</h3>
                                <a href="tel:0909000000">
                                    0909.000.000
                                </a>
                            </div>
                        </div>

                        <div className="contact-info-item">
                            <div className="contact-info-icon">
                                ✉
                            </div>

                            <div>
                                <h3>Email</h3>
                                <a href="mailto:nhuyisupport@gmail.com">
                                    nhuyisupport@gmail.com
                                </a>
                            </div>
                        </div>

                        <div className="contact-info-item">
                            <div className="contact-info-icon">
                                🕘
                            </div>

                            <div>
                                <h3>Thời gian làm việc</h3>
                                <p>8:00 - 22:00 mỗi ngày</p>
                            </div>
                        </div>
                    </div>

                    <form
                        className="contact-form"
                        onSubmit={handleSubmit}
                    >
                        <h2>Gửi yêu cầu liên hệ</h2>

                        <div className="contact-form-row">
                            <div className="contact-form-group">
                                <label htmlFor="fullName">
                                    Họ và tên
                                </label>

                                <input
                                    id="fullName"
                                    name="fullName"
                                    type="text"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    placeholder="Nhập họ và tên"
                                />
                            </div>

                            <div className="contact-form-group">
                                <label htmlFor="phone">
                                    Số điện thoại
                                </label>

                                <input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Nhập số điện thoại"
                                />
                            </div>
                        </div>

                        <div className="contact-form-group">
                            <label htmlFor="email">
                                Email
                            </label>

                            <input
                                id="email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Nhập email của bạn"
                            />
                        </div>

                        <div className="contact-form-group">
                            <label htmlFor="content">
                                Nội dung cần hỗ trợ
                            </label>

                            <textarea
                                id="content"
                                name="content"
                                rows="6"
                                value={formData.content}
                                onChange={handleChange}
                                placeholder="Nhập nội dung bạn cần tư vấn..."
                            />
                        </div>

                        {message && (
                            <p
                                className={`contact-message ${messageType}`}
                            >
                                {message}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="contact-submit-button"
                            disabled={sending}
                        >
                            {sending
                                ? "Đang gửi..."
                                : "Gửi liên hệ"}
                        </button>
                    </form>
                </section>
            </main>

            <Footer />
        </div>
    );
}

export default ContactPage;