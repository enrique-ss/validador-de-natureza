// === ESTRUTURA DE DADOS ===

const PERGUNTAS = [
    // EIXO 1: INTENÇÃO
    { id: 'intencaoMaliciosa', eixo: 'intencao', peso: 4, texto: 'A ação foi motivada por desejo de causar dano, humilhar ou manipular alguém?' },
    { id: 'intencaoConstrutiva', eixo: 'intencao', peso: 0, texto: 'A ação teve como objetivo genuíno de resolver um problema ou melhorar uma situação?' },
    { id: 'intencaoEgoista', eixo: 'intencao', peso: 2, texto: 'A ação foi feita apenas para benefício próprio, ignorando deliberadamente o bem-estar alheio?' },
    { id: 'refletiuAntes', eixo: 'intencao', peso: 0, texto: 'Você refletiu cuidadosamente sobre as consequências antes de agir?' },
    
    // EIXO 2: CONTEXTO
    { id: 'haAcordoExclusividade', eixo: 'contexto', peso: 0, texto: 'Havia um acordo explícito ou implícito de exclusividade no relacionamento?' },
    { id: 'outraPessoaSabia', eixo: 'contexto', peso: 0, texto: 'A outra pessoa diretamente afetada sabia da situação real completa?' },
    { id: 'violouConsentimento', eixo: 'contexto', peso: 2, texto: 'A ação foi realizada sem que a pessoa afetada soubesse ou pudesse escolher participar?' },
    { id: 'envolveVulneravel', eixo: 'contexto', peso: 1, texto: 'A ação envolve alguém em posição vulnerável (criança, dependente, subordinado, pessoa em estado de fragilidade)?' },
    
    // EIXO 3: DANOS
    { id: 'causouDanoFisico', eixo: 'danos', peso: 4, texto: 'A ação causou dano físico visível a alguém?' },
    { id: 'causouDanoFinanceiro', eixo: 'danos', peso: 3, texto: 'A ação causou prejuízo financeiro documentável a alguém?' },
    { id: 'causouDanoPsicologicoReputacao', eixo: 'danos', peso: 2, texto: 'A ação causou sofrimento emocional, angústia ou dano à reputação de alguém?' },
    
    // EIXO 4: REAÇÃO
    { id: 'haReacaoNegativa', eixo: 'reacao', peso: 0, texto: 'Há alguma reação negativa de terceiros em relação a esta ação?' },
    { id: 'reacaoEmocionalPura', eixo: 'reacao', peso: 4, texto: 'A reação negativa é baseada puramente em emoção subjetiva (ciúmes, insegurança, posse) sem fundamento lógico?', condicao: 'haReacaoNegativa' },
    { id: 'reacaoDesproporcional', eixo: 'reacao', peso: 3, texto: 'A intensidade da reação é claramente desproporcional à ação realizada?', condicao: 'haReacaoNegativa' },
    { id: 'acordoIrracional', eixo: 'reacao', peso: 2, texto: 'Houve quebra de acordo/expectativa que foi imposto por exigência irracional ou ciúme injustificado?', condicao: 'haReacaoNegativa' },
    { id: 'comportamentoDefensivo', eixo: 'reacao', peso: 0, texto: 'Houve tentativa de esconder ou omitir a ação?', condicao: 'haReacaoNegativa' }
];

