// Run once in your project folder: node patch.js
const fs = require('fs');

const indexPath = 'index.js';
const backupPath = 'index.backup.js';
const htmlPath = 'index.html';

if (fs.existsSync(backupPath)) {
  fs.copyFileSync(backupPath, indexPath);
} else {
  fs.copyFileSync(indexPath, backupPath);
}

let js = fs.readFileSync(indexPath, 'utf8').replace(/\r\n/g, '\n');
let html = fs.readFileSync(htmlPath, 'utf8').replace(/\r\n/g, '\n');

function mustSwap(find, put) {
  if (!js.includes(find)) {
    throw new Error('Could not find expected block in index.js:\n' + find);
  }
  js = js.split(find).join(put);
}

// 1. Course & path bridges + zero pre-written code on every lesson
mustSwap('const TUTOR_KEY =', "let course = 'Preview';\n    let TUTOR_KEY =");
mustSwap('const TUTOR_LESSONS = [', 'let TUTOR_LESSONS = [');
mustSwap('const N_LESSONS =', 'let N_LESSONS =');

mustSwap(
  'livePreview.srcdoc = typed;',
  "livePreview.srcdoc = window.previewDoc ? window.previewDoc(typed, course) : typed;"
);
mustSwap(
  'livePreview.srcdoc = lessonText.value;\n        previewPane',
  'livePreview.srcdoc = window.previewDoc ? window.previewDoc(lessonText.value, course) : lessonText.value;\n        previewPane'
);

mustSwap(
  '    function setTutorLesson(index, pos) {\n        tutorIndex = index;\n        wrongFlash = false;\n\n        if (index >= N_LESSONS) {\n            tutorPrefix = tutorPos = TUTOR_LESSONS[N_LESSONS - 1].code.length;\n        } else {\n            const code = TUTOR_LESSONS[index].code;\n            tutorPrefix = prefixFor(index);\n            const start = pos == null ? tutorPrefix : pos;\n            tutorPos = Math.min(Math.max(start, tutorPrefix), code.length - 1);\n        }\n\n        renderLessonList();\n        syncTutorView();\n        saveTutor();\n    }',
  `    function setTutorLesson(index, pos) {
        tutorIndex = index;
        wrongFlash = false;

        if (index >= N_LESSONS) {
            tutorPrefix = tutorPos = TUTOR_LESSONS[N_LESSONS - 1].code.length;
        } else {
            const code = TUTOR_LESSONS[index].code;
            tutorPrefix = 0;
            const start = pos == null ? 0 : pos;
            tutorPos = Math.min(Math.max(start, 0), Math.max(0, code.length - 1));
        }

        renderLessonList();
        syncTutorView();
        saveTutor();
    }`
);

mustSwap(
  '        const saved = loadTutor();\n        setTutorLesson(saved ? saved.index : 0, saved ? saved.pos : null);',
  '        const saved = loadTutor();\n        setTutorLesson(saved ? saved.index : 0, 0);'
);

mustSwap(
  '    // ==========================\n    // EDITOR EVENTS',
  `    const PREVIEW_LESSONS = TUTOR_LESSONS;
    window.openCourse = (name) => {
        course = name;
        window.__currentCourse = name;
        TUTOR_LESSONS = (window.COURSES && window.COURSES[name]) || PREVIEW_LESSONS;
        N_LESSONS = TUTOR_LESSONS.length;
        TUTOR_KEY = name === 'Preview' ? 'lode-code-tutor-v1' : 'lode-tutor-' + name;
        if (typeof window.syncCourseRefs === 'function') window.syncCourseRefs(name);
        livePreview.srcdoc = '';
        showScreen('hold');
        openTutor();
    };
    window.openPath = (path) => {
        spanish.setPath(path);
        showScreen('spanish-page');
    };

    // ==========================
    // EDITOR EVENTS`
);

// 2. Groq default when no provider choice is saved
mustSwap(
  'async function askGemini(history) {',
  `async function askGemini(history) {
        if (localStorage.getItem('lode-provider') !== 'gemini' && window.askGroq) {
            return window.askGroq(CHAT_SYSTEM, history);
        }`
);

// 3. British English voice preference for English read-aloud
mustSwap(
  'const voice = chooseVoice();',
  'const voice = (typeof window.chooseBritishVoice === "function" && window.chooseBritishVoice()) || chooseVoice();'
);

