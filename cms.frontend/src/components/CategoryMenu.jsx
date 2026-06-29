import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import API_URL from "../config";

function CategoryMenu() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const sliderRef = useRef(null);

    useEffect(() => {
        const loadCategories = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await axiosClient.get("/CategoriesProducts");
                setCategories(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Lỗi tải danh mục sản phẩm:", error);
                setCategories([]);
                setError("Không thể tải danh mục sản phẩm.");
            } finally {
                setLoading(false);
            }
        };

        loadCategories();
    }, []);

    const getCategoryImage = (category) => {
        if (!category?.imageUrl) return "/img/default-product.jpg";
        if (category.imageUrl.startsWith("http://") || category.imageUrl.startsWith("https://")) return category.imageUrl;
        return `${API_URL}${category.imageUrl}`;
    };

    const removeHtml = (html) => {
        if (!html) return "";
        return html.replace(/<[^>]*>/g, "").trim();
    };

    const scrollLeft = () => {
        sliderRef.current?.scrollBy({ left: -620, behavior: "smooth" });
    };

    const scrollRight = () => {
        sliderRef.current?.scrollBy({ left: 620, behavior: "smooth" });
    };

    return (
        <section className="category-menu-section">
            <div className="category-menu-header">
                <div>
                    <h2>Danh mục sản phẩm</h2>
                    <p>Lựa chọn nhóm linh kiện phù hợp với nhu cầu của bạn.</p>
                </div>

                <div className="category-menu-controls">
                    <button type="button" onClick={scrollLeft} aria-label="Lướt sang trái">←</button>
                    <button type="button" onClick={scrollRight} aria-label="Lướt sang phải">→</button>
                </div>
            </div>

            {loading ? (
                <p className="category-menu-status">Đang tải danh mục sản phẩm...</p>
            ) : error ? (
                <p className="category-menu-status error">{error}</p>
            ) : categories.length > 0 ? (
                <div className="category-menu-slider" ref={sliderRef}>
                    {categories.map((category) => (
                        <Link key={category.id} to={`/products?categoryId=${category.id}`} className="category-menu-item">
                            <div className="category-menu-image-box">
                                <img
                                    src={getCategoryImage(category)}
                                    alt={category.name}
                                    onError={(event) => {
                                        event.currentTarget.onerror = null;
                                        event.currentTarget.src = "/img/default-product.jpg";
                                    }}
                                />
                            </div>

                            <h3 className="category-menu-name">{category.name}</h3>

                            {category.description && (
                                <p className="category-menu-description">{removeHtml(category.description)}</p>
                            )}
                        </Link>
                    ))}
                </div>
            ) : (
                <p className="category-menu-status">Chưa có danh mục sản phẩm.</p>
            )}
        </section>
    );
}

export default CategoryMenu;