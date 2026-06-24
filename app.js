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
            'A ação tem gravidade objetiva significativa',
            'A reação externa é racional e justificada',
            'Há conflito genuíno que precisa ser resolvido'
        ],
        recomendacao: [
            'Reconheça o erro e busque reparação',
            'Dialogue abertamente com as partes afetadas',
            'Considere mudar o comportamento'
        ]
    },
    PROBLEMA_SEM_CONFRONTO: {
        emoji: '🟠',
        nome: 'PROBLEMA SEM CONFRONTO',
        analise: [
            'A ação tem gravidade objetiva significativa',
            'Mas ainda não houve reação negativa',
            'O impacto pode não ter sido percebido ou comunicado'
        ],
        recomendacao: [
            'Considere se a ação precisa de reparação proativa',
            'Esteja preparado para diálogo quando o assunto surgir',
            'Avalie se vale a pena antecipar a comunicação'
        ]
    },
    PROBLEMA_MAL_COMUNICADO: {
        emoji: '🟠',
        nome: 'PROBLEMA MAL COMUNICADO',
        analise: [
            'A ação tem gravidade objetiva, mas a reação é emocional/desproporcional',
            'O problema real está sendo mascarado por ruído emocional',
            'Ambos os lados precisam de calibração'
        ],
        recomendacao: [
            'Reconheça o aspecto problemático da ação',
            'Comunique-se de forma calma e objetiva',
            'Separe o problema real da reação emocional'
        ]
    },
    DIVERGENCIA_VALORES: {
        emoji: '🔵',
        nome: 'DIVERGÊNCIA DE VALORES',
        analise: [
            'A ação é objetivamente aceitável',
            'Mas há desacordo genuíno sobre valores ou expectativas',
            'Não é ciúme, é visão de mundo diferente'
        ],
        recomendacao: [
            'Dialogue para entender a perspectiva alheia',
            'Negocie expectativas e limites',
            'Considere se há espaço para compromisso'
        ]
    },
    ACAO_ISENTA: {
        emoji: '🟢',
        nome: 'AÇÃO ISENTA',
        analise: [
            'A ação não apresenta gravidade objetiva',
            'Não há reação negativa a considerar',
            'Nenhum indicador de problema identificado'
        ],
        recomendacao: [
            'A ação é saudável e não requer ajustes',
            'Continue com autonomia e confiança'
        ]
    },
    RUIDO_SUBJETIVO: {
        emoji: '🟡',
        nome: 'RUÍDO SUBJETIVO',
        analise: [
            'A ação é objetivamente aceitável',
            'A reação negativa é puramente emocional e desproporcional',
            'O desconforto vem da insegurança/posse do outro, não da ação'
        ],
        recomendacao: [
            'Mantenha sua autonomia - a ação não é errada',
            'Considere conversar sobre as inseguranças alheias',
            'Não se culpe por escolhas saudáveis que o outro não tolera'
        ]
    }
};

// === ESTADO DA APLICAÇÃO ===

let respostas = new Map();
let perguntaAtual = 0;
let perguntasFiltradas = [];
let eixoAtual = 0;

const eixos = ['intencao', 'contexto', 'danos', 'reacao'];
const nomesEixos = {
    'intencao': 'INTENÇÃO',
    'contexto': 'CONTEXTO',
    'danos': 'DANOS E CONSEQUÊNCIAS',
    'reacao': 'REAÇÃO DE TERCEIROS'
};

const descricoesEixos = {
    'intencao': 'Analisando a motivação por trás da ação...',
    'contexto': 'Analisando as circunstâncias e contexto da ação...',
    'danos': 'Analisando os impactos e danos causados...',
    'reacao': 'Analisando as reações externas...'
};

// === FUNÇÕES ===

function mostrarTela(telaId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.add('hidden');
    });
    document.getElementById(telaId).classList.remove('hidden');
}

function iniciarAvaliacao() {
    respostas = new Map();
    perguntaAtual = 0;
    eixoAtual = 0;
    perguntasFiltradas = [];
    
    // Filtrar perguntas válidas
    perguntasFiltradas = PERGUNTAS.filter(p => {
        if (!p.condicao) return true;
        return true; // Será verificado dinamicamente
    });
    
    mostrarTela('tela-perguntas');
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
        
        return;
    }
    
    // Não há mais perguntas
    calcularDiagnostico();
}

function responder(valor) {
    const pergunta = perguntasFiltradas[perguntaAtual];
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
    
    mostrarTela('tela-diagnostico');
}

function reiniciar() {
    mostrarTela('tela-inicial');
}
