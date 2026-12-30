// ===== BACKEND CONNECTION (Vercel forwards /api to Render) =====
const vioraHistory = [];
async function vioraAsk(question, mode, instructions) {
  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, mode, instructions: instructions || "", history: vioraHistory.slice(-10), search: mode === "research" })
    });
    const data = await r.json();
    if (!r.ok || !data.answer) return data.error || "Viora could not answer. Please try again.";
    vioraHistory.push({ role: "user", content: question }, { role: "assistant", content: data.answer });
    return data.answer;
  } catch (_) {
    return "I couldn't reach the server. It may be waking up, so please try again in a minute.";
  }
}

/* =====================================================================
   VIORA | StarBullet Tech — Clean Modular Application Script
   Author: Bismark Dogbey · StarBullet Tech
   Includes: 6-Angle 3D Turntable, Live Chat Mode, Trigger Words,
             Clap-to-Wake, 24 Fonts, 8 Style Accents, TTS, Pin & Export.
   ===================================================================== */

(function () {
      const chat = document.getElementById("chat");
      const chatInner = document.getElementById("chat-inner");
      const form = document.getElementById("form");
      const input = document.getElementById("input");
      const statusDot = document.getElementById("status-dot");
      const statusText = document.getElementById("status-text");
      const soundToggle = document.getElementById("sound-toggle");
      const soundIcon = document.getElementById("sound-icon");
      const soundLabel = document.getElementById("sound-label");
      const themeToggle = document.getElementById("theme-toggle");
      const themeIcon = document.getElementById("theme-icon");
      const clearBtn = document.getElementById("clear-btn");
      const menuBtn = document.getElementById("menu-btn");
      const sidebar = document.getElementById("sidebar");
      const scrim = document.getElementById("scrim");
      const historyPanel = document.getElementById("history-panel");
      const toastEl = document.getElementById("toast");

      let replyTimer = null;
      let toastTimer = null;
      let soundEnabled = true;
      let sessionCount = 0;
      let recentChats = [];
      let messageCount = 0;
      let lastInputSource = "Text";

      const sampleNotes = [
        { id: "n1", text: "Style Viora with her purple & rose-lavender look", tag: "Design", done: true },
        { id: "n2", text: "Connect app.js to stream live voice & chat replies", tag: "Build", done: false },
        { id: "n3", text: "Test mic recording button on desktop & phone", tag: "Voice", done: false }
      ];

      function showToast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
      }

      function setStatus(state, label) {
        statusDot.className = "status-dot" + (state ? " " + state : "");
        statusText.textContent = label;
      }

      /* Gentle synthesized UI chime via Web Audio */
      function playChime(type) {
        if (!soundEnabled) return;
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          const ctx = new AC();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          const now = ctx.currentTime;
          if (type === "send") {
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.exponentialRampToValueAtTime(780, now + 0.09);
          } else {
            osc.frequency.setValueAtTime(660, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
          }
          gain.gain.setValueAtTime(0.05, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.18);
          setTimeout(() => ctx.close().catch(() => {}), 260);
        } catch (e) {}
      }

      soundToggle.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        soundToggle.classList.toggle("on", soundEnabled);
        soundToggle.setAttribute("aria-pressed", String(soundEnabled));
        soundLabel.textContent = soundEnabled ? "Sound On" : "Muted";
        soundIcon.innerHTML = soundEnabled
          ? '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>'
          : '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>';
        if (soundEnabled) playChime("reply");
        showToast(soundEnabled ? "Sound chimes enabled" : "Sound muted");
      });

      /* Live Accent Switcher */
      function setAccent(name) {
        if (name === "orchid") {
          document.documentElement.removeAttribute("data-accent");
        } else {
          document.documentElement.setAttribute("data-accent", name);
        }
        document.querySelectorAll(".swatch-btn").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-accent") === name);
        });
        try { localStorage.setItem("viora-accent", name); } catch (e) {}
      }

      document.querySelectorAll(".swatch-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const acc = btn.getAttribute("data-accent");
          setAccent(acc);
          playChime("reply");
          showToast("Switched style to " + btn.getAttribute("title"));
        });
      });

      try {
        const savedAcc = localStorage.getItem("viora-accent");
        if (savedAcc === "violet" || savedAcc === "rose" || savedAcc === "orchid") setAccent(savedAcc);
      } catch (e) {}

      /* Highlight active side-nav link */
      document.querySelectorAll(".side-link").forEach((link) => {
        link.addEventListener("click", () => {
          document.querySelectorAll(".side-link").forEach((l) => l.classList.remove("active"));
          link.classList.add("active");
        });
      });

      /* Theme */
      function applyTheme(theme) {
        document.documentElement.setAttribute("data-theme", theme);
        themeIcon.innerHTML = theme === "light"
          ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
          : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
        try { localStorage.setItem("viora-theme", theme); } catch (e) {}
      }

      let savedTheme = "dark";
      try {
        const stored = localStorage.getItem("viora-theme");
        if (stored === "light" || stored === "dark") savedTheme = stored;
      } catch (e) {}
      applyTheme(savedTheme);

      themeToggle.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme");
        applyTheme(cur === "dark" ? "light" : "dark");
      });

      function closeSidebar() {
        sidebar.classList.remove("open");
        scrim.classList.remove("open");
      }

      menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
        scrim.classList.toggle("open");
      });

      const sidebarCloseBtn = document.getElementById("sidebar-close-btn");
      if (sidebarCloseBtn) sidebarCloseBtn.addEventListener("click", closeSidebar);
      scrim.addEventListener("click", closeSidebar);
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeSidebar();
      });

      const histTabChats = document.getElementById("tab-chats");
      const histTabSearches = document.getElementById("tab-searches");
      const histClearBtn = document.getElementById("hist-clear-btn");
      let activeHistTab = "chats";
      let searchHistory = [];
      let chatHistory = [];

      try {
        const sH = JSON.parse(localStorage.getItem("viora-search-history") || "[]");
        const cH = JSON.parse(localStorage.getItem("viora-chat-history") || "[]");
        if (Array.isArray(sH)) searchHistory = sH;
        if (Array.isArray(cH)) chatHistory = cH;
      } catch (e) {}

      function persistHistory() {
        try {
          localStorage.setItem("viora-search-history", JSON.stringify(searchHistory.slice(-25)));
          localStorage.setItem("viora-chat-history", JSON.stringify(chatHistory.slice(-15)));
        } catch (e) {}
      }

      function recordSearch(query, source) {
        const entry = {
          text: query,
          time: formatTime(),
          source: source || "Text"
        };
        searchHistory.push(entry);
        if (searchHistory.length > 25) searchHistory = searchHistory.slice(-25);
        persistHistory();
        renderHistory();
      }

      function recordChatSnapshot(title, count) {
        if (!title) return;
        const now = formatTime();
        const existing = chatHistory.find((c) => c.title === title);
        if (existing) {
          existing.time = now;
          existing.count = count;
        } else {
          chatHistory.push({ id: "c" + Date.now(), title: title, time: now, count: count });
          if (chatHistory.length > 15) chatHistory = chatHistory.slice(-15);
        }
        persistHistory();
        renderHistory();
      }

      function renderHistory() {
        if (activeHistTab === "chats") {
          if (!chatHistory.length) {
            historyPanel.innerHTML = '<div class="history-empty">Your saved chats will appear here automatically.</div>';
            return;
          }
          historyPanel.innerHTML = chatHistory.slice().reverse().map((item) => `
            <button type="button" class="history-item" data-cmd="${escapeHtml(item.title)}">
              <span class="history-item-title">✦ ${escapeHtml(item.title)}</span>
              <span class="history-item-meta"><span>${item.count} msg${item.count === 1 ? "" : "s"}</span><span>${escapeHtml(item.time)}</span></span>
            </button>
          `).join("");
        } else {
          if (!searchHistory.length) {
            historyPanel.innerHTML = '<div class="history-empty">Your text &amp; voice searches will be recorded here.</div>';
            return;
          }
          historyPanel.innerHTML = searchHistory.slice().reverse().map((item) => `
            <button type="button" class="history-item" data-cmd="${escapeHtml(item.text)}">
              <span class="history-item-title">⌕ ${escapeHtml(item.text)}</span>
              <span class="history-item-meta"><span>${escapeHtml(item.source)}</span><span>${escapeHtml(item.time)}</span></span>
            </button>
          `).join("");
        }
      }

      histTabChats.addEventListener("click", () => {
        activeHistTab = "chats";
        histTabChats.classList.add("active");
        histTabChats.setAttribute("aria-selected", "true");
        histTabSearches.classList.remove("active");
        histTabSearches.setAttribute("aria-selected", "false");
        renderHistory();
      });

      histTabSearches.addEventListener("click", () => {
        activeHistTab = "searches";
        histTabSearches.classList.add("active");
        histTabSearches.setAttribute("aria-selected", "true");
        histTabChats.classList.remove("active");
        histTabChats.setAttribute("aria-selected", "false");
        renderHistory();
      });

      histClearBtn.addEventListener("click", () => {
        chatHistory = [];
        searchHistory = [];
        recentChats = [];
        persistHistory();
        renderHistory();
        showToast("History cleared");
      });

      renderHistory();

      const langBtn = document.getElementById("lang-btn");
      const langMenu = document.getElementById("lang-menu");
      const langDropdown = document.getElementById("lang-dropdown");
      const i18n = {
        en: {
          name: "English", bcp: "en-US",
          kicker: "✦ MEET VIORA · STARBULLET TECH",
          hero: "Hey there, I'm Viora.",
          sub: "Your personal AI assistant—sweet, sharp, and always ready. Check your system status, read your notes, inspect your screen, or record a voice note below.",
          placeholder: "Ask Viora anything…",
          send: "Send",
          ready: "System ready",
          soundOn: "Sound On", muted: "Muted",
          c1: "System status", c1d: "See live health, screen size, sound, and theme mode.",
          c2: "My notes", c2d: "Read and check off your lovely saved notes and reminders.",
          c3: "Read screen", c3d: "Let me walk you through what's visible on your screen.",
          newChat: "New Chat", about: "About AI", ideas: "AI Ideas", tips: "Tips", record: "Record"
        },
        fr: {
          name: "Français", bcp: "fr-FR",
          kicker: "✦ RENCONTREZ VIORA · STARBULLET TECH",
          hero: "Coucou, je suis Viora.",
          sub: "Votre assistante IA personnelle—douce, brillante et toujours prête. Vérifiez le système, lisez vos notes ou enregistrez une note vocale.",
          placeholder: "Demandez n'importe quoi à Viora…",
          send: "Envoyer",
          ready: "Système prêt · Démo",
          soundOn: "Son actif", muted: "Muet",
          c1: "État système", c1d: "Voyez la santé, l'écran, le son et le thème.",
          c2: "Mes notes", c2d: "Lisez et cochez vos notes et rappels.",
          c3: "Lire l'écran", c3d: "Je vous explique ce qui s'affiche à l'écran.",
          newChat: "Nouveau", about: "À propos IA", ideas: "Idées IA", tips: "Astuces", record: "Enregistrer"
        },
        es: {
          name: "Español", bcp: "es-ES",
          kicker: "✦ CONOCE A VIORA · STARBULLET TECH",
          hero: "¡Hola! Soy Viora.",
          sub: "Tu asistente de IA personal—amable, rápida y siempre lista. Revisa tu sistema, lee tus notas o graba una nota de voz.",
          placeholder: "Pregúntale a Viora…",
          send: "Enviar",
          ready: "Sistema listo · Demo",
          soundOn: "Sonido On", muted: "Silencio",
          c1: "Estado", c1d: "Mira salud, pantalla, sonido y tema.",
          c2: "Mis notas", c2d: "Lee y marca tus notas y recordatorios.",
          c3: "Leer pantalla", c3d: "Te explico lo que se ve en tu pantalla.",
          newChat: "Nuevo chat", about: "Sobre IA", ideas: "Ideas IA", tips: "Consejos", record: "Grabar"
        },
        de: {
          name: "Deutsch", bcp: "de-DE",
          kicker: "✦ TRIFF VIORA · STARBULLET TECH",
          hero: "Hallo, ich bin Viora.",
          sub: "Deine persönliche KI-Assistentin—smart, charmant und immer bereit. Prüfe den Status, lies Notizen oder nimm eine Sprachnotiz auf.",
          placeholder: "Frag Viora etwas…",
          send: "Senden",
          ready: "System bereit · Demo",
          soundOn: "Ton an", muted: "Stumm",
          c1: "Systemstatus", c1d: "Sieh Status, Bildschirmgröße, Ton und Design.",
          c2: "Meine Notizen", c2d: "Lies und hake deine Notizen und Erinnerungen ab.",
          c3: "Bildschirm", c3d: "Ich erkläre dir, was auf deinem Bildschirm ist.",
          newChat: "Neuer Chat", about: "Über KI", ideas: "KI-Ideen", tips: "Tipps", record: "Aufnehmen"
        },
        pt: {
          name: "Português", bcp: "pt-BR",
          kicker: "✦ CONHEÇA VIORA · STARBULLET TECH",
          hero: "Oi, eu sou a Viora.",
          sub: "Sua assistente de IA pessoal—elegante, inteligente e sempre pronta. Veja o status, leia suas notas ou grave um áudio abaixo.",
          placeholder: "Pergunte qualquer coisa à Viora…",
          send: "Enviar",
          ready: "Sistema pronto · Demo",
          soundOn: "Som ligado", muted: "Mudo",
          c1: "Status", c1d: "Veja saúde, tela, som e tema em tempo real.",
          c2: "Minhas notas", c2d: "Leia e marque suas notas e lembretes.",
          c3: "Ler tela", c3d: "Eu explico o que está aparecendo na sua tela.",
          newChat: "Novo chat", about: "Sobre IA", ideas: "Ideias IA", tips: "Dicas", record: "Gravar"
        },
        tw: {
          name: "Twi (Ghana)", bcp: "en-GH",
          kicker: "✦ HYIA VIORA · STARBULLET TECH",
          hero: "Akwaaba, me ne Viora.",
          sub: "Wo ankasa AI boafoɔ—fɛfɛ, nimdeɛ ne ahoboa bere biara. Hwɛ wo system, kenkan wo notes, anaa record wo nne.",
          placeholder: "Bisa Viora biribiara…",
          send: "Soma",
          ready: "System ayɛ krado",
          soundOn: "Nne Wɔ Hɔ", muted: "Dinn",
          c1: "System status", c1d: "Hwɛ wo screen, nne ne theme.",
          c2: "Me notes", c2d: "Kenkan wo notes ne nkaeɛ.",
          c3: "Kenkan screen", c3d: "Mɛkyerɛ wo deɛ ɛwɔ wo screen so.",
          newChat: "Nkɔmmɔ Foforɔ", about: "AI Ho Nsɛm", ideas: "AI Adwene", tips: "Akwankyerɛ", record: "Record"
        },
        ga: {
          name: "Ga (Ghana)", bcp: "en-GH",
          kicker: "✦ HELLO VIORA · STARBULLET TECH",
          hero: "Ojekoo, mi ji Viora.",
          sub: "O AI kɛyɛlɔ ni sɔmɔɔ bo fɛɛ be. Kwɛmɔ o system status, kanemɔ o notes, loo record o gbee.",
          placeholder: "Bi Viora nɔ fɛɛ nɔ…",
          send: "Tsu",
          ready: "System lɛ efee klalo",
          soundOn: "Gbee Yɛ", muted: "Gbee Bɛ",
          c1: "System status", c1d: "Kwɛmɔ o screen, gbee kɛ theme.",
          c2: "Mi notes", c2d: "Kanemɔ o notes kɛ kaimɔi.",
          c3: "Kane screen", c3d: "Maha ole nɔ ni yɔɔ o screen nɔ.",
          newChat: "Sanegbaa Hee", about: "AI Sane", ideas: "AI Susumɔi", tips: "Gbɛtsɔɔmɔ", record: "Record"
        },
        ee: {
          name: "Ewe (Ghana)", bcp: "en-GH",
          kicker: "✦ VIORA · STARBULLET TECH",
          hero: "Woezɔ, nye koe nye Viora.",
          sub: "Wò ŋutɔ wò AI kpeɖeŋutɔ—dzɔdzɔe kple ɖoɖo. Kpɔ wò system status, xlẽ wò notes, alo record wò gbe.",
          placeholder: "Bia Viora nusianu…",
          send: "Ɖo ɖa",
          ready: "System la le klalo",
          soundOn: "Gbe Le", muted: "Gbe Mele o",
          c1: "System status", c1d: "Kpɔ wò screen, gbe kple theme.",
          c2: "Nye notes", c2d: "Xlẽ wò notes kple ŋkuɖodzinyawo.",
          c3: "Xlẽ screen", c3d: "Maɖe nu si le wò screen dzi me.",
          newChat: "Dzrowo Yeye", about: "AI Ŋutinya", ideas: "AI Susuwo", tips: "Mɔfiamewo", record: "Record"
        },
        ha: {
          name: "Hausa (Nigeria)", bcp: "ha-NG",
          kicker: "✦ SADU DA VIORA · STARBULLET TECH",
          hero: "Sannu, ni ce Viora.",
          sub: "Mataimakiyarki ta AI—mai kyau, mai basira, kuma a shirye koyaushe. Duba system, karanta notes, ko yi record na murya.",
          placeholder: "Tambayi Viora komai…",
          send: "Aika",
          ready: "System a shirye",
          soundOn: "Sauti Yana Nan", muted: "Shiru",
          c1: "Matsayin system", c1d: "Duba lafiya, allo, sauti da theme.",
          c2: "Notes dina", c2d: "Karanta kuma duba bayanan ka.",
          c3: "Karanta allo", c3d: "Zan bayyana abin da ke kan allonka.",
          newChat: "Sabon Hira", about: "Game da AI", ideas: "Ra'ayoyin AI", tips: "Shawarwari", record: "Yi Record"
        },
        yo: {
          name: "Yoruba (Nigeria)", bcp: "yo-NG",
          kicker: "✦ PÀDÉ VIORA · STARBULLET TECH",
          hero: "Ẹ káàbọ̀, èmi ni Viora.",
          sub: "Olùrànlọ́wọ́ AI rẹ—rẹwà, gbọ́n, ó sì ṣetán ní gbogbo ìgbà. Ṣàyẹ̀wò system, ka notes rẹ, tàbí gba ohùn sílẹ̀.",
          placeholder: "Bi Viora ohunkóhun…",
          send: "Fi ránṣẹ́",
          ready: "System ti ṣetán",
          soundOn: "Ohùn Wà", muted: "Ìdákẹ́jẹ́",
          c1: "Ipò system", c1d: "Wo ìlera, ìbojú, ohùn àti àwọ̀.",
          c2: "Àwọn notes mi", c2d: "Ka àti ṣàmì sí àwọn notes rẹ.",
          c3: "Ka ìbojú", c3d: "N ó ṣàlàyé ohun tó wà lórí ìbojú rẹ.",
          newChat: "Ìjíròrò Tuntun", about: "Nípa AI", ideas: "Àwọn Èrò AI", tips: "Ìmọ̀ràn", record: "Gba Ohùn"
        },
        ig: {
          name: "Igbo (Nigeria)", bcp: "ig-NG",
          kicker: "✦ ZUTE VIORA · STARBULLET TECH",
          hero: "Nnọọ, abụ m Viora.",
          sub: "Onye inyeaka AI gị—mara mma, nwee amamihe, ma dịkwa njikere mgbe niile. Lelee system, gụọ notes gị, ma ọ bụ dekọọ olu.",
          placeholder: "Jụọ Viora ihe ọ bụla…",
          send: "Zipu",
          ready: "System dị njikere",
          soundOn: "Ụda Dị", muted: "Gbanyụọ",
          c1: "Ọnọdụ system", c1d: "Hụ ahụike, ihuenyo, ụda na theme.",
          c2: "Notes m", c2d: "Gụọ ma lelee notes na ncheta gị.",
          c3: "Gụọ ihuenyo", c3d: "A ga m akọwa ihe dị na ihuenyo gị.",
          newChat: "Nkata Ọhụrụ", about: "Banyere AI", ideas: "Echiche AI", tips: "Ndụmọdụ", record: "Dekọọ"
        },
        wo: {
          name: "Wolof (Senegal)", bcp: "fr-SN",
          kicker: "✦ VIORA · STARBULLET TECH",
          hero: "Nanga def, man may Viora.",
          sub: "Sa ndimbal AI—rafet te jàppale la saa su ne. Xoolal sa system, jàng sa notes, walla enregistrer sa baat.",
          placeholder: "Laajal Viora lépp…",
          send: "Yónnee",
          ready: "System pare na",
          soundOn: "Son am na", muted: "Noppalu",
          c1: "Melo system", c1d: "Xoolal wér, écran, son ak theme.",
          c2: "Samay notes", c2d: "Jàng te sàmm say notes.",
          c3: "Jàng écran", c3d: "Dinaa la faramfacce li nekk ci écran bi.",
          newChat: "Waxtaan bu bees", about: "Ci mbirum AI", ideas: "Xalaati AI", tips: "Xelal", record: "Enregistrer"
        },
        sw: {
          name: "Swahili (East Africa)", bcp: "sw-KE",
          kicker: "✦ KUTANA NA VIORA · STARBULLET TECH",
          hero: "Habari, mimi ni Viora.",
          sub: "Msaidizi wako wa AI—mrembo, mahiri, na tayari muda wote. Angalia system, soma madokezo yako, au rekodi sauti.",
          placeholder: "Muulize Viora chochote…",
          send: "Tuma",
          ready: "Mfumo uko tayari",
          soundOn: "Sauti Imewaka", muted: "Kimya",
          c1: "Hali ya mfumo", c1d: "Tazama afya, skrini, sauti na mandhari.",
          c2: "Madokezo yangu", c2d: "Soma na utie alama kwenye madokezo yako.",
          c3: "Soma skrini", c3d: "Nitakueleza kilichopo kwenye skrini yako.",
          newChat: "Mazungumzo Mapya", about: "Kuhusu AI", ideas: "Mawazo ya AI", tips: "Vidokezo", record: "Rekodi"
        },
        am: {
          name: "Amharic (Ethiopia)", bcp: "am-ET",
          kicker: "✦ VIORA · STARBULLET TECH",
          hero: "ሰላም፣ እኔ Viora ነኝ።",
          sub: "የእርስዎ የግል AI ረዳት—ብልህ እና ሁልጊዜ ዝግጁ። የሲስተም ሁኔታን ይመልከቱ፣ ማስታወሻዎችን ያንብቡ ወይም ድምፅ ይቅዱ።",
          placeholder: "Vioraን ማንኛውንም ይጠይቁ…",
          send: "ላክ",
          ready: "ሲስተሙ ዝግጁ ነው",
          soundOn: "ድምፅ በርቷል", muted: "ድምፅ ጠፍቷል",
          c1: "የሲስተም ሁኔታ", c1d: "ጤና፣ ስክሪን፣ ድምፅ እና ገጽታ ይመልከቱ።",
          c2: "ማስታወሻዎቼ", c2d: "ማስታወሻዎችዎን ያንብቡ እና ምልክት ያድርጉ።",
          c3: "ስክሪን አንብብ", c3d: "በስክሪንዎ ላይ ያለውን አብራራልዎታለሁ።",
          newChat: "አዲስ ውይይት", about: "ስለ AI", ideas: "የAI ሃሳቦች", tips: "ምክሮች", record: "ቅዳ"
        },
        zu: {
          name: "Zulu (South Africa)", bcp: "zu-ZA",
          kicker: "✦ VIORA · STARBULLET TECH",
          hero: "Sawubona, ngingu-Viora.",
          sub: "Umsizi wakho we-AI—omuhle, ohlakaniphile, futhi ohlale ekulungele. Hlola isimo, funda amanothi, noma qopha izwi.",
          placeholder: "Buza u-Viora noma yini…",
          send: "Thumela",
          ready: "Uhlelo lulungile",
          soundOn: "Umsindo Uvuliwe", muted: "Kuthule",
          c1: "Isimo sohlelo", c1d: "Bona impilo, isikrini, umsindo netimu.",
          c2: "Amanothi ami", c2d: "Funda futhi umake amanothi akho.",
          c3: "Funda isikrini", c3d: "Ngizochaza okusesikrinini sakho.",
          newChat: "Ingxoxo Entsha", about: "Nge-AI", ideas: "Imibono ye-AI", tips: "Amathiphu", record: "Qopha"
        },
        ar: {
          name: "Arabic", bcp: "ar-SA",
          kicker: "✦ VIORA · STARBULLET TECH",
          hero: "مرحباً، أنا Viora.",
          sub: "مساعدتك الشخصية بالذكاء الاصطناعي—أنيقة وذكية وجاهزة دائماً. تحققي من النظام أو اقرئي ملاحظاتك أو سجلي صوتاً.",
          placeholder: "اسأل Viora أي شيء…",
          send: "إرسال",
          ready: "النظام جاهز",
          soundOn: "الصوت مفعّل", muted: "مكتوم",
          c1: "حالة النظام", c1d: "عرض الحالة وحجم الشاشة والصوت والمظهر.",
          c2: "ملاحظاتي", c2d: "اقرأ وتابع ملاحظاتك وتذكيراتك.",
          c3: "قراءة الشاشة", c3d: "سأشرح لك ما يظهر على شاشتك.",
          newChat: "محادثة جديدة", about: "عن AI", ideas: "أفكار AI", tips: "نصائح", record: "تسجيل"
        }
      };

      let currentLang = "en";
      try {
        const storedLang = localStorage.getItem("viora-lang");
        if (storedLang && i18n[storedLang]) currentLang = storedLang;
      } catch (e) {}

      function applyLanguage(code) {
        const t = i18n[code] || i18n.en;
        currentLang = i18n[code] ? code : "en";
        document.querySelectorAll(".lang-option").forEach((opt) => {
          opt.classList.toggle("active", opt.getAttribute("data-lang") === currentLang);
        });
        langBtn.setAttribute("title", "Language: " + t.name);
        input.setAttribute("placeholder", t.placeholder);
        const sendSpan = form.querySelector('button[type="submit"] span');
        if (sendSpan) sendSpan.textContent = t.send;
        soundLabel.textContent = soundEnabled ? t.soundOn : t.muted;
        setStatus("online", t.ready);
        const setBtnText = (id, label) => {
          const el = document.getElementById(id);
          if (!el) return;
          const svg = el.querySelector("svg");
          el.innerHTML = "";
          if (svg) el.appendChild(svg);
          el.append(" " + label);
        };
        setBtnText("bnav-new", t.newChat);
        setBtnText("bnav-about", t.about);
        setBtnText("bnav-prompts", t.ideas);
        setBtnText("bnav-tips", t.tips);
        setBtnText("bnav-voice", t.record);
        if (messageCount === 0 || chatInner.querySelector(".welcome")) renderWelcome();
        try { localStorage.setItem("viora-lang", currentLang); } catch (e) {}
      }

      function closeLangMenu() {
        langMenu.classList.remove("open");
        langBtn.classList.remove("active");
        langBtn.setAttribute("aria-expanded", "false");
      }

      langBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = !langMenu.classList.contains("open");
        langMenu.classList.toggle("open", willOpen);
        langBtn.classList.toggle("active", willOpen);
        langBtn.setAttribute("aria-expanded", String(willOpen));
      });

      langMenu.addEventListener("click", (e) => {
        const opt = e.target.closest(".lang-option");
        if (!opt) return;
        const code = opt.getAttribute("data-lang");
        applyLanguage(code);
        closeLangMenu();
        playChime("reply");
        showToast("Language set to " + i18n[code].name);
      });

      document.addEventListener("click", (e) => {
        if (!langDropdown.contains(e.target)) closeLangMenu();
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeLangMenu();
      });

      function renderWelcome() {
        const t = i18n[currentLang] || i18n.en;
        messageCount = 0;
        chatInner.innerHTML = `
          <section class="welcome" aria-label="Welcome">
            <div class="core-orb-stage">
              <span class="hud-ring hud-ring-outer" aria-hidden="true"></span>
              <span class="hud-ring hud-ring-inner" aria-hidden="true"></span>
              <span class="hud-bracket tl" aria-hidden="true"></span>
              <span class="hud-bracket tr" aria-hidden="true"></span>
              <span class="hud-bracket bl" aria-hidden="true"></span>
              <span class="hud-bracket br" aria-hidden="true"></span>
              <span class="viora-wake-star" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M24 2C25.2 14.2 33.8 22.8 46 24C33.8 25.2 25.2 33.8 24 46C22.8 33.8 14.2 25.2 2 24C14.2 22.8 22.8 14.2 24 2Z" fill="url(#vioraStarGrad)"/>
                  <circle cx="24" cy="24" r="3.4" fill="#ffffff"/>
                  <defs>
                    <radialGradient id="vioraStarGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stop-color="#ffffff"/>
                      <stop offset="48%" stop-color="#f5d0fe"/>
                      <stop offset="100%" stop-color="#a855f7"/>
                    </radialGradient>
                  </defs>
                </svg>
              </span>
              <div class="mascot-frame mascot-circle-frame" id="mascot-frame" title="Rotate VIORA with your fingers">
                <span class="mascot-logo-star" aria-hidden="true"><svg viewBox="0 0 48 48" width="100%" height="100%"><defs><radialGradient id="mlStarGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff"/><stop offset="40%" stop-color="#f5d0fe" stop-opacity="0.9"/><stop offset="100%" stop-color="#e879f9" stop-opacity="0"/></radialGradient></defs><circle cx="24" cy="24" r="22" fill="url(#mlStarGlow)"/><path d="M24 2 L27.6 20.4 L46 24 L27.6 27.6 L24 46 L20.4 27.6 L2 24 L20.4 20.4 Z" fill="#ffffff"/></svg></span>
                <div class="viora-3d-stage" id="viora-3d-stage">
                  <div class="viora-3d-rotor" id="viora-3d-rotor">
                    <div class="viora-tt-view tt-active" id="tt-front">
                      <img src="assets/front.webp" alt="VIORA front view" decoding="async">
                      <span class="mascot-core-glow" aria-hidden="true"></span>
                      <span class="viora-mouth" aria-hidden="true"></span>
                    </div>
                    <div class="viora-tt-view" id="tt-right">
                      <img src="assets/right.webp" alt="VIORA right side view" decoding="async">
                    </div>
                    <div class="viora-tt-view" id="tt-back">
                      <img src="assets/back.webp" alt="VIORA back view" decoding="async">
                      <span class="mascot-core-glow" aria-hidden="true"></span>
                    </div>
                    <div class="viora-tt-view" id="tt-left">
                      <img src="assets/left.webp" alt="VIORA left side view" decoding="async">
                    </div>
                    <div class="viora-tt-view" id="tt-top">
                      <img src="assets/top.webp" alt="VIORA top of head view" decoding="async">
                    </div>
                    <div class="viora-tt-view" id="tt-bottom">
                      <img src="assets/bottom.webp" alt="VIORA below pedestal rings view" decoding="async">
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        `;
      }

      function escapeHtml(str) {
        return String(str)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }

      function formatTime() {
        return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      }

      function copyText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => showToast("Copied to clipboard")).catch(() => fallbackCopy(text));
        } else {
          fallbackCopy(text);
        }
      }

      function fallbackCopy(text) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); showToast("Copied to clipboard"); } catch (e) {}
        ta.remove();
      }

      function appendMessage(role, html, plainText) {
        const w = chatInner.querySelector(".welcome");
        if (w) w.remove();

        const wrap = document.createElement("article");
        wrap.className = "msg " + role;

        const avatar = document.createElement("div");
        avatar.className = "msg-avatar";
        avatar.setAttribute("aria-hidden", "true");
        if (role === "assistant") {
          avatar.innerHTML = '<img src="assets/front.webp" alt="Viora"><span class="viora-mouth" aria-hidden="true"></span>';
        } else {
          avatar.textContent = "You";
        }

        const body = document.createElement("div");
        body.className = "msg-body";

        const meta = document.createElement("div");
        meta.className = "msg-meta";
        const roleEl = document.createElement("span");
        roleEl.className = "role";
        roleEl.textContent = role === "user" ? "You" : "Viora";
        const timeEl = document.createElement("span");
        timeEl.className = "time";
        timeEl.textContent = formatTime();
        meta.appendChild(roleEl);
        meta.appendChild(timeEl);

        const bubble = document.createElement("div");
        bubble.className = "bubble";
        bubble.innerHTML = html;

        body.appendChild(meta);
        body.appendChild(bubble);

        if (role === "assistant" && plainText) {
          const actions = document.createElement("div");
          actions.className = "msg-actions";
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "copy-btn";
          btn.innerHTML = "Copy";
          btn.addEventListener("click", () => copyText(plainText));
          actions.appendChild(btn);
          body.appendChild(actions);
        }

        wrap.appendChild(avatar);
        wrap.appendChild(body);
        chatInner.appendChild(wrap);
        chat.scrollTop = chat.scrollHeight;
        return wrap;
      }

      /* Active AI Mode State */
      let activeMode = "chat";
      const translateBar = document.getElementById("translate-bar");
      const trFrom = document.getElementById("tr-from");
      const trTo = document.getElementById("tr-to");
      const trSwap = document.getElementById("tr-swap");

      const modePlaceholders = {
        chat: "Ask Viora anything…",
        advice: "Tell Viora what's on your mind…",
        research: "Enter a topic to research…",
        coding: "Describe code to write (HTML, Python, JS)…",
        translate: "Type text to translate (e.g. Hello, Thank you)…",
        image: "Describe an image to generate (e.g. Purple aurora galaxy)…",
        video: "Describe a video to generate (e.g. Glowing purple galaxy city at night)…",
        writing: "What should I write? (email, caption, essay)…",
        summarize: "Paste text or a paragraph to summarize…",
        math: "Enter a math expression (e.g. 25 * 14 + 80)…",
        study: "Enter a topic for a quick flashcard quiz…",
        music: "Describe a mood or style (e.g. calm lo-fi focus)…"
      };

      const modeStatusLabels = {
        chat: "System ready",
        advice: "Listening · Advice mode",
        research: "Research mode active",
        coding: "Coding mode active",
        translate: "Translation mode active",
        image: "Image mode active",
        writing: "Writing mode active",
        summarize: "Summarize mode active",
        math: "Math mode active",
        study: "Study mode active",
        music: "Music mode active"
      };

      function setMode(mode) {
        activeMode = mode;
        document.querySelectorAll(".mode-pill").forEach((p) => {
          const isMatch = p.getAttribute("data-mode") === mode;
          p.classList.toggle("active", isMatch);
          p.setAttribute("aria-selected", String(isMatch));
        });
        translateBar.classList.toggle("show", mode === "translate");
        input.setAttribute("placeholder", modePlaceholders[mode] || modePlaceholders.chat);
        setStatus("online", modeStatusLabels[mode] || modeStatusLabels.chat);
        playChime("reply");
      }

      document.querySelectorAll(".mode-pill").forEach((pill) => {
        pill.addEventListener("click", () => {
          setMode(pill.getAttribute("data-mode"));
          input.focus();
        });
      });

      trSwap.addEventListener("click", () => {
        const tmp = trFrom.value;
        trFrom.value = trTo.value;
        trTo.value = tmp;
        playChime("reply");
      });

      /* Sample Phrasebook for Instant Offline Translations */
      const phrasebook = {
        "hello": {
          "Ewe (Ghana)": "Woezɔ / Ndɛ",
          "Twi (Ghana)": "Mema wo akye / Akwaaba",
          "Ga (Ghana)": "Ojekoo / Agoo",
          "Hausa (Nigeria)": "Sannu",
          "Yoruba (Nigeria)": "Báwo / Ẹ káàbọ̀",
          "Igbo (Nigeria)": "Nnọọ / Kedu",
          "Wolof (Senegal)": "Nanga def",
          "Swahili": "Habari / Jambo",
          "French": "Bonjour",
          "Spanish": "Hola",
          "Arabic": "مرحباً",
          "Portuguese": "Olá",
          "German": "Hallo"
        },
        "thank you": {
          "Ewe (Ghana)": "Akpe",
          "Twi (Ghana)": "Medaase",
          "Ga (Ghana)": "Oyiwala dɔŋŋ",
          "Hausa (Nigeria)": "Na gode",
          "Yoruba (Nigeria)": "E ṣé",
          "Igbo (Nigeria)": "Daalụ",
          "Wolof (Senegal)": "Jërejëf",
          "Swahili": "Asante",
          "French": "Merci",
          "Spanish": "Gracias",
          "Arabic": "شكراً",
          "Portuguese": "Obrigado",
          "German": "Danke"
        },
        "how are you": {
          "Ewe (Ghana)": "Efɔa? / Aleke nèle?",
          "Twi (Ghana)": "Ɛte sɛn?",
          "Ga (Ghana)": "Te oyɔɔ tɛŋŋ?",
          "Hausa (Nigeria)": "Yaya kake?",
          "Yoruba (Nigeria)": "Báwo ni o ṣe wà?",
          "Igbo (Nigeria)": "Kedu ka ị mere?",
          "Wolof (Senegal)": "Na nga def?",
          "Swahili": "Habari gani?",
          "French": "Comment vas-tu ?",
          "Spanish": "¿Cómo estás?",
          "Arabic": "كيف حالك؟",
          "Portuguese": "Como você está?",
          "German": "Wie geht es dir?"
        },
        "good morning": {
          "Ewe (Ghana)": "Ŋdi na wò",
          "Twi (Ghana)": "Mema wo akye",
          "Ga (Ghana)": "Ojekoo",
          "Hausa (Nigeria)": "Ina kwana",
          "Yoruba (Nigeria)": "Ẹ káàárọ̀",
          "Igbo (Nigeria)": "Ụtụtụ ọma",
          "Wolof (Senegal)": "Jàmm nga fanaane",
          "Swahili": "Habari za asubuhi",
          "French": "Bonjour",
          "Spanish": "Buenos días",
          "Arabic": "صباح الخير",
          "Portuguese": "Bom dia",
          "German": "Guten Morgen"
        },
        "welcome": {
          "Ewe (Ghana)": "Woezɔ",
          "Twi (Ghana)": "Akwaaba",
          "Ga (Ghana)": "Atuu",
          "Hausa (Nigeria)": "Barka da zuwa",
          "Yoruba (Nigeria)": "Ẹ káàbọ̀",
          "Igbo (Nigeria)": "Nnọọ",
          "Wolof (Senegal)": "Dalal ak jàmm",
          "Swahili": "Karibu",
          "French": "Bienvenue",
          "Spanish": "Bienvenido",
          "Arabic": "أهلاً وسهلاً",
          "Portuguese": "Bem-vindo",
          "German": "Willkommen"
        },
        "i love you": {
          "Ewe (Ghana)": "Melɔ̃ wò",
          "Twi (Ghana)": "Medɔ wo",
          "Ga (Ghana)": "Misumɔɔ bo",
          "Hausa (Nigeria)": "Ina son ki",
          "Yoruba (Nigeria)": "Mo nífẹ̀ẹ́ rẹ",
          "Igbo (Nigeria)": "Ahụrụ m gị n'anya",
          "Wolof (Senegal)": "Nob naa la",
          "Swahili": "Nakupenda",
          "French": "Je t'aime",
          "Spanish": "Te quiero",
          "Arabic": "أحبك",
          "Portuguese": "Eu te amo",
          "German": "Ich liebe dich"
        }
      };

      /* Procedural Artwork Renderer for Image Generation Mode */
      function renderProceduralArt(canvasEl, prompt) {
        const ctx = canvasEl.getContext("2d");
        const W = canvasEl.width;
        const H = canvasEl.height;
        const p = prompt.toLowerCase();

        // Hash prompt for deterministic unique art per prompt
        let seed = 0;
        for (let i = 0; i < prompt.length; i++) seed = (seed * 31 + prompt.charCodeAt(i)) >>> 0;
        const rand = () => {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          return seed / 4294967296;
        };

        let palettes = ["#16082c", "#6b21a8", "#c084fc", "#f472b6", "#f5d0fe"];
        if (p.includes("ocean") || p.includes("blue") || p.includes("sea") || p.includes("sky")) {
          palettes = ["#041229", "#0f3d7a", "#2563eb", "#60a5fa", "#dbeafe"];
        } else if (p.includes("sunset") || p.includes("gold") || p.includes("fire") || p.includes("sun")) {
          palettes = ["#1a0624", "#831843", "#ec4899", "#fb923c", "#f3e8ff"];
        } else if (p.includes("forest") || p.includes("green") || p.includes("nature") || p.includes("leaf")) {
          palettes = ["#051b14", "#065f46", "#10b981", "#6ee7b7", "#ecfdf5"];
        }

        // Background gradient
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, palettes[0]);
        bg.addColorStop(0.55, palettes[1]);
        bg.addColorStop(1, palettes[0]);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Luminous bokeh / nebula orbs
        for (let i = 0; i < 8; i++) {
          const x = rand() * W;
          const y = rand() * H;
          const r = 60 + rand() * 140;
          const g = ctx.createRadialGradient(x, y, 4, x, y, r);
          g.addColorStop(0, palettes[2 + (i % 2)] + "99");
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Central luminous sphere / horizon silhouette
        const cx = W * (0.38 + rand() * 0.24);
        const cy = H * (0.34 + rand() * 0.2);
        const sr = 42 + rand() * 34;
        const sg = ctx.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, sr);
        sg.addColorStop(0, "#ffffff");
        sg.addColorStop(0.35, palettes[4]);
        sg.addColorStop(1, palettes[2] + "00");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(cx, cy, sr, 0, Math.PI * 2);
        ctx.fill();

        // Delicate layered wave hills
        for (let layer = 0; layer < 3; layer++) {
          ctx.beginPath();
          const baseY = H * (0.64 + layer * 0.11);
          ctx.moveTo(0, H);
          ctx.lineTo(0, baseY);
          for (let x = 0; x <= W; x += 24) {
            const wave = Math.sin(x * (0.008 + layer * 0.003) + rand() * 0.4 + layer * 2) * (20 + layer * 6);
            ctx.lineTo(x, baseY + wave);
          }
          ctx.lineTo(W, H);
          ctx.closePath();
          ctx.fillStyle = layer === 0 ? palettes[2] + "44" : layer === 1 ? palettes[1] + "aa" : palettes[0] + "ee";
          ctx.fill();
        }

        // Twinkling sparkles
        for (let i = 0; i < 65; i++) {
          const x = rand() * W;
          const y = rand() * H * 0.72;
          const r = 0.6 + rand() * 1.8;
          ctx.fillStyle = `rgba(255,255,255,${(0.3 + rand() * 0.7).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Subtle Viora watermark caption
        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.font = "600 12px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("VIORA · STARBULLET TECH PREVIEW", 16, H - 14);
      }

      function buildResponse(query) {
        const q = query.toLowerCase();

        if (q.includes("system status")) {
          const viewport = window.innerWidth + "×" + window.innerHeight;
          const theme = (document.documentElement.getAttribute("data-theme") || "dark").toUpperCase();
          const conn = navigator.onLine ? "Online" : "Offline";
          const sound = soundEnabled ? "On" : "Muted";
          return {
            html: `
              <p>Everything is running smoothly and looking gorgeous! Here's your live snapshot:</p>
              <div class="telemetry-grid">
                <div class="kpi-card"><span class="kpi-label">Network</span><span class="kpi-val">${conn}</span></div>
                <div class="kpi-card"><span class="kpi-label">Sound</span><span class="kpi-val">${sound}</span></div>
                <div class="kpi-card"><span class="kpi-label">Viewport</span><span class="kpi-val">${viewport}</span></div>
                <div class="kpi-card"><span class="kpi-label">Theme</span><span class="kpi-val">${theme}</span></div>
              </div>
            `,
            text: `System status: Network ${conn}, Sound ${sound}, Viewport ${viewport}, Theme ${theme}.`
          };
        }

        if (q.includes("note")) {
          const items = sampleNotes.map((n) => `
            <div class="note-item${n.done ? " done" : ""}" data-note-id="${n.id}" role="checkbox" aria-checked="${n.done}" tabindex="0">
              <span class="note-check">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
              </span>
              <span class="note-text">${escapeHtml(n.text)}</span>
              <span class="note-tag">${escapeHtml(n.tag)}</span>
            </div>
          `).join("");
          return {
            html: `<p>Here are your sample notes—tap any one to check it off:</p><div class="notes-stack">${items}</div>`,
            text: sampleNotes.map((n) => `${n.done ? "[x]" : "[ ]"} ${n.text}`).join("\n")
          };
        }

        if (q.includes("screen")) {
          return {
            html: `<p>Here's what's currently visible on your Viora screen:</p><p>• <strong>Top line:</strong> Viora title, live <code>#status</code> indicator, Sound toggle, Theme switch, and Clear button.<br>• <strong>Left side navigation:</strong> New Chat, Chat Studio, System status, My notes, Read screen, About Viora AI, and Recent Chats.<br>• <strong>Center:</strong> Your live conversation stream (<code>#chat</code>, ${messageCount} messages so far).<br>• <strong>Bottom area:</strong> Message composer with voice recorder mic button, plus the bottom AI navigation bar.</p>`,
            text: `Visible on screen: top line with status and sound toggle, left side nav, center chat (${messageCount} messages), composer with mic button, and bottom AI nav bar.`
          };
        }

        if (q.includes("about viora") || q.includes("about ai")) {
          return {
            html: `<p><strong>I'm Viora</strong>—created by <strong>Bismark Dogbey</strong>, <strong>StarBullet Tech</strong>. I'm your personal AI companion built to help you check system status, organize notes, inspect your screen, and capture voice memos effortlessly.</p><div class="prompt-chips"><button type="button" class="prompt-chip" data-cmd="Give me my system status">Check status</button><button type="button" class="prompt-chip" data-cmd="Read my notes">Open notes</button><button type="button" class="prompt-chip" data-cmd="Give me AI prompt ideas">See AI ideas</button></div>`,
            text: "I'm Viora, created by Bismark Dogbey, StarBullet Tech—your personal AI companion for system status, notes, screen context, and voice notes."
          };
        }

        if (q.includes("prompt") || q.includes("idea")) {
          return {
            html: `<p>Here are a few fun things to ask me right now:</p><div class="prompt-chips"><button type="button" class="prompt-chip" data-cmd="Give me my system status">Give me my system status</button><button type="button" class="prompt-chip" data-cmd="Read my notes">Read my notes</button><button type="button" class="prompt-chip" data-cmd="Explain what is on my screen">Explain what is on my screen</button><button type="button" class="prompt-chip" data-cmd="Give me tips for using Viora">Tips for using Viora</button></div>`,
            text: "Try asking: Give me my system status, Read my notes, Explain what is on my screen, or Tips for using Viora."
          };
        }

        if (q.includes("tip")) {
          return {
            html: `<p><strong>Quick Viora tips:</strong></p><p>1. Tap the <strong>Mic button</strong> beside Send to speak a question straight into the search box without typing.<br>2. Tap <strong>Record</strong> on the bottom bar to record and save a playable audio voice note.<br>3. Toggle <strong>Sound On / Muted</strong> right at the top line anytime.<br>3. Use the <strong>left side navigation</strong> for quick tools or the <strong>bottom bar</strong> for New Chat, About AI, and prompt ideas.<br>4. All original hooks (<code>#status</code>, <code>#chat</code>, <code>#form</code>, <code>#input</code>, and <code>data-cmd</code>) stay ready for your custom <code>app.js</code> backend.</p>`,
            text: "Quick Viora tips: use the mic button to record voice notes, toggle sound on the top bar, and navigate via the left sidebar or bottom bar."
          };
        }

        if (activeMode === "research") {
          return {
            html: `
              <p>Here's a structured research brief for <strong>${escapeHtml(query)}</strong>:</p>
              <div class="research-box">
                <h4>Key Angles to Explore</h4>
                <ul>
                  <li><strong>Overview:</strong> Core definition, background, and why <em>${escapeHtml(query)}</em> matters right now.</li>
                  <li><strong>Key Facts:</strong> Verified metrics, recent developments, and major players or standards.</li>
                  <li><strong>Comparison:</strong> Practical pros, cons, and trade-offs worth weighing before acting.</li>
                  <li><strong>Next Steps:</strong> Recommended actions or follow-up questions to dive deeper.</li>
                </ul>
              </div>
              <p style="margin-top:8px;font-size:0.8rem;color:var(--text-muted);">Connect a live web/search API in <code>app.js</code> to fill this brief with real-time cited sources.</p>
            `,
            text: `Research brief for ${query}: Overview, Key Facts, Comparison, and Next Steps.`
          };
        }

        if (activeMode === "coding") {
          let lang = "javascript";
          let snippet = `// Viora Coding Mode — starter template for: ${query}
function solveTask(input) {
  console.log("Running:", "${query.replace(/"/g, "'")}");
  return { status: "ok", input };
}

solveTask("ready");`;
          if (q.includes("python") || q.includes("py")) {
            lang = "python";
            snippet = `# Viora Coding Mode — Python starter for: ${query}
def solve_task(data):
    print(f"Processing: {data}")
    return {"status": "ok", "result": data}

if __name__ == "__main__":
    print(solve_task("ready"))`;
          } else if (q.includes("html") || q.includes("button") || q.includes("page")) {
            lang = "html";
            snippet = `<!-- Viora Coding Mode — HTML component -->
<button class="viora-btn" onclick="this.textContent='Hello from Viora!'">
  Click Me
</button>
<style>
  .viora-btn {
    padding: 12px 24px;
    border: none;
    border-radius: 999px;
    color: #fff;
    background: linear-gradient(135deg, #f472b6, #9333ea);
    cursor: pointer;
  }
</style>`;
          } else if (q.includes("css")) {
            lang = "css";
            snippet = `/* Viora Coding Mode — Glass Card */
.viora-card {
  padding: 20px;
  border-radius: 18px;
  background: rgba(168, 85, 247, 0.14);
  border: 1px solid rgba(232, 121, 249, 0.35);
  backdrop-filter: blur(14px);
}`;
          }
          const cid = "code-" + Date.now();
          return {
            html: `
              <p>Here's a starter <strong>${lang.toUpperCase()}</strong> snippet for <em>${escapeHtml(query)}</em>:</p>
              <div class="code-wrap">
                <div class="code-head">
                  <span>${lang}</span>
                  <button type="button" class="code-copy-btn" data-copy-target="${cid}">Copy code</button>
                </div>
                <pre><code id="${cid}">${escapeHtml(snippet)}</code></pre>
              </div>
              <p style="margin-top:8px;font-size:0.8rem;color:var(--text-muted);">Wire your AI coding model in <code>app.js</code> for custom full-length generation.</p>
            `,
            text: snippet
          };
        }

        if (activeMode === "translate") {
          const from = trFrom.value;
          const to = trTo.value;
          const key = q.replace(/[?.!,]/g, "").trim();
          let translated = (phrasebook[key] && phrasebook[key][to]) || null;
          if (!translated) {
            translated = `[Demo] Connect a live translation API in app.js to translate "${query}" from ${from} to ${to}.`;
          }
          return {
            html: `
              <div class="trans-result">
                <span class="trans-pair">${escapeHtml(from)} → ${escapeHtml(to)}</span>
                <span class="trans-output">${escapeHtml(translated)}</span>
              </div>
              <p style="margin-top:8px;font-size:0.78rem;color:var(--text-muted);">Try common phrases like <strong>Hello</strong>, <strong>Thank you</strong>, <strong>How are you</strong>, <strong>Good morning</strong>, <strong>Welcome</strong>, or <strong>I love you</strong> with Ewe, Twi, Ga, Hausa, Yoruba, Igbo, Wolof, Swahili &amp; more.</p>
            `,
            text: `${from} -> ${to}: ${translated}`
          };
        }

        if (activeMode === "image") {
          const cid = "gen-canvas-" + Date.now();
          return {
            html: `
              <p>Generated a preview artwork for <strong>"${escapeHtml(query)}"</strong> ✧</p>
              <div class="gen-img-card">
                <canvas id="${cid}" width="640" height="360"></canvas>
                <div class="gen-img-bar">
                  <span>Procedural preview · Connect an image API in app.js for AI photos</span>
                  <button type="button" class="gen-dl-btn" data-dl-canvas="${cid}">Download PNG</button>
                </div>
              </div>
            `,
            text: `Generated preview image for: ${query}`,
            afterRender: () => {
              const cv = document.getElementById(cid);
              if (cv) renderProceduralArt(cv, query);
            }
          };
        }

        if (activeMode === "video") {
          const cid = "gen-vid-canvas-" + Date.now();
          return {
            html: `
              <p>Prepared a video preview concept for <strong>"${escapeHtml(query)}"</strong> ▸</p>
              <div class="gen-img-card">
                <div style="position:relative;">
                  <canvas id="${cid}" width="640" height="360"></canvas>
                  <span style="position:absolute;top:12px;left:12px;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:0.08em;background:rgba(14,6,30,0.88);border:1px solid rgba(240,171,252,0.55);color:#f5d0fe;">▸ VIDEO &middot; 16:9 &middot; 6s</span>
                </div>
                <div class="gen-img-bar">
                  <span>Storyboard frame preview · Connect a video API in app.js for MP4 rendering</span>
                  <button type="button" class="gen-dl-btn" data-dl-canvas="${cid}">Save Poster PNG</button>
                </div>
              </div>
            `,
            text: `Prepared video preview concept for: ${query}`,
            afterRender: () => {
              const cv = document.getElementById(cid);
              if (cv) renderProceduralArt(cv, query);
            }
          };
        }

        if (activeMode === "writing") {
          const draft = `Hello,

I'm reaching out regarding ${query}. I'd love to share a clear update and coordinate our next steps whenever you're available.

Warm regards,
Created with Viora · StarBullet Tech`;
          return {
            html: `<p>Here's a clean draft for <strong>${escapeHtml(query)}</strong>:</p><div class="research-box"><h4>Ready-to-Use Draft</h4><p style="white-space:pre-line;margin:0;">${escapeHtml(draft)}</p></div>`,
            text: draft
          };
        }

        if (activeMode === "summarize") {
          const words = query.split(/\s+/).filter(Boolean);
          const preview = words.slice(0, 14).join(" ") + (words.length > 14 ? "…" : "");
          return {
            html: `<p>Summary of your text (<strong>${words.length} word${words.length === 1 ? "" : "s"}</strong>):</p><div class="research-box"><h4>TL;DR</h4><ul><li><strong>Main point:</strong> ${escapeHtml(preview)}</li><li><strong>Action:</strong> Connect an AI backend in <code>app.js</code> to auto-condense long documents and PDFs.</li></ul></div>`,
            text: `Summary (${words.length} words): ${preview}`
          };
        }

        if (activeMode === "math") {
          const clean = query.replace(/[^0-9+\-*/().%\s]/g, "").trim();
          let resultText = "Enter digits and operators like 25 * 14 + 80";
          if (clean && /[0-9]/.test(clean)) {
            try {
              const expr = clean.replace(/%/g, "/100");
              const val = Function('"use strict"; return (' + expr + ')')();
              if (typeof val === "number" && isFinite(val)) {
                resultText = String(Number(val.toFixed(6)));
              }
            } catch (e) {
              resultText = "Couldn't evaluate expression";
            }
          }
          return {
            html: `<div class="math-card"><div class="math-eq">${escapeHtml(clean || query)} =</div><div class="math-res">${escapeHtml(resultText)}</div></div>`,
            text: `${clean || query} = ${resultText}`
          };
        }

        if (activeMode === "study") {
          return {
            html: `<p>Here's a quick study flashcard for <strong>${escapeHtml(query)}</strong> (tap the card to reveal):</p><div class="flashcard" tabindex="0" role="button"><div><strong>Q:</strong> What is the core idea behind <em>${escapeHtml(query)}</em>?</div><div class="fc-a"><strong>A:</strong> Break it into 3 parts: definition, one real-world example, and how to apply it. (Connect a live AI tutor in <code>app.js</code> for custom quiz sets.)</div></div>`,
            text: `Flashcard Q: What is the core idea behind ${query}?`
          };
        }

        if (activeMode === "advice") {
          let opening = "I hear you—and it takes real courage to talk things through. Let's look at this calmly together.";
          let steps = [
            "Pause and name the single hardest part of what you're dealing with right now.",
            "Separate what you can control today from what has to wait until later.",
            "Pick one tiny, doable step you can take in the next 15 minutes to regain momentum."
          ];
          let follow = "If you feel like sharing more, what part of this is weighing on you the most right now?";

          if (q.includes("stress") || q.includes("tired") || q.includes("overwhelm") || q.includes("anxious")) {
            opening = "It sounds like you're carrying a lot right now. Take a slow breath—you don't have to solve everything in one go.";
            steps = [
              "Write down everything pulling at your attention, then circle just the top two items for today.",
              "Step away from screens for 10 minutes—hydrate, stretch, or get fresh air.",
              "Give yourself permission to say 'later' to non-urgent tasks tonight."
            ];
            follow = "Which task or worry feels easiest to take off your plate first?";
          } else if (q.includes("money") || q.includes("job") || q.includes("work") || q.includes("business")) {
            opening = "Work and financial pressure can feel heavy, but breaking it into clear moves makes it manageable.";
            steps = [
              "List your exact goal or obstacle in one clear sentence so it stops swirling in your head.",
              "Identify one practical lever—cutting a small cost, updating a pitch, or messaging a mentor.",
              "Set a realistic 7-day check-in instead of expecting an overnight fix."
            ];
            follow = "What's the main outcome you're hoping for over the next month?";
          } else if (q.includes("friend") || q.includes("love") || q.includes("relationship") || q.includes("family") || q.includes("girlfriend") || q.includes("boyfriend")) {
            opening = "Relationship moments can hit close to the heart. Clarity and kindness usually go further than reacting fast.";
            steps = [
              "Notice what you truly need right now—reassurance, honesty, space, or an apology.",
              "Speak from your own feelings ('I felt…') rather than guessing the other person's motives.",
              "Give the conversation room to breathe if emotions are running high."
            ];
            follow = "Have you had a calm chance to share how this made you feel?";
          } else if (q.includes("school") || q.includes("exam") || q.includes("study") || q.includes("fail")) {
            opening = "Academic pressure is real, and a tough moment doesn't define what you're capable of.";
            steps = [
              "Pick one topic you find trickiest and spend 25 focused minutes on just that.",
              "Test yourself from memory instead of only re-reading notes.",
              "Ask a classmate or teacher to explain the one step that feels foggy."
            ];
            follow = "Which subject or deadline is coming up first so we can plan around it?";
          }

          return {
            html: `
              <p>${escapeHtml(opening)}</p>
              <div class="advice-card">
                <h4>♡ Gentle Action Plan</h4>
                <ol class="advice-steps">${steps.map((st) => `<li>${escapeHtml(st)}</li>`).join("")}</ol>
                <div class="advice-follow">${escapeHtml(follow)}</div>
              </div>
              <p style="margin-top:8px;font-size:0.75rem;color:var(--text-faint);">If things ever feel seriously overwhelming, please reach out to a trusted friend, family member, or counselor too. Connect a live AI model in <code>app.js</code> for deeper back-and-forth advice.</p>
            `,
            text: `${opening}
1. ${steps[0]}
2. ${steps[1]}
3. ${steps[2]}
${follow}`
          };
        }

        if (activeMode === "music") {
          return {
            html: `<p>Music mood idea for <strong>${escapeHtml(query)}</strong> ♪</p><div class="research-box"><h4>Chord &amp; Tempo Suggestion</h4><ul><li><strong>Tempo:</strong> 82 BPM (chill) / 118 BPM (upbeat)</li><li><strong>Chords:</strong> Dm9 → G13 → Cmaj9 → A7alt</li><li><strong>Vibe:</strong> Warm purple synth pad + soft percussion</li></ul><button type="button" class="play-chord-btn">♪ Preview Ambient Chord</button></div>`,
            text: `Music mood for ${query}: 82 BPM, Dm9-G13-Cmaj9-A7alt.`
          };
        }

        return {
          html: `<p>Got your message: <strong>${escapeHtml(query)}</strong> ✦</p><p>I'm running in local demo mode right now, so connect your <code>app.js</code> backend anytime to power live AI answers while keeping this exact look.</p>`,
          text: `Got your message: ${query}.`
        };
      }

      function sendCommand(raw) {
        const text = raw.trim();
        if (!text) return;

        closeSidebar();
        messageCount += 1;
        recordSearch(text, lastInputSource);
        recordChatSnapshot(text.slice(0, 42), messageCount);
        lastInputSource = "Text";
        playChime("send");
        appendMessage("user", `<p>${escapeHtml(text)}</p>`);
        input.value = "";
        if (!("ontouchstart" in window)) input.blur();

        setStatus("thinking", "Thinking…");
        const typingEl = appendMessage(
          "assistant",
          '<div class="typing-row"><div class="typing-dots"><span></span><span></span><span></span></div><span>Viora is replying…</span></div>'
        );

        clearTimeout(replyTimer);
        replyTimer = setTimeout(async () => {
          // App features stay in the browser; everything else goes to the backend
          const local = /^(give me my system status|read my notes|about viora( ai)?)$/i.test(text) || /^(take a |add a )?note\b/i.test(text);
          let res;
          if (local) {
            res = buildResponse(text);
          } else {
            const extra = activeMode === "translate"
              ? "Translate from " + document.getElementById("tr-from").value + " to " + document.getElementById("tr-to").value + "."
              : "";
            const answer = await vioraAsk(text, activeMode, extra);
            res = { html: `<p style="white-space:pre-wrap">${escapeHtml(answer)}</p>`, text: answer };
          }
          typingEl.remove();
          messageCount += 1;
          appendMessage("assistant", res.html, res.text);
          if (typeof res.afterRender === "function") res.afterRender();
          playChime("reply");
          const talkMs = Math.min(4600, Math.max(2000, ((res.text || "").length * 22)));
          const avatars = chatInner.querySelectorAll(".msg.assistant .msg-avatar");
          const latestAvatar = avatars[avatars.length - 1];
          const heroFrame = document.getElementById("mascot-frame");
          if (latestAvatar) latestAvatar.classList.add("talking");
          if (heroFrame) heroFrame.classList.add("talking");
          setStatus("online", "Viora is speaking ✦"); const ht = document.getElementById("hud-telemetry-text"); if (ht) ht.textContent = "AUDIO LINK · SPEAKING";
          setTimeout(() => {
            if (latestAvatar) latestAvatar.classList.remove("talking");
            if (heroFrame) heroFrame.classList.remove("talking");
            setStatus("online", "System ready"); const ht2 = document.getElementById("hud-telemetry-text"); if (ht2) ht2.textContent = "CORE ONLINE · NEURAL LINK READY";
          }, talkMs);
        }, 180);
      }

      function startNewChat() {
        clearTimeout(replyTimer);
        closeSidebar();
        sessionCount += 1;
        renderWelcome();
        setStatus("online", "System ready");
        playChime("reply");
        showToast("Started a fresh chat");
      }

      // Update live Style Accent name readout
      const ACCENT_NAMES = {
        orchid: "Orchid Purple",
        violet: "Royal Violet",
        royalgold: "Royal Gold",
        amethyst: "Amethyst Mist",
        plum: "Midnight Plum",
        champagne: "Champagne Pearl",
        magenta: "Velvet Magenta",
        rose: "Blush Rose"
      };
      function updateAccentLabel(key) {
        const el = document.getElementById("accent-active-label");
        if (el && ACCENT_NAMES[key]) el.textContent = ACCENT_NAMES[key];
      }
      document.addEventListener("click", (e) => {
        const sw = e.target.closest("[data-accent]");
        if (sw) updateAccentLabel(sw.getAttribute("data-accent"));
      });
      try {
        const savedAcc = localStorage.getItem("viora-accent") || localStorage.getItem("viora_accent") || localStorage.getItem("vega_accent");
        if (savedAcc) updateAccentLabel(savedAcc);
      } catch (_) {}

      // Display Font Style switcher (persisted in localStorage)
      const FONT_LABELS = {
        jakarta: "Jakarta Sans",
        sora: "Sora",
        outfit: "Outfit",
        playfair: "Playfair Serif",
        poppins: "Poppins",
        mono: "JetBrains Mono",
        syne: "Syne",
        cormorant: "Cormorant Garamond",
        dmsans: "DM Sans",
        space: "Space Grotesk",
        raleway: "Raleway",
        cinzel: "Cinzel Royal",
        greatvibes: "Great Vibes",
        dancing: "Dancing Script",
        pacifico: "Pacifico",
        sacramento: "Sacramento",
        lobster: "Lobster",
        abril: "Abril Fatface",
        bodoni: "Bodoni Moda",
        cinzeldec: "Cinzel Decorative",
        orbitron: "Orbitron",
        audiowide: "Audiowide",
        marcellus: "Marcellus",
        italiana: "Italiana"
      };
      function applyFont(fontId, announce) {
        const key = FONT_LABELS[fontId] ? fontId : "jakarta";
        document.documentElement.setAttribute("data-font", key);
        document.querySelectorAll(".font-btn").forEach((btn) => {
          btn.classList.toggle("active", btn.getAttribute("data-font-choice") === key);
        });
        try { localStorage.setItem("viora_font", key); } catch (_) {}
        if (announce) {
          playChime("reply");
          showToast("Font set to " + FONT_LABELS[key]);
        }
      }
      try {
        const savedFont = localStorage.getItem("viora_font");
        if (savedFont) applyFont(savedFont, false);
      } catch (_) {}
      document.addEventListener("click", (e) => {
        const fontBtn = e.target.closest(".font-btn");
        if (fontBtn) {
          applyFont(fontBtn.getAttribute("data-font-choice"), true);
        }
      });

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        sendCommand(input.value);
      });

      document.addEventListener("click", (e) => {
        const wakeBtn = e.target.closest("#wake-viora-btn, #mascot-frame");
        if (wakeBtn) {
          const wakeLine = "Hey, I'm VIORA, created by Bismark Dogbey, StarBullet Tech.";
          const frame = document.getElementById("mascot-frame");
          if (frame) frame.classList.add("awake", "talking");
          if (window.vioraSetMood) window.vioraSetMood("speaking");
          playChime("reply");
          setStatus("online", wakeLine);
          const htw = document.getElementById("hud-telemetry-text");
          if (htw) htw.textContent = "VOICE LINK · SPEAKING";
          showToast(wakeLine);
          const finishWake = () => {
            if (frame) {
              frame.classList.remove("talking");
              setTimeout(() => frame.classList.remove("awake"), 900);
            }
            if (window.vioraSetMood) window.vioraSetMood("idle");
            setStatus("online", "Viora is awake & listening ✦");
            if (htw) htw.textContent = "CORE ONLINE · NEURAL LINK READY";
          };
          if ("speechSynthesis" in window) {
            try {
              window.speechSynthesis.cancel();
              const u = new SpeechSynthesisUtterance(wakeLine);
              const vs = window.vioraVoiceSettings || { uri: "", rate: 1.02, pitch: 1.12 };
              u.rate = Number(vs.rate) || 1.02;
              u.pitch = Number(vs.pitch) || 1.12;
              if (vs.uri) {
                const found = (window.speechSynthesis.getVoices() || []).find((v) => v.voiceURI === vs.uri);
                if (found) u.voice = found;
              }
              u.onend = u.onerror = finishWake;
              window.speechSynthesis.speak(u);
              setTimeout(finishWake, 5200);
            } catch (_) {
              setTimeout(finishWake, 2600);
            }
          } else {
            setTimeout(finishWake, 2600);
          }
          input.focus();
          return;
        }
        const cmdBtn = e.target.closest("[data-cmd]");
        if (cmdBtn) {
          sendCommand(cmdBtn.getAttribute("data-cmd"));
          return;
        }
        const copyCodeBtn = e.target.closest(".code-copy-btn");
        if (copyCodeBtn) {
          const targetId = copyCodeBtn.getAttribute("data-copy-target");
          const codeEl = document.getElementById(targetId);
          if (codeEl) copyText(codeEl.textContent);
          return;
        }
        const dlBtn = e.target.closest(".gen-dl-btn");
        if (dlBtn) {
          const cid = dlBtn.getAttribute("data-dl-canvas");
          const cv = document.getElementById(cid);
          if (cv) {
            const a = document.createElement("a");
            a.href = cv.toDataURL("image/png");
            a.download = "viora-image-" + Date.now() + ".png";
            a.click();
            showToast("Image downloaded");
          }
          return;
        }
        const fc = e.target.closest(".flashcard");
        if (fc) {
          fc.classList.toggle("revealed");
          playChime("reply");
          return;
        }
        const chordBtn = e.target.closest(".play-chord-btn");
        if (chordBtn) {
          try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) {
              const ctx = new AC();
              [261.63, 329.63, 392.0, 493.88].forEach((freq) => {
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.type = "triangle";
                o.frequency.value = freq;
                g.gain.setValueAtTime(0.035, ctx.currentTime);
                g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
                o.connect(g);
                g.connect(ctx.destination);
                o.start();
                o.stop(ctx.currentTime + 1.45);
              });
              setTimeout(() => ctx.close().catch(() => {}), 1600);
            }
            showToast("Playing ambient chord preview");
          } catch (err) {}
          return;
        }
        const noteEl = e.target.closest(".note-item");
        if (noteEl) {
          const id = noteEl.getAttribute("data-note-id");
          const target = sampleNotes.find((n) => n.id === id);
          if (target) {
            target.done = !target.done;
            noteEl.classList.toggle("done", target.done);
            noteEl.setAttribute("aria-checked", String(target.done));
          }
        }
      });

      document.getElementById("side-new-chat")?.addEventListener("click", startNewChat);
      document.getElementById("bnav-new")?.addEventListener("click", startNewChat);
      document.getElementById("nav-home")?.addEventListener("click", startNewChat);
      clearBtn.addEventListener("click", startNewChat);

      document.getElementById("nav-about-ai")?.addEventListener("click", () => sendCommand("About Viora AI"));
      document.getElementById("bnav-about")?.addEventListener("click", () => sendCommand("About Viora AI"));
      document.getElementById("bnav-prompts")?.addEventListener("click", () => sendCommand("Give me AI prompt ideas"));
      document.getElementById("bnav-tips")?.addEventListener("click", () => sendCommand("Give me tips for using Viora"));
      document.getElementById("bnav-voice")?.addEventListener("click", () => {
        if (isRecording) stopRecording(false);
        else startRecording();
      });

      /* Voice Recording */
      const composerShell = document.getElementById("composer-shell");
      const micBtn = document.getElementById("mic-btn");
      const recBar = document.getElementById("recording-bar");
      const recTimerEl = document.getElementById("rec-timer");
      const recHintEl = document.getElementById("rec-hint");
      const recWaveBars = Array.from(document.querySelectorAll("#rec-wave span"));
      const recStopBtn = document.getElementById("rec-stop-btn");
      const recCancelBtn = document.getElementById("rec-cancel-btn");

      let mediaRecorder = null;
      let mediaStream = null;
      let audioCtx = null;
      let analyser = null;
      let waveRaf = null;
      let recInterval = null;
      let recStartTime = 0;
      let recChunks = [];
      let recCancelled = false;
      let speechRec = null;
      let liveTranscript = "";
      let isRecording = false;

      function formatDuration(sec) {
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
      }

      function stopWaveVisualizer() {
        if (waveRaf) { cancelAnimationFrame(waveRaf); waveRaf = null; }
        recWaveBars.forEach((b) => { b.style.height = "5px"; });
        if (audioCtx) { audioCtx.close().catch(() => {}); audioCtx = null; analyser = null; }
      }

      function animateWaveform() {
        if (!isRecording) return;
        if (analyser) {
          const data = new Uint8Array(analyser.frequencyBinCount);
          analyser.getByteFrequencyData(data);
          recWaveBars.forEach((bar, i) => {
            const level = data[Math.min(data.length - 1, i * 3 + 1)] / 255;
            bar.style.height = Math.max(5, Math.round(level * 20)) + "px";
          });
        } else {
          const t = performance.now() / 180;
          recWaveBars.forEach((bar, i) => {
            bar.style.height = Math.round(6 + Math.abs(Math.sin(t + i * 0.7)) * 14) + "px";
          });
        }
        waveRaf = requestAnimationFrame(animateWaveform);
      }

      function cleanupRecordingUI() {
        isRecording = false;
        clearInterval(recInterval);
        recInterval = null;
        stopWaveVisualizer();
        composerShell.classList.remove("recording");
        recBar.classList.remove("active");
        micBtn.classList.remove("recording");
        micBtn.setAttribute("aria-pressed", "false");
        if (speechRec) { try { speechRec.stop(); } catch (e) {} speechRec = null; }
        if (mediaStream) { mediaStream.getTracks().forEach((tr) => tr.stop()); mediaStream = null; }
      }

      async function startRecording() {
        if (isRecording) return;
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          showToast("Microphone recording isn't available in this browser");
          return;
        }
        recCancelled = false;
        recChunks = [];
        liveTranscript = "";
        recTimerEl.textContent = "00:00";
        recHintEl.textContent = "Listening…";

        try {
          mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch (err) {
          showToast("Microphone permission denied or unavailable");
          return;
        }

        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) {
            audioCtx = new AC();
            const src = audioCtx.createMediaStreamSource(mediaStream);
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 64;
            src.connect(analyser);
          }
        } catch (e) {}

        try {
          mediaRecorder = new MediaRecorder(mediaStream);
        } catch (e) {
          cleanupRecordingUI();
          showToast("Audio recorder unavailable");
          return;
        }

        mediaRecorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) recChunks.push(ev.data);
        };

        mediaRecorder.onstop = () => {
          const dur = formatDuration((Date.now() - recStartTime) / 1000);
          const mime = (mediaRecorder && mediaRecorder.mimeType) || "audio/webm";
          const txt = liveTranscript.trim();
          const cancelled = recCancelled;
          const chunks = recChunks.slice();
          cleanupRecordingUI();
          setStatus("online", "System ready");

          if (cancelled || !chunks.length) {
            showToast(cancelled ? "Recording discarded" : "No audio captured");
            return;
          }
          const blob = new Blob(chunks, { type: mime });
          const url = URL.createObjectURL(blob);
          messageCount += 1;
          appendMessage(
            "user",
            `<div class="voice-card"><div class="voice-head"><span>Voice note</span><span>${dur}</span></div><audio controls src="${url}"></audio>${txt ? `<div style="font-size:0.82rem;">"${escapeHtml(txt)}"</div>` : ""}<a class="voice-dl" href="${url}" download="viora-note.webm">Download audio</a></div>`
          );
          playChime("reply");
          appendMessage("assistant", `<p>Saved your ${dur} voice note!${txt ? ` I heard: <strong>${escapeHtml(txt)}</strong>.` : ""}</p>`, `Saved ${dur} voice note.`);
        };

        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SR) {
          try {
            speechRec = new SR();
            speechRec.continuous = true;
            speechRec.interimResults = true;
            speechRec.onresult = (ev) => {
              let full = "";
              for (let i = 0; i < ev.results.length; i++) full += ev.results[i][0].transcript + " ";
              liveTranscript = full.trim();
              if (liveTranscript) recHintEl.textContent = liveTranscript;
            };
            speechRec.onerror = () => {};
            speechRec.start();
          } catch (e) { speechRec = null; }
        }

        isRecording = true;
        recStartTime = Date.now();
        composerShell.classList.add("recording");
        recBar.classList.add("active");
        micBtn.classList.add("recording");
        micBtn.setAttribute("aria-pressed", "true");
        setStatus("thinking", "Recording…");
        recInterval = setInterval(() => {
          recTimerEl.textContent = formatDuration((Date.now() - recStartTime) / 1000);
        }, 250);
        animateWaveform();
        mediaRecorder.start();
      }

      function stopRecording(cancel) {
        if (!isRecording || !mediaRecorder) return;
        recCancelled = Boolean(cancel);
        try {
          if (mediaRecorder.state !== "inactive") mediaRecorder.stop();
          else cleanupRecordingUI();
        } catch (e) { cleanupRecordingUI(); }
      }

      /* Voice Search (Mic beside input — speaks straight into input, no audio saved) */
      let voiceSearchRec = null;
      let isVoiceSearching = false;
      const defaultPlaceholder = input.getAttribute("placeholder") || "Ask Viora anything…";

      function stopVoiceSearch() {
        isVoiceSearching = false;
        micBtn.classList.remove("recording");
        micBtn.setAttribute("aria-pressed", "false");
        input.setAttribute("placeholder", defaultPlaceholder);
        if (voiceSearchRec) {
          try { voiceSearchRec.stop(); } catch (e) {}
          voiceSearchRec = null;
        }
        setStatus("online", "System ready");
      }

      function toggleVoiceSearch() {
        if (isRecording) {
          showToast("Stop audio recording first");
          return;
        }
        if (isVoiceSearching) {
          stopVoiceSearch();
          return;
        }
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          showToast("Voice typing isn't supported in this browser — try Chrome or Edge");
          return;
        }
        try {
          voiceSearchRec = new SR();
          voiceSearchRec.lang = (i18n[currentLang] && i18n[currentLang].bcp) || navigator.language || "en-US";
          voiceSearchRec.continuous = false;
          voiceSearchRec.interimResults = true;
          let finalText = "";

          voiceSearchRec.onstart = () => {
            isVoiceSearching = true;
            micBtn.classList.add("recording");
            micBtn.setAttribute("aria-pressed", "true");
            input.value = "";
            input.setAttribute("placeholder", "Listening… speak your question");
            setStatus("thinking", "Listening…");
          };

          voiceSearchRec.onresult = (ev) => {
            let interim = "";
            for (let i = ev.resultIndex; i < ev.results.length; i++) {
              const t = ev.results[i][0].transcript;
              if (ev.results[i].isFinal) finalText += t + " ";
              else interim += t;
            }
            input.value = (finalText + interim).trim();
          };

          voiceSearchRec.onerror = (ev) => {
            stopVoiceSearch();
            if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
              showToast("Microphone permission denied for voice search");
            } else {
              showToast("Couldn't hear anything — please try again");
            }
          };

          voiceSearchRec.onend = () => {
            const spoken = input.value.trim();
            stopVoiceSearch();
            if (spoken) {
              lastInputSource = "Voice";
              sendCommand(spoken);
            }
          };

          voiceSearchRec.start();
        } catch (e) {
          stopVoiceSearch();
          showToast("Voice search unavailable right now");
        }
      }

      micBtn.addEventListener("click", toggleVoiceSearch);
      recStopBtn.addEventListener("click", () => stopRecording(false));
      recCancelBtn.addEventListener("click", () => stopRecording(true));

      /* Delicate Starlight Canvas */
      const canvas = document.getElementById("starlight-bg");
      const ctx = canvas.getContext("2d");
      let stars = [];
      let w = 0;
      let h = 0;

      function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        stars = Array.from({ length: 46 }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.6 + 0.5,
          a: Math.random() * 0.6 + 0.2,
          s: Math.random() * 0.015 + 0.005
        }));
      }

      function drawStars() {
        ctx.clearRect(0, 0, w, h);
        const isLight = document.documentElement.getAttribute("data-theme") === "light";
        stars.forEach((st) => {
          ctx.beginPath();
          ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
          ctx.fillStyle = isLight
            ? `rgba(192, 38, 211, ${Math.max(0.08, st.a * 0.32).toFixed(3)})`
            : `rgba(245, 208, 254, ${Math.max(0.12, st.a * 0.52).toFixed(3)})`;
          ctx.fill();
        });
      }

      let _resizeTimer = null;
      window.addEventListener("resize", () => {
        clearTimeout(_resizeTimer);
        _resizeTimer = setTimeout(() => { resize(); drawStars(); }, 120);
      });
      resize();
      drawStars();

      applyLanguage(currentLang);
      setTimeout(() => setStatus("online", i18n[currentLang].ready), 650);
    })();

      // ===== FULL 6-ANGLE 3D SPHERE TURNTABLE (FRONT, RIGHT, BACK, LEFT, TOP, BOTTOM) =====
      (function () {
        let yaw = 0;           // 0=front, 90=right, 180=behind, 270=left
        let pitch = 0;         // +90=top of head, 0=horizon, -90=below pedestal rings
        let roll = 0;          // sideways tilt
        let targetYaw = null;
        let targetPitch = null;
        let targetRoll = null;
        let autoSpinSpeed = 0;
        let dragging = false;
        let lastX = 0, lastY = 0;

        function smoothstep(x) {
          const c = Math.max(0, Math.min(1, x));
          return c * c * (3 - 2 * c);
        }

        function setSphereOpacity(yDeg, pDeg) {
          const a = ((yDeg % 360) + 360) % 360;
          const absP = Math.min(90, Math.abs(pDeg));
          // Blend into Top (>28°) or Bottom (<-28°), full view by 78°
          const polarBlend = smoothstep((absP - 28) / 50);
          const horizonWeight = 1 - polarBlend;

          const horizViews = [
            { id: "tt-front", center: 0 },
            { id: "tt-right", center: 90 },
            { id: "tt-back",  center: 180 },
            { id: "tt-left",  center: 270 }
          ];
          horizViews.forEach((v) => {
            const el = document.getElementById(v.id);
            if (!el) return;
            const diff = Math.abs(((a - v.center + 540) % 360) - 180);
            const w = diff >= 90 ? 0 : Math.cos((diff / 90) * (Math.PI / 2));
            el.style.opacity = (smoothstep(w) * horizonWeight).toFixed(3);
            el.style.zIndex = diff < 45 ? "3" : "1";
          });

          const topEl = document.getElementById("tt-top");
          const botEl = document.getElementById("tt-bottom");
          if (topEl) {
            topEl.style.opacity = (pDeg > 0 ? polarBlend : 0).toFixed(3);
            topEl.style.zIndex = pDeg > 45 ? "4" : "1";
          }
          if (botEl) {
            botEl.style.opacity = (pDeg < 0 ? polarBlend : 0).toFixed(3);
            botEl.style.zIndex = pDeg < -45 ? "4" : "1";
          }
        }

        let _lastY = -999, _lastP = -999, _lastR = -999, _lastD = null;
        function tick() {
          const rotor = document.getElementById("viora-3d-rotor");
          if (rotor && rotor.offsetParent !== null) {
            if (!dragging) {
              if (autoSpinSpeed !== 0) {
                yaw = (yaw + autoSpinSpeed + 360) % 360;
              } else if (targetYaw !== null) {
                const dy = ((targetYaw - yaw + 540) % 360) - 180;
                yaw = (yaw + dy * 0.24 + 360) % 360;
                if (Math.abs(dy) < 0.5) { yaw = targetYaw; targetYaw = null; }
              }
              if (targetPitch !== null) {
                const dp = targetPitch - pitch;
                pitch += dp * 0.22;
                if (Math.abs(dp) < 0.4) { pitch = targetPitch; targetPitch = null; }
              }
              if (targetRoll !== null) {
                const dr = targetRoll - roll;
                roll += dr * 0.24;
                if (Math.abs(dr) < 0.3) { roll = targetRoll; targetRoll = null; }
              }
            }
            if (Math.abs(yaw - _lastY) > 0.05 || Math.abs(pitch - _lastP) > 0.05 || Math.abs(roll - _lastR) > 0.05 || dragging !== _lastD) {
              _lastY = yaw; _lastP = pitch; _lastR = roll; _lastD = dragging;
              setSphereOpacity(yaw, pitch);
              const sc = dragging ? 1.04 : 1;
              const tiltX = Math.max(-18, Math.min(18, pitch * 0.2));
              rotor.style.transform = `perspective(1000px) rotateX(${tiltX.toFixed(1)}deg) rotateZ(${roll.toFixed(1)}deg) scale(${sc})`;
            }
          }
          if (dragging || autoSpinSpeed !== 0 || targetYaw !== null || targetPitch !== null || targetRoll !== null) {
            _ttRaf = requestAnimationFrame(tick);
          } else {
            _ttRaf = null;
          }
        }
        let _ttRaf = null;
        function wakeLoop() {
          if (!_ttRaf) _ttRaf = requestAnimationFrame(tick);
        }

        window.vioraRotateCommand = function (cmd) {
          const t = String(cmd || "").toLowerCase();
          if (/\b(top|overhead|above|top of head|head)\b/.test(t) && /\b(top|above|see|view|show|look|rotate|tilt)\b/.test(t)) {
            autoSpinSpeed = 0; targetPitch = 88; targetRoll = 0;
            wakeLoop(); showToast("Showing top of head"); return true;
          }
          if (/\b(bottom|below|under|underside|rings?)\b/.test(t) && /\b(bottom|below|under|see|view|show|look|rotate|tilt|ring)\b/.test(t)) {
            autoSpinSpeed = 0; targetPitch = -88; targetRoll = 0;
            wakeLoop(); showToast("Showing below the rings"); return true;
          }
          if (/\b(spin|rotate fast|fast spin|360)\b/.test(t)) {
            autoSpinSpeed = 3.2; targetYaw = null; targetPitch = 0; targetRoll = 0;
            wakeLoop(); showToast("Spinning fast 360° ✦"); return true;
          }
          if (/\b(stop|halt|freeze)\b/.test(t) && autoSpinSpeed !== 0) {
            autoSpinSpeed = 0; showToast("Rotation stopped"); return true;
          }
          if (/\b(behind|back|turn around|rear)\b/.test(t)) {
            autoSpinSpeed = 0; targetYaw = 180; targetPitch = 0; targetRoll = 0;
            wakeLoop(); showToast("Turning to back view"); return true;
          }
          if (/\b(left)\b/.test(t) && /\b(turn|rotate|look|face|tilt|spin)\b/.test(t)) {
            autoSpinSpeed = 0; targetYaw = 270; targetPitch = 0; targetRoll = -8;
            wakeLoop(); showToast("Rotating left"); return true;
          }
          if (/\b(right)\b/.test(t) && /\b(turn|rotate|look|face|tilt|spin)\b/.test(t)) {
            autoSpinSpeed = 0; targetYaw = 90; targetPitch = 0; targetRoll = 8;
            wakeLoop(); showToast("Rotating right"); return true;
          }
          if (/\b(sideways|side|tilt side)\b/.test(t)) {
            autoSpinSpeed = 0; targetRoll = roll > 5 ? -24 : 24;
            wakeLoop(); showToast("Tilting sideways"); return true;
          }
          if (/\b(up|look up|tilt up)\b/.test(t) && /\b(look|tilt|rotate|move|turn|face)\b/.test(t)) {
            autoSpinSpeed = 0; targetPitch = 85; targetRoll = 0;
            wakeLoop(); showToast("Rotating up to top view"); return true;
          }
          if (/\b(down|look down|tilt down)\b/.test(t) && /\b(look|tilt|rotate|move|turn|face)\b/.test(t)) {
            autoSpinSpeed = 0; targetPitch = -85; targetRoll = 0;
            wakeLoop(); showToast("Rotating down below rings"); return true;
          }
          if (/\b(front|forward|center|reset)\b/.test(t) && /\b(face|turn|rotate|look|reset|front)\b/.test(t)) {
            autoSpinSpeed = 0; targetYaw = 0; targetPitch = 0; targetRoll = 0;
            wakeLoop(); showToast("Facing front"); return true;
          }
          return false;
        };

        let didDrag3d = false;
        let pointerActive3d = false;

        document.addEventListener("pointerdown", (e) => {
          const stage = e.target.closest("#viora-3d-stage");
          if (!stage || e.target.closest("button")) return;
          pointerActive3d = true;
          dragging = true;
          didDrag3d = false;
          autoSpinSpeed = 0;
          targetYaw = null;
          targetPitch = null;
          targetRoll = 0;
          roll = 0;
          lastX = e.clientX;
          lastY = e.clientY;
          wakeLoop();
        });

        document.addEventListener("pointermove", (e) => {
          if (!pointerActive3d || !dragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1) didDrag3d = true;
          yaw = (yaw + dx * 1.2 + 360) % 360;
          pitch = Math.max(-90, Math.min(90, pitch + dy * 1.0));
          roll = 0;
          lastX = e.clientX;
          lastY = e.clientY;
        });

        document.addEventListener("pointerup", () => {
          if (!pointerActive3d) return;
          pointerActive3d = false;
          dragging = false;
          roll = 0;
          targetRoll = 0;
          wakeLoop();
        });

        document.addEventListener("pointercancel", () => {
          pointerActive3d = false;
          dragging = false;
          roll = 0;
          targetRoll = 0;
        });
const mainForm = document.getElementById("form");
        if (mainForm) {
          mainForm.addEventListener("submit", () => {
            const inp = document.getElementById("input");
            if (inp && inp.value) window.vioraRotateCommand(inp.value);
          }, true);
        }

        requestAnimationFrame(tick);
      })();

      // ===== ADVANCED FEATURES: TTS VOICE, PIN, COPY, EXPORT, COMMAND PALETTE =====
      (function () {
        let ttsEnabled = false;
        try { ttsEnabled = localStorage.getItem("viora_tts") === "1"; } catch (_) {}

        let pinned = [];
        try { pinned = JSON.parse(localStorage.getItem("viora_pinned") || "[]"); } catch (_) {}

        const ttsBtn = document.getElementById("tts-toggle-btn");
        function syncTtsBtn() {
          if (!ttsBtn) return;
          ttsBtn.classList.toggle("active", ttsEnabled);
          ttsBtn.setAttribute("aria-pressed", String(ttsEnabled));
          ttsBtn.textContent = ttsEnabled ? "Voice: On ✦" : "Voice: Off";
        }
        syncTtsBtn();

        function speakText(text) {
          if (!("speechSynthesis" in window) || !text) return;
          try {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(text.slice(0, 600));
            const vSettings = window.vioraVoiceSettings || { uri: "", rate: 1.02, pitch: 1.12 };
            utter.rate = Number(vSettings.rate) || 1.02;
            utter.pitch = Number(vSettings.pitch) || 1.12;
            if (vSettings.uri) {
              const found = (window.speechSynthesis.getVoices() || []).find((v) => v.voiceURI === vSettings.uri);
              if (found) utter.voice = found;
            }
            const hero = document.getElementById("mascot-frame");
            const avatars = document.querySelectorAll(".msg.assistant .msg-avatar");
            const latest = avatars[avatars.length - 1];
            utter.onstart = () => {
              if (hero) hero.classList.add("talking");
              if (latest) latest.classList.add("talking");
            };
            utter.onend = utter.onerror = () => {
              if (hero) hero.classList.remove("talking");
              if (latest) latest.classList.remove("talking");
            };
            window.speechSynthesis.speak(utter);
          } catch (_) {}
        }

        if (ttsBtn) {
          ttsBtn.addEventListener("click", () => {
            ttsEnabled = !ttsEnabled;
            try { localStorage.setItem("viora_tts", ttsEnabled ? "1" : "0"); } catch (_) {}
            syncTtsBtn();
            showToast(ttsEnabled ? "Voice replies enabled" : "Voice replies muted");
            if (!ttsEnabled && "speechSynthesis" in window) window.speechSynthesis.cancel();
          });
        }

        // Pinned replies renderer
        function renderPinned() {
          const list = document.getElementById("pinned-list");
          if (!list) return;
          if (!pinned.length) {
            list.innerHTML = '<div class="pinned-empty">No pinned replies yet.</div>';
            return;
          }
          list.innerHTML = pinned.map((txt, idx) =>
            `<div class="pinned-item"><span title="${txt.replace(/"/g, '&quot;')}">${txt.replace(/</g, '&lt;')}</span><button type="button" class="pinned-rm" data-pin-rm="${idx}" aria-label="Unpin">×</button></div>`
          ).join("");
        }
        renderPinned();

        document.addEventListener("click", (e) => {
          const rm = e.target.closest("[data-pin-rm]");
          if (rm) {
            const idx = Number(rm.getAttribute("data-pin-rm"));
            pinned.splice(idx, 1);
            try { localStorage.setItem("viora_pinned", JSON.stringify(pinned)); } catch (_) {}
            renderPinned();
            showToast("Removed pinned reply");
          }
        });

        // Attach Copy / Speak / Pin action bar to every assistant message automatically
        const chatObs = new MutationObserver(() => {
          document.querySelectorAll(".msg.assistant").forEach((msg) => {
            if (msg.querySelector(".msg-actions") || msg.querySelector(".typing-row")) return;
            const body = msg.querySelector(".msg-body");
            if (!body) return;
            const txt = (body.innerText || "").replace(/^Viora\s*/i, "").trim();
            if (!txt) return;

            const bar = document.createElement("div");
            bar.className = "msg-actions";
            bar.innerHTML = `
              <button type="button" class="msg-act-btn" data-act="copy">Copy</button>
              <button type="button" class="msg-act-btn" data-act="speak">Speak</button>
              <button type="button" class="msg-act-btn" data-act="pin">Pin</button>
            `;
            bar.addEventListener("click", (ev) => {
              const btn = ev.target.closest(".msg-act-btn");
              if (!btn) return;
              const act = btn.getAttribute("data-act");
              if (act === "copy") {
                navigator.clipboard?.writeText(txt).catch(() => {});
                showToast("Copied reply");
              } else if (act === "speak") {
                speakText(txt);
                showToast("Reading reply aloud…");
              } else if (act === "pin") {
                pinned.unshift(txt.slice(0, 140));
                pinned = pinned.slice(0, 12);
                try { localStorage.setItem("viora_pinned", JSON.stringify(pinned)); } catch (_) {}
                renderPinned();
                showToast("Pinned to side panel");
              }
            });
            body.appendChild(bar);

            if (ttsEnabled) speakText(txt);
          });
        });
        const chatRoot = document.getElementById("chat") || document.body; chatObs.observe(chatRoot, { childList: true, subtree: true });

        // Export chat transcript (.txt)
        document.getElementById("export-chat-btn")?.addEventListener("click", () => {
          const msgs = Array.from(document.querySelectorAll(".msg"));
          if (!msgs.length) { showToast("No messages to export yet"); return; }
          const lines = ["VIORA | StarBullet Tech — Chat Transcript", "=================================", ""];
          msgs.forEach((m) => {
            const role = m.classList.contains("user") ? "You" : "Viora";
            const clone = m.querySelector(".msg-body")?.cloneNode(true);
            clone?.querySelector(".msg-actions")?.remove();
            lines.push(role + ":");
            lines.push((clone?.innerText || "").trim());
            lines.push("");
          });
          const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "VIORA_chat_transcript.txt";
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          showToast("Exported VIORA_chat_transcript.txt");
        });

        // Quick Command Palette (Ctrl+K / Cmd+K)
        const COMMANDS = [
          { label: "Open Live Chat", hint: "Live Voice", run: () => window.openFreeTalk?.() },
          { label: "Toggle Clap-to-Wake", hint: "Mic Sensor", run: () => document.getElementById("clap-toggle-btn")?.click() },
          { label: "Trigger Words Manager", hint: "Back-end", run: () => window.openTriggerManager?.() },
          { label: "Wake up VIORA", hint: "Voice / Talk", run: () => document.getElementById("wake-viora-btn")?.click() },
          { label: "Rotate Fast 360°", hint: "3D Motion", run: () => window.vioraRotateCommand?.("spin fast") },
          { label: "Turn Left", hint: "3D Motion", run: () => window.vioraRotateCommand?.("turn left") },
          { label: "Turn Right", hint: "3D Motion", run: () => window.vioraRotateCommand?.("turn right") },
          { label: "Turn Around (Back)", hint: "3D Motion", run: () => window.vioraRotateCommand?.("turn around") },
          { label: "View Top of Head", hint: "3D Sphere", run: () => window.vioraRotateCommand?.("show top of head") },
          { label: "View Below Rings", hint: "3D Sphere", run: () => window.vioraRotateCommand?.("show below rings") },
          { label: "Tilt Up / Down", hint: "3D Motion", run: () => window.vioraRotateCommand?.("look up") },
          { label: "Tilt Sideways", hint: "3D Motion", run: () => window.vioraRotateCommand?.("sideways") },
          { label: "Face Front (Reset)", hint: "3D Motion", run: () => window.vioraRotateCommand?.("face front") },
          { label: "Start New Chat", hint: "Reset", run: () => document.getElementById("side-new-chat")?.click() },
          { label: "Toggle Voice Replies (TTS)", hint: "Audio", run: () => document.getElementById("tts-toggle-btn")?.click() },
          { label: "Export Chat Transcript (.txt)", hint: "Download", run: () => document.getElementById("export-chat-btn")?.click() },
          { label: "Toggle Dark / Light Theme", hint: "Display", run: () => document.getElementById("theme-toggle")?.click() },
          { label: "Open Side Menu Drawer", hint: "Panel", run: () => document.getElementById("menu-btn")?.click() },
          { label: "Check System Status", hint: "Command", run: () => document.querySelector('[data-cmd="Give me my system status"]')?.click() },
          { label: "Read My Notes", hint: "Command", run: () => document.querySelector('[data-cmd="Read my notes"]')?.click() },
          { label: "Switch Font → Playfair Serif", hint: "Font", run: () => document.querySelector('[data-font-choice="playfair"]')?.click() },
          { label: "Switch Font → Great Vibes Script", hint: "Font", run: () => document.querySelector('[data-font-choice="greatvibes"]')?.click() },
          { label: "Switch Font → Orbitron Sci-Fi", hint: "Font", run: () => document.querySelector('[data-font-choice="orbitron"]')?.click() },
          { label: "Switch Accent → Orchid Purple", hint: "Theme", run: () => document.querySelector('[data-accent="orchid"]')?.click() },
          { label: "Switch Accent → Amethyst Mist", hint: "Theme", run: () => document.querySelector('[data-accent="amethyst"]')?.click() }
        ];
        const backdrop = document.getElementById("cmdk-backdrop");
        const cmdInput = document.getElementById("cmdk-input");
        const cmdList = document.getElementById("cmdk-list");

        function renderCmdk(q) {
          const query = (q || "").toLowerCase().trim();
          const items = COMMANDS.filter((c) => !query || c.label.toLowerCase().includes(query) || c.hint.toLowerCase().includes(query));
          cmdList.innerHTML = items.map((c, i) => `<button type="button" class="cmdk-item" data-cmdi="${COMMANDS.indexOf(c)}"><span>${c.label}</span><small>${c.hint}</small></button>`).join("") || '<div class="pinned-empty" style="padding:12px;">No matching commands.</div>';
        }
        function openCmdk() {
          backdrop?.classList.add("open");
          cmdInput.value = "";
          renderCmdk("");
          setTimeout(() => cmdInput?.focus(), 40);
        }
        function closeCmdk() {
          backdrop?.classList.remove("open");
        }
        document.getElementById("open-cmdk-btn")?.addEventListener("click", openCmdk);
        backdrop?.addEventListener("click", (e) => { if (e.target === backdrop) closeCmdk(); });
        cmdInput?.addEventListener("input", () => renderCmdk(cmdInput.value));
        cmdList?.addEventListener("click", (e) => {
          const btn = e.target.closest("[data-cmdi]");
          if (!btn) return;
          const cmd = COMMANDS[Number(btn.getAttribute("data-cmdi"))];
          closeCmdk();
          cmd?.run();
        });
        document.addEventListener("keydown", (e) => {
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            backdrop?.classList.contains("open") ? closeCmdk() : openCmdk();
          } else if (e.key === "Escape" && backdrop?.classList.contains("open")) {
            closeCmdk();
          }
        });

        // Floating Scroll-to-Bottom pill
        const chatEl = document.getElementById("chat");
        const scrollBtn = document.getElementById("scroll-bottom-btn");
        if (chatEl && scrollBtn) {
          chatEl.addEventListener("scroll", () => {
            const away = chatEl.scrollHeight - chatEl.scrollTop - chatEl.clientHeight > 140;
            scrollBtn.classList.toggle("show", away);
          });
          scrollBtn.addEventListener("click", () => {
            chatEl.scrollTo({ top: chatEl.scrollHeight, behavior: "smooth" });
          });
        }
      })();

      // ===== FREE TALK PHONE-CALL ENGINE =====
      (function () {
        const overlay = document.getElementById("ft-overlay");
        const orb = document.getElementById("ft-orb-wrap");
        const stateEl = document.getElementById("ft-state");
        const transEl = document.getElementById("ft-transcript");
        const timerEl = document.getElementById("ft-call-timer");
        const micBtn = document.getElementById("ft-mic-btn");
        const micLabel = document.getElementById("ft-mic-label");
        const modeBtn = document.getElementById("ft-mode-btn");
        const modeLabel = document.getElementById("ft-mode-label");
        const speakerBtn = document.getElementById("ft-speaker-btn");
        const speakerLabel = document.getElementById("ft-speaker-label");
        const audioLabel = document.getElementById("ft-audio-label");
        const volSlider = document.getElementById("ft-vol-slider");
        const volPct = document.getElementById("ft-vol-pct");

        let isOpen = false;
        let muted = false;
        let autoTalk = true;      // Auto hands-free loop vs Tap-to-talk
        let speakerMode = true;   // true = Speaker (100%), false = Earpiece (35%)
        let volume = 1.0;
        let listening = false;
        let recog = null;
        let callSeconds = 0;
        let timerId = null;

        function fmtTimer(sec) {
          const m = String(Math.floor(sec / 60)).padStart(2, "0");
          const s = String(sec % 60).padStart(2, "0");
          return m + ":" + s;
        }

        function craftReply(userText) {
          const t = String(userText || "").trim();
          const low = t.toLowerCase();
          if (/\b(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(low)) {
            return "Hey there! I'm VIORA, right here on the line with you. What's on your mind?";
          }
          if (/\b(who made you|creator|founder|bismark|starbullet|star bullet|starturex|startorex|community)\b/.test(low)) {
            return "I'm VIORA, created by Bismark Dogbey · StarBullet Tech.";
          }
          if (/\b(how are you)\b/.test(low)) {
            return "Doing great and loving our chat! How are you doing today?";
          }
          if (/\b(time)\b/.test(low)) {
            return "It's " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + " right now.";
          }
          if (/\b(bye|goodbye|hang up|end call)\b/.test(low)) {
            setTimeout(closeFreeTalk, 2000);
            return "Talk to you soon! Hanging up now.";
          }
          return "I heard you say: \"" + t + "\". Tell me more — I'm right here listening.";
        }

        function speakReply(replyText) {
          orb.classList.remove("listening");
          orb.classList.add("speaking");
          stateEl.textContent = "VIORA is speaking…";
          transEl.textContent = replyText;

          if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(replyText);
            u.rate = 1.02;
            u.pitch = 1.08;
            u.volume = speakerMode ? volume : Math.min(0.4, volume * 0.45);
            u.onend = u.onerror = () => {
              orb.classList.remove("speaking");
              if (isOpen && autoTalk && !muted) {
                stateEl.textContent = "Listening…";
                setTimeout(startListening, 320);
              } else if (isOpen) {
                stateEl.textContent = muted ? "Mic muted" : "Tap mic to speak";
              }
            };
            window.speechSynthesis.speak(u);
          } else {
            setTimeout(() => {
              orb.classList.remove("speaking");
              stateEl.textContent = muted ? "Mic muted" : "Tap mic to speak";
            }, Math.min(3800, Math.max(1600, replyText.length * 42)));
          }
        }

        function stopListening() {
          listening = false;
          orb?.classList.remove("listening");
          try { recog?.stop(); } catch (_) {}
        }

        function startListening() {
          if (muted || !isOpen) return;
          const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
          if (!SR) {
            stateEl.textContent = "Voice mic not supported in this browser";
            return;
          }
          stopListening();
          recog = new SR();
          recog.lang = "en-US";
          recog.interimResults = true;
          recog.continuous = false;

          recog.onstart = () => {
            listening = true;
            orb.classList.add("listening");
            orb.classList.remove("speaking");
            stateEl.textContent = "Listening…";
          };
          recog.onresult = (e) => {
            let txt = "";
            for (let i = e.resultIndex; i < e.results.length; i++) txt += e.results[i][0].transcript;
            transEl.textContent = txt;
            if (e.results[e.results.length - 1].isFinal) {
              stopListening();
              if (window.matchVioraTrigger) window.matchVioraTrigger(txt);
              vioraAsk(txt, "chatbot").then((r) => { if (isOpen) speakReply(r); });
            }
          };
          recog.onerror = () => {
            stopListening();
            if (isOpen && !muted) stateEl.textContent = "Tap mic to speak again";
          };
          recog.onend = () => { listening = false; orb?.classList.remove("listening"); };
          try { recog.start(); } catch (_) {}
        }

        window.openFreeTalk = function () {
          try { if (typeof closeSidebar === "function") closeSidebar(); } catch (_) {}
          document.getElementById("sidebar")?.classList.remove("open");
          const _scrim = document.getElementById("scrim");
          if (_scrim) _scrim.classList.remove("open", "active");
          document.body.classList.add("ft-calling");
          isOpen = true;
          muted = false;
          callSeconds = 0;
          if (timerEl) timerEl.textContent = "00:00";
          clearInterval(timerId);
          timerId = setInterval(() => {
            callSeconds += 1;
            if (timerEl) timerEl.textContent = fmtTimer(callSeconds);
          }, 1000);
          if (micBtn) micBtn.classList.remove("muted");
          if (micLabel) micLabel.textContent = "Mute";
          if (overlay) {
            overlay.classList.add("open");
            overlay.style.display = "flex";
            overlay.setAttribute("aria-hidden", "false");
          }
          if (stateEl) stateEl.textContent = autoTalk ? "Connected · Live Chat" : "Connected · Tap to Talk";
          if (transEl) transEl.textContent = "Connected to VIORA. Speak or type below anytime.";
          if (autoTalk) setTimeout(startListening, 420);
        };

        function closeFreeTalk() {
          isOpen = false;
          clearInterval(timerId);
          stopListening();
          if ("speechSynthesis" in window) window.speechSynthesis.cancel();
          orb.classList.remove("speaking", "listening");
          if (overlay) { overlay.classList.remove("open"); overlay.style.display = ""; overlay.setAttribute("aria-hidden", "true"); }
          document.body.classList.remove("ft-calling");
        }

        document.addEventListener("click", (e) => {
          if (e.target.closest("#open-freetalk-btn, #side-freetalk-btn")) { window.openFreeTalk(); return; }
          if (e.target.closest("#ft-close-btn")) { closeFreeTalk(); return; }
        });

        micBtn?.addEventListener("click", () => {
          muted = !muted;
          micBtn.classList.toggle("muted", muted);
          micLabel.textContent = muted ? "Unmute" : "Mute";
          if (muted) {
            stopListening();
            stateEl.textContent = "Mic muted";
          } else {
            stateEl.textContent = "Listening…";
            startListening();
          }
        });

        modeBtn?.addEventListener("click", () => {
          autoTalk = !autoTalk;
          modeBtn.classList.toggle("active", autoTalk);
          modeLabel.textContent = autoTalk ? "Auto Talk" : "Tap Talk";
          stateEl.textContent = autoTalk ? "Hands-Free Auto Talk on" : "Tap-to-Talk mode on";
          if (autoTalk && !muted && !listening) startListening();
        });

        speakerBtn?.addEventListener("click", () => {
          speakerMode = !speakerMode;
          speakerBtn.classList.toggle("active", speakerMode);
          speakerLabel.textContent = speakerMode ? "Speaker" : "Earpiece";
          audioLabel.textContent = speakerMode ? "Speaker" : "Earpiece";
          const pct = speakerMode ? 100 : 35;
          volSlider.value = String(pct);
          volPct.textContent = pct + "%";
          volume = pct / 100;
          showToast(speakerMode ? "Switched to Speaker mode" : "Switched to Earpiece mode");
        });

        volSlider?.addEventListener("input", () => {
          const v = Number(volSlider.value);
          volume = v / 100;
          volPct.textContent = v + "%";
          speakerMode = v >= 55;
          speakerBtn?.classList.toggle("active", speakerMode);
          speakerLabel.textContent = speakerMode ? "Speaker" : "Earpiece";
          audioLabel.textContent = speakerMode ? "Speaker" : "Earpiece";
        });

        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape" && isOpen) closeFreeTalk();
        });
      })();

      // ===== TRIGGER WORDS BACK-END ENGINE =====
      (function () {
        const DEFAULT_TRIGGERS = [
          { phrase: "hey viora", action: "wake", desc: "If you say this, VIORA wakes up, flares her star, lights her core, and gets ready to listen.", custom: true },
          { phrase: "clap hands 👏", action: "wake", desc: "Turn on Clap Wake in Advanced Tools — then clap sharply near your mic to wake VIORA instantly with her star flare and greeting." },
          { phrase: "wake up", action: "wake", desc: "Wakes the app up and animates VIORA's glowing eyes, mouth, and top-right star." },
          { phrase: "free talk", action: "freetalk", desc: "Opens the hands-free Live Voice conversation mode so you can talk freely back and forth." },
          { phrase: "turn around", action: "back", desc: "Spins VIORA 180° so you can inspect her back panel and rear power core." },
          { phrase: "top of head", action: "top", desc: "Rotates the 3D view straight above to show the top of VIORA's head and fin-ears." },
          { phrase: "below rings", action: "bottom", desc: "Rotates the 3D view underneath to reveal her glowing underside thruster and rings." },
          { phrase: "spin fast", action: "spin", desc: "Starts a continuous fast 360° spin across all angles." },
          { phrase: "turn left", action: "left", desc: "Turns VIORA swiftly to her left side profile." },
          { phrase: "turn right", action: "right", desc: "Turns VIORA swiftly to her right side profile." },
          { phrase: "sideways", action: "sideways", desc: "Tilts VIORA playfully sideways." },
          { phrase: "face front", action: "front", desc: "Resets VIORA straight forward facing you." },
          { phrase: "system status", action: "status", desc: "Unlocks and displays your live VIORA system status summary." },
          { phrase: "my notes", action: "notes", desc: "Opens and reads back your saved notes." }
        ];

        let triggers = [];
        try {
          const saved = JSON.parse(localStorage.getItem("viora_triggers") || "null");
          triggers = Array.isArray(saved) && saved.length ? saved : DEFAULT_TRIGGERS.slice();
        } catch (_) {
          triggers = DEFAULT_TRIGGERS.slice();
        }

        function saveTriggers() {
          try { localStorage.setItem("viora_triggers", JSON.stringify(triggers)); } catch (_) {}
        }

        function runTriggerAction(item) {
          if (!item) return false;
          switch (item.action) {
            case "wake":
              document.getElementById("wake-viora-btn")?.click();
              return true;
            case "freetalk":
              window.openFreeTalk?.();
              return true;
            case "back":     window.vioraRotateCommand?.("turn around"); return true;
            case "top":      window.vioraRotateCommand?.("show top of head"); return true;
            case "bottom":   window.vioraRotateCommand?.("show below rings"); return true;
            case "left":     window.vioraRotateCommand?.("turn left"); return true;
            case "right":    window.vioraRotateCommand?.("turn right"); return true;
            case "sideways": window.vioraRotateCommand?.("sideways"); return true;
            case "spin":     window.vioraRotateCommand?.("spin fast"); return true;
            case "front":    window.vioraRotateCommand?.("face front"); return true;
            case "status":   document.querySelector('[data-cmd="Give me my system status"]')?.click(); return true;
            case "notes":    document.querySelector('[data-cmd="Read my notes"]')?.click(); return true;
            case "custom":
              showToast(item.desc || ("Triggered: " + item.phrase));
              try {
                if (typeof appendMessage === "function") {
                  appendMessage("assistant", "<p>" + (item.desc || ("Unlocked custom command: " + item.phrase)).replace(/</g, "&lt;") + "</p>", item.desc || item.phrase);
                }
              } catch (_) {}
              return true;
            default:
              return false;
          }
        }

        window.matchVioraTrigger = function (text) {
          const low = String(text || "").toLowerCase();
          for (const t of triggers) {
            if (t.phrase && low.includes(t.phrase.toLowerCase())) {
              runTriggerAction(t);
              return t;
            }
          }
          return null;
        };

        const backdrop = document.getElementById("tw-backdrop");
        const listEl = document.getElementById("tw-list");
        const formEl = document.getElementById("tw-add-form");

        function renderTriggers() {
          if (!listEl) return;
          listEl.innerHTML = triggers.map((t, i) => `
            <div class="tw-row">
              <div>
                <span class="tw-word">"${String(t.phrase).replace(/</g, "&lt;")}"</span>
                <div class="tw-desc">${String(t.desc || "Unlocks the mapped special action: " + t.action).replace(/</g, "&lt;")}</div>
              </div>
              <div class="tw-actions">
                <button type="button" class="tw-btn-sm" data-tw-try="${i}">Try</button>
                <button type="button" class="tw-btn-sm del" data-tw-del="${i}" aria-label="Delete trigger">×</button>
              </div>
            </div>
          `).join("");
        }

        window.openTriggerManager = function () {
          renderTriggers();
          backdrop?.classList.add("open");
        };
        function closeTriggerManager() {
          backdrop?.classList.remove("open");
        }

        document.addEventListener("click", (e) => {
          if (e.target.closest("#open-tw-btn")) { window.openTriggerManager(); return; }
          if (e.target.closest("#tw-close-btn") || e.target === backdrop) { closeTriggerManager(); return; }
          const tryBtn = e.target.closest("[data-tw-try]");
          if (tryBtn) {
            const item = triggers[Number(tryBtn.getAttribute("data-tw-try"))];
            closeTriggerManager();
            runTriggerAction(item);
            return;
          }
          const delBtn = e.target.closest("[data-tw-del]");
          if (delBtn) {
            triggers.splice(Number(delBtn.getAttribute("data-tw-del")), 1);
            saveTriggers();
            renderTriggers();
            showToast("Trigger word removed");
          }
        });

        formEl?.addEventListener("submit", (e) => {
          e.preventDefault();
          const phrase = (document.getElementById("tw-phrase-input")?.value || "").trim().toLowerCase();
          const action = document.getElementById("tw-action-select")?.value || "wake";
          const descRaw = (document.getElementById("tw-desc-input")?.value || "").trim();
          if (!phrase) return;
          const desc = descRaw || ("If you say \"" + phrase + "\", VIORA triggers: " + action + ".");
          triggers.unshift({ phrase, action, desc });
          saveTriggers();
          formEl.reset();
          renderTriggers();
          showToast('Added trigger: "' + phrase + '"');
        });

        // Safely run non-conflicting trigger actions AFTER submit (no double-send recursion!)
        const mainFormTw = document.getElementById("form");
        if (mainFormTw) {
          mainFormTw.addEventListener("submit", () => {
            const inp = document.getElementById("input");
            const val = inp ? inp.value.trim() : "";
            if (!val) return;
            setTimeout(() => {
              const low = val.toLowerCase();
              for (const t of triggers) {
                if (!t.phrase || !low.includes(t.phrase.toLowerCase())) continue;
                // Avoid re-triggering status/notes since sendCommand already answered them
                if (t.action === "status" || t.action === "notes") return;
                runTriggerAction(t);
                return;
              }
            }, 60);
          });
        }

        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape" && backdrop?.classList.contains("open")) closeTriggerManager();
        });
      })();

      // ===== CLAP-TO-WAKE SENSOR ENGINE (WEB AUDIO API) =====
      (function () {
        let clapEnabled = false;
        let audioCtx = null;
        let stream = null;
        let analyser = null;
        let rafId = null;
        let lastClapTs = 0;
        let ambient = 0.015;

        const btn = document.getElementById("clap-toggle-btn");
        function syncBtn() {
          if (!btn) return;
          btn.classList.toggle("active", clapEnabled);
          btn.setAttribute("aria-pressed", String(clapEnabled));
          btn.textContent = clapEnabled ? "Clap Wake: On 👏" : "Clap Wake: Off";
        }

        function stopClap() {
          clapEnabled = false;
          if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
          if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
          if (audioCtx) { try { audioCtx.close(); } catch (_) {} audioCtx = null; }
          analyser = null;
          syncBtn();
        }

        function wakeFromClap() {
          const frame = document.getElementById("mascot-frame");
          if (frame) {
            frame.classList.add("awake", "talking");
            setTimeout(() => frame.classList.remove("talking"), 2200);
            setTimeout(() => frame.classList.remove("awake"), 3600);
          }
          try { if (typeof playChime === "function") playChime("reply"); } catch (_) {}
          try { if (typeof setStatus === "function") setStatus("online", "Clap detected · Viora is awake ✦"); } catch (_) {}
          const ht = document.getElementById("hud-telemetry-text");
          if (ht) {
            ht.textContent = "CLAP DETECTED · AWAKE";
            setTimeout(() => { if (ht) ht.textContent = "CORE ONLINE · NEURAL LINK READY"; }, 3600);
          }
          try { if (typeof showToast === "function") showToast("Clap detected! VIORA is awake."); } catch (_) {}
          if ("speechSynthesis" in window) {
            try {
              window.speechSynthesis.cancel();
              const u = new SpeechSynthesisUtterance("Hey, I'm VIORA, created by Bismark Dogbey, StarBullet Tech.");
              u.rate = 1.04; u.pitch = 1.08;
              window.speechSynthesis.speak(u);
            } catch (_) {}
          }
        }

        async function startClap() {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            showToast("Microphone access isn't supported in this browser.");
            return;
          }
          try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false } });
            const AC = window.AudioContext || window.webkitAudioContext;
            audioCtx = new AC();
            const src = audioCtx.createMediaStreamSource(stream);
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 512;
            src.connect(analyser);
            clapEnabled = true;
            ambient = 0.015;
            syncBtn();
            showToast("Clap Wake is On — clap sharply to wake VIORA!");

            const buf = new Uint8Array(analyser.fftSize);
            function listen() {
              if (!clapEnabled || !analyser) return;
              analyser.getByteTimeDomainData(buf);
              let sumSq = 0;
              let peak = 0;
              for (let i = 0; i < buf.length; i++) {
                const v = (buf[i] - 128) / 128;
                const av = Math.abs(v);
                if (av > peak) peak = av;
                sumSq += v * v;
              }
              const rms = Math.sqrt(sumSq / buf.length);
              // Slow moving ambient baseline
              ambient = ambient * 0.96 + rms * 0.04;
              const now = performance.now();
              // Sharp transient clap spike well above ambient noise floor
              if (peak > 0.58 && rms > Math.max(0.14, ambient * 4.2) && now - lastClapTs > 1600) {
                lastClapTs = now;
                wakeFromClap();
              }
              rafId = requestAnimationFrame(listen);
            }
            rafId = requestAnimationFrame(listen);
          } catch (_) {
            stopClap();
            showToast("Mic permission denied — allow mic access to use Clap Wake.");
          }
        }

        if (btn) {
          btn.addEventListener("click", () => {
            if (clapEnabled) {
              stopClap();
              showToast("Clap Wake turned off");
            } else {
              startClap();
            }
          });
        }
        syncBtn();
      })();

