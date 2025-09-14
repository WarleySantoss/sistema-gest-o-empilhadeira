document.addEventListener('DOMContentLoaded', async () => {
    // authGuard.js já verificou o login
    // main.js já adicionou o nome do usuário e o botão de logout

    const historicoBody = document.getElementById('historico-body');
    const loadingMessage = document.getElementById('loading-message');

    const fetchHistorico = async () => {
        historicoBody.innerHTML = ''; // Limpa o conteúdo existente
        loadingMessage.style.display = 'block'; // Mostra a mensagem de carregamento

        try {
            const response = await fetch('http://localhost:3000/demandas/concluidas');
            const demandas = await response.json();

            loadingMessage.style.display = 'none'; // Esconde a mensagem de carregamento

            if (demandas.length === 0) {
                historicoBody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Nenhuma demanda no histórico.</td></tr>';
                return;
            }

            demandas.forEach(demanda => {
                const tr = document.createElement('tr');
                // Adiciona classe para destacar linhas canceladas
                if (demanda.status === 'cancelado') {
                    tr.classList.add('status-cancelado');
                }

                // Formata a data/hora para exibição
                const dataHora = new Date(demanda.data_hora_conclusao).toLocaleString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                });

                tr.innerHTML = `
                    <td>Máquina ${demanda.maquina_id}</td>
                    <td>${demanda.servico_texto}</td>
                    <td><span class="status-tag ${demanda.status}">${demanda.status}</span></td>
                    <td>${dataHora}</td>
                `;
                historicoBody.appendChild(tr);
            });
        } catch (error) {
            console.error('Erro ao buscar histórico:', error);
            loadingMessage.style.display = 'none';
            historicoBody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: red;">Erro ao carregar histórico.</td></tr>';
        }
    };

    fetchHistorico();
});