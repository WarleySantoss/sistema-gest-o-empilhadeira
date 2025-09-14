#  forklift-management-system (Sistema de Gestão de Empilhadeiras)

## 📖 Sobre o Projeto
Um sistema web completo, desenvolvido do zero, para gerenciamento de tarefas de empilhadeiras em tempo real. A aplicação permite o lançamento de demandas em um monitor de despacho, que são exibidas instantaneamente em um segundo monitor para o operador da empilhadeira, otimizando o fluxo de trabalho e a logística interna.

---

## ✨ Funcionalidades Principais
- **Comunicação em Tempo Real:** Novas demandas aparecem instantaneamente na tela do operador usando WebSockets (Socket.IO).
- **Sistema de Prioridades:** Tarefas podem ser marcadas como "Normal" ou "Urgente", com destaque visual e ordenação automática.
- **Autenticação Segura:** Sistema de login completo com senhas criptografadas (bcrypt).
- **Controle de Acesso por Permissão:** Usuários do tipo "Admin" podem criar, visualizar e gerenciar outras contas de usuário.
- **Gestão de Demandas:** Operadores podem marcar tarefas como concluídas ou cancelá-las.
- **Histórico Completo:** Uma página dedicada exibe um registro de todas as tarefas finalizadas (concluídas e canceladas).
- **Interface Personalizada:** Design customizado com a identidade visual da empresa (WEG).

---

## 🚀 Tecnologias Utilizadas
- **Backend:** Node.js, Express.js, Socket.IO, SQLite3
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Segurança:** bcrypt para hashing de senhas
- **Gerenciamento de Processo:** PM2

---
![Tela de login](/screenshots/image-1.png)
![Lançamento de demandas](/screenshots/image-2.png)
![Demandas pendentes](/screenshots/image-3.png)
![Historico](/screenshots/image-4.png)
![Tela de adiministrador](/screenshots/image-5.png)