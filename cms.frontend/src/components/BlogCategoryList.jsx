import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import blogService from "../services/blogService";

function BlogCategoryList() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadCategories = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await blogService.getBlogCategories();

                setCategories(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Lỗi tải chuyên mục bài viết:", err);
                setCategories([]);
                setError("Không thể tải chuyên mục bài viết.");
            } finally {
                setLoading(false);
            }
        };

        loadCategories();
    }, []);

    return (
        <section className="blog-category-section">
            <div className="section-head">
                <div>
                    <span className="head-line"></span>
                    <h2>Chủ đề bài viết</h2>
                </div>
            </div>

            {loading && (
                <p className="loading-text">
                    Đang tải chuyên mục bài viết...
                </p>
            )}

            {!loading && error && (
                <p className="error-text">{error}</p>
            )}

            {!loading && !error && (
                <div className="blog-category-list">
                    {categories.length > 0 ? (
                        categories.map((item) => (
                            <Link
                                className="blog-category-item"
                                key={item.id}
                                to={`/news?category=${encodeURIComponent(
                                    item.name
                                )}`}
                            >
                                <span>#</span>
                                {item.name}
                            </Link>
                        ))
                    ) : (
                        <p className="empty-product-text">
                            Chưa có chuyên mục bài viết.
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}

export default BlogCategoryList;