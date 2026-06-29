
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import blogService from "./services/blogService";
import Header from "./components/Header";
import Footer from "./components/Footer";
import API_URL from "./config";

import "./App.css";

function PostDetail() {
    const { id } = useParams();
    const postId = Number(id);

    const [post, setPost] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadData = async () => {
            if (!Number.isInteger(postId) || postId <= 0) {
                setError("Đường dẫn bài viết không hợp lệ.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const [postData, allPostsData] =
                    await Promise.all([
                        blogService.getPostById(postId),
                        blogService.getAllPosts()
                    ]);

                setPost(postData);

                setPosts(
                    Array.isArray(allPostsData)
                        ? allPostsData
                        : []
                );
            } catch (err) {
                console.error(
                    "Lỗi tải chi tiết bài viết:",
                    err
                );

                setPost(null);
                setPosts([]);
                setError(
                    "Không thể tải nội dung bài viết."
                );
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [postId]);

    const getPostImage = (item) => {
        if (!item?.imageUrl) return "/img/default-product.jpg";

        if (item.imageUrl.startsWith("http://") || item.imageUrl.startsWith("https://")) {
            return item.imageUrl;
        }

        return `${API_URL}${item.imageUrl}`;
    };
    const getFixedContent = (content) => {
        if (!content) return "";

        return content
            .replaceAll('src="/uploads/', `src="${API_URL}/uploads/`)
            .replaceAll("src='/uploads/", `src='${API_URL}/uploads/`);
    };

    if (loading) {
        return (
            <div className="post-detail-page">
                <Header />

                <main className="post-detail-container">
                    <p className="loading-text">
                        Đang tải bài viết...
                    </p>
                </main>

                <Footer />
            </div>
        );
    }

    if (error) {
        return (
            <div className="post-detail-page">
                <Header />

                <main className="post-detail-container">
                    <p className="error-text">
                        {error}
                    </p>

                    <Link
                        to="/news"
                        className="view-all-btn"
                    >
                        ← Quay lại trang tin tức
                    </Link>
                </main>

                <Footer />
            </div>
        );
    }

    if (!post) {
        return (
            <div className="post-detail-page">
                <Header />

                <main className="post-detail-container">
                    <p className="error-text">
                        Không tìm thấy bài viết.
                    </p>

                    <Link
                        to="/news"
                        className="view-all-btn"
                    >
                        ← Quay lại trang tin tức
                    </Link>
                </main>

                <Footer />
            </div>
        );
    }

    const relatedPosts = posts
        .filter((item) => item.id !== post.id)
        .slice(0, 3);

    const featuredPosts = posts
        .filter((item) => item.id !== post.id)
        .slice(0, 5);

    return (
        <div className="post-detail-page">
            <Header />

            <main className="post-detail-container">
                <div className="breadcrumb">
                    <Link to="/">
                        Trang chủ
                    </Link>

                    <span>›</span>

                    <Link to="/news">
                        Tin tức công nghệ
                    </Link>

                    <span>›</span>

                    <strong>
                        {post.title}
                    </strong>
                </div>

                <div className="post-detail-layout">
                    <aside className="post-sidebar">
                        <div className="sidebar-box">
                            <h3>Danh mục tin tức</h3>

                            <Link to="/news">
                                Tin tức công nghệ
                            </Link>

                            <Link to="/news">
                                Dự án IoT sinh viên
                            </Link>

                            <Link to="/news">
                                Hướng dẫn Arduino
                            </Link>

                            <Link to="/news">
                                Cảm biến và Module
                            </Link>

                            <Link to="/contact">
                                Tư vấn linh kiện
                            </Link>
                        </div>

                        <div className="sidebar-box">
                            <h3>Tin tức nổi bật</h3>

                            {featuredPosts.map((item) => (
                                <Link
                                    to={`/post/${item.id}`}
                                    className="featured-post-item"
                                    key={item.id}
                                >
                                    <img
                                        src={getPostImage(item)}
                                        alt={
                                            item.title ||
                                            "Bài viết"
                                        }
                                        onError={(event) => {
                                            event.currentTarget.onerror =
                                                null;

                                            event.currentTarget.src =
                                                "/img/default-product.jpg";
                                        }}
                                    />

                                    <span>
                                        {item.title}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </aside>

                    <article className="post-content-box">
                        <h1>{post.title}</h1>

                        <div className="post-meta">
                            <span>
                                👤 NhuY SmartHome
                            </span>

                            <span>
                                🕒{" "}
                                {post.createdDate
                                    ? new Date(
                                        post.createdDate
                                    ).toLocaleDateString(
                                        "vi-VN"
                                    )
                                    : "Đang cập nhật"}
                            </span>

                            <span>
                                📁{" "}
                                {post.categoryName ||
                                    "Tin tức công nghệ"}
                            </span>
                        </div>

                        <img
                            className="post-main-image"
                            src={getPostImage(post)}
                            alt={post.title || "Bài viết"}
                            onError={(event) => {
                                event.currentTarget.onerror =
                                    null;

                                event.currentTarget.src =
                                    "/img/default-product.jpg";
                            }}
                        />

                        <div className="post-content-text">
                            {post.content ? (
                                <div
                                    className="blog-main-content"
                                    dangerouslySetInnerHTML={{ __html: getFixedContent(post.content) }}
                                />
                            ) : (
                                <p>
                                    Bài viết chưa có nội dung.
                                </p>
                            )}

                            <h2>
                                Ứng dụng thực tế trong học tập
                                và đồ án IoT
                            </h2>

                            <p>
                                Bài viết phù hợp cho sinh viên
                                đang tìm hiểu về Arduino, ESP32,
                                cảm biến và các module điện tử
                                cơ bản.
                            </p>

                            <h2>
                                Gợi ý linh kiện liên quan
                            </h2>

                            <p>
                                Sinh viên có thể kết hợp Arduino,
                                ESP32, cảm biến, module relay,
                                breadboard và dây jumper để xây
                                dựng mô hình hoàn chỉnh.
                            </p>

                            <blockquote>
                                NhuY SmartHome cung cấp linh kiện
                                điện tử và thiết bị IoT phục vụ
                                học tập, nghiên cứu và làm đồ án
                                sinh viên.
                            </blockquote>
                        </div>
                    </article>
                </div>

                <section className="related-news-section">
                    <h2>
                        Tin tức công nghệ liên quan
                    </h2>

                    <div className="related-news-grid">
                        {relatedPosts.map((item) => (
                            <article
                                className="related-news-card"
                                key={item.id}
                            >
                                <Link to={`/post/${item.id}`}>
                                    <img
                                        src={getPostImage(item)}
                                        alt={
                                            item.title ||
                                            "Bài viết"
                                        }
                                        onError={(event) => {
                                            event.currentTarget.onerror =
                                                null;

                                            event.currentTarget.src =
                                                "/img/default-product.jpg";
                                        }}
                                    />
                                </Link>

                                <div>
                                    <p className="related-date">
                                        📅{" "}
                                        {item.createdDate
                                            ? new Date(
                                                item.createdDate
                                            ).toLocaleDateString(
                                                "vi-VN"
                                            )
                                            : "Đang cập nhật"}
                                    </p>

                                    <Link
                                        to={`/post/${item.id}`}
                                        className="related-title"
                                    >
                                        {item.title}
                                    </Link>

                                    <p className="related-desc">
                                        Cập nhật kiến thức công
                                        nghệ, Arduino, cảm biến và
                                        các dự án IoT cho sinh viên.
                                    </p>

                                    <Link
                                        to={`/post/${item.id}`}
                                        className="read-more-link"
                                    >
                                        Xem thêm →
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}

export default PostDetail;