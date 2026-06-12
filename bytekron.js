/* Bytekron — interações */
(function () {
  "use strict";

  // nav blur ao rolar
  var nav = document.getElementById("nav");
  function onScroll() {
    if (window.scrollY > 24) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // reveal ao entrar na viewport
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

  function observeReveals() {
    document.querySelectorAll(".reveal:not(.in)").forEach(function (el, i) {
      // pequeno stagger por irmão
      var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sibs, 6) * 60 + "ms";
      io.observe(el);
    });
  }
  observeReveals();

  // hero está acima da dobra: revela imediatamente (sem esperar intersecção)
  requestAnimationFrame(function () {
    document.querySelectorAll("#hero .reveal").forEach(function (el) { el.classList.add("in"); });
  });

  // detecção de timeline suspenso (capturas/headless): se o hero não revelou,
  // faz snap instantâneo de tudo. Em navegadores normais isto nunca dispara.
  setTimeout(function () {
    var h = document.querySelector("#hero .reveal");
    if (h && parseFloat(getComputedStyle(h).opacity) < 0.5) {
      document.documentElement.classList.add("reveal-off");
    }
  }, 1200);

  // parallax sutil do logo no hero (apenas em telas grandes)
  var logo = document.querySelector(".hero-logo-main");
  var hero = document.getElementById("hero");
  if (logo && hero && window.matchMedia("(min-width: 880px)").matches) {
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      var dx = (e.clientX - r.left - r.width / 2) / r.width;
      var dy = (e.clientY - r.top - r.height / 2) / r.height;
      logo.style.transform = "translate(" + dx * 18 + "px," + dy * 18 + "px) rotate(" + dx * 3 + "deg)";
    });
    hero.addEventListener("mouseleave", function () {
      logo.style.transform = "";
    });
  }

  // ===== Formulário de contato → e-mail (Web3Forms) =====
  // ▶ PARA ATIVAR O ENVIO PRO GMAIL (1 minuto, só você pode fazer):
  //   1. Acesse https://web3forms.com
  //   2. Digite o e-mail  bytechron@gmail.com  e clique em "Create Access Key"
  //   3. Você vai receber a chave (um código) no próprio Gmail
  //   4. Cole a chave abaixo, no lugar de SUA-ACCESS-KEY-AQUI
  // Pronto — todo formulário enviado cai no bytechron@gmail.com.
  var WEB3FORMS_KEY = "df3dad55-2c32-43ce-a5a2-a46040b996af";

  var form = document.getElementById("form");
  if (form) {
    var keyPronta = WEB3FORMS_KEY && WEB3FORMS_KEY.indexOf("SUA-ACCESS") !== 0;

    function mostrarSucesso(nome) {
      form.classList.add("sent");
      form.innerHTML =
        '<div class="mark" style="font-family:var(--serif);font-style:italic;font-size:60px;line-height:0.4;height:30px;" class="grad-text">✓</div>' +
        '<h3 style="font-size:26px;font-weight:600;letter-spacing:-0.02em;">Mensagem enviada' + (nome ? ", " + nome.split(" ")[0] : "") + "!</h3>" +
        '<p style="color:var(--muted);max-width:300px;">Recebemos seu contato. Retornamos em até 1 dia útil com os próximos passos.</p>';
    }
    function restaurarBotao(btn, msg) {
      if (btn) { btn.disabled = false; btn.innerHTML = btn.getAttribute("data-label") || 'Enviar mensagem <span class="arr">→</span>'; }
      if (msg) {
        var note = form.querySelector(".form-err");
        if (!note) { note = document.createElement("p"); note.className = "form-note form-err"; note.style.color = "#e06a8e"; form.appendChild(note); }
        note.textContent = msg;
      }
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nome = (form.querySelector("#nome") || {}).value || "";
      var email = (form.querySelector("#email") || {}).value || "";
      if (!nome.trim() || !email.trim()) {
        var alvo = !nome.trim() ? form.querySelector("#nome") : form.querySelector("#email");
        if (alvo) alvo.focus();
        return;
      }

      var btn = form.querySelector('button[type="submit"]');
      if (btn && !btn.getAttribute("data-label")) btn.setAttribute("data-label", btn.innerHTML);

      // Sem chave ainda: mostra a confirmação (modo demonstração) sem enviar.
      if (!keyPronta) {
        console.warn("[Techron] Formulário em modo demonstração — cole sua Web3Forms access key em bytekron.js para enviar de verdade pro Gmail.");
        mostrarSucesso(nome);
        return;
      }

      if (btn) { btn.disabled = true; btn.innerHTML = "Enviando…"; }

      var payload = {
        access_key: WEB3FORMS_KEY,
        subject: "Novo contato pelo site — " + (nome || "sem nome"),
        from_name: "Site Techron",
        replyto: email,
        Nome: nome,
        Empresa: (form.querySelector("#empresa") || {}).value || "—",
        "E-mail": email,
        "Tipo de projeto": (form.querySelector("#tipo") || {}).value || "—",
        Mensagem: (form.querySelector("#msg") || {}).value || "—"
      };

      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res && res.success) mostrarSucesso(nome);
          else restaurarBotao(btn, "Não foi possível enviar agora. Tente de novo ou escreva direto para bytechron@gmail.com.");
        })
        .catch(function () {
          restaurarBotao(btn, "Falha de conexão. Tente de novo ou escreva para bytechron@gmail.com.");
        });
    });
  }

  // expõe re-observe p/ quando tweaks trocam o hero
  window.__bytekronReveal = observeReveals;
})();
