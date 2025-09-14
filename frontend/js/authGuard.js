// frontend/js/authGuard.js

// Pega a informação do usuário do localStorage
const userInfo = localStorage.getItem('userInfo');

if (!userInfo) {
    // Se não houver informação do usuário, significa que ele não está logado.
    // Redireciona imediatamente para a página de login.
    window.location.href = '/login.html';
}