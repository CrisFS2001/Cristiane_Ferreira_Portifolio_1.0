// Aguardar o carregamento do DOM
document.addEventListener('DOMContentLoaded', function () {

    // Menu Mobile (Bootstrap handle toggling, we just handle closing on click)
    const navLinks = document.querySelectorAll('.nav-link');
    const navbarCollapse = document.querySelector('.navbar-collapse');

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navbarCollapse.classList.contains('show')) {
                const bsCollapse = new bootstrap.Collapse(navbarCollapse, {
                    toggle: true
                });
            }
        });
    });

    // Smooth Scroll para navegação
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));

            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Animação das barras de habilidades
    const skillBars = document.querySelectorAll('.skill-progress');
    const skillsSection = document.querySelector('#skills');

    // Animação das Skills Líquidas (Water Fill)
    const skillCircles = document.querySelectorAll('.skill-circle');

    const animateLiquid = () => {
        skillCircles.forEach(circle => {
            const skill = circle.dataset.skill;
            const color = circle.dataset.color;
            const wave = circle.querySelector('.liquid-wave');
            const counter = circle.querySelector('.counter');

            if (wave) {
                // Set dynamic color
                wave.style.setProperty('--skill-color', color);
                wave.style.background = color; // fallback

                // Animate Water Level (top position decreases)
                setTimeout(() => {
                    wave.style.top = (100 - skill) + '%';
                }, 100);
            }

            if (counter) {
                // Animate Counter
                let startValue = 0;
                const duration = 2000;
                const stepTime = 30;
                const steps = duration / stepTime;
                const stepValue = skill / steps;

                const animateCount = setInterval(() => {
                    startValue += stepValue;
                    if (startValue >= skill) {
                        startValue = skill;
                        clearInterval(animateCount);
                    }
                    counter.textContent = Math.round(startValue) + '%';
                }, stepTime);
            }
        });
    };

    // Intersection Observer para animações
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');

                // Animar skills quando a seção estiver visível
                if (entry.target.id === 'skills' && !entry.target.classList.contains('skills-animated')) {
                    entry.target.classList.add('skills-animated');
                    animateLiquid();
                }

                // Animar projetos
                if (entry.target.classList.contains('project-card')) {
                    entry.target.style.transform = 'translateY(0)';
                    entry.target.style.opacity = '1';
                }
            }
        });
    }, observerOptions);

    // Observar seções para animações
    document.querySelectorAll('section').forEach(section => {
        observer.observe(section);
    });

    // Observar cards de projetos
    document.querySelectorAll('.project-card').forEach((card, index) => {
        card.style.transform = 'translateY(50px)';
        card.style.opacity = '0';
        card.style.transition = `all 0.6s ease ${index * 0.1}s`;
        observer.observe(card);
    });

    // Efeito parallax no hero
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero');
        const heroBackground = document.querySelector('.hero-background');

        if (hero && heroBackground) {
            const rate = scrolled * -0.5;
            heroBackground.style.transform = `translateY(${rate}px)`;
        }

        // Destacar item do menu ativo
        updateActiveNav();
    });

    // Função para atualizar navegação ativa
    function updateActiveNav() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');

        let current = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionHeight = section.offsetHeight;

            if (window.pageYOffset >= sectionTop &&
                window.pageYOffset < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }

    // Efeitos de hover nos cards de projeto
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('mouseenter', function () {
            this.style.transform = 'translateY(-15px) scale(1.02)';
        });

        card.addEventListener('mouseleave', function () {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });

    // Animação de digitação para o título principal
    const heroTitle = document.querySelector('.hero-text h1');
    if (heroTitle) {
        const text = heroTitle.innerHTML;
        heroTitle.innerHTML = '';

        let i = 0;
        const typeWriter = () => {
            if (i < text.length) {
                if (text.charAt(i) === '<') {
                    // Pular tags HTML
                    let tagEnd = text.indexOf('>', i);
                    heroTitle.innerHTML += text.substring(i, tagEnd + 1);
                    i = tagEnd + 1;
                } else {
                    heroTitle.innerHTML += text.charAt(i);
                    i++;
                }
                setTimeout(typeWriter, 50);
            }
        };

        setTimeout(typeWriter, 1000);
    }

    // Formulário de contato
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const formData = new FormData(this);
            const name = formData.get('name') || this.querySelector('input[type="text"]').value;
            const email = formData.get('email') || this.querySelector('input[type="email"]').value;
            const message = formData.get('message') || this.querySelector('textarea').value;

            // Simulação de envio
            const button = this.querySelector('button');
            const originalText = button.textContent;

            button.textContent = 'SENDING...';
            button.disabled = true;

            setTimeout(() => {
                alert(`Obrigado, ${name}! Sua mensagem foi enviada com sucesso. Entrarei em contato em breve!`);
                button.textContent = originalText;
                button.disabled = false;
                this.reset();
            }, 2000);
        });
    }

    // Cursor customizado para elementos interativos
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    document.body.appendChild(cursor);

    // CSS para cursor customizado
    const cursorStyle = document.createElement('style');
    cursorStyle.textContent = `
        .custom-cursor {
            width: 20px;
            height: 20px;
            border: 2px solid #00ffff;
            border-radius: 50%;
            position: fixed;
            pointer-events: none;
            z-index: 9999;
            transition: all 0.1s ease;
            transform: translate(-50%, -50%);
        }
        
        .custom-cursor.hover {
            width: 40px;
            height: 40px;
            background: rgba(0, 255, 255, 0.2);
            border-color: #ff00ff;
        }
    `;
    document.head.appendChild(cursorStyle);

    // Movimento do cursor
    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });

    // Efeito hover no cursor
    document.querySelectorAll('a, button, .project-card').forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });

    // Partículas flutuantes
    function createParticles() {
        const particlesContainer = document.createElement('div');
        particlesContainer.className = 'particles';
        particlesContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 1;
        `;
        document.body.appendChild(particlesContainer);

        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.cssText = `
                position: absolute;
                width: 2px;
                height: 2px;
                background: ${i % 2 === 0 ? '#00ffff' : '#ff00ff'};
                border-radius: 50%;
                animation: float-particle ${Math.random() * 10 + 10}s linear infinite;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                opacity: ${Math.random() * 0.5 + 0.2};
            `;
            particlesContainer.appendChild(particle);
        }

        // CSS para animação das partículas
        const particleStyle = document.createElement('style');
        particleStyle.textContent = `
            @keyframes float-particle {
                0% {
                    transform: translateY(0) rotate(0deg);
                }
                100% {
                    transform: translateY(-100vh) rotate(360deg);
                }
            }
        `;
        document.head.appendChild(particleStyle);
    }

    // Inicializar partículas
    createParticles();

    // Modern Preloader
    const preloader = document.createElement('div');
    preloader.className = 'loader-wrapper';
    preloader.innerHTML = `
        <div class="loader-content">
            <img src="assets/img/logo_cf_neon.png" alt="Carregando..." class="loader-logo">
            <p class="loader-text small text-uppercase fw-bold">Carregando...</p>
        </div>
    `;
    document.body.appendChild(preloader);

    window.addEventListener('load', () => {
        setTimeout(() => {
            preloader.classList.add('hidden');
            setTimeout(() => {
                preloader.remove();
            }, 500);
        }, 1500); // Minimum display time for branding
    });

    // Scroll reveal para elementos
    const revealElements = document.querySelectorAll('.hero-text, .about-content, .projects-grid, .skills-grid, .contact-content');

    revealElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(50px)';
        el.style.transition = `all 0.8s ease ${index * 0.2}s`;
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // Alternar header layout com scroll
    const header = document.querySelector('.header');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.remove('start'); // layout lateral
        } else {
            header.classList.add('start'); // layout central
        }
    });

    // Console message
    console.log('%c🚀 Portfólio Cristiane Ferreira da Silva', 'color: #00ffff; font-size: 20px; font-weight: bold;');
    console.log('%cDesenvolvido com paixão por tecnologia e inovação!', 'color: #ff00ff; font-size: 14px;');
});