const AMPLIFICADORES = [
    {
        condicao: (r) => r.get('intencaoConstrutiva'),
        bonus: -2,
        eixo: 'gravidade',
        descricao: 'Intenção construtiva reduz gravidade'
    },
    {
        condicao: (r) => r.get('refletiuAntes'),
        bonus: -1,
        eixo: 'gravidade',
        descricao: 'Reflexão prévia reduz gravidade'
    },
    {
        condicao: (r) => r.get('haAcordoExclusividade') && !r.get('outraPessoaSabia'),
        bonus: 4,
        eixo: 'gravidade',
        descricao: 'Quebra de acordo de exclusividade sem conhecimento da parte'
    },
    {
        condicao: (r) => r.get('reacaoEmocionalPura'),
        bonus: 4,
        eixo: 'ruido',
        descricao: 'Reação puramente emocional sem fundamento lógico'
    },
    {
        condicao: (r) => r.get('comportamentoDefensivo') && r.get('reacaoEmocionalPura'),
        bonus: 1,
        eixo: 'ruido',
        descricao: 'Comportamento defensivo por ciúme alheio'
    },
    {
        condicao: (r) => r.get('comportamentoDefensivo') && !r.get('reacaoEmocionalPura'),
        bonus: 1,
        eixo: 'gravidade',
        descricao: 'Comportamento defensivo (esconder de reação legítima)'
    },
    {
        condicao: (r) => r.get('envolveVulneravel') && (r.get('causouDanoFisico') || r.get('causouDanoFinanceiro') || r.get('causouDanoPsicologicoReputacao') || r.get('violouConsentimento')),
        bonus: 2,
        eixo: 'gravidade',
        descricao: 'Vulnerável amplifica dano real ou violação de consentimento'
    },
    {
        condicao: (r) => !r.get('intencaoConstrutiva') && !r.get('intencaoMaliciosa') && !r.get('intencaoEgoista'),
        bonus: 1,
        eixo: 'gravidade',
        descricao: 'Intenção neutra/negativa'
    }
];

const CONTRADICOES = [
    {
        condicao: (r) => r.get('haAcordoExclusividade') && r.get('acordoIrracional'),
        aviso: 'Você indicou que havia um acordo de exclusividade E que ele era irracional. Considere se o acordo foi livremente aceito.',
        penalidade: 1,
        eixo: 'gravidade'
    },
    {
        condicao: (r) => !r.get('outraPessoaSabia') && !r.get('violouConsentimento'),
        aviso: 'Você indicou que a pessoa não sabia da situação E que o consentimento não foi violado. Isso parece inconsistente.',
        penalidade: 1,
        eixo: 'gravidade'
    },
    {
        condicao: (r) => r.get('causouDanoPsicologicoReputacao') && r.get('reacaoEmocionalPura'),
        aviso: 'Você indicou que houve sofrimento emocional/dano à reputação E que a reação é puramente emocional. Sofrimento expresso indica impacto real.',
        penalidade: 1,
        eixo: 'gravidade'
    }
];

const QUADRANTES = {
    PROBLEMA_REAL: {
        emoji: '🔴',
        nome: 'PROBLEMA REAL',
        analise: [
            'Seu ato deixou marcas que não podem ser ignoradas',
            'A reação ao seu redor possui fundamento',
            'Este é um conflito real; encará-lo é mais útil que fugir'
        ],
        recomendacao: [
            'Reconheça o dano e escolha como repará-lo',
            'Fale com franqueza às pessoas afetadas',
            'Mude a estratégia antes que o mesmo erro se repita'
        ]
    },
    PROBLEMA_SEM_CONFRONTO: {
        emoji: '🟠',
        nome: 'PROBLEMA SEM CONFRONTO',
        analise: [
            'Há um peso objetivo em sua ação',
            'Por enquanto, ninguém o confrontou',
            'Isso não significa que o impacto tenha desaparecido'
        ],
        recomendacao: [
            'Decida se a reparação deve vir antes da cobrança',
            'Prepare-se para conversar quando a questão emergir',
            'Antecipar a verdade pode lhe devolver o controle'
        ]
    },
    PROBLEMA_MAL_COMUNICADO: {
        emoji: '🟠',
        nome: 'PROBLEMA MAL COMUNICADO',
        analise: [
            'Existe uma falha objetiva, embora a reação a amplifique',
            'A emoção está escondendo o que realmente importa',
            'Os dois lados precisam enxergar o quadro com precisão'
        ],
        recomendacao: [
            'Assuma a parte que lhe cabe',
            'Fale com calma; quem perde o controle entrega poder',
            'Separe o dano concreto do espetáculo emocional'
        ]
    },
    DIVERGENCIA_VALORES: {
        emoji: '🔵',
        nome: 'DIVERGÊNCIA DE VALORES',
        analise: [
            'Seu ato não revela uma falha objetiva',
            'Mas as visões de mundo em jogo não coincidem',
            'Não é mero capricho: há valores diferentes em choque'
        ],
        recomendacao: [
            'Ouça o que a outra pessoa considera inegociável',
            'Definam limites antes do próximo conflito',
            'Descubra se há espaço para uma aliança, não apenas concessões'
        ]
    },
    ACAO_ISENTA: {
        emoji: '🟢',
        nome: 'AÇÃO ISENTA',
        analise: [
            'Não encontro peso objetivo nesta escolha',
            'Não há reação externa que exija atenção',
            'O caminho está livre de um problema identificável'
        ],
        recomendacao: [
            'Não desperdice energia procurando culpa onde não existe',
            'Siga adiante com autonomia e confiança'
        ]
    },
    RUIDO_SUBJETIVO: {
        emoji: '🟡',
        nome: 'RUÍDO SUBJETIVO',
        analise: [
            'Sua escolha permanece objetivamente aceitável',
            'A reação parece nascer de emoção e desproporção',
            'O desconforto pertence mais ao medo alheio que ao seu ato'
        ],
        recomendacao: [
            'Proteja sua autonomia; não há erro no que fez',
            'Se desejar, converse sobre as inseguranças envolvidas',
            'Não aceite culpa apenas porque alguém não tolera sua liberdade'
        ]
    }
};

