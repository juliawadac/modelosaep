const bancoQuestoes = [
    { 
        id: 1, 
        titulo: "Questão 01", 
        pergunta: "Qual protocolo é utilizado para navegação segura na web?", 
        alternativas: ["HTTP", "FTP", "HTTPS", "SMTP"], 
        correta: 2 
    },
    { 
        id: 2, 
        titulo: "Questão 02", 
        pergunta: "Qual componente é considerado o cérebro do computador?", 
        alternativas: ["Memória RAM", "Processador (CPU)", "Disco Rígido (HD)", "Placa Mãe"], 
        correta: 1 
    },
    { 
        id: 3, 
        titulo: "Questão 03", 
        pergunta: "Qual tag HTML é usada para criar um link (hiperlink)?", 
        // Note o uso de strings normais aqui
        alternativas: ["<link>", "<a>", "<href>", "<url>"], 
        correta: 1 
    },
    { 
        id: 4, 
        titulo: "Questão 04", 
        pergunta: "O que significa a sigla RAM?", 
        alternativas: ["Read Access Memory", "Random Only Memory", "Random Access Memory", "Read Only Memory"], 
        correta: 2 
    }
];

let questaoAtual = 0;
let respostasUsuario = {};
let dadosAluno = {};
let tempoSegundos = 120 * 60; 
let timerInterval;

// Função para impedir que o navegador execute as tags HTML das alternativas
function escaparHTML(str) {
    return str.replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")
              .replace(/"/g, "&quot;")
              .replace(/'/g, "&#039;");
}

function iniciarProva(event) {
    event.preventDefault();
    const nome = document.getElementById('aluno-nome').value;
    if(!nome) return;
    
    dadosAluno.nome = nome;
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('exam-screen').style.display = 'flex';
    document.getElementById('display-nome').innerText = dadosAluno.nome;

    carregarQuestao(0);
    timerInterval = setInterval(atualizarCronometro, 1000);
}

function atualizarCronometro() {
    tempoSegundos--;
    const h = Math.floor(tempoSegundos / 3600);
    const m = Math.floor((tempoSegundos % 3600) / 60);
    const s = tempoSegundos % 60;
    document.getElementById('clock').innerText = 
        `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    if(tempoSegundos <= 0) finalizarProva();
}

function carregarQuestao(index) {
    questaoAtual = index;
    const q = bancoQuestoes[index];
    
    document.getElementById('question-header').innerText = q.titulo;
    document.getElementById('question-text').innerText = q.pergunta;
    
    const container = document.getElementById('options-container');
    container.innerHTML = ""; // Limpa antes de carregar
    
    q.alternativas.forEach((alt, i) => {
        const checked = respostasUsuario[questaoAtual] === i ? 'checked' : '';
        // Usamos escaparHTML para que <a> apareça como texto e não como link real
        const textoEscapado = escaparHTML(alt);
        
        container.innerHTML += `
            <label class="option">
                <input type="radio" name="pergunta_${index}" value="${i}" ${checked} 
                       onchange="salvarResposta(${i})">
                <span>${textoEscapado}</span>
            </label>`;
    });

    const btnNext = document.getElementById('next-btn');
    btnNext.innerText = (index === bancoQuestoes.length - 1) ? "Finalizar Prova" : "Salvar e Próxima";
    
    atualizarNavegacao();
}

function salvarResposta(valor) {
    respostasUsuario[questaoAtual] = valor;
    atualizarNavegacao();
}

function proximaQuestao() {
    if(questaoAtual < bancoQuestoes.length - 1) {
        carregarQuestao(questaoAtual + 1);
    } else {
        if(confirm("Deseja finalizar a prova?")) finalizarProva();
    }
}

function limparSelecao() {
    delete respostasUsuario[questaoAtual];
    carregarQuestao(questaoAtual);
}

function atualizarNavegacao() {
    const grid = document.getElementById('question-grid');
    grid.innerHTML = "";
    bancoQuestoes.forEach((_, i) => {
        let cls = "q-btn";
        if(i === questaoAtual) cls += " current";
        if(respostasUsuario[i] !== undefined) cls += " answered";
        grid.innerHTML += `<button class="${cls}" onclick="carregarQuestao(${i})">${i+1}</button>`;
    });
    
    const resp = Object.keys(respostasUsuario).length;
    document.getElementById('stat-answered').innerText = `${resp} Respondidas`;
    document.getElementById('stat-pending').innerText = `${bancoQuestoes.length - resp} Pendentes`;
}

function finalizarProva() {
    clearInterval(timerInterval);
    let acertos = 0;
    bancoQuestoes.forEach((q, i) => {
        if(respostasUsuario[i] === q.correta) acertos++;
    });

    document.getElementById('exam-screen').style.display = 'none';
    document.getElementById('result-screen').style.display = 'flex';
    document.getElementById('res-nome').innerText = dadosAluno.nome;
    document.getElementById('res-acertos').innerText = acertos;
    document.getElementById('res-total').innerText = bancoQuestoes.length;
    document.getElementById('res-percentual').innerText = `Desempenho: ${Math.round((acertos/bancoQuestoes.length)*100)}%`;
}