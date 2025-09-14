document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('form-demanda');
    const maquinaSelect = document.getElementById('maquina');
    const servicoInput = document.getElementById('servico');
    const prioridadeSelect = document.getElementById('prioridade'); // Novo campo
    const statusMessage = document.getElementById('status-message');

    const maquinas = [
        "THT1", "THT2", "THT3", "THT4", "THT5", 
        "Choque térmico", "Shuttle-1", "Shuttle-2", "Shuttle-3", 
        "Battenfeld", "Semeraro", "Roto Cast"
    ];

    maquinas.forEach((nome, index) => {
        const option = document.createElement('option');
        option.value = index + 1;
        option.textContent = nome;
        maquinaSelect.appendChild(option);
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const demanda = {
            maquina_id: parseInt(maquinaSelect.value),
            servico_texto: servicoInput.value,
            prioridade: prioridadeSelect.value // Envia a prioridade
        };

        try {
            const response = await fetch('http://localhost:3000/demandas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(demanda),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Falha ao criar demanda.');
            }

            const result = await response.json();
            statusMessage.textContent = `Demanda #${result.id} enviada com sucesso!`;
            statusMessage.className = 'status-message success';
            form.reset();
            
        } catch (error) {
            statusMessage.textContent = `Erro: ${error.message}`;
            statusMessage.className = 'status-message error';
        }

        // Função para exibir mensagens de status
function showStatusMessage(message, type) {
    const statusMessage = document.getElementById('status-message');
    statusMessage.textContent = message;
    statusMessage.className = 'status-message ' + type; // Adiciona classe 'success' ou 'error'
    statusMessage.style.display = 'block'; // Garante que a mensagem esteja visível

    // Faz a mensagem desaparecer após 3 segundos
    setTimeout(() => {
        statusMessage.style.display = 'none';
        statusMessage.textContent = '';
        statusMessage.className = 'status-message'; // Reseta as classes
    }, 3000); // 3000 milissegundos = 3 segundos
}
    });
});