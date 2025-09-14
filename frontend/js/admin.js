document.addEventListener('DOMContentLoaded', () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    if (!userInfo || userInfo.role !== 'admin') {
        alert('Acesso negado. Você precisa ser um administrador para ver esta página.');
        window.location.href = '/despacho.html';
        return; 
    }

    // --- Seletores de Elementos ---
    const userListBody = document.getElementById('user-list-body');
    const createUserForm = document.getElementById('create-user-form');
    const createUserMessage = document.getElementById('create-user-message');
    const changePasswordForm = document.getElementById('change-password-form');
    const changePasswordMessage = document.getElementById('change-password-message');

    // --- Funções ---
    const fetchAndDisplayUsers = async () => {
        try {
            const response = await fetch('/usuarios');
            const users = await response.json();
            userListBody.innerHTML = '';
            users.forEach(user => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${user.username}</td>
                    <td>${user.role}</td>
                    <td>${user.id !== 1 ? `<button class="delete-user-btn" data-id="${user.id}">Excluir</button>` : 'N/A'}</td>
                `;
                userListBody.appendChild(tr);
            });
        } catch (error) { console.error('Erro ao buscar usuários:', error); }
    };

    const showMessage = (element, message, color) => {
        element.textContent = message;
        element.style.color = color;
        setTimeout(() => { element.textContent = ''; }, 4000);
    };

    // --- Event Listeners ---
    createUserForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('new-username').value;
        const password = document.getElementById('new-password').value;
        const role = document.getElementById('new-role').value;
        try {
            const response = await fetch('/usuarios', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, role }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message);
            showMessage(createUserMessage, `Usuário '${result.username}' criado!`, 'green');
            createUserForm.reset();
            fetchAndDisplayUsers();
        } catch (error) { showMessage(createUserMessage, `Erro: ${error.message}`, 'red'); }
    });

    userListBody.addEventListener('click', async (e) => {
        if (e.target && e.target.classList.contains('delete-user-btn')) {
            const userId = e.target.dataset.id;
            if (confirm(`Tem certeza que deseja excluir o usuário?`)) {
                try {
                    const response = await fetch(`/usuarios/${userId}`, { method: 'DELETE' });
                    const result = await response.json();
                    if (!response.ok) throw new Error(result.message);
                    alert(result.message);
                    fetchAndDisplayUsers();
                } catch (error) { alert(`Erro: ${error.message}`); }
            }
        }
    });

    // NOVO: Event listener para o formulário de alterar senha
    changePasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const currentPassword = document.getElementById('current-password').value;
        const newPassword = document.getElementById('new-password-change').value;
        const confirmPassword = document.getElementById('confirm-password').value;

        if (newPassword !== confirmPassword) {
            showMessage(changePasswordMessage, 'As novas senhas não coincidem.', 'red');
            return;
        }

        try {
            const response = await fetch('/usuarios/change-password', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: userInfo.id, // Pega o ID do admin logado
                    currentPassword,
                    newPassword
                }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message);

            showMessage(changePasswordMessage, result.message, 'green');
            changePasswordForm.reset();
        } catch (error) {
            showMessage(changePasswordMessage, `Erro: ${error.message}`, 'red');
        }
    });

    // --- Carga Inicial ---
    fetchAndDisplayUsers();
});