// =====================================================================
// GLOBAL STABILITY & ZERO-GLITCH GUARD
// Catches unexpected runtime errors cleanly and pauses non-essential
// animations while typing inside the input box.
// =====================================================================
(function () {
  window.addEventListener("error", (ev) => {
    // Prevent silent crashes from halting the UI
    if (ev && ev.message) {
      console.warn("[VIORA Guard] Caught error:", ev.message);
    }
  });

  // Pause heavy visual motion smoothly while user is actively typing
  document.addEventListener("focusin", (e) => {
    if (e.target && (e.target.id === "input" || e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
      document.documentElement.classList.add("is-typing");
    }
  });
  document.addEventListener("focusout", () => {
    document.documentElement.classList.remove("is-typing");
  });
})();

// ===== OPENING INTERFACE: VIORA 3-SLIDE INTRO SLIDESHOW =====
(function () {
  const splash = document.getElementById("viora-splash");
  const skipBtn = document.getElementById("viora-skip-btn");
  const loaderBar = document.getElementById("viora-loader-bar");
  const slides = Array.from(document.querySelectorAll(".viora-slide"));
  const dots = Array.from(document.querySelectorAll(".viora-slide-dot"));
  if (!splash || !slides.length) return;

  const durations = [2000, 2200, 1800];
  let idx = 0;
  let timer = null;
  let closed = false;

  const typeEl = document.getElementById("viora-type-text");
  const typeCursor = document.getElementById("viora-type-cursor");
  let typeTimer = null;

  function runTypewriter() {
    if (!typeEl) return;
    if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
    const word = "VIORA";
    let pos = 0;
    typeEl.textContent = "";
    if (typeCursor) typeCursor.classList.remove("is-done");
    typeTimer = setInterval(() => {
      if (closed || idx !== 0) {
        clearInterval(typeTimer);
        typeTimer = null;
        return;
      }
      pos += 1;
      typeEl.textContent = word.slice(0, pos);
      if (pos >= word.length) {
        clearInterval(typeTimer);
        typeTimer = null;
        setTimeout(() => { if (typeCursor) typeCursor.classList.add("is-done"); }, 420);
      }
    }, 170);
  }

  function showSlide(nextIdx) {
    if (closed) return;
    if (timer) { clearTimeout(timer); timer = null; }
    if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
    idx = nextIdx;
    slides.forEach((el, i) => el.classList.toggle("is-active", i === idx));
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === idx));

    if (idx === 0) runTypewriter();

    if (idx === slides.length - 1 && loaderBar) {
      loaderBar.style.width = "0%";
      requestAnimationFrame(() => {
        requestAnimationFrame(() => { loaderBar.style.width = "100%"; });
      });
    }

    timer = setTimeout(() => {
      if (idx < slides.length - 1) {
        showSlide(idx + 1);
      } else {
        dismissSplash();
      }
    }, durations[idx] || 1800);
  }

  function dismissSplash() {
    if (closed) return;
    closed = true;
    if (timer) { clearTimeout(timer); timer = null; }
    splash.classList.add("is-leaving");
    splash.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      splash.classList.add("is-hidden");
    }, 280);
  }

  if (skipBtn) skipBtn.addEventListener("click", (e) => { e.stopPropagation(); dismissSplash(); });
  dots.forEach((dot) => {
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      const target = Number(dot.getAttribute("data-go"));
      if (!Number.isNaN(target)) showSlide(target);
    });
  });
  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (!closed && tag !== "INPUT" && tag !== "TEXTAREA" && (e.key === "Enter" || e.key === "Escape")) {
      e.preventDefault();
      dismissSplash();
    }
  });

  window.vioraReplayIntro = function () {
    closed = false;
    if (timer) { clearTimeout(timer); timer = null; }
    splash.classList.remove("is-hidden", "is-leaving");
    splash.removeAttribute("aria-hidden");
    showSlide(0);
  };

  showSlide(0);
})();

