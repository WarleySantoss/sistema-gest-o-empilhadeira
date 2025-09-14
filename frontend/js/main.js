document.addEventListener('DOMContentLoaded', () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    
    const userDisplay = document.getElementById('user-display');
    if (userDisplay && userInfo) {
        userDisplay.textContent = `Usuário: ${userInfo.username}`;
    }

    const logoutButton = document.getElementById('logout-btn');
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.removeItem('userInfo');
            window.location.href = '/login.html';
        });
    }

    // NOVO: Adiciona o link de Admin se o usuário for admin
    const adminLinkPlaceholder = document.getElementById('admin-link-placeholder');
    if (adminLinkPlaceholder && userInfo && userInfo.role === 'admin') {
        const adminLink = document.createElement('a');
        adminLink.href = '/admin.html';
        adminLink.textContent = 'Admin';
        // Adiciona a classe 'active' se já estivermos na página de admin
        if (window.location.pathname === '/admin.html') {
            adminLink.classList.add('active');
        }
        adminLinkPlaceholder.appendChild(adminLink);
    }
});