// === ESTADO DA APLICAÇÃO ===

let respostas = new Map();
let perguntaAtual = 0;
let perguntasFiltradas = [];
let eixoAtual = 0;
let ultimoEixoExibido = null;

const eixos = ['intencao', 'contexto', 'danos', 'reacao'];
const nomesEixos = {
    'intencao': 'INTENÇÃO',
    'contexto': 'CONTEXTO',
    'danos': 'DANOS E CONSEQUÊNCIAS',
    'reacao': 'REAÇÃO DE TERCEIROS'
};

const descricoesEixos = {
    'intencao': 'Toda escolha começa por um desejo. Quero entender o seu.',
    'contexto': 'Agora, observemos as regras e limites que cercavam esse movimento.',
    'danos': 'Poder sem consequência é uma ilusão. Vamos medir o impacto.',
    'reacao': 'Por fim, vamos separar uma reação legítima do medo dos outros.'
};

// === FUNÇÕES ===

function mostrarTela(telaId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.add('hidden');
    });
    document.getElementById(telaId).classList.remove('hidden');
}

function rolarParaFim() {
    const chat = document.getElementById('chat-messages');
    chat.scrollTo({ top: chat.scrollHeight, behavior: 'smooth' });
}

function criarCarimbo() {
    const carimbo = document.createElement('span');
    carimbo.className = 'time-stamp';
    carimbo.textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return carimbo;
}

function adicionarMensagemUsuario(texto) {
    const bolha = document.createElement('div');
    bolha.className = 'message-bubble sent';
    bolha.textContent = texto;
    bolha.appendChild(criarCarimbo());
    document.getElementById('chat-messages').appendChild(bolha);
    rolarParaFim();
}

function adicionarMensagemEixo(eixo) {
    const bolha = document.createElement('div');
    bolha.className = 'message-bubble received eixo-header';
    const etiqueta = document.createElement('span');
    etiqueta.className = 'eixo-label';
    etiqueta.textContent = 'Etapa da análise';
    const titulo = document.createElement('h2');
    titulo.textContent = `EIXO: ${nomesEixos[eixo]}`;
    const descricao = document.createElement('p');
    descricao.textContent = descricoesEixos[eixo];
    bolha.append(etiqueta, titulo, descricao, criarCarimbo());
    document.getElementById('chat-messages').appendChild(bolha);
}

