import React from "react";

function TopBar() {
    return (
        <div className="top-contact-bar">
            <div className="top-contact-inner">
                <a href="tel:0364897706" className="top-contact-item">
                    <span>📞</span> Hotline: 0364897706
                </a>
                <a href="mailto:nhuyisupport@gmail.com" className="top-contact-item">
                    <span>✉</span> nhuyisupport@gmail.com
                </a>
            </div>
        </div>
    );
}

export default TopBar;