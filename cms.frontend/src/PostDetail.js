import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./App.css";

function PostDetail() {
    const { id } = useParams();
    const [post, setPost] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        fetch(`https://localhost:7192/api/posts/${id}`)
            .then((res) => {
                if (!res.ok) {
                    throw new Error("Không tìm thấy bài viết");
                }

                return res.json();
            })
            .then((data) => {
                setPost(data);
            })
            .catch((err) => {
                setError(err.message);
            });
    }, [id]);

    if (error) {
        return (
            <div className="post-page-wrapper">
                <div className="post-detail-page">
                    <Link className="back-link" to="/">
                        ← Quay lại danh sách bài viết
                    </Link>

                    <h2>{error}</h2>
                </div>
            </div>
        );
    }

    if (!post) {
        return (
            <div className="post-page-wrapper">
                <div className="post-detail-page">
                    <h2>Đang tải chi tiết bài viết...</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="post-page-wrapper">
            <div className="post-detail-page">
                <Link className="back-link" to="/">
                    ← Quay lại danh sách bài viết
                </Link>

                <div className="post-hero-image">
                    <img
                        src={"https://localhost:7192" + post.imageUrl}
                        alt={post.title}
                    />
                </div>

                <div className="post-detail-content">
                    <h1>{post.title}</h1>

                    <div className="post-meta">
                        <span>
                            <b>Danh mục:</b> {post.categoryName}
                        </span>

                        <span>
                            <b>Ngày đăng:</b>{" "}
                            {new Date(post.createdDate).toLocaleDateString("vi-VN")}
                        </span>
                    </div>

                    <div className="post-content-text">
                        <p>{post.content}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PostDetail;