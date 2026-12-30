// ===== BACKEND CONNECTION (Vercel forwards /api to Render) =====
const vioraHistory = [];
async function vioraAsk(question, mode, instructions) {
  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout ? AbortSignal.timeout(70000) : undefined,
      body: JSON.stringify({ question, mode, instructions: instructions || "", history: vioraHistory.slice(-6), search: mode === "research" })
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

      window.showToast = showToast;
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
                      <img src="data:image/webp;base64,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" alt="VIORA front view" decoding="async">
                      <span class="mascot-core-glow" aria-hidden="true"></span>
                      <span class="viora-mouth" aria-hidden="true"></span>
                    </div>
                    <div class="viora-tt-view" id="tt-right">
                      <img src="data:image/webp;base64,UklGRgZUAABXRUJQVlA4IPpTAABwagGdASqAAoACPjEYi0QiIaERKMyoIAMEs7d9/lvA4M/VjyNffBqgFm886ublYqw+yvzUkx5d82vqnlH22eJHbnnjc4f93/Afk58sf+N/6Pdn+u/RY/6f9S9b39t/h5+3/rO/Yn9rveg/2X7b/A3/Vf6X2Pv8J/SP/j2RP7gezF+z/pb/u18PX9p/4f7VfCt+xP/y9gDfEfhX7e+l74r/Kf7b/F/4Lzf/G/qn8z/gv8N/yv8b7MmvPqI/4/J59d/2n5vesf/P+5vwWP9X0Of4x/qfzc/yf7qeyr/pf5fn3/6LwPf6T+//uz/pfjK8z/3X93/dzyy+n3+Qf7P+7f+H9nfrD+Of9zyqvKvYd/E3/B/sn5l+77/u/2r/5ful8Mfl3/p+51/RP43/vP69/6v2u////z+xb/1/y7/8dtb+oX/r/fQWjWfUEPqEx+pLAisL3D6gh9QQ+oIfUEPqnUyzFXGVmGi8nRegjuQh9N4x3/J2h0nUkiYAKZIpfjuD/k6LydGQgfUEnOidVCJPFIPsoHirpPR3xES9xButY3XiZl5u1NP5vJrekryEPqCH+D8mgcbAnVvnH0qaRbeurSO1bq/icffBZXJTPZJGjGQgCKAZt8j7+o0NMqMB/CktqflZ1f3j6P3vY3h0MBKrJPayvU79R9E/Qc3dkqAn18RN9o2PkEthQSzXTCki30F+YrYJUkIB1kY6qPTSB/9tObzClizaQebQwzLzXFhKfqRzKSRkRoT4cCQsl0iO3tZH4Wk4FU2Ax3UWekBhwloYwzBasOC4a/uENpqFxKId0+GM7IYpYRX95Wda0CbrG5YcYA4EzpgAHNVV2QJA7YCiMdmqNIzKNNEbveg5+mom5C32s77fxZ7HyOa3ZOehroKMupoQJ6lI8BMKCmBJ9jsF9NaB7HH0Yt9rwiGA+RotuW7k8MrxDHV8HNeM32zQQblp3/gdFH28mLOIBP1tW5kPTns7jTRrZ17tQiPe8fMtCOCjkGycEne+9OGiTXRM89IXwEz8GEDfVZP0gEgLeV681XeEo4HnypvDODfgNTk7raj7e2HMrO/LMvc9D40A0BZcyOlwuru2jv2+MdY8AXxQ6/n97SbNqLZ532I2XpwIHo3wn1lgXzirgM7BvOmTk6qs4q/H8rsCPbLolU5b0Y7OVDyaNSMPuruHtTXXsP9fJUDoz/z19N5eS20JB1oa8tdbauAAHTg7FwFZWLG41z8oQS8OK3sCsN1a9ljCkbbq8aNBD8wTu/Zvhlk7CygfNnxbGoh0jABNDLzfowXiiAaOu8Q+Vu3oUjfPiZMBTELiikOIAInleDZvuger0Jr5xxrllcRFYD7V6UA5Cl2fzb6Dz9NrcjZFx39hlwsTNBLr6Ry6aqA6evgBc0r8JGgDhlJkRJe1qUVzrUMnCH+/NFt1NxkEx+0w0Owjau2uh/17crSUzChXM7YqYOreL/ZVv792qpl6lZyjbMYKtC+EIg8CZeYaLxkWwE0NZBvELZOAmigHy18qOTCj7gAKu6F3ZbcXAm5cRZXYZ1NO0ozEO+m0P9VKCKOjE9jspVG12JHWChXDOgjGjVEG2YKbTegK3khkKv6p+8ipKtIM01I355A3U70q25C7njLxClcafiHTVGKOpOLdgJj3r+EzTE3wVb5dPjzSIAgKVEjwjm4sBlPg1xH6v/4wxCzPWLw/3sZostR3zdO3++/XQF5dWyTEPZVr5ryxXFbCpqkc6pyKXW6crhovJzP0jeLfuqfsfessasY2cg9z3SY4Ms0mEt7/BfW7G4/VapFt9/gGLLHmIdsu2/Tzh9M9x/2Idfa3ZJ/ydF5Mmwcj6Yozl7EZSK2r3bkk6OFJ3bG2QVKVX4Ssv4ARGT/a8JDdEh+HfO9+jhCDfH5h1IwE8negIXt3pVgI6t9uFwt+YytaxylvxA9spgK3TSYURnCWG44JDoMQZi4KQOsBEGwN7uwTk2ah8600NLFWREF7824dZ3LRf/kGSr/qHWqVgKmLYYvvTa2VpQLGBQ6BZe/+Kq9T/FGV+SePaeTPHZcnRhzx8By6wJ3T5Nd2uJhlATh/y7vb82WqlKG0fl5hKfjN/JEwPZ2evMd4We0rVMaq984gJTIDFeX8p3XXY3okEcnBcqd2xfakNTyrKImJNyKfLsaxNMJfPlXYRalssgKJuDOJN5DGZCakArcxhRzwfOX42ZtomUTMhJXoi7hfPVb5NbepFPegjVlu/NxWSC8+VUpQKVF70fUHbbEBdpvvwgJXYMMjJ1iVuHumn8olkT9Es+mkgLRxj5PgXMexN0YofQ8noL4K5qAgf1tblAkw7ZGEuiEGGZYGpJB//dKOxpSXxvkjf8WLT+AC88hWewgC6Ixn7jm3fUMiIwe0yLA/fsIor4gA8C597uu2GKHC1Xevp7PxhGi4tKdaCxFTPp7PO3n8R3oMOQFoaz6pe30QX6UWZqA+oceExko7k+kywgIjAvFTLorAqk5VdbR3HbuwUyZqB6d7a83/UJpTJkSZlYZ7rr0KIxtl6dhJ+k21FKHqVRDyV4G5Qrp6CRJrA48Xh1z0mAIHIGLtpbjCKupaVZ8BLLWL7FaGmQq/BF10tJSt3CI8nsU0pDjedD9cydnJiUlnV2+LsG7CYmpvVOucnShleiddte3k/VXs6XJ3F+dr86mgsQLuTbNCJXctX/fx1dMtLUpdSOvhxFj8iWcJr8qgIhs6YeNYhpqJEd3nPOhgb+zKM9fbRQV4pUIfnGKGEo11BZCZbp1dFreGqZ5nBfnW6bOy5ybxXd7EW+Mq+y4izZV4M7npKaKhio16c5IwRuc+5IZh/Duist/c4f0bSwU/cRNtD/ztBoYjg49a4xu1+KGx9wVEf7x+1cjrE4Y0psac/8ZAZXPUts43DXfbl4cdDRniwtUjg2y9N9acipdS2hZ8hUdW5hkHYEDCRASKIczrtdjHvGxQL5L3Ld2pCMfv71zsom6A7SBLbwPlDuh13HjB3lb6a6H5yHXaG/ukRl87Fpp5NueiRHq3hMkuyiWzVLPgFDpWqQ8r3oHy8ZuCGGGk2KtiM2+7h6OBZpfIgsFITsK4bJLDhX/vT9JERiNCk864PJ4uhWE92QJ0kcB3chbjK7CZuYPEePbVW4TsPtmFai9Pr8XhMg6piFvuV/cMMrgZRvm83dCUph7ickV5iZ8xvsgzvpf1zUxTAqHOTUnt0LB7p/LEtq4EuJ+QiW84v4/PFKdEQVIdY3QgSXJwKZmjP0OPZRFsLs+OXEgK8/NW1/8PS6DClz2/5W+HfUdC29+27SFmQLZaMK6FPV2Q+3WTGEbC3NRx92/cc8BKI+Ya1WzOwOWYZgV4l9Oi9CmAD5J60Y9FlELRb7XANlVjlmgfqQj0zjNMyPMq+hDVnbTlauQ3lkET+4d4pX2quq+PWPcu26ltBiidy/lAOLsx1R9ktVfMUBK03+a0UNlE9UEmy1Nthui+2YSUtEeRdtnF8+DKCPBNe07eDamZ9pXMYZ/GXxEW4fKk9ZE/eP1/FIH/Y/WHXeN0q/SfRgAwyxH/TSVPfs847tLR2725TTTvpDiMYLsUkZed8nOKya19mPFOJXYJSVJUeYlgxEW22tuJ+fu8sohw/OglyLhXClTQNkpR4DucQPrRPHtP1mCCbqfUDmcwOFRpWrtFeqm7dxuRDTy3/6/DF6+dROUhwr3l2eAp0YAw4NSy0c7m0QGkprP0TqruMn00J5pTLU6RGsIOhPay5NFXcNSxKrWNlfZxuDk5kWdagi8GCs+ZfXC643Ws6WXaoM1uvJOkD76HHjXJyoXhOPJ0XNaindGEr5YVi+a+oy8cvkqCVJXkIfUEPvDrlSst7fhtGE1QYkhFiAeBTUsmeuFid/gAAP73vy9bjP9MbQJ+xSyUmKMop2WGADCDHwg7ii+39BTQwL08CbGq3AEAZuvSs1Ugj4nYcw2LEUGDXxNWmYs6hjF6AIrG14Qw31/QquS+1Ec7in5W1pxZ2cZp9UPs0fzd+qpWST8N4K+U8sqAAAzWAUoFGoBCcFndDfj66EXf/J/I2OijjnPG6Z0C1WhU9F/HqzTaMlprcFzM/qDw4mQi5pQQCDwYRtWGuT4C/QtriMEk4uHZRNPWmRsPDYELS+oYEhlMhGkBuhJJX1QQ/aTJdtDRYBCqxhbq+9198JWl+X25YehBQ78mNG1gdLV5+JuAdmBID6BWeX3Gfg+3LeSZbkCCJoQkG485OXoy1jHMA/+61+JB2u7R0Ng9SxnnosqTLt0pwKZUnUxPsqo28SwL6nUrKHjbFdAVtYdRIVYvkCbBs/j5JvLtvY3myDSyeTQzhEXcF27J/pf/lMCtiZlegQLJmeYRLoXP+B/4BvEOFNtRIb57NFiUzgif/nVmL+/AsJQGMHhBq0qLG3xVIdPerigpRBhB3YCxP4MQGAr+bP/OeXVPAqEsPGtQrsMa+quvkrpzKwj6HUOa7mL7oxkx+7ZdT/Pz1K+0J2F+5BoEFkbn/RwmkyOTO+dXZbR9wqtIPiYRqLE5XSyoDCDA6vsMrvUFqtu9c78EQkIhg6wCGGV0dBZD5U7Qmf0YE7oHFcBG0OiBsP9F9U4EOuqfbBRD432G6dLxbdzqORBqfDzKglptMtlokxikcxqWsxs+eSFnnxJNS8qOyefCQ8j7UfbSEq2o9CXc0S9so2oCT+egY218xUQ9LgwToPbar+Kwd2ktvP/+YuER71Iv0XkHRi2HtWkHcNFbTAVLMYKD3Mrj2WWSCKGCaKLjo1EaU6D0CTLoSkPrEipI+l3t0g6fe+4HPXNGYmxehynG79+EQNm50TnBM6oCsN8p9xF9Pog1+2YqlVqDwUSqC/ZsYR9mDZtsinvbaEVCH66ZCnORyl+rHvgFPqxbivHwdl+s6O77WzRFrAlvpfqqepxtX/hDVH7uxIHl1xC47M6p0GODn3jXHCk6PydD7Z3J7A7FFBg6/R6DRzxAD+bowq4TYDCN1x/BI3TyHa17weqBuxl/r4fpsPDspHfcjundbqmDFy0Au2aDn4ahg67hF7TS+laOB+gui5Fnjw0cZ6P5ZChAdNJsTlHg6dvsTjznrGEnI+rb06QsP3/RuRIv+JreQF3bjfyGtTK8NwFM+ZrEj2YjqtWvcA915acGqEok1Nt+8RK6SLzrOJVmvhF/Zml5pdOu0TviIg/cAr/LhMk/ZdNgf8UsrZMe+kejQ6clDp4UDZ2gbglR/oHVHzwdKO1uM1JAZX83dUUIdZHJJZ1NUeU9V5Vm+V+MZRLzJZcY+pldob8SPOE2yeP68doitWybjFyZ991wtqyY3xn9fSztSS6Yp+8ACF3Bkdv+XkXAHVrVJ+/nyY3ErFd9ZFPu2DeJlkUpF9Ov862HvW7/upVDtOnd4NAAAwYSBTjTpPkPsEfHwEwnx8gjxifszh9GXl1/RbE3d2DfmiWsGwwwxYx4EE/lpPoL6dzvcIEETnlYj/I1jf4jB5WC0w45QIBjR2jppk1Z4RVxm3xlFdYf0Sr2Netjb4zVHtIKxc6KBYtU1wTfDVCTQatKVeJq/DATOIud8H2xQjYSsL/DKLGSdZ566E/VSuaDkZEM7ncXTaEUW93Xp/szOu88y/LPjXWZCcLvblNfGAEzsZ3IH8CnRlDe9sgkr0UfpVV91IB831DKjNlD01Gfn6f653yebNkEk0xJhXG/RKfq2GO7hkYV9Vb21A1r12UAK9FzNFJ6FSskY21kybBrvZ+HBANGHter4KJWpqBDM4A4MS/h6/tZCT2LZq6EQEBfKeMyFzvhJATIs5r6D6k8SSpPAeZUEryw6sZBVzGLGCP3m54yoSW5VW+IB+PFssCeHsVEopmTo+iboTDxU4ax4pxVSEt+EPS5Hdonp3gbCKvnu5YwWoFL3Qx8PYpAz4Zrxb8F3O9LeAaSCInLc/VXxbIxTfnIe5qOn/RLcgvxO7b9YApzu2EKUJ+y2MLEyfMr0ULWMCdqd8ZHfyTe2Ca3l1SLKt00O/smnwbK0sfIXK7vH7MQ26ymTuPVnbB/US0S58gDv10ZDyeORjGzmTxkGvtd9NI0jURxj+hRc1w7Z8di2Kybk9sdtjJPQYzLXev0y2QjU3CTWLWgjmkCcvuugcl1iiMzBJWwOQ7U5wqbf9pNWtZNaWZvMZhM24MRqDxR9xp51/ho/Ok9HKpb5te0DY4xvRl5NndMFRtjwWWxnRvEnRy5dBtGOgmuAWPRAWIc3f3PqEPi+pRy1VleR9TxCKZIdOn/dfaNAZCKb/GWDrGNpwZypsjfCU3UVJxCo1XLnl9sve9604vsuHPa24In2EarlPjYQmluq0A3touwI+LUUpKidZOBU4yPJvBrZtmwWLC/80F9fAeosD9n5hdoku88PgYvpXTh41rUjMBXJfbuInO4SQ9WGnyXajgbub8l11HPWdDtGg87cg+eY3K4qt51mUMNQAo9yxCUzIAyBSXCFsdV7KwiOwvA9GOo8GCORCLVUndNXu/zrrRnBGgG6TF5xT4U2e+jkdODdzeYyQiZyjYOgPDxCqUp06Js333X3wp80jk4M1/YKnvWmJiMYjpzblnILZEka5rWX9dhrT454VA2Hx4b9tmOkfDbsyDUuWUPfsDbbRoJq+F1zMWPDBUlPLM7l/iPxv3p8rEqAAl0Yigh1awDLBFAU97Rr4CamNK2yodAmidORhx+v9T4yWrFhFqOTy9SIfjg5Gw6FggMpEn/tM2E4/XNaAHvNXoyeubpjrukUBj2Su6ouA/npkPEm7zPqi67B2yRxk0NsI/SJ0dFcqJjsh3VGSRXutyuIZsO9zfmE8RizoJw4PVEPa+mBKvKuElQdzJPbokLZpgp/CvmPyt9Pu55IE4tht02IzNeDJl6KgqgCek+HUY9drUliUZ+i2+hIfNZYd96zq4soq9/OgsB6xrwuf5SHZvGUyHkCRxg+Fjc7+xG8ZV9t2doAHZpc+b/58U7RSRYAYGl3Zzp26Qxba+ynjhkB56nXrF0lacArW7qC7pBnzwE8OrFMa6YdaZB5k3PbEl43CaLGxwBMf8aqkvyvSUIBq9W/VRKvtxXYRTXF/QZTyt40Nf9bzl5ZMkP+vp0j5g6xj3uLhFk/H9jl9Tao5GXsY+ZTBdWWCjZd69pn/HFtUBQT1O67uCRHT3fkoH2UPk0lbx5JeYUs+lzrnLkdDArRhdME6XoPVq2w8zP6jbdSiw0fAJv5xwrWVvhEjcwX9qL7+HfjHhvdO6Yb+opE7RArQTgEfHcjY5LM0weNJhkDsjuvM8RCwsG1b3s3sfQ4XmQiss6vQr33w7rzF9x0xwta8Z4zBlHW4XLj+xdra+j+F3L58MK7/Ts/xHB8ir8qXoO/3xto0ae+xrV8ji/ZcPW3TRTC+O1VaLc/Enj1Qauzo/8rZxWeMk+FsqqQVn/7oA0xenzUgoE53G/bUoi5m7hUVQQdp7bmv9PS5CPJ9+ZP3Y0jzlfUmiuSHBO36CON0LanHIxxIxM7Du00EKskVF3nejOGH33d+A6oiHn5tCi0f61NZvCv+7KxXfYAWWdgHs1IfdEsupfBfKXjJQ1XHihUS+QAPKLJcKyOWiRYAX/y1OowB8UIgUGqf0ARb+AdwMWqYh8V4rvpIah04Xq6IO2oOFyOgC/Q8cnPRE2jYPpbygFc+x9cXoqq60XhujLHGeQiKoqfeAWI8kuFl0bona1nbmrBDKQqqmfvsctXReEPgifJkndLGXXFfRlDJraPQw9iNstZNnP8vXWhu0HDPibf0t281EOmJuDIXYy7DnIuTgsYws1XEdLA1T7JOPD6cFGm8o2KA0JRw3WOY2q6vP6nLMSDEa7yMqn2LPUZzOaD8/RaBx8eSYnkTZO5PBcB5C9jFygeanTA9YesLmqOo7c3XWAbaF5tSF18dO5klE3wh1YV1cf3aF4r4wPbbu8y6vvtzqjyFJYJeyXSYF95InhQw5Ht0jk7+1yEHmCaDtjc33BRC/SzLm/tQbe6YCO6SJjNiFB98Qry7YNe2G9DDvzIl/lmiu1G2SQbQUh7WUN+dNf1qxr/EcyYYIuW/9lQ1XTU/jJnZqv8p6awEs/Pghzz3jCRORGfWvlqa91JDMDv+6OlfLru9lgWsfvWNhLokoi8qHwj3F6/LmApE6Ix1csx3WEj9fg1E5RPQ9CIxDlCHTjsa+GBIy9sfWHMFAjRr17PggqWMONkLS/s9qcfYskKCYZZHU8gNxJ4vSmPPFHzbnm+cm9xq7U/dwp7Hp7czJBjtkxKrgybe91W1Xxsr913CC0IBYywNTVxqGv812go8qUSoLty07BED/qVeaQQC8ka84LuimK6ZAWdil076uXfKCb3vGUiCpI9hV4h45uSSAq0p7Unv4E5mlrFh55QVwmQ/vapdVW3Petq3vOH+YcYoHxHeV0n43mqSiV48NnQEsXCzvRqmSgIz5TB9zaIqBFqoDRtytLT3jtM4FOScWVnzf3vCM/CdGMr1nJJT8V3U0UEjMhI2hBF3gOvGvVUU1+Cj5kSwMe68Cs026i6vtFKCh4SBJwQqm+zZ8tNZMAizg2dJmj+mLjWW3/8ikBVSMifDOYdSL86qJjde+T6+tKMF94UyH+xl4cQWUGjv/PnojLrcs7DICmRnDBcRHqKoEdtKSL6Oilfg24kWKgmWF9Gv6xh7WvBZg+i9LaK+fBnT7+pxCpCLu2wKbGoL2cD+c1ZkqB7zXhZJavXHBVaahdZXr7i7MNUuptmgpUr5G6oF/7in1BQACO1T/UHfl1aC9/rSz+upzLPHTDnFOUYkL0G92HefJSrQLAs7yswXMzCA8bGXqXA+yyVEVnK83XM7CWoOm6RrGjjrcb/yk4Ps8jSIjTY3UE1GLRoXGvpCwbNX7cUVofR9poy+jNBx/HZru/Dl/rYRwQWQ4eI6VErhKaoDBkJTY9Lp65IhsWGlBX0gNOKyP7rHTYobF+YKKSUSgX9KFoLhJwejKK3Ov0y3i/T054QA4g+9vCpXsMla3+1jpB2ZRI3iMb8U3rEIuLtPvMEitE0LSn/0oHdDFgOt7e6QFGbBkI1QQTptDSJ54HRUaj+RsK1m5+5YqpI7ALsJWuQmmAbRS4LCaHLAizWOovp5FNFg/4KSOPeFywuWxrunSPf4RQfJWtcL3LMM4Y0PytTx4OojaU4YRLpILeaWx5sw7tOOHbdPMZUoRrjpWFbiIqIQMVmY6MLGzPsYuntux6CC6qEPxsxjl56Y8xH5Y5MP9JCvkXKSyWxdT3ok//tKfsxk/TGq84SX18dd8pIE92+ToHSKyXgPNY2e7K5PteIulWw68UHvJMBuyCqvJ3G1VevYAkgwDSpVwn7muvKJb+cnNGGnhV+lHbOY351kBYROs+vID/GoWp0ijeoFiFx1b3RWdbrnPIIRDwv5nZeBsklFQ+A92m5/Ini/Wj/YjbbXBSRf0sI9/MFLBv3CWFlSckkmQ4a0m32PxlCk/2iDIoYI4chrpmM+6/FLXSQ7mnYFUcYMfvZbQbCHoUymlfeiGEM+Ob/CAEyaVzS/Vy4Xtj3EBCKnahkbF7qTxwJ0alK7gZQD6wwePam5qmZqR3fupd2qNvFQ2IwTRiUP00VWW5CGBIb9fUjY0U6oMXgwEHEcgdA48lk2k8zQboIT9BE7YTA4xpRCGQkyz9PG8dvkn6+5RAU2nnomTNctXIReXw6H7D+w+MfH+g7Wm+snKKMYqdt5Nyvz+PdYcxsVDpb8J8aWr2UmVEoTabD1fRoXx7TGoAB9Db5RPsOTT2S+mSv7fcE+CZslo05wEHsFuYe/oMhmRjXqTvZwqD4nW2l/cLcsArI0dgsGeW4Qu0mZCbhQAcVol87AHzlK2GjSJUWPMfm+/SGzUncC69/XAJHq+H0RDb32HfLZwrPDVHcibhCS/cb1l9mhxvdz/1o6wvVeOvfo4X0VMkb9BUADFxtif5BL1mrkOjVXuInd73QC9oM0P+yBT1MJCmIxXtIP8TjVXtHqfZNu/c++3EdNxQ5RzXdcFUgTsWcod0prKD64GbfD4WTBF203sTDHqdFO3E3DsMtiYRgJBKOaeapeD0P8FJ5sQ33r/646E1uuW8Ls+Mz872IFJuOBw02mlVFykAFGYxCMZt+pYudyhEYDrImbITtx+xfU5PUNTKul01Wiv4bbXS0MO/dWaVa/00+Up3cPHHiSYxxGEqVeu8E5rxf0nlrD0GKwUpb/jZ0WiodS7xvv4V5uoLl0mPCupzirK8hUf79OhhPXkzeU2dFEYecroVq/5ZrpIk9YePyRU8jWvvB0GRxDZvd6uxGlBmnnamYSQG81TYBIBJ/YEdLjiGVhT5beSTq8rfkYW+1RYALnNjEkPniOOIY3Vdodo8yQzFmcyWjeh+RM0HALLnNOKP8y1LvXlgYnz3Vw0rSvOj8SYeabH0IqkdsDfH7zsRQIrNcUIhEg+drOR/liUMCzUu8ByrUVHp1hvbqfmIqh6qqCDBy1Sm5mvBU1H5kYve5F0zSdTR7Rt8g07t1VZZpn/On8wiTB6FWrmUxiI7mbzGkM9yC84STabhFxlLWxnZYBU0SBKuqfYMtgoa5qXdog7+N7kIrSYdjYtW6uwtxLFb+UwmKcEoeRA3b/RYly5aKp9PEm1xt4bKFCpH6rJeI6lN5tR0/7vCMIBSjrKm/5izzxfyG+ai/qdHPtArldi6vrPjwPBCwiFjk99+HxzmzHshbk5XbJSIrvFSrEUHy3SSoR9cdavRuwWG5TP5tWQs1D5TuSedeadweYq/Tm6u1ZVuHawQdIZZS7lSWtexsSr1kvo+3gOFXTkCIyBs74qGuHaPBSDrWtzYe0n579UTi48H2NB815lnQRi/fha3olkmaz18SfjeCIcqC72qKBb20ZYscs5gdyhA4Hy/mjNSmbuMB6gczqJidhUd5/SvHBlZSoc9zAZyHnKmAPH+E1z4wqICAH2HXG1li/T4AJWze2F71C+vLxgXH7SIolX4zWSvfHHIY6ZuTje5k9noz9qWuBQ7SUPHigm+5G7/PNvz/OvBYcMoVYUMlqY4aMevj4mZzhAssL9dHMkLkEyyCmyJ0FOVCyDQaX3z3kxdVlfxhZrab/WlJMd+gaa/43zuWuycyvvdoSx3auFGeUID/jvEDG4sezpCHxUzqUmb6UgcPpHRbcZ7kr6/Vh6KaCxWaIH55iiczfFjjIbkUHNcRnZgl9UZOxezp2B2DePJB6LqDg86Vtv4jkDXvgs8MCpBONWAAmzH0d5PuKY3N3rnmfGiYw4rqOyxXkj9LK6hhj9kZ6r8++riiIJqHgzAg6plxFcjoOlcuD6Lvsvg8csgsD3GBm2zB9Xnn/SxKBxXCPEyUEeBfhO4aR2E/X8BEqoYglcaY+vfukIdLCNR+OssBmdfR5du8EeHx6qU0BffF+qGcfmPtvwAMHd4fNw2ZRIPXWqK5w4z4uWUBZfK2xf/jV1w7Vj0WW7+3NH6el+4/SG3SC3WJibiUVD6g3J0Xf1JtXkvh4p6wBe6UCfV9wGt82YNO+aI3QdfLv4gxx/xgzfYX2J428r5mKD8D+bso6wP4GOd5g1N7YFKglw9EnPvfGE2a7xby0PjotQATTI2KwbC87DF9LEm4iScvABgtwri5RamZDdaoFyC+8e2TCe5pf267CW60FXYiCnoR3sSoxhFXIjcS84h0FDzyIJ6oYGvZsibI+/yLeYmQfn7O67R8FVe3r/s8ktVhVaOXkS0p07lD001yr4es/wfeLWqdLySfruhb4S+PdJhRA5/+Fb1ohK6QrukRQM4VPK1GO0fVQtQxejIUV0AKCKva4ydF0vfi9f1JgYOgYADZisIniM+/GSPClyXVWeBooF0C4zY5AuZSXtkKQWJkaKm51DScVrdMuFdffJVbdrx2uscLhK8Ig0WrbrIzkuduHZQdeyNcptpm+KKbqU1Vls/sAr9h8MmVIDxPboL4WKQJtTDVhSe2MC7FJ1K6W6dAPYEc+PTyubWzJBwXk9jSmcpYLUi8fuE2C9vbdIN9RuW+y74BH+uCnKh9yDuJZVMga9r7tXT/O+dviwCaPL12y5q2RyZQTiqpfUXKLLBian/ArgcEEjZiJLCWD/M0Oxz/Sh7dM9iX4yr7vkHm9abmLZyJ16cN4U53/z/dHvvr8Wo0tNQihxrC5vsobaKGJHSetdlqbkOOi7u1JRxlGHY8Wp0VJtp+zRgY9iC7YF8TXkSKTYUK7XpA3YJHdZv8e4HVN8aZc4b+Gnz76TXbVNggCIAqF8UiBaJQ0vxZfgVQdtez2J3HeTy8q7jPEPLLwNTxcDmSKfudWAbkWc2YxeTfwnvhQIZEjsxRflBzyIBSlcHnW05Wah9YOF7Enb1SHRXF5fdGfT3hw+8HKiVKQY0avzQ1gMUruYr1LgM2t8cppFVCayjCahZOKEtHudNtsYV01lpX6uuIvs9vIbbpxlPnkSIHOaEuc4rW0NLZ7KS4a85ARiNZiDS52kkhF1zv7CYmRuAHaKxNNVz+fjXWJI7YtZuWzTeRZsMU+51PKvRU5BczXA2lSSwHdKYg3Wp5lBTuz82HM2BfRhRgzo7NaSmwMr9jLlbD6xh9s/AkBBMQQNrrY09xWkl4QDCm8o5PSqaFuOH797o+yc6a636XoGaOuGA0hljT8FlxUBB7Kr1TsRE4g5bZPICKq6zEuGKkBKpxs8qaIfOxH/BeL7/ldTDISfMy8+RAP3hdAmAqJlliXn8RJYXwaGKR63teSQUx1pOR+ahXAyIM4oU68ociK2PClJgwD7296Zk47K/LgpzE92Ab0t33Tpt14+NfX4LKZ6cxHsRZEKnDCkdsgRInQShxEf4FspebsZbi4eAr+UBFm6hDgDZ0SSBzjVbuCEVugdLngOJknZ4zaVhpJ/DnhSV6B30zWxkPb6c1RbZM11XexWt6GP159Ez5SI2LEYbyDaVCNdsKgENMpYnXs/shnHgDwY6Sr7L8DBKJyR/W8q/uZmqzpQ1H2kqb2IjIMAfmjl/uNItlVW/+fNrZqESG5iuoPliy0xU9oj0S5gG02wNOVSVaF8H36eZBQ7gBVdvBvzV5U4LZk2ZBTwtAWJ6iu1ln7MsyVOd9qqC4vyFpDlrb+V6LB/ZsOR9ssV5iBE8l+F3MM10v+cOARZcF2YXWKEuhTpCZeF8OXr49zq61/wJxvMHy8TOYKoYRh3t180UEuDBRzPxawY8b715ZBPg8cyLQj5cZEUfhtCEoTuNj8bUb0q41ErMJHQYTneAf14HsBHVCn2y/dkQ2s+EX61YcF3ulsZFGedp/g4svYt2V4kJSKL/Sgkpo1R4KByE1On1w7VxynAFYKOL7F+lV5OAq17QBw9MqsOKFePVowq99ZUrKi352e3/IdbgrEgdBkZ0wcEQToiRjdMbKqtOQ48SFcvhBAb+QFolbueTWKAfFizgCYdDYFvm5zPn0D4+P4HgOZ62Aoc1bowfC3vVSZIwrjtYerYerNNmPyOkqWlwxKiyGXw7cFKGCV/3dB1F5fydpWUxkz6mh1Wi8HW9+kz06R3wge/D8cqY/+pRw1TGFcO/9KW5neJbNbiP6RGu9N+IEOmfoduIj0oYOvVUq209TEzcJko0Qc/Zg983deCPvQZmerz5Nm87lhvPlcYSqgHnTskU54BiFwMitL7J9c7/rp5S4StBYH42D6b5kMGAGxj1VGK5hT2vGdmnz51MrmEDKJaWUs5VNfUlPOL7E81E2k1Q250nLeJgOthxD678fflWBnoN6gj/nKMzJQouZRttULSo1bzArxoONwOzTPmjRBfSToiUuI7Xe14ak90dNaEJjWH6cVviJLoeshtkuTCZqgU4hTG6H73wekiplePKnDPVXkWjNQ7KyIWleERj6wQUMUbp+GXj6NO5aT3skPs9LyWjOEXWmKgkXqZToApLIy/l2TC2s3UjXosSLzI2KNI4fsYS5WFfj4yCG2mw1xk0+JnD4kZbUVqNP+iu35ETFtmvDbZCE2bH/FfuEvbL7JAQFebI6LSqZXG6CkGVzjKsfxTJejbSRs2Rj64tZA03O3wE4TL6ADOPbhDANj7Mk08ouK6RjTlWRIT4dobjLmI0pXIW2b+RIbkcs4Pd3hn1x2KCfNmv2cjBmbs5dwEGrf7EPZ4sZr5H0OTzdbVDbA3jlP7YTpeG51uIfMUtCWKcXXJ+cR3au7SXsaoqqcyNqgs/uAUQAkrvjzly9qGC4uhSb6bMMXrKzl2f3wm5I+HGIbG1oi+IRiGi0W1G0hRn2tUwYirdIC+/tWgBqKOHMdMa8dMVtOsvZWrpbSTdD6FClW4wEnmOccmGFebZs8aKGzJ5OJuh1C6rfGDsTANy3r85ngBCMxnuC25c4nD9hizp99z/7bx4xKnWqlUHeA7zt/dIHV3PY8qT7k4E4cF67Ygr9uppY6c3fYPt1k3qETaDEB4JjqG4vzHJHAo83cX06yXLiV18a2KEp8IMihSyXGqN4QxFelqt0R1LfykZNlz3aRvxB3IBnJI4V9IVvUGhddrAsbEl9PQHhMnFD+BJqemFWPO/839laui7EGeRlwngJd36DStZylxD5nwL/QMzvvqke0PMu30839s7d1Y0s+oHxGbdj92KBqFQZK7vQTgl6B7Qk26+5R48RzV5gbwjmPh0ITGfzamB7RlkcjQvt/7jWKdWFh/gZkBClW3qqXXf0BZzEeHcoPWgDhXKKy1oC1hiNbUbTMYDerBLPaj/QSkTnPYp6XQu7KRacXInMZjQd0nlyfWJpqujr0wdzbNMrH/KZvlGcDq6RfbUT0SfkFMGrwlgsDFCUwySGmKdLNcDQ3UnZ/mUFBjE/tXY2nOGowy1rTIcCU37c3y22GsXTs3OZFzXz0VvyarLjVBuLJ4Z0TvC+UGIpgN1oOnWkXNRSzLDvfykU/WdhYMcUdDFnprDOwYqn6n1C/2dSqNv+AEq7TDXhD7pO3h+/0xr/8ez/6W8fzDIirxIeEgNV+rM1LLztTuu6mfzT3+wAA33Zw3r/ZwfzpgQB75+BVaGn4tvMIQRJW+cNeJnAxRi546K6QRaGkdEDpvVYVhasoP+6I6ofjv5dOhwsRGKbTxyEBPuFtt6GH2AqokLE2M9zbWF0PYabdrmxoxhzeGrGeEVyxNmyR4LQX0BAl7cMMTqBMtzyHwLtyB/imjCS+O6/ZlRDe43ZqG3r4rw0IlH7oh5zYkJb8EpkDIiqWs0/tbhoZJSy8RjSyI2AaVYnSP+6tf2313+oeasOjgPoDGUxkas3lEtTAF9o+WJ3Xvmct1iS73ToGblTy/CcS4QLx0dOgWt8hxwqOjkXEAkzsqzUCg7htiK59gIBL55nozjz9uRursQJz90QJ2vxrNTlJ9zsCIG3XrEc9PrmS6eqsDBmWEU+vclv9JFi8xFCo633T3q2J/eBgzVWXmeO8sDTNM2SMo0EOFBnLlG9oSKf+qB5fygvLwuS4llcgW3EAgLfT7B9ydpRYaa6l/7GJ6ZRkGagPKCqOyKoc5v/xuMrydQJ9xwNFBkUYLLW9yrMIihmbgfjD1v+/aJkVaSxmXmP+n6MNZL6J9apBBi6zKxtBSSB9K8/E1+c6aE1WFbGVgwVWgIyH4U5YBw3o2/JXR3M5eiztsvlmh7olnaexKobNC2uE2EcgVyQS8HPg1k8E+vaOzb4gHbdHXABaDuBUWIhipOdhDQS/sMv3lsnVpfIK+zMRTs2bHUBu20GT1oapi3CX6hfvHa0039PU5CWc37lJZIUQIAe+AFpmnZwwQXvfB2GM4NsLlCZIqdc8xp2+RlIuIkJ+UaftT/o97HzzHtGv9AFO7tc33Bhg6mmfegW3v4MPSPXYHr/nL/qHM6EgXOPECgaJZ0NF+Ys+deygz25Su3SI2GJkOi7kndoVWnrqUP8dZVWuP1sHW1g10QTMb5hMPG3e5O6ymyJWRMpNj18nM1KmPIWhY076nheHqklCoJrixh1g50hocuhpDE18uvfvUClfsvslFwNeDhFnTowIX/O4ERJNLHVCnjc3bMOaTpxw2/CPzZm5zj/O29yPrZt/otyPv6xJHmIK+PnKV/f/K4qYRpk241JGdyxzV6DokpCkl2dI/vQXfxHkXTzx4kDLsAIVmU5xhclStKKre59yyGcg/0cnQVPsO+tbKz2tUiLyq+HPo1MqZGvb8SzEUWfoenjktBG3CREt/qWurOzjk+SNlBzHYhwHc5bFk7Qsg3UaZMVqjwosbzaPqNO/7TqwNkzxJA/uVKktTx4PDAVXsHVONQJBYQz0fH/fldi9EuoWZRDJ99ti7zDu2XxTjf9Mc0o67s3GwplqwFRjDiD46v3l0a9kPP0GekAg9knGIwv6Dr5T/zC6/YmLNiu2QKi0Dv+aFqMO+kEeNGuyosJrJaSZlShQOLfJayVyDz4YFLJEnYNnrzTm00J+MJxLwPQ9AMgPyWxVvAFOu9cb45HeMtu8rdQUUzDWMAm6QhAeSj1G6Bt6Lju7hc31FycQApD2tkkreYTSaSpWT+ZdQ3MS1SDjJT1YmYBBoE30f7nYFfOFPKBj7esBP5q6+01N+TwJVU08hqeKRan9/T0N2dzLEB07y3Enuexp7lQsD47BHEwvIbUdIRwvtgB/E5yFK/yfUUCf8KaawLxk7GbWkTJk8c6ri0UV8JOolb32FC0NuC/Sq+TTBPUYIvca+b/kS4QxDUqYcCrdpGqcI90PBNQccnRN2w7jZ1ftkFgMu0PJxsqVzoSiKXJOBVcRmARotG7/ndu2CPisEvaHHuqDHlnF4NF7NP3/8qahjP3cUgDRS2FJyJp4361hhWVBAhjQhqOvJGTqYgKMXN23ivu4m2e0mez9H1b/2cNxPtAABNIA2XLrVFNlAjKty7txz+5IRkK1SyZ/BlYkQhWSnfk0moNBMQbIFQxyQKIhy8xBy8kAIGbRAdCxPvV+h8ssoWK+dHu0vRO1UVc+3u3gQPXX0AKjmSmI4csQ7K+tuApobBfKndkgLilKzrePeE84J7xM97mK1deY62ZyS+Zt7PjVRl5oxpj3YWY5TdVBVS2WxkuCi3uFIXRYPUP/7sVVMbpv/kS57lbavNG8lM/CZXe/Gr1oqlH+WlU8k/TEngabiZgk8D2BU4nONajPMU3Jcy+Wr76WsD1+1POmpTZ1W4akvo8FdmG9QLJyiICQPNN7ehIV223P3zuRxWgDaH1byH0yAbqKMix69Q5/j81LO77HfgD1fLdrmVE1/NYrEfWSps6JLdUhxVbdptEGyctfgzozYY/QslIpHBbUSNMtLvdWhwAilGEP4DWYwoqMsVQJSGSFRKdAAJ8x/a3R1Zid5cw+qvV7obOXEMfGpIghv4/eHiJkRi5WD3RtyJlepEFc6U+0a+qvLalSU5CEQ5IcotJWEX4c1UDtuHG8Kix1fTUY8ZXetOT4mi9ekiK70pPbsfu6cyzgMmh8XAFIL4WLIuypKzfJmgg73QBsoWKy0V44d+7bUbT7SPfweS7+vi7vTFJQYNz8/HiUsPEc8e5vtIRL+LF2g38x84NQSsJy5Dyq1zyZQctW+Xi7Z8BUianYLy7bLEnsMZJHA3a9h9x3IlP8ja61LbkXNNfIIYYinbVXnqbhDTmke3unazp/bfUX7vQbcDwBb27rXN9YlOOcY/nt7KSKRCwUQphlTvA/15j6jYPnNcdEOiQkeEDb47Y0ZlQbCfObLsrzvS/R/pnVDXfjsKoJS4IYTdZr3qnPTXmhGwszHp14/6mKT4FrnXBxIUtbxwWVkqKzgfrbRVTz+5WYH5x0d/vd11AdovNN0J7q/oh1PjLnlFRsHWxItWZNflZWkG/xYw9Lt7b/iSVJwIvoEBlx3h+4McW+t0/0LAmgX8Yrskt5JEkBlTm/kSsdHyFXfmCkVF46W98Km9QIi1J0zAEy2ih/5By8bYNxwBE7yVDtoEg9EAs3jdyfIro93S9Q+edQweiDeJg4zN7Ev59Y0dAAyKOWFZhZjWx8H98oJ6MDudHc/aJ4puppV5EUqISvI/enLbjWk46ZPiRclJPmldzc83TvN0+SoooNSAemtULxI73Op8iV1elRXYhg1QMCe/v57fqhts3r2B2DlNmZ/VQUYQ1GtGF2rd8Em32wagTNj4C04Q/auXjk+3Zdjrc1UpyTAIgNrH0rxblM9Caa+SiP6TSEG9cOsqat4TyA2vk4bqx/dppOMZYmv2lSxVGRGRSQH9/mrrjExblY68V6VrwNqdYB/HjMWgAeUd8jKcpD1womjSurrYpuTvCLr+VKnHIadjkv8q/4hh+P4jKXhqHS1vhYb6Pctiv/FrDVb+MUeXx6oW/b/gU8btY/+e6JdBbc9XuPPUXxjVKFMAPwhuZLrPKoQk2nfkypgc/u1ZBX4VkQWZBrueH0Jy3ShedbXf3+o8IeVwMk3xHbMFCBaQsl0JEebPDwjtEs/VBjTgAfkTsdibF6i8RnfjfhMiGk00SUy4lzau3gzDOaG+e0hgK8FXrk3bK4gDvPh6SE8CYH6zzdldpXTWBJnJuMUruN7GL63/hwIW+0+tG8ZnhRQuKGqYi2yYWfUCQxqWvORXTc8/xQbhbMx1s86hU/5UwvkUzGwYK3P/2OCQt/ndnEw+fc+TqX1G6HAOaz4V1+81HPdbmZLbqg70GrL3Lbej/i86C1IdNw/tAh/BmOKdxdzq6PnMMuNYtvOoo4WPOhoWx34CMtavhZBUxmkaCIdlUFu87uVGtuP45sQEEK8Q7R8wOMl70n7SPqJZ94b3mv/MvwouRB2MyQSPytp0OpXMIHEOoE2501/IEeN7CXZVu7Xkth9cszygCPkXXSrMCHV2b0NmfxFfN0wALICm70WFkMHXoyvhIXfXtSEKWhoR1/l4+nOjZxdkZOb5Usj6A854KT0A66/1hxatQ4QpvUsRPUR2IBTdIJuSR5g4F5Io8k+ZKwlZtgAgNSHW/DSmBVQ+o5pfS0E/fzdmPwLeLjH9S2YItxDm8NW51DgOzEZHtRNFvD1aO6OnH8tmTgNDCh5XAuMtZ3E5zFUjhFE9o1wXwXGwwOStD2wfnh8EEQ0GWkA1gHCcIBxPElxOMxumEBB7dpg3ZW0m9WkaR+Sqpze61DVpWgpp0qZSmG7jzuiQlWBufqnh3DYBbWs7wET8A6MdMGk1jIKkzlTYTT+Ao5qnT9O4ED+QB9re7/MEeyzB3lXP66VHnMnJ4wM0Zt9HATcWBMOVhNowxbbikrLZX4lGVRmOV6uj2HVr5bndg5niHKW3RwAexIsDxiZW1wNn9KIHKQxxb3vJFa7RSlTVR3YaOYy771UR/xDwUMQbT+x3VQKjzcqPApE6BIlv+I8Osfr0XZpfd6S1tbrbeJiNj3oZi/YvewYv6DNozS1L5+nfeCnkg6nDaLM++NlPqz0qocprTUCLwzn4BV//2ioiaL+Uwmak0avXOb1S3q+VILnNwEhenRohTToPe+TY4QduLbESavH3rPVm0l0+PjwYL3Bldp4sXXcNnSs/1SAln8NjNFR/rCSXxI25SNUPKVvVHmqqF+S/jTzQOH/jHodXSuZZNidvRDrBuAAdS6ir7B5xbRU/r4nmqgm8IfGHSrxptZxOW60fkkv24k3jyMXBGgQ+6R1fzo7qO5XI0uv2I5NrwbvcDs5UuaT7EodZRtv/cT6fodlwT4vKlRzU8FRF62EBa2kosLMomp58tf6BEW+Qwbq1G3j4HTZkDmlRoY3tBNcbupr+1USL50clhAaedpU2fIMvVN5BdZalLC0fzj2l+l7j9rfDhsa9q2i753sVPvbbV1UhhtJBEKU6U4vmUxpb/EL2l/Pq10EqOye9BJqH3mkc1L6K5Og8elLwPJSh/y0lU7SKioLhGZdhg/4eWfB/gduoO/ZpBxFwsnzWEOev3z7lIwcJot7tfh1PcLUaWDhglQAafZlBryuheXO0EKWvi8otAFDPC7XyUqAvF1T0lOz7v6POKMiVcyp3FahBjz6Yr+SNODeCQV6nQCKaDZI7Bf5BStzcw4spfGLBG5PBmyvytcz/7HjLh2vrHqSLTNLCYE21FeENrVce9u/9Q4x9b2keoVXFdxR0p4AhT7zimIOp0mstWpKwY4B9h76fPyLkQyh3xD07di5qCejcc431VprJy/xcSVEJRhshNbd/4svP1QWSY4qRhyfT5/vYlWB5cx4+Ems1MlPeCoW0eCV1AkHRPmL8V+8Cw7rhQ5Yg/SXG4Yumslorqhngb66dGE1uLIRK2fMfvKkaZmYhHXsRBB1kR6fjo7Lcut7eykGriI5ALD/CIFQsz7ktSS8Yi+y5KYjQivHgq25p6INr0adHliyTKbZjPnV4yi59kpZ0ocfsVM2ho62Dh8ZiXR32dMAnTqjNkUQy4vax0JcA4Y+th3yemUoqOFeobpNZR8RtObgYdcRDv42FWS6FnuMGkTAuACtgr8hBW3apdjzS7vQZ2LplhQzf2x3sGwgfdHICI8MiJjwF05/IEOLG+Bb1pxr7TrFridoQ9k4JnOq0XfmH913f7d2O1ytwDmbh219CaRsI2BMeDhgLxEdCGA5jI6PYbATLYjz1eLOjwxvO6ajnamDfU3x+dRpAaojB1T+IcM7EgFkAw/iAzfw/POT6aGS+PDzCIZ/4TOYDuGiafbt+rrOrw7F2jdVfB7ma2JZMh8yJYfGAMqpiA5zmZJctuGKYSM0QvX6p6GKkeIDjF1DpnJgCtlZ/t4WxBan+apW8IwKrTbjmc+VlWvZctEJOwylMZzUUPA9CXXu3MkTuTvBb6h0/dALUHvYMvscLpgq/Iku+xpbn0GeFN/XcEH7e8eLqhxipahpgndl9gqsWwq21bVc0QdEOPk7XhBC2YtiJB8TCt8JIqcmWdG7mPYSGvljh/PuPYg6AAeXkwypnhDm12eYjQcAMBrKsilxOySssPkRJfRb5ULqKLk8167VBcICG9pLjQJu6TJP8dGkZoK0+yUG0quNl8VdQLs3J752vwSPwQm25qNhy7QGUXJM2SSB0+sqbqyARvMUQvgyrU/HPnb54uM8x3h2QZ9275kh4nbw5gPEdUlCyy3Bz28Gs2IfLiPDDOEaxEGt4btfpoF1jJUOt8j6mnbLNLZe/BA0PMtwHFLgGWWkKdDmILlYnZX6oEdaIyE7Lf06sdRIfjaUzo9JV/uOrdIPQQMaLHmEt5Oys3iQzAxN7jytnemhUucvtqlAsGWinJHgFGaCtjKuDoLObCgIlwuV8/Yqe2jzM8oFhR3cpR+sc+Rc+hBu8Nrc4YDn4R7Om5mQLClA0bXhybUiJtZbIIuhY2Yy6vgq+FfsdnnLMplzs8HKdfjRpnRlMlVCdZXskq6YJsl9VLTSieuonBV3zdjx3Xr6ktFrVS1D/PIt6ox1C2KIPl/uLFDmNuGW+4jrSOCfNVk+E7z8Gdvf6H0PZcaKF8H33F3wpnSvFJkcngInUMDUJ4rju14A5Wp7KWTUKJBabv/XbBeBzQzWKG3cdp2SU+J+l4q/7pI+2UC9+O81mfoCXSmp3/X1+ohsHi75WNQa7Lq03Y7FY/MeRnZiNvNzqr9gwvYDXjVckFGjXTj6tzTzhK/fMCLO7HhgyD0vLu2WbGmOLG2a9g3c0xypiSJqslmX+UQewvDk2zrKVSlpGswZx9afSMYarhcjyKCYbas1g582uC1PVx1qDEMdzMQCPMiaApSNk//IVGo1o+aL1XsdmTMt/BSol/dkKIJLdQ6IQd6GTdGb72Rdyu5AVTrRNH7pmLqWNnYsJW86zcdLqPnqbLIhvzWE3nUE3jDAPzMRbqPSuviazxlJOUMudPpHNCkhuN0doQ+MdA5KbF/2pSNSc8NBxXPLgmzdw+xdaSohKoWcKkCehyLm0HHD29Mo3hudt93+U8qd0GFBW2Och/HJfDYTxHsEbUp5MYadY1x/2bRGEewvSbGRsql7DQDWsLq74oGZeFgBd5wUgmKAiiEkrcnf2BxntUoVXXBHCUeGSR9CVp3h8HVrFV4KjYyt8iclMdwAjLjEIlk5AQU7MYUXPCFEyp7qVmYWZVLkQvzPKzXzmSmqLHYrFbTCg4tZWmCGaiSGGFA20lXVdhu9gRpyqttqg1SvpbMvptdVdprny3DLvlPpue4L3FX3q0O1ENvTL8OUIMjPPlK5LObVDVObFqpn+/n0KpTt20595QkkpyFdeDT8l77EEdw5AVSR2gn9OKBQxtHiw8TxvkrMc/RWyr6TTrWJeTb6D1SXD9QnSRsySoPRO9ZLKxNpcy+ims0KJWaVK1ok+INOilYxNH85u2yptkatcMV+hs6LOmTju9GyEbor9IURaDl5I7AA8jPN8WgJLx/L7FnxpEpPEN6KhyeN/wT2UbwhVh5kuuHujfaH60Y6ApBw29x433VjWpvKu863NvNCfjOFRWH7IeP4u2IbnUAlHN0eEnoJuvL8KaH5l/n1jHijUKh5xa8YvckLbZGoaOt2UqvCiV+LaXCQhA6bbahnkHHp81nRku0zgAfq5MV8ShGihwYk8z9x0nOWNQ9EECAPvoq0gbJsp9I6HVh9SXI0RZbGwnGmVAj79KdqXPKPvrrtOfdgTeiV6w1DGHX1UxOcq1CWfGzLV9OFdxoPFz7NiyYl13dkadZpT3PShGDiDcTUTRetWWShoDXwhOk91RjjNLceHaHOhEJ0TAnX6YPCNQYL25Zv7zTFJs151pOQ/63dD2a5cPMb2VilpxyyHKdavbqMnlTUSac03agU/cs4dz1PMj2f0McPvRzzMusdwQ1VdPjE6ERgbNB88LI6bXfv2QtRemFJPcjZehcdMkdKrFShcDymog+oNzf4xles/ekRBViRzK0Jnum6Z9HIrZtpZAcUEqCfSWIHGKKoUNhN4zlba1zLfdH4A3itWghzUxQxWmG7jx9p1Xb7AJ9225gY2FXOekXjsiJTvrsuFqAFW+f21FR95muya/CFnMjz8k6ZaLurHExnepRx4hlkVxr4SHQfgS6WjMdVwl3gqt+pJ7y7E0yRRxWy40qH8ukrfsn0g885wnC2G1R2HE/yd1vOSfgXThLVviVHT1APe60++A9ypYiMrkkNHWWb4fLC/Z/2huDxf5LiaHyKpWZFHiePBVjDi0IsBhvmSSJPcqaIrAAwxSAGap33d8D2Pqbv30REF7JvctheZJ/RXJEdD3IdDlhwniKvuRJrsQ2Cr+PF+CL4qQm0vy3VBlq7urU8Mikh+6qfEy7DFGsHmXNPZqO4j0KtzUcUsdjxJhW1aexcZv4Rcb1f82KeMEJVS1T2LkGoCK2mzPeQJp6CbIQB3+bRKYCfJ533fJuJKExRrgNRP17CadxGIS1SNsHd8DCnQzU4RvSuAkdrstjjuLESdVDnSOWsJ4WOBgBLcmNofZ4/HpvuhBDeqIC1q5+Ysz4XhH8zeLz6zcIOSsu6SDqmAXKioryBHq4deS8Z4zseT8YoTTLUg/CuDr29lJvDPQiQtyJLSciW/sVfr8+9kA+Z9gae0OYM5Qw4mTvqB4XBYa4pyE/m/Pp4M56Ex118oJ6BwaU4zorgqC2nHxLonAqutGDd7PDGUYjtWuuwmPzTs43sccknPTWASedMQ20BQ5HO0TxY7zCQ0KRW3+csxbf6X6easpcTuBg62Q/qnahN1IPhR4277N7MomNO4fjmSzwNwoh/SXJPdrROwKEdacVSiHBoNFUv5clpO3Gg8z16mBPKJHIteMlVX2WQpQTDtRAXUODhj6lFLsmKoh1PRWjMvltHh0/U7o3MzmLoVc1w2Ihmz/5Z7Yxo8/65YNYg7DsxhfjA0p3hvhKa9+2vF2y4jzsNIzoJBIzKTa3taHGyOh571ec4L4GP/3h366H6FfzCAJGzA5Bu+0B3ShZ0xJXLV75SZPzMC6MEptWNjMzioH3nBKByBuczfVwWAMe6knb8a0zBnrPv25cyIBUPri2OeWYZ+7oeQCIp1ovcJ8pyMAiTJv/HBhcO9/GHt0vdwNOPjukdwch+1I1BZEdI1Jlkpidhv1iPSh6r8N0b4MOrPDOYeo17kdiLJunfuC7u9K+wDgLknHq6zqOlUjdbkmPr7gguOT3bkOsyQVZAQ34v3YZk/rtm0Fzjl1+WdDTVCpTFzPPpGX9yGsIrDIwxUCTFiFXbn3kjS4/CD3d1xnzxZGGLNPvei3rmstvWjisnJGPsm4QD5/L6CWfGwS0VJM+LG/8jWSRR8sDfX51hwJnER3axXDe7aHXz2pxS9kFaVKB4vCq6cPb442jWFGsePEVUmd7R4us7I/QBxvZig3hP9ODUXaTgXZgrLLKpXH1w5iQZsJPnR+ir+Aiv9M/uggHp75ll29NEwn25730URh1tJfO4AYmP9ZUuIvrdMRjQ1nuenQWSLPkKDwXAySOxo37/O/vqSBhoVrUtR2cFPF6qHD2GTVH4tY9Kge0f+pEiY6khy+Wvf9jaBy0/1XHmC5paCpmrwmAcHVPI5XBiCQOhrODbm1kQ2EC1gGtGJbHw3K3I3Lw+bCaQcTP54acDCkEk8C94EeqPNNIY5T/7EuFPXCR1APsbFZcrK8JcBOp3eNyne88Cz79/IbUl1lMGfziNWCCMTIP1E21CbKH9k8GWcRPoc5iYUqWecAqf+9lIbc7NhEi/2y1nLvwj1Bh6hXn0nLZ83l40LN0WnhE3Ai72sDpgQFYwn9VVAtqWFRpCc/SeLFSZn8n+4EbmEYUqvjZjctwY57sRcxK8kISFnWfxlzKFrYsb335x1x69QKp4mw8zSiuVWLQLkK5+pCZM35dvB23aw+59ZTXR/gOjA58sSz8Uif+/zaP7Ofj6DDDbNR6sRNuhmJzOvk1tDs7Pt498M4irOAcMdyiS0k9P/Ak7LxyJ8+yRcCwTU2o+uaOzE6ylm9WAmWyvAPFSxTLE012yFKSEoM75/pEhcYOyX1tZbfbBrxaXB5yZsKs16l6Z8RrMJ502bx8T2WaVIF6xVsjuGh6jQN8Eq+gVoYO2SU69OOFV9Gut5iiP+yIRpuJdpuPXCysRSqK25WqTM2bUdcVo8L/oi5lcjidtWIJzysEGCf05kRjh2gZcdVi198VpDpJ4+vPnhqsdi//wPQdBOMm5MOQ0hfzi2opNPSPIRxfOmtlSWzV1HbVlIRwwUR3uZfG56nubroUqy8X1jcoiBMXTLzyM4iZij5k/NEIs8soWIFxXAbjVJVNr4xfx/1fZ10Ag8tPHkVTPQGIxcI+CRkvwuB9le6p0MJLnCQCHsiQv68LBpqYtRB/+7n7DwhW2ycMC0XFhwMyXXzHYH0wGA9AZA6N92I/K3gR77UTPT+Nox3Gxl2GVamMMyzgQ4NbVcPt4KIjP9/PyysO8B+XuJFq2Qw0XMfXYMBS2/4+3a2m7LEl6kF7ymb8DLttr+cAeDNqSoo6NwsZapCBa4/BWN6oiA8gkDLotPDrPfen6BrSIZp+GW+v0hz4zzI4ZwgecCWxnVqUOiRHzAJJx1lSH/ExbkH+5mVzJ/cyIS7k2lTOEn2FtGIJi3NJCE+PoEB+EaydLQG7P+D3mlw0bihyI7Je02B+PGMM7XZgvkWAsKokpFr/WCZRPgS57AqVCBjQerevdnD1wuOGyuNoixcVg3BpZz6+zls1agbqOmMdbZZXVc03Sj72mpLH57TUjYLZ/g5B1gkn3Btn13BbkeHjMqJtpXrW/nELpl8SB1Epzg9KK9+bo83bl9CE6iET3LeXudirEWdjKO9ThCX7hi4Uv4k0yNeSnKd/Mk6MHw6I6MH1r4SwQRxSRZjwJk/4NdwMd5bqZpXp2VbLbwGc9YsLogcrHvlt2iL6vQP9L5eAJfoqtI7GIYDVmInCioqrMpDhyTQaZjXp0002Lrg+ybb0j9fa4z3MAqVPHKO9uMSkiYTURpzh7L3yaS1izvDX8LJ6Q8wE5LIvHyKNunDfDIlSzwYg+SovR80AkkYVOnv7pXb1ZyUW6QWgajYatciEYNjoSNpIKZ6WawfY8Ztfp1UsQIDHvVFkIHqY/oRaXfXTOeT+wILdl/aypcgS6YdAxE5l5Sf8LSDf1t0DvImbH7ncUop9LUEPwvaf+OhRACdq845CUxElT8+PKv7jjcBwqfcj4DAXmMZmui5IHbZbAgcXVdlyS1n5gDTmBwjlfe+oqlDI3uMmvbEL7CPnZ5zQlLDAInFHOC3pt38JBGewvB69A2r8TMB48NJlyDDEFAvz13zfNaop7ohaHcmoAGuGnEMrIZVonYxjAyIjIm3QqAsFHaz7kDm51Gyx/TVH5KamkwrgjCcM5uUkCvuAKJM0YhM8QLmdpYrC5peT9i2/hD8Lzj3wmW39IGEAL+JNPn86SBLvz5+o+f8ws5UxCAXP0K+P7DeL8EADzmM36XSZDm+zT6U+ePHN0Itqrui8Wk/Oig40nc+D0h13UPo4oVTJMto45ZN5u3HLMAAOqVS236PNmaKoBps19d7AWGMuG873KwvDHTOY3oHXdtrklt/nwybkS8kclNq+uCzDI80DLPnkadVbcFWK11kptarl3Or0Y1xrNgIiPjCC8PKd99sdAe0jhsPNh77899PfTaWNOfxs7eKpZfDprDzM3m1nVhCulXRsrpQVaR+e3C86EhTNZopuJvEhzD8a7VPWoj7q8uGngAjhdrzwxBQaTvdAn2WokRsoS761ntSIKTRj5NXDqqgiuD4GzkOTpIxILiXSJUSl24DAckWO0LEbZll86wdppHdu2J3QnAFvaL0LUNiWYPiuaEolmpef4OvNhGEkJI6gSuLeih2FmyfYWmoJIM+HpZSpEqJ5T/YiIaL4MLdhDlDSMSAy9Wo/Zey7hBpOrjR75HX8hOTVvsqCyJoptrQWd5hzUq4dU59JV1mEOEFSPkmIqLFAH+Mlw0I0H3/k7w7BLBklYyxsPI7V4qy5PelZC/5tcZmjNZ7SV7iqlmQV5hsL8G4frPxropzHxPTKFzugmpdr3bZ9jP8WeDaS1/wsl5uLlt+rVetLqtyfSM9cp1wFLlJeRZ9JKzitfrL8w0YdK8/iBMMeqFGnvR7Kq3dTI8UDzo1Df3s/9aNn/Ffu+lVUnzKKXlh2apFwzQNMdNYBz4CBIXkFev+i3/gcq35Lh1CswlwpLHad9LbyqAQnvZjdqQVR/fTXsFDiaTdC2QUVUYj31kDzc9HwD62D63Yn+D+6glA0yAdAxvrqgLo5rIApyihRBwpKT+DqhM10Rgh8/c/rOnCex0fywdVZmPYkW5lN+YyeClh4l/HRni3bLB5ilzqauJvcVNvo/5W95kT/0IW6C53YBkLtlT8Ml/k36paB65wWxNzZdEhxbSRlcJXiRDOdMxNlSCjWJYYfzM7XGfEucNRXQXz+8+z3cavpKZtzuawOiP013w2vfL8jM0+5lWmXBandSNEOCBIzr7aFgDn2+q+r19h6zB4W/TRo0s5NAUjAm9/5fu4XyoDqnej1wZ3bj/iwhmzgkCalrGEuT6DhBSE2xBSK5CK9nL8Fh9UuUviEQXSdZdJklF9ctYOJzc8Xyo7Byz2JfGLanYmzjqNvh9WHRHEUPUQuIRuaHoYvvsdoUvhkFsOtbK0FAMMhRBJKdBEk8Q5W9avjzEO7h8T7vPIGDBJIBStBdz+uEZNMFfE2CD957VNRI9BYrWaheP6cC7xN/7logE8Ye9JohRo76kdbsb8CXFECFEuFZTF+9fhIk4AvPwkaYpVezDQuI+8nH3+PLmgTp9etFqAn/PyYF3udXH9GiyMeLSOcY5V/oM9WpZkxNMqK+fU+GTGZ2m1iXmk03zY9vlk80Cb7+d96Z2s/l7GvdwNeCJvhDiQ3OKtuWPXdA6gAt/XLJR4WMAK4opRMlSIfYkqVu6YVu9AXTnbK3qC+ru6U47HjftISh7hKtIqxeEOKkuS37N5ewjj0taPxQkS4eGRRftqK7q3mYHK2WB0oj3GDf0qVf6iMhQIaOnT5w3OQWzRGWqk1TYJZ4qqVEqFed8jcezgbWHIQ9eI7RG4GZLqwbDH+EmDm1qxcGE6wKG63oWGiPFHB+pQahJgP/tRG9bScqw9n1ZXk09BqcYVMyZHPkNnnCNlJLtjNMmISezZ+USMPxgPVVbhaCZXO10mDbC4F76kHZnxhKlL7BLBtEnAc2w6Okl3y4dgUvaEZb8H4vmed8wdO+G7XqHVgoB1LdazazCmy9++AEqyXvftD2bk6Bz6o8QLhTOi3ugGeGNyYUgfBKpLuYio0IWpi8+5E7lhWnxtBwY24S7oHi4azZ0GKrk0TQRrjSowPSa9BBAHf22rJvuphShQVip3eZzODtKyA9lWJe5ZlvFuHZjrDDiy/2/i6ksok0MWjoQdgrQYwUW8FIy5WH5rNO4MTqNkcmswBbrhO3n1V4xK+A+d3B8uhNoimvzhrR3KrB8zHVYY63UbJIxAkUiiaw1hQpDlwLH1CIFgiznOyHEG9RX6yfLsvwl2oe6N4ZAfo+fIJtRkF798R8jZDDBfTxMag6TwkBiFiGIbyO/Th6DKbYGn/N0az2Zf7dWLlnntOXM8XldVf26QfclAEOPyR+HDZHNlQmQlJMeDSSxgxpi+OfCrPEhvyYGGxjoUYFnDGZ0Jg+LDW2H3+IkrNBLYg6eqIDHeYwL0kbLXXJFpIjxJDo0JPIuIhigx/P84ms806NYPkTExgAMyDkqFcPVcAs6oWHIqlnE/27Vg5ECeFMeoAACeAAAAAC9LSoF9TFbYSJh3m3lMwKAAAdARygAAAA=" alt="VIORA right side view" decoding="async">
                    </div>
                    <div class="viora-tt-view" id="tt-back">
                      <img src="data:image/webp;base64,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" alt="VIORA back view" decoding="async">
                      <span class="mascot-core-glow" aria-hidden="true"></span>
                    </div>
                    <div class="viora-tt-view" id="tt-left">
                      <img src="data:image/webp;base64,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" alt="VIORA left side view" decoding="async">
                    </div>
                    <div class="viora-tt-view" id="tt-top">
                      <img src="data:image/webp;base64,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" alt="VIORA top of head view" decoding="async">
                    </div>
                    <div class="viora-tt-view" id="tt-bottom">
                      <img src="data:image/webp;base64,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" alt="VIORA below pedestal rings view" decoding="async">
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
          avatar.innerHTML = '<img src="data:image/webp;base64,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" alt="Viora"><span class="viora-mouth" aria-hidden="true"></span>';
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
        }, 0);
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
              speakReply(craftReply(txt));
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
    }, 0);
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
