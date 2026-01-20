/**
 * CONTACTFROMEMAIL.JS - Integração EmailJS para Portfólio
 * Sistema de envio de emails com notificações e confirmação visual
 */

// ============================================
// CONFIGURAÇÃO - SUBSTITUA COM SUAS CREDENCIAIS DO EMAILJS
// ============================================
const EMAILJS_CONFIG = {
    serviceID: 'service_l9vjnoi', // Ex: 'service_abc123'
    templateID_Owner: 'template_8orfqyu', // Template para você receber
    templateID_Client: 'template_1dtuxax', // Template de confirmação para cliente
    publicKey: '2VfVGXSoFZD2cABc9' // Ex: 'user_xyz789'
};

// ============================================
// VARIÁVEIS DE CONTROLE
// ============================================
let emailJSLoaded = false;

// ============================================
// FUNÇÃO: CARREGA EMAILJS
// ============================================
function loadEmailJS() {
    return new Promise((resolve, reject) => {
        if (window.emailjs && emailJSLoaded) {
            console.log('✓ EmailJS já carregado');
            resolve();
            return;
        }

        console.log('⏳ Carregando EmailJS...');

        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
        script.type = 'text/javascript';

        const timeout = setTimeout(() => {
            reject(new Error('Timeout ao carregar EmailJS (10s)'));
        }, 10000);

        script.onload = () => {
            clearTimeout(timeout);

            if (window.emailjs) {
                try {
                    emailjs.init(EMAILJS_CONFIG.publicKey);
                    emailJSLoaded = true;
                    console.log('✓ EmailJS inicializado com sucesso');
                    resolve();
                } catch (error) {
                    reject(new Error('Erro ao inicializar EmailJS: ' + error.message));
                }
            } else {
                reject(new Error('window.emailjs não disponível'));
            }
        };

        script.onerror = () => {
            clearTimeout(timeout);
            reject(new Error('Falha ao carregar script do EmailJS'));
        };

        document.head.appendChild(script);
    });
}

// ============================================
// FUNÇÃO: VALIDA CONFIGURAÇÃO
// ============================================
function validateConfig() {
    const errors = [];

    if (EMAILJS_CONFIG.serviceID === 'YOUR_SERVICE_ID' || !EMAILJS_CONFIG.serviceID) {
        errors.push('Service ID não configurado');
    }

    if (EMAILJS_CONFIG.templateID_Owner === 'YOUR_TEMPLATE_ID' || !EMAILJS_CONFIG.templateID_Owner) {
        errors.push('Template ID Owner não configurado');
    }

    if (EMAILJS_CONFIG.publicKey === 'YOUR_PUBLIC_KEY' || !EMAILJS_CONFIG.publicKey) {
        errors.push('Public Key não configurada');
    }

    if (errors.length > 0) {
        console.error('❌ ERROS DE CONFIGURAÇÃO:', errors);
        showNotification('⚠️ Configure o EmailJS no arquivo contactfromemail.js', 'error');
        return false;
    }

    console.log('✓ Configuração válida');
    return true;
}

// ============================================
// FUNÇÃO: INICIALIZA FORMULÁRIO
// ============================================
async function initContactForm() {
    console.log('📧 Inicializando formulário de contato...');

    const form = document.querySelector('.contact-form');

    if (!form) {
        console.error('❌ Formulário não encontrado!');
        return;
    }

    console.log('✓ Formulário encontrado');

    if (!validateConfig()) {
        return;
    }

    try {
        await loadEmailJS();
        showNotification('✓ Sistema de email pronto!', 'success', 3000);
    } catch (error) {
        console.error('❌ Erro ao carregar EmailJS:', error.message);
        showNotification('Erro ao carregar EmailJS: ' + error.message, 'error');
        return;
    }

    form.addEventListener('submit', handleFormSubmit);

    console.log('✓ Formulário pronto para envios');
}

