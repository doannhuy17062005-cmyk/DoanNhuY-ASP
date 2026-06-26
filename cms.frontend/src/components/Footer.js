import { Link } from "react-router-dom";
import API_URL from "../config";
function Footer() {
    const handleSubscribe = async (event) => {
        const input = event.currentTarget
            .closest(".footer-subscribe")
            .querySelector("input");

        const email = input.value.trim();

        if (!email) {
            alert("Vui lòng nhập email.");
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/api/promotion-subscribers`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Đăng ký thất bại.");
                return;
            }

            alert(data.message || "Đăng ký thành công.");
            input.value = "";
        } catch (error) {
            console.error("Lỗi đăng ký email:", error);
            alert("Không thể kết nối đến máy chủ.");
        }
    };

    return (
        <footer className="site-footer">
            <div className="footer-newsletter">
                <strong>
                    NHẬP THÔNG TIN KHUYẾN MÃI TỪ CHÚNG TÔI
                </strong>

                <div className="footer-subscribe">
                    <input
                        type="email"
                        placeholder="Nhập email của bạn"
                    />

                    <button
                        type="button"
                        onClick={handleSubscribe}
                    >
                        Gửi
                    </button>
                </div>
            </div>

            <div className="footer-content">
                <div className="footer-column footer-brand">
                    <h2>
                        NhuY<span>SmartHome</span>
                    </h2>

                    <p>
                        Shop linh kiện điện tử, Arduino,
                        cảm biến và thiết bị IoT phục vụ sinh viên.
                    </p>

                    <p>📍 TP. Hồ Chí Minh</p>
                    <p>🕘 Giờ làm việc: 8:00 - 22:00</p>
                    <p>☎ Hotline: 0909.000.000</p>
                </div>

                <div className="footer-column">
                    <h3>VỀ CHÚNG TÔI</h3>

                    <Link to="/">Trang chủ</Link>
                    <Link to="/products">Cửa hàng</Link>
                    <Link to="/news">Tin tức công nghệ</Link>
                    <Link to="/contact">Liên hệ</Link>
                </div>

                <div className="footer-column">
                    <h3>HỖ TRỢ KHÁCH HÀNG</h3>

                    <Link to="/info/huong-dan-mua-hang">
                        Hướng dẫn mua hàng
                    </Link>

                    <Link to="/info/chinh-sach-bao-hanh">
                        Chính sách bảo hành
                    </Link>

                    <Link to="/info/chinh-sach-doi-tra">
                        Chính sách đổi trả
                    </Link>

                    <Link to="/info/ho-tro-sinh-vien">
                        Hỗ trợ sinh viên
                    </Link>
                </div>
            </div>

            <div className="footer-bottom">
                © 2026 NhuY SmartHome. All Rights Reserved.
            </div>
        </footer>
    );
}

export default Footer;