// ===== VIORA SUITE v2: REPLAY, VOICE STUDIO, REMINDERS, MOOD, SEARCH, PWA =====
(function () {
  // --- 1. Live Mood-Reactive Edge Glow ---
  function syncMood(mood) {
    document.documentElement.setAttribute("data-mood", mood || "idle");
  }
  window.vioraSetMood = syncMood;
  syncMood("idle");

  // Automatically track talking / listening states via lightweight status observation
  const statusEl = document.getElementById("status-text");
  if (statusEl && "MutationObserver" in window) {
    const moodObs = new MutationObserver(() => {
      const t = (statusEl.textContent || "").toLowerCase();
      if (t.includes("speak")) syncMood("speaking");
      else if (t.includes("listen") || t.includes("record")) syncMood("listening");
      else if (t.includes("think") || t.includes("search")) syncMood("thinking");
      else syncMood("idle");
    });
    moodObs.observe(statusEl, { childList: true, characterData: true, subtree: true });
  }

  // --- 2. Replay Intro Button ---
  const replayBtn = document.getElementById("replay-intro-btn");
  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      const sb = document.getElementById("sidebar");
      const scrim = document.getElementById("scrim");
      if (sb) sb.classList.remove("open");
      if (scrim) scrim.classList.remove("open", "active");
      if (typeof window.vioraReplayIntro === "function") {
        window.vioraReplayIntro();
      }
    });
  }

  // --- 3. Voice Studio (Feminine Voice Selector + Speed & Pitch Tuner) ---
  const vSel = document.getElementById("voice-select");
  const vRate = document.getElementById("voice-rate");
  const vPitch = document.getElementById("voice-pitch");
  const vRateVal = document.getElementById("voice-rate-val");
  const vPitchVal = document.getElementById("voice-pitch-val");
  const vTestBtn = document.getElementById("voice-test-btn");

  const vSettings = { uri: "", rate: 1.02, pitch: 1.12 };
  try {
    vSettings.uri = localStorage.getItem("viora-voice-uri") || "";
    const sr = parseFloat(localStorage.getItem("viora-voice-rate") || "");
    const sp = parseFloat(localStorage.getItem("viora-voice-pitch") || "");
    if (!Number.isNaN(sr)) vSettings.rate = Math.min(1.4, Math.max(0.7, sr));
    if (!Number.isNaN(sp)) vSettings.pitch = Math.min(1.4, Math.max(0.8, sp));
  } catch (_) {}
  window.vioraVoiceSettings = vSettings;

  function saveVoiceSettings() {
    try {
      localStorage.setItem("viora-voice-uri", vSettings.uri);
      localStorage.setItem("viora-voice-rate", String(vSettings.rate));
      localStorage.setItem("viora-voice-pitch", String(vSettings.pitch));
    } catch (_) {}
  }

  const femHintRe = /female|samantha|victoria|karen|tessa|zira|hazel|fiona|moira|serena|aria|jenny|sonia|libby|emma|ava|allison|susan|heera|veena|lekha|talia|elsa|paulina|monica|amelie|alice|anna/i;
  const royalVoices = [
    { id: "royal:amethyst", key: "amethyst", name: "Amethyst", label: "👑 Royal Amethyst (Poised British)",            lang: "en-GB", rate: 0.94, pitch: 1.04, gender: "f" },
    { id: "royal:violet",   key: "violet",   name: "Violet",   label: "👑 Royal Violet (Graceful British)",            lang: "en-GB", rate: 0.91, pitch: 1.08, gender: "f" },
    { id: "royal:orchid",   key: "orchid",   name: "Orchid",   label: "👑 Royal Orchid (Smooth American)",             lang: "en-US", rate: 0.96, pitch: 1.06, gender: "f" },
    { id: "royal:lavender", key: "lavender", name: "Lavender", label: "👑 Royal Lavender (Soft & Calming American)",   lang: "en-US", rate: 0.89, pitch: 1.03, gender: "f" },
    { id: "royal:iris",     key: "iris",     name: "Iris",     label: "👑 Royal Iris (Elegant Nigerian)",              lang: "en-NG", rate: 0.95, pitch: 1.05, gender: "f" },
    { id: "royal:plum",     key: "plum",     name: "Plum",     label: "👑 Royal Plum (Rich South African)",            lang: "en-ZA", rate: 0.92, pitch: 0.98, gender: "f" }
  ];

  function findVoiceForLang(langPref, gender) {
    if (!("speechSynthesis" in window)) return null;
    const list = window.speechSynthesis.getVoices() || [];
    if (!list.length) return null;
    const pref = (langPref || "").toLowerCase();
    const prefix = pref.split("-")[0];
    let match = list.find((v) => v.lang.toLowerCase() === pref && (gender === "m" ? maleHintRe.test(v.name) : femHintRe.test(v.name)));
    if (!match) match = list.find((v) => v.lang.toLowerCase() === pref);
    if (!match) match = list.find((v) => v.lang.toLowerCase().startsWith(prefix) && femHintRe.test(v.name));
    if (!match) match = findVoiceForGender(gender || "f");
    return match || list[0];
  }

  function speakRoyalSample(rv) {
    if (!("speechSynthesis" in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(`I am Royal Voice ${rv.name} — ${rv.label.replace(/^👑 Royal [A-Za-z]+ \((.+)\)$/, "$1")}.`);
      u.rate = rv.rate; u.pitch = rv.pitch; u.lang = rv.lang;
      const match = findVoiceForLang(rv.lang, rv.gender);
      if (match) u.voice = match;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  window.vioraRoyalVoiceCommand = function (raw) {
    const low = String(raw || "").toLowerCase();
    if (/\bpreview\s+royal\s+voices?\b/.test(low)) {
      if ("speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
        royalVoices.forEach((rv) => speakRoyalSample(rv));
      }
      if (typeof showToast === "function") showToast("Previewing all 6 Royal Voices…");
      return true;
    }
    const m = low.match(/\broyal\s+voice\s+(amethyst|violet|orchid|lavender|iris|plum)\b/);
    if (m) {
      const rv = royalVoices.find((r) => r.key === m[1]);
      if (!rv) return false;
      vSettings.uri = rv.id;
      applyPreset(rv);
      if (vSel) vSel.value = rv.id;
      if (typeof syncVoicePickerUI === "function") syncVoicePickerUI();
      saveVoiceSettings();
      if ("speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(`Royal Voice ${rv.name} is now active. I shall speak in a poised, gracious tone.`);
          u.rate = rv.rate; u.pitch = rv.pitch; u.lang = rv.lang;
          const match = findVoiceForLang(rv.lang, rv.gender);
          if (match) u.voice = match;
          window.speechSynthesis.speak(u);
        } catch (_) {}
      }
      if (typeof showToast === "function") showToast(`Active: ${rv.label}`);
      return true;
    }
    return false;
  };

  const vioraPresets = [
    { id: "preset:classic", label: "♀ VIORA Classic (Warm & Clear)", rate: 1.02, pitch: 1.12, gender: "f" },
    { id: "preset:abena",   label: "♀ Abena Royal (Regal & Poised)", rate: 0.90, pitch: 1.08, gender: "f" },
    { id: "preset:amara",   label: "♀ Amara Velvet (Calm Storyteller)", rate: 0.92, pitch: 1.02, gender: "f" },
    { id: "preset:zara",    label: "♀ Zara Silk (Smooth & Radiant)", rate: 0.96, pitch: 1.07, gender: "f" },
    { id: "preset:lina",    label: "♀ Lina Cashmere (Warm & Plush)", rate: 0.93, pitch: 1.04, gender: "f" },
    { id: "preset:nova",    label: "♀ Nova Soft (Gentle & Relaxed)", rate: 0.94, pitch: 1.06, gender: "f" },
    { id: "preset:kofi",    label: "♂ Kofi Deep (Smooth & Confident)", rate: 0.95, pitch: 0.84, gender: "m" },
    { id: "preset:kwame",   label: "♂ Kwame Crisp (Clear Executive)", rate: 1.06, pitch: 0.88, gender: "m" }
  ];
  const maleHintRe = /(david|mark|james|daniel|george|paul|richard|alex|tom|fred|thomas|oliver|male|guy|ryan|christopher|eric|andrew|brian|steffan|roger|kofi|kwame)/i;

  function findVoiceForGender(gender) {
    if (!("speechSynthesis" in window)) return null;
    const list = window.speechSynthesis.getVoices() || [];
    if (!list.length) return null;
    if (gender === "m") {
      return list.find((v) => maleHintRe.test(v.name) && !femHintRe.test(v.name)) || list[0];
    }
    return list.find((v) => femHintRe.test(v.name)) || list[0];
  }

  function applyPreset(preset) {
    if (!preset) return;
    vSettings.rate = preset.rate;
    vSettings.pitch = preset.pitch;
    if (vRate && vRateVal) {
      vRate.value = String(preset.rate);
      vRateVal.textContent = `${preset.rate.toFixed(2)}x`;
    }
    if (vPitch && vPitchVal) {
      vPitch.value = String(preset.pitch);
      vPitchVal.textContent = preset.pitch.toFixed(2);
    }
  }

  function populateVoices() {
    if (!vSel) return;
    vSel.innerHTML = "";

    const royalGroup = document.createElement("optgroup");
    royalGroup.label = "👑 Royal Voices (Luxury Collection)";
    royalVoices.forEach((rv) => {
      const opt = document.createElement("option");
      opt.value = rv.id;
      opt.textContent = rv.label;
      if (vSettings.uri === rv.id) opt.selected = true;
      royalGroup.appendChild(opt);
    });
    vSel.appendChild(royalGroup);

    const presetGroup = document.createElement("optgroup");
    presetGroup.label = "✦ VIORA Signature Voices";
    vioraPresets.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.label;
      if (vSettings.uri === p.id || (!vSettings.uri && p.id === "preset:classic")) opt.selected = true;
      presetGroup.appendChild(opt);
    });
    vSel.appendChild(presetGroup);

    if (!("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return;

    const sorted = voices.slice().sort((a, b) => {
      const af = femHintRe.test(a.name) ? 0 : (maleHintRe.test(a.name) ? 1 : 2);
      const bf = femHintRe.test(b.name) ? 0 : (maleHintRe.test(b.name) ? 1 : 2);
      if (af !== bf) return af - bf;
      return a.name.localeCompare(b.name);
    });

    const devGroup = document.createElement("optgroup");
    devGroup.label = `All Device & Language Voices (${sorted.length})`;
    sorted.forEach((v) => {
      const opt = document.createElement("option");
      opt.value = v.voiceURI;
      const badge = femHintRe.test(v.name) ? "♀ " : (maleHintRe.test(v.name) ? "♂ " : "◈ ");
      opt.textContent = `${badge}${v.name} (${v.lang})`;
      if (v.voiceURI === vSettings.uri) opt.selected = true;
      devGroup.appendChild(opt);
    });
    vSel.appendChild(devGroup);
    if (typeof syncVoicePickerUI === "function") syncVoicePickerUI();
  }

  if (vRate && vRateVal) {
    vRate.value = String(vSettings.rate);
    vRateVal.textContent = `${vSettings.rate.toFixed(2)}x`;
    vRate.addEventListener("input", () => {
      vSettings.rate = parseFloat(vRate.value) || 1.02;
      vRateVal.textContent = `${vSettings.rate.toFixed(2)}x`;
      saveVoiceSettings();
    });
  }
  if (vPitch && vPitchVal) {
    vPitch.value = String(vSettings.pitch);
    vPitchVal.textContent = vSettings.pitch.toFixed(2);
    vPitch.addEventListener("input", () => {
      vSettings.pitch = parseFloat(vPitch.value) || 1.12;
      vPitchVal.textContent = vSettings.pitch.toFixed(2);
      saveVoiceSettings();
    });
  }
  if (vSel) {
    vSel.addEventListener("change", () => {
      vSettings.uri = vSel.value;
      const chosen = royalVoices.find((r) => r.id === vSettings.uri) || vioraPresets.find((p) => p.id === vSettings.uri);
      if (chosen) applyPreset(chosen);
      saveVoiceSettings();
    });
    populateVoices();
    if ("speechSynthesis" in window && "onvoiceschanged" in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = populateVoices;
    }

  // Sync theme-matched inline Voice Picker with hidden #voice-select (no native OS popup)
  function syncVoicePickerUI() {
    const btn = document.getElementById("vs-picker-btn");
    const lbl = document.getElementById("vs-picker-label");
    const panel = document.getElementById("vs-picker-panel");
    if (!vSel || !panel || !lbl) return;

    const selOpt = vSel.options[vSel.selectedIndex];
    if (selOpt) lbl.textContent = selOpt.textContent;

    panel.innerHTML = "";
    Array.from(vSel.children).forEach((child) => {
      if (child.tagName === "OPTGROUP") {
        const hdr = document.createElement("div");
        hdr.className = "vs-picker-group";
        hdr.textContent = child.label;
        panel.appendChild(hdr);
        Array.from(child.children).forEach((opt) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "vs-picker-opt" + (opt.value === vSel.value ? " active" : "");
          b.textContent = opt.textContent;
          b.addEventListener("click", () => {
            vSel.value = opt.value;
            vSel.dispatchEvent(new Event("change"));
            panel.hidden = true;
            if (btn) btn.setAttribute("aria-expanded", "false");
            syncVoicePickerUI();
          });
          panel.appendChild(b);
        });
      }
    });
  }

  const _vsBtn = document.getElementById("vs-picker-btn");
  const _vsPanel = document.getElementById("vs-picker-panel");
  if (_vsBtn && _vsPanel) {
    _vsBtn.addEventListener("click", () => {
      const opening = _vsPanel.hidden;
      _vsPanel.hidden = !opening;
      _vsBtn.setAttribute("aria-expanded", String(opening));
      if (opening) syncVoicePickerUI();
    });
  }

    syncVoicePickerUI();
  }
  if (vTestBtn) {
    vTestBtn.addEventListener("click", () => {
      if (!("speechSynthesis" in window)) return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance("Hello, I'm VIORA from StarBullet Tech. Your voice settings are ready.");
        u.rate = vSettings.rate;
        u.pitch = vSettings.pitch;
        if (vSettings.uri) {
          if (vSettings.uri && vSettings.uri.startsWith("royal:")) {
            const rv = royalVoices.find((r) => r.id === vSettings.uri);
            if (rv) {
              u.lang = rv.lang;
              const match = findVoiceForLang(rv.lang, rv.gender);
              if (match) u.voice = match;
            }
          } else if (vSettings.uri && vSettings.uri.startsWith("preset:")) {
            const preset = vioraPresets.find((p) => p.id === vSettings.uri);
            const match = findVoiceForGender(preset ? preset.gender : "f");
            if (match) u.voice = match;
          } else {
            const found = (window.speechSynthesis.getVoices() || []).find((v) => v.voiceURI === vSettings.uri);
            if (found) u.voice = found;
          }
        }
        const hero = document.getElementById("mascot-frame");
        u.onstart = () => { syncMood("speaking"); if (hero) hero.classList.add("talking"); };
        u.onend = u.onerror = () => { syncMood("idle"); if (hero) hero.classList.remove("talking"); };
        window.speechSynthesis.speak(u);
      } catch (_) {}
    });
  }

  // --- 4. Quick Notes & Timed Reminders ---
  const remForm = document.getElementById("rem-form");
  const remText = document.getElementById("rem-text");
  const remMins = document.getElementById("rem-mins");
  const remList = document.getElementById("rem-list");
  let reminders = [];
  try { reminders = JSON.parse(localStorage.getItem("viora-reminders") || "[]"); } catch (_) { reminders = []; }
  if (!Array.isArray(reminders)) reminders = [];

  function saveReminders() {
    try { localStorage.setItem("viora-reminders", JSON.stringify(reminders)); } catch (_) {}
  }

  function formatDue(ts) {
    const diff = Math.max(0, Math.round((ts - Date.now()) / 1000));
    if (diff === 0) return "Now";
    if (diff < 60) return `in ${diff}s`;
    const m = Math.floor(diff / 60);
    const s = diff % 60;
    return s > 0 ? `in ${m}m ${s}s` : `in ${m}m`;
  }

  function notifyReminder(item) {
    try {
      if (typeof showToast === "function") showToast(`Reminder: ${item.text}`);
    } catch (_) {}
    try {
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("VIORA Reminder", { body: item.text });
      }
    } catch (_) {}
  }

  function renderReminders() {
    if (!remList) return;
    if (!reminders.length) {
      remList.innerHTML = '<div class="pinned-empty">No active reminders.</div>';
      return;
    }
    remList.innerHTML = "";
    reminders.forEach((item) => {
      const row = document.createElement("div");
      row.className = "rem-item";
      const info = document.createElement("div");
      info.className = "rem-item-info";
      const t = document.createElement("span");
      t.className = "rem-item-text";
      t.textContent = item.text;
      const due = document.createElement("span");
      due.className = "rem-item-time";
      due.textContent = formatDue(item.dueAt);
      info.append(t, due);
      const del = document.createElement("button");
      del.type = "button";
      del.className = "rem-del";
      del.textContent = "×";
      del.setAttribute("aria-label", "Remove reminder");
      del.addEventListener("click", () => {
        reminders = reminders.filter((r) => r.id !== item.id);
        saveReminders();
        renderReminders();
      });
      row.append(info, del);
      remList.appendChild(row);
    });
  }

  function addReminder(text, minutes) {
    const clean = String(text || "").trim();
    const mins = Math.min(1440, Math.max(0.25, Number(minutes) || 5));
    if (!clean) return;
    reminders.push({
      id: "r_" + Date.now() + "_" + Math.floor(Math.random() * 999),
      text: clean,
      dueAt: Date.now() + mins * 60000
    });
    saveReminders();
    renderReminders();
    if ("Notification" in window && Notification.permission === "default") {
      try { Notification.requestPermission(); } catch (_) {}
    }
  }
  window.vioraAddReminder = addReminder;

  if (remForm && remText && remMins) {
    remForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = remText.value.trim();
      const mins = parseFloat(remMins.value) || 5;
      if (!val) return;
      addReminder(val, mins);
      remText.value = "";
      if (typeof showToast === "function") showToast(`Reminder set for ${mins}m`);
    });
  }

  // Check reminders once every 5s only when active reminders exist (zero idle churn)
  setInterval(() => {
    if (!reminders.length) return;
    const now = Date.now();
    const due = reminders.filter((r) => r.dueAt <= now);
    if (due.length) {
      reminders = reminders.filter((r) => r.dueAt > now);
      saveReminders();
      due.forEach(notifyReminder);
    }
    renderReminders();
  }, 5000);
  renderReminders();

  // Chat natural-language reminder shortcut ("remind me in 10 minutes to ...")
  const mainForm = document.getElementById("form");
  if (mainForm) {
    mainForm.addEventListener("submit", () => {
      const inp = document.getElementById("input");
      const raw = (inp && inp.value || "").trim();
      const m = raw.match(/^remind me in\s+(\d+(?:\.\d+)?)\s*(sec|secs|second|seconds|min|mins|minute|minutes|hr|hrs|hour|hours)\s+(?:to\s+)?(.+)$/i);
      if (m) {
        const n = parseFloat(m[1]);
        const unit = m[2].toLowerCase();
        const mins = unit.startsWith("sec") ? n / 60 : unit.startsWith("h") ? n * 60 : n;
        addReminder(m[3], mins);
      }
    }, true);
  }

  // --- 5. Search Inside Chat History & Pinned Replies ---
  const searchInp = document.getElementById("history-search-input");
  const searchStatus = document.getElementById("archive-search-status");
  if (searchInp) {
    searchInp.addEventListener("input", () => {
      const q = searchInp.value.trim().toLowerCase();
      const targets = document.querySelectorAll("#history-box .history-item, #pinned-list .pinned-item, .history-list .history-item");
      let shown = 0;
      targets.forEach((el) => {
        const match = !q || (el.textContent || "").toLowerCase().includes(q);
        el.classList.toggle("is-filtered-out", !match);
        if (match) shown += 1;
      });
      if (searchStatus) {
        if (!q) {
          searchStatus.hidden = true;
          searchStatus.textContent = "";
        } else {
          searchStatus.hidden = false;
          searchStatus.textContent = shown ? `Showing ${shown} matching item${shown === 1 ? "" : "s"}` : "No matching history or pins.";
        }
      }
    });
  }

  // --- 6. PWA Install Button ---
  const installBtn = document.getElementById("install-pwa-btn");
  let deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.textContent = "Install App ✦";
  });
  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (deferredPrompt) {
        try {
          deferredPrompt.prompt();
          await deferredPrompt.userChoice;
          deferredPrompt = null;
          installBtn.textContent = "Installed";
        } catch (_) {}
      } else {
        if (typeof showToast === "function") {
          showToast("Open browser menu → Add to Home Screen to install VIORA.");
        }
      }
    });
  }
})();

