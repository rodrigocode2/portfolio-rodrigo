/* Portfólio Rodrigo Nunes — frota de setas autônomas
   Revelação por colisão + coreografia por página */

/* =========================================================
   SETAS AUTONOMAS — mecanica do arquivo de referencia:
   animateMove (interpolacao easeOutCubic) + ancoragem na ponta
   de cada letra via Range.getClientRects()
   ========================================================= */
(function() {
    "use strict";

    var layer = document.getElementById("cursor-layer");
    var btnUnlock = document.getElementById("btn-unlock");
    var btnRestart = document.getElementById("btn-restart");
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    var blocos = [].slice.call(document.querySelectorAll(".reveal"));

    /* ---------- rede de seguranca: nunca deixar tela vazia ---------- */
    function revelarTudo() {
        blocos.forEach(function(b) { b.classList.add("active"); });
        document.querySelectorAll(".typing").forEach(function(t) {
            t.classList.remove("typing");
            if (!t.textContent.trim()) t.textContent = t.getAttribute("data-texto") || "";
        });
    }
    window.addEventListener("error", revelarTudo);
    setTimeout(function() {
        if (!document.querySelector(".reveal.active")) revelarTudo();
    }, 45000);
    /* se a varredura nao completar, folga total */
    setTimeout(function() { revelarTudo(); }, 75000);

    /* ---------- botao de play do video (aparece quando esta parado) ---------- */
    (function ligarVideo() {
        var v = document.getElementById("demo-video"),
            card = document.getElementById("hero-card"),
            b = document.getElementById("demo-play");
        if (!v || !card) return;
        function sync() { card.classList.toggle("sem-video", v.paused); }
        v.addEventListener("play", sync);
        v.addEventListener("pause", sync);
        v.addEventListener("loadeddata", sync);
        if (b) b.addEventListener("click", function() {
            var r = v.play();
            if (r && r.catch) r.catch(function() {});
        });
        sync();
    })();

    if (reduce) { revelarTudo(); return; }

    /* ---------- textos que cada seta vai DIGITAR ---------- */
    var TEXTO = {
        "hero-title": "Olá! Eu sou o RODRIGO.",
        "projects-title": "O TRABALHO QUE FALA.",
        "awards-title": "O RECONHECIMENTO.",
        "raw-title": "DO ZERO. AO REAL.",
        "journey-title": "SEMPRE EVOLUINDO.",
        "contact-title": "Vamos Trabalhar Juntos.",
        "serv-title": "O QUE EU FAÇO.",
        "form-title": "FORMAÇÃO."
    };

    /* ---------- CELULAR / TELA DE TOQUE: sem coreografia das setas ----------
       Os textos ja aparecem prontos e cada bloco surge suavemente ao rolar. */
    var movel = matchMedia("(max-width: 960px), (pointer: coarse)").matches;
    if (movel) {
        Object.keys(TEXTO).forEach(function(id) {
            var el = document.getElementById(id);
            if (el) el.textContent = TEXTO[id];
        });
        if (layer) layer.style.display = "none";
        var dockEl = document.getElementById("dock");
        if (dockEl) dockEl.style.display = "none";

        if ("IntersectionObserver" in window) {
            var io = new IntersectionObserver(function(es) {
                es.forEach(function(e) {
                    if (e.isIntersecting) { e.target.classList.add("active"); io.unobserve(e.target); }
                });
            }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
            blocos.forEach(function(b) { io.observe(b); });

            /* video: toca quando aparece na tela, pausa quando sai */
            var vid = document.getElementById("demo-video");
            if (vid) {
                new IntersectionObserver(function(es) {
                    es.forEach(function(e) {
                        if (e.isIntersecting) { var r = vid.play(); if (r && r.catch) r.catch(function() {}); }
                        else vid.pause();
                    });
                }, { threshold: 0.5 }).observe(vid);
            }
        } else {
            revelarTudo();
        }
        return;
    }

    /* ---------- ORBITA NO CANTO: quando nao tem tarefa, a seta roda no dock ---------- */
    var CONTROLE = 0; /* quem esta no controle (orbita) */
    var orbitando = false;

    function centroDock() {
        return { x: window.innerWidth - 88, y: window.innerHeight - 88 };
    }

    /* VÁRIAS setas orbitam ao mesmo tempo, em anéis de raios diferentes */
    var orbitas = [];

    /* as orbitantes giram sempre; as trabalhadoras entram quando estao sem tarefa */
    function orbitar() {
        pararOrbita();
        orbitando = true;
        var c = centroDock();

        /* anel interno: as 5 orbitantes */
        orbitantes.forEach(function(s, k) {
            orbitas.push({ s: s, ang: (360 / orbitantes.length) * k, vel: 1.9, raio: 44, c: c });
        });
        /* anel externo: as trabalhadoras livres (quando estao em tarefa, saem da orbita) */
        var livres = setas.filter(function(s) { return !s.ocupada; });
        livres.forEach(function(s, k) {
            orbitas.push({ s: s, ang: (360 / (livres.length || 1)) * k + 20, vel: -1.3, raio: 72, c: c });
        });

        (function volta() {
            if (!orbitando) return;
            orbitas.forEach(function(o) {
                o.ang += o.vel;
                var rad = o.ang * Math.PI / 180;
                pos(o.s, o.c.x + Math.cos(rad) * o.raio, o.c.y + Math.sin(rad) * o.raio, o.ang + 90);
            });
            requestAnimationFrame(volta);
        })();
    }

    function pararOrbita() {
        orbitando = false;
        orbitas = [];
    }

    /* ---------- as setas: cada uma cuida de uma faixa da pagina ---------- */
    var CORES_TRABALHO = ["#ff2a5f", "#00f0ff", "#f59e0b"]; /* as 3 que trabalham */
    var CORES_ORBITA = ["#7c5cff", "#22c55e", "#ec4899", "#14b8a6", "#f97316"]; /* so orbitam */
    var path = 'M3 3l7 18 3-7 7-3L3 3z';

    function criarSeta(cor) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("class", "galaga-arrow");
        svg.style.color = cor;
        var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute("d", path);
        p.setAttribute("fill", cor);
        p.setAttribute("stroke", "#fff");
        p.setAttribute("stroke-width", "1.5");
        p.setAttribute("stroke-linejoin", "round");
        svg.appendChild(p);
        layer.appendChild(svg);
        return { el: svg, x: 0, y: 0, ang: 0 };
    }

    var setas = CORES_TRABALHO.map(criarSeta); /* trabalhadoras */
    var orbitantes = CORES_ORBITA.map(function(c) {
        var s = criarSeta(c);
        s.el.classList.add("mini"); /* menores, so enfeite */
        s.el.style.opacity = ".55";
        s.el.style.width = "14px";
        s.el.style.height = "14px";
        return s;
    });

    function pos(s, x, y, ang, scale) {
        s.x = x;
        s.y = y;
        s.ang = ang;
        s.el.style.transform = "translate3d(" + x + "px," + y + "px,0) rotate(" + ang + "deg) scale(" + (scale || 1) + ")";
    }

    function sleep(ms) { return new Promise(function(r) { setTimeout(r, ms); }); }

    /* interpolacao de movimento — igual a do arquivo de referencia */
    function animateMove(s, toX, toY, ang, dur) {
        return new Promise(function(resolve) {
            var sx = s.x,
                sy = s.y,
                t0 = performance.now();

            function step(now) {
                var p = Math.min((now - t0) / dur, 1);
                var e = 1 - Math.pow(1 - p, 3);
                pos(s, sx + (toX - sx) * e, sy + (toY - sy) * e, ang);
                if (p < 1) requestAnimationFrame(step);
                else resolve();
            }
            requestAnimationFrame(step);
        });
    }

    /* ---------- DIGITAR: a seta vai atras de cada letra ---------- */
    function digitar(s, el, texto) {
        s.ocupada = true;
        el.textContent = "";
        el.classList.add("typing");
        var r = el.getBoundingClientRect();
        return animateMove(s, r.left + 10, r.top + 26, 25, 420).then(function() {
            return new Promise(function(done) {
                var i = 0;
                (function passo() {
                    if (parar) { el.classList.remove("typing"); return done(); }
                    el.textContent = texto.slice(0, i + 1);
                    var no = el.firstChild;
                    if (no) {
                        var range = document.createRange();
                        range.setStart(no, 0);
                        range.setEnd(no, i + 1);
                        var rects = range.getClientRects();
                        var ult = rects[rects.length - 1];
                        if (ult) pos(s, ult.right + 4, ult.top - 2, 25);
                    }
                    i++;
                    if (i < texto.length) setTimeout(passo, 22);
                    else {
                        el.classList.remove("typing");
                        setTimeout(done, 140);
                    }
                })();
            });
        });
    }

    /* ---------- VARRER: seta desliza e acende o bloco ---------- */
    function varrer(s, id) {
        var el = document.getElementById(id);
        if (!el) return Promise.resolve();
        s.ocupada = true;
        var r0 = el.getBoundingClientRect();
        if (r0.bottom < 0 || r0.top > window.innerHeight) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        var r = el.getBoundingClientRect();
        return animateMove(s, r.left + r.width / 2, r.top + r.height / 2, -10, 520).then(function() {
            el.classList.add("active", "highlight");
            s.el.classList.add("clicking");
            return sleep(90).then(function() {
                s.el.classList.remove("clicking");
                setTimeout(function() { el.classList.remove("highlight"); }, 600);
                return sleep(100);
            });
        });
    }

    /* ---------- rolagem ate um elemento ---------- */
    function irAte(id) {
        var el = document.getElementById(id) || document.querySelector("#" + id);
        if (!el) return;
        el.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    /* ---------- CADA SETA := UMA TAREFA ----------
       01 digita os TITULOS GRANDES
       02 escreve os TEXTOS (paragrafos)
       03 abre as FOTOS / molduras / cards
       04 varre as LISTAS (premios, timeline, chips)
       05 abre os BOTOES e badges
       06 faz a ronda geral, cobrindo o que sobrar
    ----------------------------------------------- */
    var parar = false;
    var geracao = 0; /* numero da varredura atual: uma nova cancela a antiga */
    var rodando = false;
    var montadas = [];

    /* mapa de tarefas: cada id pertence a um agente */
    var FILA = {
        titulos: ["hero-title", "projects-title", "awards-title", "raw-title", "journey-title", "contact-title"],
        textos: ["hero-desc", "raw-desc", "hero-kicker", "projects-kicker", "awards-kicker", "raw-kicker", "journey-kicker", "contact-kicker"],
        fotos: ["hero-card", "proj-1", "proj-2", "proj-3", "proj-4", "proj-5", "proj-6", "frame-1", "frame-2", "num-10"],
        listas: ["award-1", "award-2", "award-3", "award-4", "tl-1", "tl-2", "tl-3", "tl-4", "tl-5", "tl-6", "tl-7", "journey-chips"],
        extras: ["hero-badges", "hero-stats", "contact-card"]
    };

    /* ---- AGENTE 1: digita titulos gigantes ---- */
    function agenteTitulos(s) {
        var i = 0;
        return (function passo() {
            if (parar || i >= FILA.titulos.length) return Promise.resolve();
            var id = FILA.titulos[i++];
            var el = document.getElementById(id);
            if (!el) return passo();
            irAte(id);
            return sleep(250)
                .then(function() { return digitar(s, el, TEXTO[id] || ""); })
                .then(function() { return sleep(110); })
                .then(passo);
        })();
    }

    /* ---- AGENTE 2: escreve os textos (revela os paragrafos) ---- */
    function agenteTextos(s) {
        var i = 0;
        return (function passo() {
            if (parar || i >= FILA.textos.length) return Promise.resolve();
            var id = FILA.textos[i++];
            if (!document.getElementById(id)) return passo();
            return varrer(s, id).then(function() { return sleep(100); }).then(passo);
        })();
    }

    /* ---- AGENTE 3: abre as fotos e molduras ---- */
    function agenteFotos(s) {
        var i = 0;
        return (function passo() {
            if (parar || i >= FILA.fotos.length) return Promise.resolve();
            var id = FILA.fotos[i++];
            var el = document.getElementById(id);
            if (!el) return passo();
            /* vai ao CANTO SUPERIOR do elemento e abre de cima para baixo */
            var r = el.getBoundingClientRect();
            if (r.top < 90 || r.bottom > window.innerHeight - 40) {
                el.scrollIntoView({ behavior: "smooth", block: "center" });
                return sleep(250).then(passo);
            }
            return animateMove(s, r.left + 14, r.top + 10, -35, 520)
                .then(function() {
                    el.classList.add("active", "highlight");
                    s.el.classList.add("clicking");
                    return animateMove(s, r.left + r.width - 14, r.top + r.height - 10, 30, Math.min(1100, r.height * 2.2));
                })
                .then(function() {
                    s.el.classList.remove("clicking");
                    setTimeout(function() { el.classList.remove("highlight"); }, 500);
                    return sleep(110);
                })
                .then(passo);
        })();
    }

    /* ---- AGENTE 4: varre as listas, item por item ---- */
    function agenteListas(s) {
        var i = 0;
        return (function passo() {
            if (parar || i >= FILA.listas.length) return Promise.resolve();
            var id = FILA.listas[i++];
            if (!document.getElementById(id)) return passo();
            return varrer(s, id).then(function() { return sleep(90); }).then(passo);
        })();
    }

    /* ---- AGENTE 5: botoes e badges ---- */
    function agenteExtras(s) {
        var i = 0;
        return (function passo() {
            if (parar || i >= FILA.extras.length) return Promise.resolve();
            var id = FILA.extras[i++];
            if (!document.getElementById(id)) return passo();
            return varrer(s, id).then(function() { return sleep(90); }).then(passo);
        })();
    }

    /* ---- AGENTE 6: ronda final, cobre o que sobrar ---- */
    function agenteRonda(s) {
        irAte("contato");
        return sleep(1200).then(function() {
            var sobra = blocos.filter(function(b) { return !b.classList.contains("active"); });
            var i = 0;
            return (function passo() {
                if (parar || i >= sobra.length) return Promise.resolve();
                var el = sobra[i++];
                if (!el.id) { el.classList.add("active"); return passo(); }
                return varrer(s, el.id).then(function() { return sleep(120); }).then(passo);
            })();
        });
    }

    /* ---- PAGINAS EM SEQUENCIA: desce e monta uma pagina por vez ---- */
    var PAGINAS = [
        { nome: "hero", ids: ["hero-kicker", "hero-title", "hero-desc", "hero-card", "hero-badges", "hero-stats"] },
        { nome: "trabalhos", ids: ["projects-kicker", "projects-title", "proj-1", "proj-2", "proj-3", "proj-4", "proj-5", "proj-6"] },
        { nome: "premios", ids: ["awards-kicker", "awards-title", "num-10", "award-1", "award-2", "award-3", "award-4"] },
        { nome: "processo", ids: ["raw-kicker", "raw-title", "raw-desc", "frame-1", "frame-2"] },
        { nome: "jornada", ids: ["journey-kicker", "journey-title", "tl-1", "tl-2", "tl-3", "tl-4", "tl-5", "tl-6", "tl-7", "journey-chips"] },
        { nome: "servicos", ids: ["serv-kicker", "serv-title", "srv-1", "srv-2", "srv-3", "srv-4"] },
        { nome: "formacao", ids: ["form-kicker", "form-title", "form-1", "form-2", "form-3", "form-4", "form-5", "form-6"] },
        { nome: "contato", ids: ["contact-kicker", "contact-title", "contact-card"] }
    ];

    /* qual agente cuida de cada id */
    function agenteDe(id) {
        if (TEXTO[id]) return "titulo";
        if (id.indexOf("proj-") === 0 || id === "hero-card" || id.indexOf("frame-") === 0 || id === "num-10") return "foto";
        if (id.indexOf("award-") === 0 || id.indexOf("tl-") === 0 || id === "journey-chips") return "lista";
        if (id === "hero-badges" || id === "hero-stats" || id === "contact-card") return "extra";
        return "texto";
    }

    /* cada agente faz UM item e devolve */
    function tarefa(seta, id) {
        var el = document.getElementById(id);
        if (!el) return Promise.resolve();
        var tipo = agenteDe(id);

        if (tipo === "titulo") {
            return digitar(seta[0], el, TEXTO[id] || "");
        }
        if (tipo === "foto") {
            var s = seta[2];
            /* se for o quadrado do video: clica e da play */
            if (id === "hero-card") {
                var v = document.getElementById("demo-video");
                return animateMove(s, el.getBoundingClientRect().left + 60,
                        el.getBoundingClientRect().top + 60, -25, 420)
                    .then(function() {
                        s.el.classList.add("clicking");
                        el.classList.add("active", "highlight");
                        if (v) { try { v.play(); } catch (e) {} }
                        return sleep(220);
                    })
                    .then(function() {
                        s.el.classList.remove("clicking");
                        setTimeout(function() { el.classList.remove("highlight"); }, 500);
                        return sleep(120);
                    });
            }
            var r = el.getBoundingClientRect();
            var tentativas = (el.dataset.tent || 0);
            if ((r.top < 100 || r.bottom > window.innerHeight - 50) && tentativas < 4) {
                el.dataset.tent = tentativas + 1;
                el.scrollIntoView({ behavior: "smooth", block: "center" });
                return sleep(420).then(function() { return tarefa(seta, id); });
            }
            if (tentativas >= 4) { el.classList.add("active"); return Promise.resolve(); }
            r = el.getBoundingClientRect();
            return animateMove(s, r.left + 16, r.top + 12, -35, 330)
                .then(function() {
                    el.classList.add("active", "highlight");
                    s.el.classList.add("clicking");
                    return animateMove(s, r.left + r.width - 16, r.top + Math.min(r.height - 8, 150), 30, 620);
                })
                .then(function() {
                    s.el.classList.remove("clicking");
                    setTimeout(function() { el.classList.remove("highlight"); }, 450);
                    return sleep(120);
                });
        }
        if (tipo === "lista") return varrer(seta[2], id);
        if (tipo === "extra") return varrer(seta[1], id);
        return varrer(seta[1], id);
    }

    /* ---- MONTA A PAGINA: as 3 setas entram e constroem a secao ---- */
    function montarPagina(pagina, seta, g) {
        var filas = [
            [],
            [],
            []
        ];

        /* afinidade: 0 = titulos, 1 = fotos/cards, 2 = textos/listas */
        pagina.ids.forEach(function(id) {
            var t = agenteDe(id);
            if (t === "titulo") filas[0].push(id);
            else if (t === "foto") filas[1].push(id);
            else filas[2].push(id);
        });

        /* as 3 setas entram do canto, uma de cada vez, como quem chega na pagina */
        var entrada = seta.map(function(s, i) {
            return sleep(i * 110);
        });

        function rodarFila(ids, s) {
            var i = 0;
            return (function passo() {
                if (i >= ids.length || g !== geracao) return Promise.resolve();
                var id = ids[i++];
                return tarefa([s, s, s], id)
                    .then(function() { return sleep(70); })
                    .then(passo);
            })();
        }

        return Promise.all(entrada).then(function() {
            return Promise.all([
                rodarFila(filas[0], seta[0]),
                rodarFila(filas[1], seta[1]),
                rodarFila(filas[2], seta[2])
            ]);
        });
    }

    /* ---- AUTOMATICO: monta a pagina, espera ROLAR, monta a proxima ---- */
    function startFullSweep() {
        if (rodando) return;
        rodando = true;
        var g = ++geracao;

        blocos.forEach(function(b) { b.classList.remove("active", "highlight"); });
        Object.keys(TEXTO).forEach(function(id) {
            var el = document.getElementById(id);
            if (el) el.textContent = "";
        });

        /* as 3 nascem fora da tela */
        setas.forEach(function(s, i) {
            pos(s, window.innerWidth - 60 - i * 30, window.innerHeight + 70 + i * 30, -35);
        });

        var s0 = setas[0],
            rb = btnUnlock.getBoundingClientRect();

        /* sobe, clica no botao e libera a construcao */
        animateMove(s0, rb.left + rb.width / 2, rb.top + rb.height / 2, -20, 600)
            .then(function() {
                btnUnlock.classList.add("active-click");
                s0.el.classList.add("clicking");
                pos(s0, rb.left + rb.width / 2, rb.top + rb.height / 2, -20, .85);
                return sleep(110);
            })
            .then(function() {
                pos(s0, rb.left + rb.width / 2, rb.top + rb.height / 2, -20, 1);
                s0.el.classList.remove("clicking");
                btnUnlock.classList.remove("active-click");
                btnUnlock.textContent = "Construção ativa";
                return sleep(110);
            })
            .then(function() {
                return montarProxima(0, g);
            });
    }

    /* monta a secao N; quando termina, ESPERA o usuario rolar e monta a N+1 */
    function montarProxima(n, g) {
        if (g !== geracao) return Promise.resolve();
        if (n >= PAGINAS.length) { finalizar(); return Promise.resolve(); }

        var pg = PAGINAS[n];

        /* rola ate a secao e da um tempo pra assentar */
        irAte(pg.ids[0]);

        return sleep(420)
            .then(function() { return montarPagina(pg, setas, g); })
            .then(function() {
                /* secao pronta: guarda qual ja foi montada e libera a espera */
                if (g !== geracao) return;
                montadas.push(pg.nome);
                marcarProgresso();
                return esperarRolagem(n, g);
            });
    }

    /* fica esperando o usuario rolar para a proxima secao */
    function esperarRolagem(n, g) {
        return new Promise(function(resolve) {
            var alvo = PAGINAS[n + 1];
            if (!alvo) { setTimeout(function() { resolve(montarProxima(n + 1, g)); }, 900); return; }

            var inicio = window.scrollY;
            var checando = setInterval(function() {
                if (g !== geracao) { clearInterval(checando); resolve(); return; }
                /* rolou o bastante? entao monta a proxima */
                var el = document.getElementById(alvo.ids[0]);
                if (!el) {
                    clearInterval(checando);
                    resolve(montarProxima(n + 1, g));
                    return;
                }
                var r = el.getBoundingClientRect();
                if (r.top < window.innerHeight * 0.72) {
                    clearInterval(checando);
                    setTimeout(function() { resolve(montarProxima(n + 1, g)); }, 300);
                }
            }, 160);
        });
    }

    /* barra de progresso das secoes */
    function marcarProgresso() {
        var bar = document.getElementById("progress");
        if (!bar) return;
        bar.querySelectorAll("span").forEach(function(s) {
            s.classList.toggle("done", montadas.indexOf(s.dataset.pg) > -1);
        });
    }

    /* no fim da montagem, as 3 setas voltam para o canto e passam a orbitar */
    function irParaODock() {
        var c = centroDock();
        setas.forEach(function(s, k) {
            var a = k * 2.1;
            animateMove(s, c.x + Math.cos(a) * 72, c.y + Math.sin(a) * 72, a * 57.3 + 90, 700);
        });
    }

    function finalizar() {
        rodando = false;
        setas.forEach(function(s) { s.ocupada = false; });
        irParaODock();
        setTimeout(orbitar, 800);
    }

    btnUnlock.addEventListener("click", startFullSweep);
    btnRestart.addEventListener("click", function() {
        rodando = false;
        pararOrbita();
        setTimeout(startFullSweep, 120);
    });

    window.addEventListener("load", function() {
        /* as 5 decorativas ja comecam girando no canto */
        orbitar();
        setTimeout(startFullSweep, 2200);
    });

    /* so o clique/toco no fundo libera o resto; rolar NAO congela mais nada */
    ["touchstart", "mousedown"].forEach(function(ev) {
        window.addEventListener(ev, function(e) {
            if (e.target && e.target.closest && e.target.closest(".hud-btn")) return;
            if (!rodando) revelarTudo();
        }, { passive: true });
    });
})();