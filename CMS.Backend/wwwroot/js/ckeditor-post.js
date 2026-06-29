class PostUploadAdapter {
    constructor(loader) {
        this.loader = loader;
    }

    upload() {
        return this.loader.file.then(file => new Promise((resolve, reject) => {
            const formData = new FormData();
            formData.append("upload", file);

            fetch("/Post/UploadImage", {
                method: "POST",
                body: formData
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error("Không thể upload hình ảnh.");
                    }

                    return response.json();
                })
                .then(result => {
                    if (!result.url) {
                        reject("Backend không trả về đường dẫn hình ảnh.");
                        return;
                    }

                    resolve({
                        default: result.url
                    });
                })
                .catch(error => {
                    console.error("Lỗi upload ảnh CKEditor:", error);
                    reject(error.message || "Upload ảnh thất bại.");
                });
        }));
    }

    abort() {
    }
}

function PostUploadAdapterPlugin(editor) {
    editor.plugins.get("FileRepository").createUploadAdapter = loader => {
        return new PostUploadAdapter(loader);
    };
}

document.addEventListener("DOMContentLoaded", function () {
    const contentElement = document.querySelector("#Content");

    if (!contentElement) {
        return;
    }

    ClassicEditor.create(contentElement, {
        extraPlugins: [PostUploadAdapterPlugin],
        toolbar: [
            "heading",
            "|",
            "bold",
            "italic",
            "underline",
            "link",
            "|",
            "bulletedList",
            "numberedList",
            "|",
            "alignment",
            "blockQuote",
            "insertTable",
            "uploadImage",
            "|",
            "undo",
            "redo"
        ]
    })
        .then(editor => {
            window.postEditor = editor;
        })
        .catch(error => {
            console.error("Lỗi khởi tạo CKEditor:", error);
        });
});