// ============================================
// FUNÇÃO: PROCESSA ENVIO DO FORMULÁRIO
// ============================================
async function handleFormSubmit(e) {
    e.preventDefault();
    console.log('📧 Formulário submetido');

    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');

    if (!submitBtn) {
        console.error('❌ Botão de submit não encontrado');
        showNotification('Erro: Botão de envio não encontrado', 'error');
        return;
    }

    const originalText = submitBtn.textContent;

    if (!window.emailjs || !emailJSLoaded) {
        console.error('❌ EmailJS não carregado');
        showNotification('Sistema não inicializado. Recarregue a página.', 'error');
        return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ENVIANDO...';

    try {
        const formData = collectFormData(form);

        if (!formData) {
            throw new Error('Dados do formulário inválidos');
        }

        console.log('📤 Enviando email...');

        // Envia email para você
        const responseOwner = await emailjs.send(
            EMAILJS_CONFIG.serviceID,
            EMAILJS_CONFIG.templateID_Owner,
            formData
        );

        console.log('✓ Email enviado:', responseOwner);

        // Se tiver template de confirmação, envia para o cliente
        if (EMAILJS_CONFIG.templateID_Client && EMAILJS_CONFIG.templateID_Client !== 'YOUR_CLIENT_TEMPLATE_ID') {
            try {
                const responseClient = await emailjs.send(
                    EMAILJS_CONFIG.serviceID,
                    EMAILJS_CONFIG.templateID_Client,
                    formData
                );
                console.log('✓ Email de confirmação enviado:', responseClient);
            } catch (clientError) {
                console.warn('⚠️ Erro ao enviar confirmação ao cliente:', clientError);
                // Não bloqueia o sucesso principal
            }
        }

        if (responseOwner.status === 200) {
            console.log('✅ EMAIL ENVIADO COM SUCESSO!');

            showNotification(`✅ Obrigada ${formData.from_name}! Sua mensagem foi enviada com sucesso. Retornarei em breve!`, 'success', 6000);

            form.reset();
            celebrateSuccess();
        } else {
            throw new Error(`Status HTTP: ${responseOwner.status}`);
        }

    } catch (error) {
        console.error('❌ ERRO AO ENVIAR:', error);

        let errorMsg = 'Erro ao enviar mensagem';

        if (error.text) {
            errorMsg += ': ' + error.text;
        } else if (error.message) {
            errorMsg += ': ' + error.message;
        }

        if (error.text && error.text.includes('Invalid')) {
            errorMsg = '❌ Credenciais inválidas. Verifique Service ID, Template ID e Public Key.';
        } else if (error.text && error.text.includes('not found')) {
            errorMsg = '❌ Template ou Service não encontrado. Verifique os IDs no EmailJS.';
        }

        showNotification(errorMsg, 'error', 8000);

    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

// ============================================
// FUNÇÃO: COLETA DADOS DO FORMULÁRIO
// ============================================
function collectFormData(form) {
    try {
        const inputs = form.querySelectorAll('input, textarea');
        const data = {
            from_name: '',
            from_email: '',
            message: '',
            to_name: 'Cristiane Ferreira da Silva',
            reply_to: ''
        };

        inputs.forEach(input => {
            const placeholder = input.placeholder.toLowerCase();
            const value = input.value.trim();

            if (placeholder.includes('nome')) {
                data.from_name = value;
            } else if (placeholder.includes('email')) {
                data.from_email = value;
                data.reply_to = value;
            } else if (placeholder.includes('mensagem')) {
                data.message = value;
            }
        });

        if (!data.from_email) {
            showNotification('Por favor, preencha o email', 'error');
            return null;
        }

        if (!data.from_name) {
            showNotification('Por favor, preencha seu nome', 'error');
            return null;
        }

        if (!data.message) {
            showNotification('Por favor, escreva uma mensagem', 'error');
            return null;
        }

        return data;

    } catch (error) {
        console.error('Erro ao coletar dados:', error);
        return null;
    }
}

// ============================================
// FUNÇÃO: MOSTRA NOTIFICAÇÃO FLUTUANTE
// ============================================
function showNotification(message, type = 'info', duration = 7000) {
    console.log(`[${type.toUpperCase()}] ${message}`);

    const existing = document.querySelector('.form-notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.className = `form-notification notification-${type}`;

    const icon = type === 'success' ? '✓' :
        type === 'error' ? '⚠' : 'ℹ';

    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${icon}</span>
            <span>${message}</span>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">×</button>
    `;

    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add('show'), 10);

    setTimeout(() => {
        if (notification.parentElement) {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }
    }, duration);
}

// ============================================
// FUNÇÃO: CELEBRA SUCESSO
// ============================================
function celebrateSuccess() {
    const form = document.querySelector('.contact-form');
    if (form) {
        form.classList.add('form-success');
        setTimeout(() => form.classList.remove('form-success'), 1000);
    }

    // Efeito de confete opcional
    createConfetti();
}

// ============================================
// FUNÇÃO: CRIA EFEITO DE CONFETE
// ============================================
function createConfetti() {
    for (let i = 0; i < 30; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: ${i % 2 === 0 ? '#00ffff' : '#ff00ff'};
            left: ${Math.random() * 100}%;
            top: -10px;
            opacity: 1;
            animation: fall ${Math.random() * 3 + 2}s linear;
            z-index: 10000;
        `;

        document.body.appendChild(confetti);

        setTimeout(() => confetti.remove(), 5000);
    }
}

// ============================================
// INICIALIZAÇÃO
// ============================================
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initContactForm);
} else {
    initContactForm();
}

console.log('📄 Script de contato carregado - Portfólio Cristiane Ferreira');