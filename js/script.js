(function () {
  var body = document.body;
  var dados = {
    nome: body.dataset.nome || "",
    crp: body.dataset.crp || "",
    whatsapp: (body.dataset.whatsapp || "").replace(/\D/g, ""),
    email: body.dataset.email || "",
    instagram: body.dataset.instagram || "",
    instagramLabel: body.dataset.instagramLabel || "",
    endereco: body.dataset.endereco || "",
    horarios: body.dataset.horarios || ""
  };

  var mensagemWhatsapp = "Olá, gostaria de saber mais sobre o acompanhamento psicológico.";

  document.querySelectorAll("[data-bind]").forEach(function (elemento) {
    var chave = elemento.dataset.bind;
    var valor = dados[chave];
    if (!valor) return;

    if (chave === "email") {
      elemento.textContent = valor;
      elemento.setAttribute("href", "mailto:" + valor);
      return;
    }

    if (chave === "instagram") {
      elemento.textContent = dados.instagramLabel || valor;
      elemento.setAttribute("href", valor);
      return;
    }

    elemento.textContent = valor;
  });

  if (dados.whatsapp) {
    var linkWhatsapp = "https://wa.me/" + dados.whatsapp + "?text=" + encodeURIComponent(mensagemWhatsapp);
    document.querySelectorAll("[data-whatsapp]").forEach(function (link) {
      link.setAttribute("href", linkWhatsapp);
    });
  }

  var ano = document.getElementById("ano");
  if (ano) ano.textContent = String(new Date().getFullYear());

  var header = document.querySelector(".header");
  var toggle = document.querySelector(".nav-toggle");
  var painel = document.getElementById("menu");
  var links = painel ? painel.querySelectorAll("a") : [];

  function fecharMenu() {
    if (!toggle || !painel) return;
    toggle.setAttribute("aria-expanded", "false");
    painel.classList.remove("is-open");
    body.classList.remove("nav-open");
  }

  if (toggle && painel) {
    toggle.addEventListener("click", function () {
      var aberto = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", aberto ? "false" : "true");
      painel.classList.toggle("is-open", !aberto);
      body.classList.toggle("nav-open", !aberto);
    });
  }

  links.forEach(function (link) {
    link.addEventListener("click", fecharMenu);
  });

  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") fecharMenu();
  });

  function atualizarHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  atualizarHeader();
  window.addEventListener("scroll", atualizarHeader, { passive: true });

  var revelar = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observadorRevelar = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("is-visible");
        observadorRevelar.unobserve(entrada.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    revelar.forEach(function (elemento) {
      observadorRevelar.observe(elemento);
    });
  } else {
    revelar.forEach(function (elemento) {
      elemento.classList.add("is-visible");
    });
  }

  var secoes = document.querySelectorAll("main section[id]");
  var linksNav = document.querySelectorAll(".nav-list a");

  if ("IntersectionObserver" in window) {
    var observadorNav = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        linksNav.forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + entrada.target.id);
        });
      });
    }, { rootMargin: "-40% 0px -50% 0px", threshold: 0.01 });

    secoes.forEach(function (secao) {
      observadorNav.observe(secao);
    });
  }

  document.querySelectorAll("[data-accordion] button").forEach(function (botao) {
    botao.addEventListener("click", function () {
      var painelFaq = document.getElementById(botao.getAttribute("aria-controls"));
      var aberto = botao.getAttribute("aria-expanded") === "true";

      document.querySelectorAll("[data-accordion] button").forEach(function (outro) {
        var outroPainel = document.getElementById(outro.getAttribute("aria-controls"));
        outro.setAttribute("aria-expanded", "false");
        if (outroPainel) outroPainel.hidden = true;
      });

      if (!aberto && painelFaq) {
        botao.setAttribute("aria-expanded", "true");
        painelFaq.hidden = false;
      }
    });
  });

  var formulario = document.getElementById("formulario");
  if (!formulario) return;

  var campos = {
    nome: document.getElementById("nome"),
    email: document.getElementById("email"),
    telefone: document.getElementById("telefone"),
    assunto: document.getElementById("assunto"),
    mensagem: document.getElementById("mensagem"),
    privacidade: document.getElementById("privacidade"),
    empresa: document.getElementById("empresa")
  };
  var status = document.getElementById("form-status");

  function mostrarErro(id, texto) {
    var aviso = document.getElementById(id);
    var campo = formulario.querySelector("[aria-describedby='" + id + "'], #" + id.replace("erro-", ""));
    if (aviso) {
      aviso.hidden = !texto;
      aviso.textContent = texto || "";
    }
    if (campo && campo.id !== id) {
      campo.setAttribute("aria-invalid", texto ? "true" : "false");
      if (texto) campo.setAttribute("aria-describedby", id);
    }
  }

  function validar() {
    var valido = true;
    var telefone = campos.telefone.value.replace(/\D/g, "");
    var emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campos.email.value.trim());

    var regras = [
      ["erro-nome", campos.nome.value.trim().length < 3, "Informe o nome do responsável."],
      ["erro-email", !emailValido, "Informe um e-mail válido."],
      ["erro-telefone", telefone.length < 10, "Informe um telefone com DDD."],
      ["erro-assunto", !campos.assunto.value, "Selecione um assunto."],
      ["erro-mensagem", campos.mensagem.value.trim().length < 10, "Escreva uma mensagem um pouco mais completa."],
      ["erro-privacidade", !campos.privacidade.checked, "Confirme o aviso de privacidade para enviar."]
    ];

    regras.forEach(function (regra) {
      mostrarErro(regra[0], regra[1] ? regra[2] : "");
      if (regra[1]) valido = false;
    });

    return valido;
  }

  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    status.textContent = "";
    status.classList.remove("is-success");

    if (campos.empresa.value) return;
    if (!validar()) {
      status.textContent = "Revise os campos destacados antes de enviar.";
      return;
    }

    var corpo = [
      "Nome do responsável: " + campos.nome.value.trim(),
      "E-mail: " + campos.email.value.trim(),
      "Telefone: " + campos.telefone.value.trim(),
      "Assunto: " + campos.assunto.value,
      "",
      campos.mensagem.value.trim(),
      "",
      "Mensagem enviada pelo site institucional. Sem dados clínicos."
    ].join("\n");

    var destino = "mailto:" + dados.email +
      "?subject=" + encodeURIComponent("Contato pelo site — " + campos.assunto.value) +
      "&body=" + encodeURIComponent(corpo);

    status.textContent = "Sua mensagem foi preparada no aplicativo de e-mail. Se ele não abrir, escreva para " + dados.email + ".";
    status.classList.add("is-success");
    window.location.href = destino;
  });
})();