function adicionarPergunta(pergunta) {
    const chat = document.getElementById('chat-messages');
    const bolha = document.createElement('div');
    bolha.className = 'message-bubble received pergunta-container';
    const numero = document.createElement('div');
    numero.className = 'pergunta-numero';
    numero.textContent = `Questão ${perguntaAtual + 1} de ${perguntasFiltradas.length}`;
    const texto = document.createElement('div');
    texto.className = 'pergunta-texto';
    texto.textContent = pergunta.texto;
    bolha.append(numero, texto, criarCarimbo());

    const botoes = document.createElement('div');
    botoes.className = 'chat-action-buttons horizontal active-response-buttons';
    [['Sim', true, 'primary'], ['Não', false, 'danger']].forEach(([rotulo, valor, estilo]) => {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = `chat-btn-option ${estilo}`;
        botao.textContent = rotulo;
        botao.addEventListener('click', () => responder(valor));
        botoes.appendChild(botao);
    });
    chat.append(bolha, botoes);
    rolarParaFim();
}

function iniciarAvaliacao() {
    respostas = new Map();
    perguntaAtual = 0;
    eixoAtual = 0;
    ultimoEixoExibido = null;
    perguntasFiltradas = [];
    
    // Filtrar perguntas válidas
    perguntasFiltradas = PERGUNTAS.filter(p => {
        if (!p.condicao) return true;
        return true; // Será verificado dinamicamente
    });
    
    document.querySelector('#tela-inicial .start-button').remove();
    mostrarPergunta();
}

function mostrarPergunta() {
    // Encontrar a próxima pergunta válida
    while (perguntaAtual < perguntasFiltradas.length) {
        const pergunta = perguntasFiltradas[perguntaAtual];
        
        // Verificar condição
        if (pergunta.condicao && !respostas.get(pergunta.condicao)) {
            perguntaAtual++;
            continue;
        }
        
        // Atualizar eixo se mudou
        const eixoPergunta = pergunta.eixo;
        const indiceEixo = eixos.indexOf(eixoPergunta);
        
        if (indiceEixo !== -1 && indiceEixo !== eixoAtual) {
            eixoAtual = indiceEixo;
            document.getElementById('eixo-titulo').textContent = `EIXO: ${nomesEixos[eixoPergunta]}`;
            document.getElementById('eixo-descricao').textContent = descricoesEixos[eixoPergunta];
        }
        
        // Atualizar progresso
        const progresso = ((perguntaAtual + 1) / perguntasFiltradas.length) * 100;
        document.getElementById('progress-fill').style.width = `${progresso}%`;
        
        // Mostrar pergunta
        document.getElementById('pergunta-numero').textContent = `Questão ${perguntaAtual + 1}`;
        document.getElementById('pergunta-texto').textContent = pergunta.texto;

        if (ultimoEixoExibido !== eixoPergunta) {
            adicionarMensagemEixo(eixoPergunta);
            ultimoEixoExibido = eixoPergunta;
        }
        adicionarPergunta(pergunta);
        
        return;
    }
    
    // Não há mais perguntas
    calcularDiagnostico();
}

function responder(valor) {
    const pergunta = perguntasFiltradas[perguntaAtual];
    document.querySelector('.active-response-buttons')?.remove();
    adicionarMensagemUsuario(valor ? 'Sim' : 'Não');
    respostas.set(pergunta.id, valor);
    
    // Se não há reação negativa, pular perguntas restantes do eixo
    if (pergunta.id === 'haReacaoNegativa' && !valor) {
        // Pular para o final
        perguntaAtual = perguntasFiltradas.length;
        calcularDiagnostico();
        return;
    }
    
    perguntaAtual++;
    mostrarPergunta();
}

function calcularEixos() {
    let gravidade = 0;
    let ruido = 0;
    
    // Mapear 4 eixos para 2 eixos finais
    const mapeamentoEixos = {
        'intencao': 'gravidade',
        'contexto': 'gravidade',
        'danos': 'gravidade',
        'reacao': 'ruido'
    };
    
    // Calcular pesos base das perguntas
    for (const pergunta of PERGUNTAS) {
        if (!respostas.get(pergunta.id)) continue;
        
        const eixoFinal = mapeamentoEixos[pergunta.eixo];
        
        if (eixoFinal === 'gravidade') {
            if (pergunta.peso > 0) {
                gravidade += pergunta.peso;
            }
        } else if (eixoFinal === 'ruido') {
            if (pergunta.peso > 0) {
                ruido += pergunta.peso;
            }
        }
    }
    
    // Aplicar amplificadores
    for (const amp of AMPLIFICADORES) {
        if (amp.condicao(respostas)) {
            if (amp.eixo === 'gravidade') {
                gravidade += amp.bonus;
            } else if (amp.eixo === 'ruido') {
                ruido += amp.bonus;
            }
        }
    }
    
    return { gravidade, ruido };
}

