// frontend/js/empilhadeira.js - VERSÃO ATUALIZADA

document.addEventListener('DOMContentLoaded', () => {
    const listaDemandas = document.getElementById('lista-demandas');
    const socket = io("http://localhost:3000");

    const maquinas = ["THT1", "THT2", "THT3", "THT4", "THT5", "Choque térmico", "Shuttle-1", "Shuttle-2", "Shuttle-3", "Battenfeld", "Semeraro", "Roto Cast"];

    const atualizarListaDeDemandas = async () => {
        try {
            const response = await fetch('http://localhost:3000/demandas/pendentes');
            const demandas = await response.json();
            listaDemandas.innerHTML = ''; 

            if (demandas.length === 0) {
                listaDemandas.innerHTML = '<p id="sem-demandas-msg">Nenhuma demanda pendente.</p>';
            } else {
                demandas.forEach(demanda => {
                    const div = document.createElement('div');
                    div.className = `demanda-item ${demanda.prioridade}`;
                    div.id = `demanda-${demanda.id}`;
                    const nomeMaquina = maquinas[demanda.maquina_id - 1] || `ID ${demanda.maquina_id}`;
                    const horaFormatada = new Date(demanda.data_hora_criacao).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

                    div.innerHTML = `
                        <div class="info">
                            <p><strong>Máquina:</strong> ${nomeMaquina}</p>
                            <p><strong>Serviço:</strong> ${demanda.servico_texto}</p>
                        </div>
                        <div class="meta">
                            <span class="horario">${horaFormatada}</span>
                            <button class="cancelar-btn" data-id="${demanda.id}">Cancelar</button>
                            <button class="concluir-btn" data-id="${demanda.id}">Concluir</button>
                        </div>
                    `;
                    listaDemandas.appendChild(div);
                });
            }
        } catch (error) {
            console.error('Erro ao atualizar a lista de demandas:', error);
            listaDemandas.innerHTML = '<p>Erro ao carregar as demandas.</p>';
        }
    };
    
    listaDemandas.addEventListener('click', async (e) => {
        if (!e.target) return;
        const id = e.target.dataset.id;

        if (e.target.classList.contains('concluir-btn')) {
            await fetch(`/demandas/${id}/concluir`, { method: 'PUT' });
        }
        // Lógica para o botão de cancelar
        if (e.target.classList.contains('cancelar-btn')) {
            if (confirm('Tem certeza que deseja cancelar esta demanda?')) {
                await fetch(`/demandas/${id}/cancelar`, { method: 'DELETE' });
            }
        }
    });

    socket.on('nova_demanda', () => atualizarListaDeDemandas());
    socket.on('demanda_concluida', () => atualizarListaDeDemandas());
    // Novo evento para quando uma demanda for cancelada
    socket.on('demanda_cancelada', () => atualizarListaDeDemandas());

    atualizarListaDeDemandas();
});