// 4. Language path state (Spanish untouched; translator stays Spanish-only)
mustSwap('localStorage.setItem("espanol-path",', 'localStorage.setItem(PKEY,');
mustSwap(
  'let S = { done: {}, days: {}, prefs: {} };',
  `let PKEY = "espanol-path";
    let TTS = "es-ES";
    let META = {
        name: "Spanish",
        native: "English",
        code: "es-ES",
        refCode: "en-US",
        greeting: "¡Hola!",
        voiceSupported: true,
        isSpanish: true
    };
    let S = { done: {}, days: {}, prefs: {} };`
);
mustSwap('u.lang = "es-ES";', 'u.lang = TTS;');
mustSwap('&tl=es&q=', '&tl=" + encodeURIComponent(TTS.slice(0, 2)) + "&q=');

mustSwap(
  'return `<div><h1>¡Hola! Ready to practice?</h1>',
  'return `<div><h1>${META.greeting} Ready to practice?</h1>${META.voiceSupported ? "" : `<p class="muted">Browser voice audio is not available for ${META.name}; text and quiz practice still work.</p>`}'
);

mustSwap(
  '${c.es ? "Choose the English meaning" : "Choose the Spanish word"}',
  () => '${c.es ? "Choose the " + META.native + " meaning" : "Choose the " + META.name + " word"}'
);

mustSwap(
  'return { refresh: render };',
  `const SPANISH = {
        name: "Spanish",
        native: "English",
        code: "es-ES",
        refCode: "en-US",
        greeting: "¡Hola!",
        voiceSupported: true,
        isSpanish: true,
        tts: "es-ES",
        units: U.map((u) => [u[0], u[1], u[2].map((l) => [l[0], l[1].map((p) => [...p])])]),
        tips: TIPS.map((t) => [...t])
    };
    function setPath(path) {
        const isSpanish = !path || path.name === "Spanish";
        const p = isSpanish ? SPANISH : path;
        META = {
            name: p.name || "Spanish",
            native: p.native || "English",
            code: p.code || p.tts || "es-ES",
            refCode: p.refCode || "en-US",
            greeting: p.greeting || "¡Hola!",
            voiceSupported: p.voiceSupported !== false,
            isSpanish
        };
        U.splice(0, U.length, ...p.units);
        TIPS.splice(0, TIPS.length, ...p.tips);
        LS.length = 0;
        U.forEach((u, ui) => u[2].forEach((l, li) => LS.push({ id: ui + "." + li, ui, li, name: l[0], pairs: l[1] })));
        ALL.splice(0, ALL.length, ...LS.flatMap((l) => l.pairs));
        PKEY = isSpanish ? "espanol-path" : "path-" + p.name;
        TTS = META.code;
        S = { done: {}, days: {}, prefs: {} };
        try { Object.assign(S, JSON.parse(localStorage.getItem(PKEY) || "{}")); } catch (e) {}
        const trRoot = document.getElementById("tr-root");
        if (trRoot) trRoot.hidden = !isSpanish;
        Q = null;
        LID = "0.0";
        history.replaceState(null, "", "#home");
        applyPrefs();
        render();
    }
    return { refresh: render, setPath };`
);

// 5. Remove exposed keys & normalize script tags in index.html
js = js.replace(/<br>\(0k[\w-]+\)/g, '').replace(/<br><p>AQ\.[\w.-]+<\/p>/g, '');
html = html.replace(/\s*<script src="patch\.js"><\/script>\s*/g, '\n');

if (!html.includes('href="extras.css"')) {
  html = html.replace('</head>', '    <link rel="stylesheet" href="extras.css">\n</head>');
}
if (html.includes('<script src="extras.js"></script>') && html.includes('<script src="index.js"></script>')) {
  html = html.replace(
    '<script src="extras.js"></script>\n    <script src="index.js"></script>',
    '<script src="index.js"></script>\n    <script src="extras.js"></script>'
  );
} else if (!html.includes('src="extras.js"')) {
  html = html.replace(
    '<script src="index.js"></script>',
    '<script src="index.js"></script>\n    <script src="extras.js"></script>'
  );
}

fs.writeFileSync(indexPath, js, 'utf8');
fs.writeFileSync(htmlPath, html, 'utf8');
console.log('Patched index.js and index.html cleanly.');