// ===== FREE TALK LIVE CALL + LIVE CHAT BRIDGE =====
(function () {
  const overlay = document.getElementById("ft-overlay");
  const stateEl = document.getElementById("ft-state");
  const orb = document.getElementById("ft-orb-wrap");
  const feed = document.getElementById("ft-live-feed");
  const form = document.getElementById("ft-live-form");
  const input = document.getElementById("ft-live-input");
  const volSlider = document.getElementById("ft-vol-slider");
  const closeBtn = document.getElementById("ft-close-btn");
  if (!overlay || !feed || !form || !input) return;

  function appendLive(role, text) {
    const bubble = document.createElement("div");
    bubble.className = "ft-live-msg " + role;
    bubble.textContent = text;
    feed.appendChild(bubble);
    feed.scrollTop = feed.scrollHeight;
    if (role === "bot") {
      const st = document.getElementById("ft-sub-text");
      if (st) st.textContent = "\u201C" + text + "\u201D";
    }
  }

  function speakLive(text) {
    if (orb) orb.classList.add("speaking");
    if (window.vioraSetMood) window.vioraSetMood("speaking");
    if (stateEl) stateEl.textContent = "VIORA is speaking…";
    const done = () => {
      if (orb) orb.classList.remove("speaking");
      if (window.vioraSetMood) window.vioraSetMood("listening");
      if (stateEl) stateEl.textContent = "Connected · Live Chat";
    };
    if ("speechSynthesis" in window && text) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text.slice(0, 420));
        const vs = window.vioraVoiceSettings || { uri: "", rate: 1.02, pitch: 1.12 };
        u.rate = Number(vs.rate) || 1.02;
        u.pitch = Number(vs.pitch) || 1.12;
        u.volume = volSlider ? Math.min(1, Math.max(0.15, Number(volSlider.value) / 100)) : 1;
        if (vs.uri) {
          const found = (window.speechSynthesis.getVoices() || []).find((v) => v.voiceURI === vs.uri);
          if (found) u.voice = found;
        }
        u.onend = u.onerror = done;
        window.speechSynthesis.speak(u);
        return;
      } catch (_) {}
    }
    setTimeout(done, Math.min(3400, Math.max(1600, (text || "").length * 28)));
  }

  function replyForLive(raw) {
    const low = raw.toLowerCase();
    if (/\b(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(low)) {
      return "Hey! I'm live on the call with you. What can we talk about or do right now?";
    }
    if (/\b(who made you|creator|bismark|starbullet|star bullet|startorex|community)\b/.test(low)) {
      return "I'm VIORA, created by Bismark Dogbey · StarBullet Tech.";
    }
    if (/\b(time|what time)\b/.test(low)) {
      return "It's " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " right now.";
    }
    if (/\b(date|today|day is it)\b/.test(low)) {
      return "Today is " + new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }) + ".";
    }
    if (/\b(turn|rotate|spin|back|left|right|top|bottom|rings|front)\b/.test(low) && window.vioraRotateCommand) {
      window.vioraRotateCommand(raw);
      return "Done — I've rotated my 3D view for you.";
    }
    if (/\b(end call|bye|goodbye|hang up)\b/.test(low)) {
      setTimeout(() => closeBtn?.click(), 900);
      return "Ending our call now. Talk soon!";
    }
    return "I heard you say: \"" + raw + "\". I'm right here with you on the live call — ask me anything or switch between earpiece and speaker below.";
  }

  // Observe when Live Chat opens so it shows "Calling VIORA…" then connects live
  if ("MutationObserver" in window) {
    let wasOpen = overlay.classList.contains("open");
    const callObs = new MutationObserver(() => {
      const isOpen = overlay.classList.contains("open");
      if (isOpen && !wasOpen) {
        feed.innerHTML = "";
        if (stateEl) stateEl.textContent = "Calling VIORA…";
        if (window.vioraSetMood) window.vioraSetMood("thinking");
        setTimeout(() => {
          if (!overlay.classList.contains("open")) return;
          const greeting = "Hi, I'm connected live and listening. Speak or type below anytime.";
          appendLive("bot", greeting);
          speakLive(greeting);
        }, 700);
      } else if (!isOpen && wasOpen) {
        if (orb) orb.classList.remove("speaking");
        if (window.vioraSetMood) window.vioraSetMood("idle");
        try { window.speechSynthesis?.cancel(); } catch (_) {}
      }
      wasOpen = isOpen;
    });
    callObs.observe(overlay, { attributes: true, attributeFilter: ["class"] });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    appendLive("user", text);
    if (stateEl) stateEl.textContent = "VIORA is thinking…";
    if (window.vioraSetMood) window.vioraSetMood("thinking");
    setTimeout(async () => {
      // Call controls stay local; questions go to the backend
      const local = /^(turn|rotate|spin)\b|^(end call|bye|goodbye|hang up)\b/i.test(text);
      const reply = local ? replyForLive(text) : await vioraAsk(text, "chatbot");
      appendLive("bot", reply);
      speakLive(reply);
    }, 320);
  });
})();

