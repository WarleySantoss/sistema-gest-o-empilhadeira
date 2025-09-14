document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const errorMessage = document.getElementById('error-message');

    // Se o usuário já estiver logado, redireciona para a página principal
    if (localStorage.getItem('userInfo')) {
        window.location.href = '/despacho.html';
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorMessage.textContent = ''; // Limpa mensagens de erro antigas

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch('http://localhost:3000/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (!response.ok) {
                // Se a resposta não for 2xx, lança um erro com a mensagem do servidor
                throw new Error(data.message || 'Erro ao tentar fazer login.');
            }

            // Se o login for bem-sucedido:
            console.log('Login bem-sucedido:', data);
            
            // Guarda as informações do usuário no localStorage
            localStorage.setItem('userInfo', JSON.stringify(data.user));

            // Redireciona para a página de despacho
            window.location.href = '/despacho.html';

        } catch (error) {
            console.error('Erro de login:', error);
            errorMessage.textContent = error.message;
        }
    });
});