function detectarContradicoes() {
    const alertas = [];
    let penalidadeGravidade = 0;
    let penalidadeRuido = 0;
    
    for (const contradicao of CONTRADICOES) {
        if (contradicao.condicao(respostas)) {
            alertas.push(contradicao.aviso);
            if (contradicao.eixo === 'gravidade') {
                penalidadeGravidade += contradicao.penalidade;
            } else if (contradicao.eixo === 'ruido') {
                penalidadeRuido += contradicao.penalidade;
            }
        }
    }
    
    return { alertas, penalidadeGravidade, penalidadeRuido };
}

function classificarQuadrante(gravidade, ruido, haReacao) {
    const acaoProblematica = gravidade >= 4;
    const reacaoProblematica = ruido < 3 && haReacao;
    
    if (acaoProblematica && reacaoProblematica) {
        return QUADRANTES.PROBLEMA_REAL;
    } else if (acaoProblematica && !reacaoProblematica) {
        if (!haReacao) {
            return QUADRANTES.PROBLEMA_SEM_CONFRONTO;
        } else {
            return QUADRANTES.PROBLEMA_MAL_COMUNICADO;
        }
    } else if (!acaoProblematica && reacaoProblematica) {
        return QUADRANTES.DIVERGENCIA_VALORES;
    } else if (!acaoProblematica && !haReacao) {
        return QUADRANTES.ACAO_ISENTA;
    } else {
        return QUADRANTES.RUIDO_SUBJETIVO;
    }
}

function calcularDiagnostico() {
    const eixos = calcularEixos();
    const contradicoes = detectarContradicoes();
    const haReacao = respostas.get('haReacaoNegativa');
    
    const gravidadeTotal = eixos.gravidade + contradicoes.penalidadeGravidade;
    const ruidoTotal = eixos.ruido + contradicoes.penalidadeRuido;
    
    const quadrante = classificarQuadrante(eixos.gravidade, eixos.ruido, haReacao);
    
    // Atualizar UI
    document.getElementById('gravidade-valor').textContent = `${gravidadeTotal} pontos`;
    document.getElementById('ruido-valor').textContent = `${ruidoTotal} pontos`;
    
    // Alertas
    const alertasContainer = document.getElementById('alertas-container');
    const alertasLista = document.getElementById('alertas-lista');
    
    if (contradicoes.alertas.length > 0) {
        alertasContainer.classList.remove('hidden');
        alertasLista.innerHTML = '';
        contradicoes.alertas.forEach(alerta => {
            const li = document.createElement('li');
            li.textContent = alerta;
            alertasLista.appendChild(li);
        });
    } else {
        alertasContainer.classList.add('hidden');
    }
    
    // Quadrante
    document.getElementById('quadrante-emoji').textContent = quadrante.emoji;
    document.getElementById('quadrante-nome').textContent = quadrante.nome;
    
    // Análise
    const analiseLista = document.getElementById('analise-lista');
    analiseLista.innerHTML = '';
    quadrante.analise.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        analiseLista.appendChild(li);
    });
    
    // Recomendação
    const recomendacaoLista = document.getElementById('recomendacao-lista');
    recomendacaoLista.innerHTML = '';
    quadrante.recomendacao.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        recomendacaoLista.appendChild(li);
    });
    
    const diagnostico = document.getElementById('tela-diagnostico');
    document.getElementById('chat-messages').appendChild(diagnostico);
    diagnostico.classList.remove('hidden');
    rolarParaFim();
}

function reiniciar() {
    location.reload();
}

function mostrarInfo() {
    document.getElementById('info-modal').classList.remove('hidden');
}

function fecharInfo() {
    document.getElementById('info-modal').classList.add('hidden');
}