// ===== FREE TALK 4-DESIGN LAYOUT SWITCHER =====
(function () {
  const overlay = document.getElementById("ft-overlay");
  if (!overlay) return;
  const pills = Array.from(overlay.querySelectorAll("[data-ft-set]"));
  const valid = ["stage", "split", "subtitle", "sheet"];

  function applyLayout(mode) {
    const next = valid.includes(mode) ? mode : "stage";
    overlay.setAttribute("data-ft-layout", next);
    pills.forEach((btn) => {
      const active = btn.getAttribute("data-ft-set") === next;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    try { localStorage.setItem("viora-ft-layout", next); } catch (_) {}
  }

  let saved = "stage";
  try { saved = "stage"; } catch (_) {}
  applyLayout(saved);

  pills.forEach((btn) => {
    btn.addEventListener("click", () => applyLayout(btn.getAttribute("data-ft-set")));
  });
})();

// Ensure hero Live Chat button triggers the main Live Chat call overlay cleanly
document.addEventListener("click", (e) => {
  if (e.target.closest("#hero-freetalk-btn")) {
    document.getElementById("open-freetalk-btn")?.click();
  }
});

// Chat/voice command hook for Royal Voices ("royal voice amethyst" / "preview royal voices")
document.addEventListener("submit", (e) => {
  if (!e.target || e.target.id !== "form") return;
  const inp = document.getElementById("input");
  if (!inp || !inp.value || !window.vioraRoyalVoiceCommand) return;
  window.vioraRoyalVoiceCommand(inp.value);
}, true);

// ===== DEDICATED FULL-SCREEN SETTINGS PAGE + USER PROFILE MEMORY =====
(function () {
  const PAGE_KEY = "viora-user-profile";
  const settingsPage = document.getElementById("settings-page");
  const openBtn = document.getElementById("side-settings-toggle");
  const backBtn = document.getElementById("settings-back-btn");

  function openSettingsPage() {
    if (!settingsPage) return;
    // Close sidebar drawer cleanly first
    const sb = document.getElementById("sidebar");
    const scrim = document.getElementById("scrim");
    if (sb) sb.classList.remove("open");
    if (scrim) scrim.classList.remove("open");
    settingsPage.removeAttribute("hidden");
    settingsPage.classList.add("open");
    settingsPage.style.setProperty("display", "flex", "important");
  }

  function closeSettingsPage() {
    if (!settingsPage) return;
    settingsPage.classList.remove("open");
    settingsPage.setAttribute("hidden", "");
    settingsPage.style.setProperty("display", "none", "important");
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("#side-settings-toggle")) openSettingsPage();
    if (e.target.closest("#settings-back-btn")) closeSettingsPage();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && settingsPage && settingsPage.classList.contains("open")) {
      closeSettingsPage();
    }
  });

  // Load & persist user profile memory (name, age, education, gender, hobbies)
  const form = document.getElementById("user-profile-form");
  const fName = document.getElementById("prof-name");
  const fAge = document.getElementById("prof-age");
  const fGender = document.getElementById("prof-gender");
  const fEdu = document.getElementById("prof-edu");
  const fHobbies = document.getElementById("prof-hobbies");
  const fStatus = document.getElementById("prof-status");

  window.getVioraUserProfile = function () {
    try {
      return JSON.parse(localStorage.getItem(PAGE_KEY) || "{}");
    } catch (_) {
      return {};
    }
  };

  function populateProfileForm() {
    const p = window.getVioraUserProfile();
    if (fName && p.name) fName.value = p.name;
    if (fAge && p.age) fAge.value = p.age;
    if (fGender && p.gender) fGender.value = p.gender;
    if (fEdu && p.education) fEdu.value = p.education;
    if (fHobbies && p.hobbies) fHobbies.value = p.hobbies;
    if (typeof window.syncVioraSpPickers === 'function') window.syncVioraSpPickers();
  }
  populateProfileForm();

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const profile = {
        name: (fName?.value || "").trim(),
        age: (fAge?.value || "").trim(),
        gender: (fGender?.value || "").trim(),
        education: (fEdu?.value || "").trim(),
        hobbies: (fHobbies?.value || "").trim(),
        updatedAt: Date.now()
      };
      try { localStorage.setItem(PAGE_KEY, JSON.stringify(profile)); } catch (_) {}
      if (fStatus) {
        fStatus.textContent = profile.name ? `Saved · Hi, ${profile.name}!` : "Profile saved ✓";
        setTimeout(() => { if (fStatus) fStatus.textContent = ""; }, 3200);
      }
      if (typeof showToast === "function") {
        showToast(profile.name ? `VIORA saved your profile, ${profile.name}!` : "Your profile has been saved.");
      }
    });
  }

  // Let VIORA recall user profile details naturally when asked in chat
  window.vioraProfileRecallReply = function (raw) {
    const low = String(raw || "").toLowerCase();
    if (!/\b(who am i|my name|my age|my profile|my hobbies|my education|about me|remember me)\b/.test(low)) {
      return null;
    }
    const p = window.getVioraUserProfile();
    if (!p || (!p.name && !p.age && !p.gender && !p.education && !p.hobbies)) {
      return "I don't have your profile saved yet. Open **Settings → Your Profile** to add your name, age, education level, gender, and hobbies so I can remember you.";
    }
    const parts = [];
    if (p.name) parts.push(`**Name:** ${p.name}`);
    if (p.age) parts.push(`**Age:** ${p.age}`);
    if (p.gender) parts.push(`**Gender:** ${p.gender}`);
    if (p.education) parts.push(`**Education:** ${p.education}`);
    if (p.hobbies) parts.push(`**Hobbies:** ${p.hobbies}`);
    return `Here is what I remember about you${p.name ? `, **${p.name}**` : ""}:\n` + parts.map((x) => `• ${x}`).join("\n");
  };
})();

