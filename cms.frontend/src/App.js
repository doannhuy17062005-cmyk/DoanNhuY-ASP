import { useEffect, useState } from "react";
import "./App.css";

function App() {
    const [posts, setPosts] = useState([]);
    const [products, setProducts] = useState([]);

    useEffect(() => {
        fetch("https://localhost:7192/api/posts")
            .then((res) => res.json())
            .then((data) => setPosts(data))
            .catch((err) => console.error("Lỗi gọi API bài viết:", err));

        fetch("https://localhost:7192/api/products")
            .then((res) => res.json())
            .then((data) => setProducts(data))
            .catch((err) => console.error("Lỗi gọi API sản phẩm:", err));
    }, []);

    return (
        <div className="container">
            <h1>ReactJS gọi WebAPI ASP.NET Core</h1>

            <h2>Danh sách bài viết</h2>
            <div className="grid">
                {posts.map((item) => (
                    <div className="card" key={item.id}>
                        <img
                            src={"https://localhost:7192" + item.imageUrl}
                            alt={item.title}
                        />
                        <h3>{item.title}</h3>
                        <p>Danh mục: {item.categoryName}</p>
                        <p>Ngày đăng: {new Date(item.createdDate).toLocaleDateString()}</p>
                    </div>
                ))}
            </div>

            <h2>Danh sách sản phẩm</h2>
            <div className="grid">
                {products.map((item) => (
                    <div className="card" key={item.id}>
                        <img
                            src={
                                item.imageUrl
                                    ? "https://localhost:7192" + item.imageUrl
                                    : "https://via.placeholder.com/300x200"
                            }
                            alt={item.name}
                        />
                        <h3>{item.name}</h3>
                        <p>{item.description}</p>
                        <p>Giá: {item.price}</p>
                        <p>Tồn kho: {item.stockQuantity}</p>
                        <p>Danh mục: {item.categoryProductName}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default App;