
import Header from "../components/Header";
import Footer from "../components/Footer";

function InfoPage({ type }) {
    const pageData = {
        guide: {
            badge: "HƯỚNG DẪN MUA HÀNG",
            title: "Mua linh kiện điện tử dễ dàng tại NhuY SmartHome",
            description:
                "Thực hiện theo các bước dưới đây để tìm sản phẩm, đặt hàng và nhận linh kiện nhanh chóng.",
            icon: "🛒",
            sections: [
                {
                    number: "01",
                    title: "Tìm kiếm sản phẩm",
                    content:
                        "Sử dụng thanh tìm kiếm hoặc truy cập trang Cửa hàng để tìm Arduino, ESP32, cảm biến, module relay và các linh kiện cần thiết."
                },
                {
                    number: "02",
                    title: "Xem thông tin chi tiết",
                    content:
                        "Nhấn vào Xem chi tiết để kiểm tra giá bán, tồn kho, mô tả, danh mục và thông tin kỹ thuật của sản phẩm."
                },
                {
                    number: "03",
                    title: "Thêm vào giỏ hàng",
                    content:
                        "Chọn số lượng phù hợp rồi nhấn Thêm vào giỏ hàng. Bạn có thể tiếp tục mua sắm hoặc chuyển đến trang giỏ hàng."
                },
                {
                    number: "04",
                    title: "Kiểm tra giỏ hàng",
                    content:
                        "Tại trang giỏ hàng, khách hàng có thể tăng giảm số lượng, xóa sản phẩm và kiểm tra tổng tiền trước khi thanh toán."
                },
                {
                    number: "05",
                    title: "Điền thông tin nhận hàng",
                    content:
                        "Nhập đầy đủ họ tên, email, số điện thoại, địa chỉ nhận hàng, phương thức thanh toán và ghi chú nếu có."
                },
                {
                    number: "06",
                    title: "Xác nhận đơn hàng",
                    content:
                        "Kiểm tra lại thông tin, sau đó nhấn Xác nhận thanh toán. Đơn hàng sẽ được lưu và nhân viên sẽ liên hệ để xác nhận."
                }
            ],
            notesTitle: "Lưu ý khi đặt hàng",
            notes: [
                "Kiểm tra chính xác số điện thoại và địa chỉ nhận hàng.",
                "Đọc kỹ điện áp, chân kết nối và thông số kỹ thuật trước khi mua.",
                "Liên hệ tư vấn nếu chưa chắc linh kiện có phù hợp với đồ án.",
                "Giữ lại thông tin đơn hàng để thuận tiện khi cần hỗ trợ."
            ]
        },

        warranty: {
            badge: "CHÍNH SÁCH BẢO HÀNH",
            title: "Bảo hành minh bạch, hỗ trợ nhanh chóng",
            description:
                "NhuY SmartHome hỗ trợ kiểm tra và xử lý các sản phẩm gặp lỗi kỹ thuật trong điều kiện bảo hành.",
            icon: "🛡️",
            sections: [
                {
                    number: "01",
                    title: "Thời hạn bảo hành",
                    content:
                        "Thời hạn bảo hành phụ thuộc vào từng loại sản phẩm và được tính từ ngày khách hàng nhận hàng."
                },
                {
                    number: "02",
                    title: "Điều kiện được bảo hành",
                    content:
                        "Sản phẩm còn trong thời hạn bảo hành, có thông tin đơn hàng và gặp lỗi kỹ thuật phát sinh từ nhà sản xuất."
                },
                {
                    number: "03",
                    title: "Trường hợp không bảo hành",
                    content:
                        "Không áp dụng với sản phẩm cháy nổ do cấp sai điện áp, đấu sai chân, rơi vỡ, ngấm nước hoặc tự ý sửa chữa."
                },
                {
                    number: "04",
                    title: "Quy trình tiếp nhận",
                    content:
                        "Khách hàng liên hệ hotline hoặc trang Liên hệ, cung cấp mã đơn hàng, hình ảnh sản phẩm và mô tả tình trạng lỗi."
                },
                {
                    number: "05",
                    title: "Thời gian xử lý",
                    content:
                        "Sản phẩm sẽ được kiểm tra trong thời gian hợp lý. Kết quả xử lý được thông báo sau khi kỹ thuật viên xác định nguyên nhân."
                },
                {
                    number: "06",
                    title: "Hình thức bảo hành",
                    content:
                        "Tùy trường hợp, cửa hàng có thể sửa chữa, đổi sản phẩm tương đương hoặc đề xuất phương án hỗ trợ phù hợp."
                }
            ],
            notesTitle: "Khuyến nghị sử dụng linh kiện",
            notes: [
                "Đọc kỹ tài liệu kỹ thuật trước khi cấp nguồn.",
                "Không sử dụng điện áp cao hơn mức nhà sản xuất quy định.",
                "Kiểm tra cực âm, cực dương và sơ đồ chân trước khi kết nối.",
                "Ngắt nguồn trước khi thay đổi dây dẫn hoặc linh kiện."
            ]
        },

        return: {
            badge: "CHÍNH SÁCH ĐỔI TRẢ",
            title: "Đổi trả rõ ràng và thuận tiện",
            description:
                "Khách hàng có thể yêu cầu đổi trả khi sản phẩm giao sai, thiếu hoặc gặp lỗi đủ điều kiện.",
            icon: "🔄",
            sections: [
                {
                    number: "01",
                    title: "Thời gian yêu cầu",
                    content:
                        "Khách hàng nên kiểm tra sản phẩm ngay khi nhận và liên hệ sớm nếu phát hiện giao sai, thiếu hoặc hư hỏng."
                },
                {
                    number: "02",
                    title: "Điều kiện đổi trả",
                    content:
                        "Sản phẩm còn nguyên trạng, đầy đủ phụ kiện, chưa qua sửa chữa và có thông tin đơn hàng hợp lệ."
                },
                {
                    number: "03",
                    title: "Sản phẩm giao sai",
                    content:
                        "Nếu cửa hàng giao sai mẫu, sai số lượng hoặc sai thông tin đơn hàng, khách hàng được hỗ trợ đổi đúng sản phẩm."
                },
                {
                    number: "04",
                    title: "Sản phẩm lỗi",
                    content:
                        "Đối với lỗi kỹ thuật, cửa hàng sẽ tiếp nhận kiểm tra trước khi xác nhận phương án đổi hoặc bảo hành."
                },
                {
                    number: "05",
                    title: "Chi phí vận chuyển",
                    content:
                        "Nếu lỗi thuộc về cửa hàng hoặc sản phẩm, chi phí vận chuyển đổi trả sẽ được hỗ trợ theo từng trường hợp."
                },
                {
                    number: "06",
                    title: "Không áp dụng đổi trả",
                    content:
                        "Không áp dụng với sản phẩm hư hỏng do người dùng cấp sai nguồn, đấu sai mạch, làm rơi hoặc sử dụng sai hướng dẫn."
                }
            ],
            notesTitle: "Thông tin cần cung cấp",
            notes: [
                "Mã đơn hàng hoặc thông tin người đặt hàng.",
                "Tên sản phẩm cần đổi trả.",
                "Hình ảnh hoặc video thể hiện tình trạng sản phẩm.",
                "Mô tả rõ lỗi và quá trình sử dụng."
            ]
        },

        student: {
            badge: "HỖ TRỢ SINH VIÊN",
            title: "Đồng hành cùng sinh viên trong các dự án IoT",
            description:
                "NhuY SmartHome hỗ trợ lựa chọn linh kiện, xây dựng danh sách thiết bị và tư vấn giải pháp cho bài thực hành, đồ án.",
            icon: "🎓",
            sections: [
                {
                    number: "01",
                    title: "Tư vấn chọn linh kiện",
                    content:
                        "Hỗ trợ lựa chọn Arduino, ESP32, cảm biến, relay, động cơ và module phù hợp với yêu cầu của đề tài."
                },
                {
                    number: "02",
                    title: "Gợi ý bộ linh kiện",
                    content:
                        "Sinh viên có thể gửi tên đề tài hoặc yêu cầu chức năng để được gợi ý danh sách linh kiện cần thiết."
                },
                {
                    number: "03",
                    title: "Hỗ trợ kết nối cơ bản",
                    content:
                        "Tư vấn điện áp sử dụng, sơ đồ chân, cách kết nối module và các lưu ý giúp hạn chế làm hỏng linh kiện."
                },
                {
                    number: "04",
                    title: "Hỗ trợ đồ án IoT",
                    content:
                        "Gợi ý giải pháp cho các mô hình nhà thông minh, cảnh báo, đo nhiệt độ, độ ẩm, điều khiển thiết bị và giám sát từ xa."
                },
                {
                    number: "05",
                    title: "Tài liệu tham khảo",
                    content:
                        "Cung cấp định hướng tìm tài liệu kỹ thuật, datasheet và nội dung cần đọc trước khi sử dụng linh kiện."
                },
                {
                    number: "06",
                    title: "Ưu đãi phù hợp",
                    content:
                        "Một số bộ sản phẩm học tập có thể được áp dụng mức giá hoặc chương trình hỗ trợ phù hợp theo từng thời điểm."
                }
            ],
            notesTitle: "Khi cần tư vấn, hãy chuẩn bị",
            notes: [
                "Tên đề tài hoặc yêu cầu bài tập.",
                "Các chức năng hệ thống cần thực hiện.",
                "Bo mạch hoặc linh kiện hiện đang có.",
                "Ngân sách dự kiến và thời gian hoàn thành."
            ]
        }
    };

    const data = pageData[type];

    if (!data) {
        return (
            <div className="info-page">
                <Header />

                <main className="info-page-main">
                    <div className="info-not-found">
                        <h1>Không tìm thấy nội dung</h1>
                        <p>Trang thông tin bạn yêu cầu không tồn tại.</p>
                    </div>
                </main>

                <Footer />
            </div>
        );
    }

    return (
        <div className="info-page">
            <Header />

            <main className="info-page-main">
                <section className="info-hero">
                    <div className="info-hero-content">
                        <span className="info-badge">
                            {data.badge}
                        </span>

                        <h1>{data.title}</h1>

                        <p>{data.description}</p>
                    </div>

                    <div className="info-hero-icon">
                        {data.icon}
                    </div>
                </section>

                <section className="info-section">
                    <div className="info-section-heading">
                        <span></span>

                        <div>
                            <p>THÔNG TIN CHI TIẾT</p>
                            <h2>{data.badge}</h2>
                        </div>
                    </div>

                    <div className="info-step-grid">
                        {data.sections.map((section) => (
                            <article
                                className="info-step-card"
                                key={section.number}
                            >
                                <div className="info-step-number">
                                    {section.number}
                                </div>

                                <div>
                                    <h3>{section.title}</h3>
                                    <p>{section.content}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="info-note-section">
                    <div className="info-note-content">
                        <span className="info-note-icon">
                            ✓
                        </span>

                        <div>
                            <p className="info-note-label">
                                THÔNG TIN QUAN TRỌNG
                            </p>

                            <h2>{data.notesTitle}</h2>
                        </div>
                    </div>

                    <div className="info-note-list">
                        {data.notes.map((note) => (
                            <div
                                className="info-note-item"
                                key={note}
                            >
                                <span>✓</span>
                                <p>{note}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="info-support-box">
                    <div>
                        <p className="info-support-label">
                            CẦN HỖ TRỢ THÊM?
                        </p>

                        <h2>
                            Liên hệ với NhuY SmartHome
                        </h2>

                        <p>
                            Nhân viên sẽ hỗ trợ tư vấn sản phẩm,
                            đơn hàng và các vấn đề liên quan đến
                            linh kiện điện tử.
                        </p>
                    </div>

                    <div className="info-support-actions">
                        <a href="tel:0909000000">
                            ☎ 0909.000.000
                        </a>

                        <a href="/contact">
                            Gửi yêu cầu hỗ trợ
                        </a>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}

export default InfoPage;