// Sync inline luxury Profile pickers (Gender & Education) with hidden <select>s
(function () {
  function closeAllSpPickers() {
    document.querySelectorAll(".sp-picker .sp-picker-panel").forEach((p) => {
      p.hidden = true;
      p.style.display = "none";
    });
    document.querySelectorAll(".sp-picker .sp-picker-btn").forEach((b) => {
      b.setAttribute("aria-expanded", "false");
    });
  }

  function syncSpPicker(wrap) {
    const selId = wrap.getAttribute("data-for");
    const sel = document.getElementById(selId);
    const btn = wrap.querySelector(".sp-picker-btn");
    const lbl = wrap.querySelector(".vs-picker-label");
    const panel = wrap.querySelector(".sp-picker-panel");
    if (!sel || !panel || !lbl) return;

    const curOpt = sel.options[sel.selectedIndex] || sel.options[0];
    if (curOpt) lbl.textContent = curOpt.textContent;

    panel.innerHTML = "";
    Array.from(sel.options).forEach((opt) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "option");
      const isSelected = opt.value === sel.value;
      b.setAttribute("aria-selected", String(isSelected));
      b.className = "vs-picker-opt" + (isSelected ? " active" : "");
      b.textContent = opt.textContent;
      b.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        sel.value = opt.value;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        closeAllSpPickers();
        syncSpPicker(wrap);
      });
      panel.appendChild(b);
    });
  }

  window.syncVioraSpPickers = function () {
    document.querySelectorAll(".sp-picker").forEach((wrap) => syncSpPicker(wrap));
  };

  document.querySelectorAll(".sp-picker").forEach((wrap) => {
    const btn = wrap.querySelector(".sp-picker-btn");
    const panel = wrap.querySelector(".sp-picker-panel");
    syncSpPicker(wrap);
    if (btn && panel) {
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const isClosed = panel.hidden || panel.style.display === "none" || getComputedStyle(panel).display === "none";
        closeAllSpPickers();
        if (isClosed) {
          syncSpPicker(wrap);
          panel.hidden = false;
          panel.style.display = "flex";
          btn.setAttribute("aria-expanded", "true");
          try { panel.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (_) {}
        }
      });
    }
  });

  document.addEventListener("click", (ev) => {
    if (!ev.target.closest(".sp-picker")) {
      closeAllSpPickers();
    }
  });
})();

// ===== CHAT BUBBLE RIGHT-SIDE TRIGGER, CONTEXTUAL MENU & SELECT MODE =====
(function () {
  let selectMode = false;
  let activeMenuMsg = null;

  // Create shared contextual menu
  const menu = document.createElement("div");
  menu.className = "msg-ctx-menu";
  menu.id = "msg-ctx-menu";
  menu.hidden = true;
  menu.setAttribute("role", "menu");
  menu.innerHTML =
    '<button type="button" class="msg-ctx-item" data-act="select" role="menuitem"><span>✦</span><span>Select</span></button>' +
    '<button type="button" class="msg-ctx-item" data-act="copy" role="menuitem"><span>⧉</span><span>Copy</span></button>' +
    '<button type="button" class="msg-ctx-item danger" data-act="delete" role="menuitem"><span>✕</span><span>Delete</span></button>';
  document.body.appendChild(menu);

  // Create shared multi-select action bar
  const bar = document.createElement("div");
  bar.className = "msg-select-bar";
  bar.id = "msg-select-bar";
  bar.hidden = true;
  bar.innerHTML =
    '<span id="msb-count">0 selected</span>' +
    '<button type="button" class="msb-btn" data-msb="copy">Copy</button>' +
    '<button type="button" class="msb-btn danger" data-msb="delete">Delete</button>' +
    '<button type="button" class="msb-btn" data-msb="cancel">Cancel</button>';
  document.body.appendChild(bar);

  function closeMenu() {
    menu.hidden = true;
    document.querySelectorAll('.msg-menu-btn[aria-expanded="true"]').forEach((b) => b.setAttribute("aria-expanded", "false"));
    activeMenuMsg = null;
  }

  function updateSelectBar() {
    const selected = document.querySelectorAll(".msg.msg-selected");
    const countEl = document.getElementById("msb-count");
    if (countEl) countEl.textContent = `${selected.length} selected`;
    bar.hidden = !selectMode;
    document.querySelectorAll(".msg").forEach((m) => {
      const btn = m.querySelector(".msg-menu-btn");
      if (!btn) return;
      btn.textContent = m.classList.contains("msg-selected") ? "✓" : "✦";
    });
  }

  function exitSelectMode() {
    selectMode = false;
    document.querySelectorAll(".msg.msg-selected").forEach((m) => m.classList.remove("msg-selected"));
    updateSelectBar();
  }

  function getMsgText(msg) {
    if (!msg) return "";
    const clone = msg.cloneNode(true);
    clone.querySelectorAll(".msg-menu-btn, .msg-time, .msg-avatar").forEach((el) => el.remove());
    return (clone.innerText || clone.textContent || "").trim();
  }

  function decorateMsg(msg) {
    if (!msg || !msg.classList || !msg.classList.contains("msg")) return;
    if (msg.querySelector(".msg-menu-btn")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "msg-menu-btn";
    btn.setAttribute("aria-label", "Message options");
    btn.setAttribute("aria-haspopup", "menu");
    btn.setAttribute("aria-expanded", "false");
    btn.textContent = "✦";
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (selectMode) {
        msg.classList.toggle("msg-selected");
        updateSelectBar();
        return;
      }
      if (!menu.hidden && activeMenuMsg === msg) {
        closeMenu();
        return;
      }
      closeMenu();
      activeMenuMsg = msg;
      btn.setAttribute("aria-expanded", "true");
      menu.hidden = false;
      const r = btn.getBoundingClientRect();
      const mw = 160;
      const mh = 132;
      const left = Math.max(10, Math.min(window.innerWidth - mw - 10, r.right - mw));
      const top = r.bottom + mh + 12 > window.innerHeight ? Math.max(10, r.top - mh - 6) : r.bottom + 6;
      menu.style.left = `${left}px`;
      menu.style.top = `${top}px`;
    });
    msg.appendChild(btn);
  }

  // Contextual menu actions
  menu.addEventListener("click", (e) => {
    const item = e.target.closest(".msg-ctx-item");
    if (!item || !activeMenuMsg) return;
    const act = item.getAttribute("data-act");
    const target = activeMenuMsg;
    closeMenu();
    if (act === "select") {
      selectMode = true;
      target.classList.add("msg-selected");
      updateSelectBar();
    } else if (act === "copy") {
      const txt = getMsgText(target);
      try { navigator.clipboard?.writeText(txt); } catch (_) {}
      if (typeof showToast === "function") showToast("Message copied");
    } else if (act === "delete") {
      target.remove();
      if (typeof showToast === "function") showToast("Message removed");
    }
  });

  // Select mode bar actions
  bar.addEventListener("click", (e) => {
    const b = e.target.closest("[data-msb]");
    if (!b) return;
    const act = b.getAttribute("data-msb");
    const selected = Array.from(document.querySelectorAll(".msg.msg-selected"));
    if (act === "copy") {
      const combined = selected.map(getMsgText).filter(Boolean).join("\n\n");
      try { navigator.clipboard?.writeText(combined); } catch (_) {}
      if (typeof showToast === "function") showToast(`Copied ${selected.length} message(s)`);
      exitSelectMode();
    } else if (act === "delete") {
      selected.forEach((m) => m.remove());
      if (typeof showToast === "function") showToast(`Deleted ${selected.length} message(s)`);
      exitSelectMode();
    } else if (act === "cancel") {
      exitSelectMode();
    }
  });

  // Tap anywhere on a bubble while in select mode to toggle selection
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#msg-ctx-menu") && !e.target.closest(".msg-menu-btn")) {
      closeMenu();
    }
    if (selectMode && !e.target.closest("#msg-select-bar") && !e.target.closest(".msg-menu-btn")) {
      const msg = e.target.closest(".msg");
      if (msg) {
        msg.classList.toggle("msg-selected");
        updateSelectBar();
      }
    }
  });

  // Decorate existing + future chat bubbles automatically
  document.querySelectorAll(".msg").forEach(decorateMsg);
  const obs = new MutationObserver((muts) => {
    muts.forEach((mu) => {
      mu.addedNodes.forEach((node) => {
        if (node.nodeType !== 1) return;
        if (node.classList?.contains("msg")) decorateMsg(node);
        node.querySelectorAll?.(".msg").forEach(decorateMsg);
      });
    });
  });
  obs.observe(document.body, { childList: true, subtree: true });
})();

// Sync sidebar footer User Profile (name + uploaded photo) with Settings -> Your Profile
(function () {
  const PAGE_KEY = "viora-user-profile";
  let currentPhoto = "";

  function loadProf() {
    try { return JSON.parse(localStorage.getItem(PAGE_KEY) || "{}"); } catch (_) { return {}; }
  }
  function saveProf(obj) {
    try { localStorage.setItem(PAGE_KEY, JSON.stringify(obj)); } catch (_) {}
  }

  function renderProfileTargets() {
    const p = loadProf();
    currentPhoto = p.photo || "";
    const nm = (p.name || "").trim();
    const initial = nm ? nm.charAt(0).toUpperCase() : "U";

    const sideName = document.getElementById("side-prof-name");
    const sideSub = document.getElementById("side-prof-sub");
    const sideAv = document.getElementById("side-prof-avatar");
    const prev = document.getElementById("prof-photo-preview");
    const clr = document.getElementById("prof-photo-clear");

    if (sideName) sideName.textContent = nm || "Your Profile";
    if (sideSub) sideSub.textContent = p.education || p.hobbies || "Tap to set name & photo";

    [sideAv, prev].forEach((el) => {
      if (!el) return;
      if (currentPhoto) {
        el.innerHTML = `<img src="${currentPhoto}" alt="Profile photo">`;
      } else {
        el.textContent = initial;
      }
    });
    if (clr) clr.hidden = !currentPhoto;
  }

  const photoInput = document.getElementById("prof-photo-input");
  const photoClear = document.getElementById("prof-photo-clear");
  if (photoInput) {
    photoInput.addEventListener("change", () => {
      const file = photoInput.files && photoInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const p = loadProf();
        p.photo = String(reader.result || "");
        saveProf(p);
        renderProfileTargets();
        if (typeof showToast === "function") showToast("Profile photo updated");
      };
      reader.readAsDataURL(file);
    });
  }
  if (photoClear) {
    photoClear.addEventListener("click", () => {
      const p = loadProf();
      delete p.photo;
      saveProf(p);
      if (photoInput) photoInput.value = "";
      renderProfileTargets();
    });
  }

  // Re-sync whenever profile form is saved
  document.addEventListener("submit", (e) => {
    if (e.target && e.target.id === "user-profile-form") {
      // Preserve uploaded photo when form saves other fields
      setTimeout(() => {
        const p = loadProf();
        if (currentPhoto && !p.photo) {
          p.photo = currentPhoto;
          saveProf(p);
        }
        renderProfileTargets();
      }, 30);
    }
  });

  renderProfileTargets();
})();

// ===== OFFICIAL VIORA OPENING DISPLAY (AUTO-SHOW ON LAUNCH) =====
(function () {
  const screen = document.getElementById("viora-opening-screen");
  const skipBtn = document.getElementById("viora-opening-skip");
  if (!screen) return;

  // Hide legacy multi-slide splash so this exact image is the very first display
  const oldSplash = document.getElementById("viora-splash");
  if (oldSplash) oldSplash.classList.add("is-hidden");

  let closed = false;
  let timer = null;

  function dismissOpening() {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    screen.style.opacity = "0";
    screen.style.pointerEvents = "none";
    setTimeout(() => {
      screen.classList.add("is-done");
    }, 520);
  }

  timer = setTimeout(dismissOpening, 2600);
  screen.addEventListener("click", dismissOpening);
  if (skipBtn) skipBtn.addEventListener("click", (e) => { e.stopPropagation(); dismissOpening(); });

  // Allow Replay Intro button in Settings to replay this exact opening image
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#replay-intro-btn")) return;
    closed = false;
    screen.classList.remove("is-done");
    screen.style.opacity = "1";
    screen.style.pointerEvents = "auto";
    clearTimeout(timer);
    timer = setTimeout(dismissOpening, 2600);
  });
})();
