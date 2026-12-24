document.addEventListener('DOMContentLoaded', () => {
    const $ = (id) => document.getElementById(id);

    // Screens in the Lode-Code interface.
    const screens = {
        'se1': $('se1'),
        'se2': $('se2'),
        'web-cards': $('web-cards'),
        'lang-cards': $('lang-cards'),
        'english': $('english'),
        'spanish-page': $('spanish-page'),
        'arabic': $('arabic'),
        'course-page': $('course-page'),
        'hold': $('hold')
    };

    const botBtn = $('bot-btn');
    const cat = $('cat');
    const spanish = initSpanish();

    function showScreen(name) {
        for (const [key, el] of Object.entries(screens)) {
            if (el) el.hidden = key !== name;
        }

        // The AI assistant is available throughout the site except on language pages.
        const hideBot = ['lang-cards', 'spanish-page', 'english', 'arabic'].includes(name);
        if (botBtn) botBtn.style.display = hideBot ? 'none' : 'block';
        if (cat && hideBot) cat.style.display = 'none';
        document.body.classList.toggle('spanish-active', name === 'spanish-page');
        if (name === 'spanish-page') spanish.refresh();
        window.scrollTo(0, 0);
    }

    showScreen('se1');

    // Welcome -> learning categories.
    $('start').addEventListener('click', () => showScreen('se2'));

    // Learning categories.
    $('web').addEventListener('click', () => showScreen('web-cards'));
    $('lang').addEventListener('click', () => showScreen('lang-cards'));

    // Language pages.
    $('english-page').addEventListener('click', () => showScreen('english'));
    $('spanish-btn').addEventListener('click', () => showScreen('spanish-page'));
    $('arabic-btn').addEventListener('click', () => showScreen('arabic'));

    // Full-screen Spanish page: back to the language cards.
    $('spanish-exit').addEventListener('click', () => showScreen('lang-cards'));

    // The Preview course opens the tutor workspace.
    document.querySelectorAll('[data-course]').forEach((button) => {
        button.addEventListener('click', () => {
            const course = button.dataset.course;
            if (course === 'Preview') {
                showScreen('hold');
                openTutor();
            } else {
                $('course-title').textContent = course;
                showScreen('course-page');
            }
        });
    });

    // Back buttons use their data-target destination.
    document.querySelectorAll('[data-target]').forEach((button) => {
        button.addEventListener('click', () => showScreen(button.dataset.target));
    });

    // Tutor workspace -> web course choices.
    $('close-lesson').addEventListener('click', () => showScreen('web-cards'));

    // AI assistant bubble.
    botBtn.addEventListener('click', () => {
        cat.style.display = getComputedStyle(cat).display === 'none' ? 'block' : 'none';
    });

    // ==========================
    // WORKSPACE ELEMENTS
    // ==========================
    const workspace = $('workspace');
    const sidebar = $('sidebar');
    const sideBtn = $('side-btn');
    const lineNumbers = $('line-numbers');
    const previewPane = $('preview-pane');
    const livePreview = $('live-preview');
    const runBtn = $('run-btn');
    const splitSidebar = $('split-sidebar');
    const splitPreview = $('split-preview');
    const editorSurface = $('editor-surface');
    const highlightLayer = $('highlight-layer');
    const highlightCode = document.querySelector('#highlight-layer code');
    const lessonText = $('lesson-text');
    const plainLessons = $('plain-lessons');
    const tutorLessons = $('tutor-lessons');
    const lessonList = $('lesson-list');
    const lessonNote = $('lesson-note');
    const tutorProgress = $('tutor-progress');
    const tutorProgressFill = $('tutor-progress-fill');
    const tutorMsg = $('tutor-msg');

    const chat = $('chat');
    const header = $('chat-header');
    const snapIndicator = $('snap-indicator');
    const sendBtn = $('send');
    const textarea = $('text-chat');
    const messages = $('messages');
    const resizers = document.querySelectorAll('.resizer');

    // ==========================
    // SYNTAX HIGHLIGHTING
    // ==========================
    const VOID_TAGS = new Set([
        'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
        'link', 'meta', 'param', 'source', 'track', 'wbr'
    ]);

    const JS_KEYWORDS = new Set([
        'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
        'switch', 'case', 'break', 'continue', 'new', 'class', 'extends', 'import',
        'export', 'from', 'default', 'try', 'catch', 'finally', 'throw', 'await',
        'async', 'true', 'false', 'null', 'undefined', 'typeof', 'instanceof'
    ]);

    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    function highlightCss(css) {
        const tokens = [];
        const save = (cls, text) => {
            const id = `@@CSS_${tokens.length}@@`;
            tokens.push(`<span class="${cls}">${escapeHtml(text)}</span>`);
            return id;
        };

        let work = css.replace(/\/\*[\s\S]*?\*\//g, (m) => save('hl-comment', m));
        work = work.replace(/(["'])(?:\\.|(?!\1).)*\1/g, (m) => save('hl-css-val', m));
        work = work.replace(/([a-zA-Z-]+)(\s*:\s*)([^;{}]+)/g, (_, prop, colon, val) => {
            const coloredVal = val.replace(
                /(#[0-9a-fA-F]{3,8}\b|-?\d*\.?\d+(?:px|rem|em|vh|vw|dvh|%|s|ms)?)/g,
                '<span class="hl-css-num">$1</span>'
            );
            return `${save('hl-css-prop', prop)}${escapeHtml(colon)}<span class="hl-css-val">${coloredVal}</span>`;
        });
        work = work.replace(/([.#]?[a-zA-Z0-9_-][\w\s.#>~+*:[\]="()-]*)(?=\s*\{)/g, (m) =>
            save('hl-css-sel', m.trimEnd()) + m.slice(m.trimEnd().length)
        );

        let out = escapeHtml(work);
        tokens.forEach((html, i) => {
            out = out.replace(`@@CSS_${i}@@`, html);
        });
        return out;
    }

    function highlightJs(js) {
        const tokens = [];
        const save = (cls, text) => {
            const id = `@@JS_${tokens.length}@@`;
            tokens.push(`<span class="${cls}">${escapeHtml(text)}</span>`);
            return id;
        };

        let work = js.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (m) => save('hl-comment', m));
        work = work.replace(/(`(?:\\.|[^`])*`|"(?:\\.|[^"])*"|'(?:\\.|[^'])*')/g, (m) =>
            save('hl-js-str', m)
        );
        work = work.replace(/\b([a-zA-Z_$][\w$]*)\s*(?=\()/g, (_, fn) =>
            JS_KEYWORDS.has(fn) ? save('hl-js-kw', fn) : save('hl-js-fn', fn)
        );
        work = work.replace(/\b[a-zA-Z_$][\w$]*\b/g, (word) =>
            JS_KEYWORDS.has(word) ? save('hl-js-kw', word) : word
        );
        work = work.replace(/\b(-?\d*\.?\d+)\b/g, (m) => save('hl-js-num', m));

        let out = escapeHtml(work);
        tokens.forEach((html, i) => {
            out = out.replace(`@@JS_${i}@@`, html);
        });
        return out;
    }

    function highlightHtmlTag(rawTag, openStack) {
        if (/^<!--[\s\S]*-->$/.test(rawTag)) {
            return `<span class="hl-comment">${escapeHtml(rawTag)}</span>`;
        }
        if (/^<!DOCTYPE/i.test(rawTag)) {
            return `<span class="hl-doctype">${escapeHtml(rawTag)}</span>`;
        }

        const closeMatch = rawTag.match(/^<\/\s*([a-zA-Z0-9:-]+)\s*>$/);
        if (closeMatch) {
            const name = closeMatch[1].toLowerCase();
            const idx = openStack.lastIndexOf(name);
            let errClass = '';
            if (idx === -1) {
                errClass = ' hl-error';
            } else {
                openStack.splice(idx);
            }
            return `&lt;/<span class="hl-tag${errClass}">${escapeHtml(closeMatch[1])}</span>&gt;`;
        }

        const openMatch = rawTag.match(/^<\s*([a-zA-Z0-9:-]+)([\s\S]*?)(\/?)>$/);
        if (!openMatch) {
            return `<span class="hl-error">${escapeHtml(rawTag)}</span>`;
        }

        const [, tagName, attrs, selfClose] = openMatch;
        const lower = tagName.toLowerCase();
        if (!selfClose && !VOID_TAGS.has(lower)) {
            openStack.push(lower);
        }

        const coloredAttrs = attrs.replace(
            /([a-zA-Z0-9:-]+)(\s*=\s*)("[^"]*"|'[^']*'|[^\s"'=<>`]+)/g,
            (_, attr, eq, val) =>
                `<span class="hl-attr">${escapeHtml(attr)}</span>${escapeHtml(eq)}<span class="hl-string">${escapeHtml(val)}</span>`
        );

        return `&lt;<span class="hl-tag">${escapeHtml(tagName)}</span>${coloredAttrs}${escapeHtml(selfClose)}&gt;`;
    }

    function highlightMarkup(source) {
        const openStack = [];
        const blockRegex = /(<style\b[^>]*>)([\s\S]*?)(<\/style>)|(<script\b[^>]*>)([\s\S]*?)(<\/script>)|(<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<\/?[a-zA-Z0-9:-]+(?:\s[^<>]*)?\/?>)|(&[a-zA-Z0-9#]+;)/gi;

        let lastIndex = 0;
        let out = '';
        let match;

        while ((match = blockRegex.exec(source)) !== null) {
            if (match.index > lastIndex) {
                out += escapeHtml(source.slice(lastIndex, match.index));
            }

            if (match[1]) {
                out += highlightHtmlTag(match[1], openStack);
                out += highlightCss(match[2]);
                out += highlightHtmlTag(match[3], openStack);
            } else if (match[4]) {
                out += highlightHtmlTag(match[4], openStack);
                out += highlightJs(match[5]);
                out += highlightHtmlTag(match[6], openStack);
            } else if (match[7]) {
                out += highlightHtmlTag(match[7], openStack);
            } else if (match[8]) {
                out += `<span class="hl-entity">${escapeHtml(match[8])}</span>`;
            }

            lastIndex = blockRegex.lastIndex;
        }

        if (lastIndex < source.length) {
            out += escapeHtml(source.slice(lastIndex));
        }

        return out + '\n';
    }

    function syncHighlight() {
        highlightCode.innerHTML = highlightMarkup(lessonText.value);
        highlightLayer.scrollTop = lessonText.scrollTop;
        highlightLayer.scrollLeft = lessonText.scrollLeft;
    }

    // ==========================
    // WORKSPACE: sidebar, live preview, splitters
    // ==========================
    let tutorMode = false;

    function updateLineNumbers() {
        const count = lessonText.value.split('\n').length;
        lineNumbers.textContent = Array.from({ length: count }, (_, i) => i + 1).join('\n');
    }

    function syncSplitters() {
        const sideOpen = !sidebar.classList.contains('collapsed');
        const previewOpen = !previewPane.classList.contains('collapsed');
        splitSidebar.classList.toggle('hidden', !sideOpen);
        splitPreview.classList.toggle('hidden', !previewOpen);
    }

    function checkPreviewStack() {
        const previewOpen = !previewPane.classList.contains('collapsed');
        if (!previewOpen) {
            workspace.classList.remove('preview-stacked');
            return;
        }

        const workspaceWidth = workspace.clientWidth;
        const sideWidth = sidebar.classList.contains('collapsed')
            ? 60
            : sidebar.getBoundingClientRect().width;
        const editorAndPreviewWidth = workspaceWidth - sideWidth;
        const shouldStack = workspaceWidth <= 700 || editorAndPreviewWidth < 650;

        workspace.classList.toggle('preview-stacked', shouldStack);
    }

    function prepareWorkspace() {
        sidebar.classList.add('collapsed');
        sidebar.style.width = '';
        sidebar.style.flexBasis = '';
        lineNumbers.classList.add('collapsed');
        previewPane.classList.add('collapsed');
        workspace.classList.remove('preview-stacked');

        plainLessons.classList.toggle('hidden', tutorMode);
        tutorLessons.classList.toggle('hidden', !tutorMode);
        tutorProgress.classList.toggle('hidden', !tutorMode);
        if (!tutorMode) tutorMsg.classList.remove('show');

        syncSplitters();
        updateLineNumbers();
        if (!tutorMode) syncHighlight();
        lessonText.focus();
    }

    function openPlain() {
        if (tutorMode) lessonText.value = '';
        tutorMode = false;
        prepareWorkspace();
    }

    // ==========================
    // TUTOR LESSONS
    // ==========================
    let course = 'Preview';
    let TUTOR_KEY = 'lode-code-tutor-v1';

    let TUTOR_LESSONS = [
        {
            title: 'Page skeleton',
            note: 'Every HTML page starts with a doctype, then html, head and body tags.',
            tip: 'Every page begins with <!DOCTYPE html>, then html, head and body.',
            code: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>My First Page</title>
</head>
<body>
</body>
</html>`
        },
        {
            title: 'Headings and paragraphs',
            note: 'Visible content goes inside body. h1 is a heading and p is a paragraph.',
            tip: 'Content you see on the page goes inside body. h1 is a heading and p is a paragraph.',
            code: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>My First Page</title>
</head>
<body>
    <h1>Hello, world!</h1>
    <p>This paragraph is written with HTML.</p>
</body>
</html>`
        },
        {
            title: 'Styling with CSS',
            note: 'CSS lives in a style tag in the head. A selector like h1 picks elements, and color styles them.',
            tip: 'CSS lives in a style tag in the head. The selector h1 picks elements and the property color styles them.',
            code: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>My First Page</title>
    <style>
        h1 {
            color: teal;
        }
    </style>
</head>
<body>
    <h1>Hello, world!</h1>
    <p>This paragraph is written with HTML.</p>
</body>
</html>`
        },
        {
            title: 'JavaScript',
            note: 'JavaScript goes in a script tag. It finds an element and reacts when it is clicked.',
            tip: 'JavaScript goes in a script tag. getElementById finds an element and addEventListener reacts to clicks.',
            code: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>My First Page</title>
    <style>
        h1 {
            color: teal;
        }
    </style>
</head>
<body>
    <h1>Hello, world!</h1>
    <p>This paragraph is written with HTML.</p>
    <button id="btn">Click me</button>
    <script>
        const btn = document.getElementById("btn");
        btn.addEventListener("click", () => {
            document.querySelector("h1").textContent = "You clicked the button!";
        });
    </script>
</body>
</html>`
        },
        {
            title: 'Style the button',
            note: 'Add button rules to the same style tag to make the button match your page.',
            tip: 'Rules in the style tag match elements by name. The button selector styles every button on the page.',
            code: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>My First Page</title>
    <style>
        h1 {
            color: teal;
        }

        button {
            background: teal;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 6px;
            cursor: pointer;
        }
    </style>
</head>
<body>
    <h1>Hello, world!</h1>
    <p>This paragraph is written with HTML.</p>
    <button id="btn">Click me</button>
    <script>
        const btn = document.getElementById("btn");
        btn.addEventListener("click", () => {
            document.querySelector("h1").textContent = "You clicked the button!";
        });
    </script>
</body>
</html>`
        }
    ];

    let N_LESSONS = TUTOR_LESSONS.length;
    let tutorIndex = 0;   // current lesson (N_LESSONS when all are done)
    let tutorPos = 0;     // characters typed of the full current code
    let tutorPrefix = 0;  // characters shared with the previous lesson, already typed
    let wrongFlash = false;
    let wrongTimer = null;
    let msgTimer = null;

    function currentCode() {
        return TUTOR_LESSONS[Math.min(tutorIndex, N_LESSONS - 1)].code;
    }

    function commonPrefixLength(a, b) {
        let i = 0;
        while (i < a.length && i < b.length && a[i] === b[i]) i++;
        return i;
    }

    function prefixFor(index) {
        return index === 0 ? 0 : commonPrefixLength(TUTOR_LESSONS[index - 1].code, TUTOR_LESSONS[index].code);
    }

    function describeKey(ch) {
        if (ch === '\n') return 'Enter';
        if (ch === ' ') return 'space';
        return `"${ch}"`;
    }

    function showTutorMsg(text, kind) {
        tutorMsg.textContent = text;
        tutorMsg.className = `show ${kind || ''}`;
        clearTimeout(msgTimer);
        msgTimer = setTimeout(() => tutorMsg.classList.remove('show'), 4000);
    }

    function saveTutor() {
        try {
            localStorage.setItem(TUTOR_KEY, JSON.stringify({ index: tutorIndex, pos: tutorPos }));
        } catch (_) { /* storage unavailable: progress is not kept */ }
    }

    function loadTutor() {
        try {
            const d = JSON.parse(localStorage.getItem(TUTOR_KEY));
            if (d && Number.isInteger(d.index) && d.index >= 0 && d.index <= N_LESSONS &&
                Number.isInteger(d.pos) && d.pos >= 0) {
                return d;
            }
        } catch (_) { /* ignore bad data */ }
        return null;
    }

    function renderLessonList() {
        const lessonIcons = ['</>', '</>', '#', '{}', '#'];
        lessonList.innerHTML = TUTOR_LESSONS.map((lesson, i) => {
            const state = i < tutorIndex ? 'done' : i === tutorIndex ? 'current' : 'locked';
            const mark = state === 'done' ? '✓' : lessonIcons[i] || '○';
            return `<div class="lesson-item ${state}"><span class="lesson-mark" aria-hidden="true">${mark}</span><span class="lesson-label">${i + 1}. ${lesson.title}</span></div>`;
        }).join('');
        lessonNote.textContent = tutorIndex < N_LESSONS
            ? TUTOR_LESSONS[tutorIndex].note
            : 'You finished every lesson. Press Run to see your page.';
    }

    function updateTutorProgress() {
        let fraction = 1;
        if (tutorIndex < N_LESSONS) {
            const code = currentCode();
            const span = code.length - tutorPrefix;
            const within = span > 0 ? (tutorPos - tutorPrefix) / span : 1;
            fraction = (tutorIndex + within) / N_LESSONS;
        }
        tutorProgressFill.style.width = `${(fraction * 100).toFixed(1)}%`;
    }

    function renderTutorEditor() {
        const code = currentCode();
        const typed = code.slice(0, tutorPos);
        const rest = code.slice(tutorPos);

        let ghostHtml = '';
        if (rest) {
            if (wrongFlash) {
                ghostHtml =
                    `<span class="ghost-wrong">${escapeHtml(rest[0])}</span>` +
                    `<span class="ghost">${escapeHtml(rest.slice(1))}</span>`;
            } else {
                ghostHtml = `<span class="ghost">${escapeHtml(rest)}</span>`;
            }
        }

        highlightCode.innerHTML = highlightMarkup(typed).slice(0, -1) + ghostHtml;
        highlightLayer.scrollTop = lessonText.scrollTop;
        highlightLayer.scrollLeft = lessonText.scrollLeft;
    }

    function syncTutorView() {
        const typed = currentCode().slice(0, tutorPos);
        if (lessonText.value !== typed) lessonText.value = typed;
        lessonText.setSelectionRange(typed.length, typed.length);

        renderTutorEditor();
        updateTutorProgress();

        if (!previewPane.classList.contains('collapsed')) {
            livePreview.srcdoc = window.previewDoc ? window.previewDoc(typed, course) : typed;
        }
    }

    function setTutorLesson(index, pos) {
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
    }

    function completeLesson() {
        const finished = tutorIndex;
        setTutorLesson(finished + 1, null);

        if (finished + 1 < N_LESSONS) {
            const next = TUTOR_LESSONS[finished + 1];
            showTutorMsg(`Lesson ${finished + 2} unlocked: ${next.title}. Type the faded code to continue.`, 'ok');
        } else {
            showTutorMsg('All lessons complete. Press Run to see your page.', 'ok');
        }
    }

    function onWrongKey(expected) {
        wrongFlash = true;
        clearTimeout(wrongTimer);
        wrongTimer = setTimeout(() => {
            wrongFlash = false;
            renderTutorEditor();
        }, 450);

        editorSurface.classList.remove('shake');
        void editorSurface.offsetWidth;
        editorSurface.classList.add('shake');

        showTutorMsg(`Expected ${describeKey(expected)}. ${TUTOR_LESSONS[tutorIndex].tip}`, 'bad');
        renderTutorEditor();
    }

    function typeChar(ch) {
        if (!tutorMode || tutorIndex >= N_LESSONS) return;

        const code = currentCode();
        const expected = code[tutorPos];

        if (ch === expected) {
            tutorPos++;
            wrongFlash = false;
            if (tutorPos >= code.length) {
                completeLesson();
            } else {
                saveTutor();
                syncTutorView();
            }
        } else {
            onWrongKey(expected);
        }
    }

    function onTutorKeydown(e) {
        if (!tutorMode || e.isComposing) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Escape'].includes(e.key)) return;
        if (e.key === 'Unidentified') return; // mobile keyboards: handled by beforeinput

        e.preventDefault();
        if (e.key === 'Enter') typeChar('\n');
        else if (e.key === 'Tab') typeChar(' ');
        else if (e.key.length === 1) typeChar(e.key);
        // Backspace, arrows and Delete do nothing: nothing can be erased
    }

    function openTutor() {
        tutorMode = true;
        prepareWorkspace();

        sidebar.classList.remove('collapsed');
        sidebar.style.width = '200px';
        sidebar.style.flexBasis = '200px';
        syncSplitters();
        requestAnimationFrame(checkPreviewStack);

        const saved = loadTutor();
        setTutorLesson(saved ? saved.index : 0, 0);

        if (tutorIndex < N_LESSONS) {
            showTutorMsg(`Lesson ${tutorIndex + 1}: ${TUTOR_LESSONS[tutorIndex].title}. Type the faded code.`, '');
        }
    }

    const PREVIEW_LESSONS = TUTOR_LESSONS;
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
    // EDITOR EVENTS
    // ==========================
    lessonText.addEventListener('keydown', (e) => {
        if (tutorMode || e.key !== 'Enter') return;

        const start = lessonText.selectionStart;
        const end = lessonText.selectionEnd;

        const lineStart = lessonText.value.lastIndexOf('\n', start - 1) + 1;
        const textBeforeCursor = lessonText.value.slice(lineStart, start);

        if (textBeforeCursor.trim() === '!') {
            e.preventDefault();

            const boilerplate =
`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    
</body>
</html>`;

            lessonText.value =
                lessonText.value.slice(0, lineStart) +
                boilerplate +
                lessonText.value.slice(end);

            const cursorPos = lineStart + boilerplate.indexOf('<body>') + 11;
            lessonText.selectionStart = lessonText.selectionEnd = cursorPos;

            if (!lineNumbers.classList.contains('collapsed')) updateLineNumbers();
            syncHighlight();
            if (!previewPane.classList.contains('collapsed')) {
                livePreview.srcdoc = lessonText.value;
            }
        }
    });

    lessonText.addEventListener('keydown', onTutorKeydown);

    lessonText.addEventListener('beforeinput', (e) => {
        if (!tutorMode) return;
        e.preventDefault();
        if (e.inputType === 'insertText' && e.data) {
            for (const ch of e.data) typeChar(ch);
        } else if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') {
            typeChar('\n');
        }
    });

    ['paste', 'cut', 'drop'].forEach((evt) => {
        lessonText.addEventListener(evt, (e) => {
            if (tutorMode) e.preventDefault();
        });
    });

    lessonText.addEventListener('click', () => {
        if (tutorMode) lessonText.setSelectionRange(lessonText.value.length, lessonText.value.length);
    });

    lessonText.addEventListener('input', () => {
        if (tutorMode) return;
        if (!lineNumbers.classList.contains('collapsed')) updateLineNumbers();
        syncHighlight();
        if (!previewPane.classList.contains('collapsed')) {
            livePreview.srcdoc = lessonText.value;
        }
    });

    lessonText.addEventListener('scroll', () => {
        lineNumbers.scrollTop = lessonText.scrollTop;
        highlightLayer.scrollTop = lessonText.scrollTop;
        highlightLayer.scrollLeft = lessonText.scrollLeft;
    });

    // ==========================
    // SIDEBAR, LIVE PREVIEW & SPLITTERS
    // ==========================
    sideBtn.addEventListener('click', () => {
        const willOpen = sidebar.classList.contains('collapsed');
        sidebar.classList.toggle('collapsed', !willOpen);
        lineNumbers.classList.toggle('collapsed', !willOpen);

        if (willOpen) {
            sidebar.style.width = '200px';
            sidebar.style.flexBasis = '200px';
            updateLineNumbers();
        } else {
            sidebar.style.width = '';
            sidebar.style.flexBasis = '';
        }

        syncSplitters();
        requestAnimationFrame(checkPreviewStack);
    });

    // Run: opens or closes the live preview, in tutor mode too
    runBtn.addEventListener('click', () => {
        const willOpen = previewPane.classList.contains('collapsed');
        livePreview.srcdoc = window.previewDoc ? window.previewDoc(lessonText.value, course) : lessonText.value;
        previewPane.classList.toggle('collapsed', !willOpen);
        runBtn.classList.toggle('active', willOpen);
        syncSplitters();
        requestAnimationFrame(checkPreviewStack);
    });

    window.addEventListener('resize', checkPreviewStack);
    if ('ResizeObserver' in window) {
        const workspaceObserver = new ResizeObserver(() => requestAnimationFrame(checkPreviewStack));
        workspaceObserver.observe(workspace);
    }

    function makeResizable(splitter, onDrag) {
        splitter.addEventListener('mousedown', (e) => {
            e.preventDefault();
            splitter.classList.add('active');
            livePreview.style.pointerEvents = 'none';

            const onMove = (moveEvent) => onDrag(moveEvent);
            const onUp = () => {
                splitter.classList.remove('active');
                livePreview.style.pointerEvents = 'auto';
                document.removeEventListener('mousemove', onMove);
                document.removeEventListener('mouseup', onUp);
                checkPreviewStack();
            };

            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
        });
    }

    makeResizable(splitSidebar, (e) => {
        const workspaceRect = workspace.getBoundingClientRect();
        const localX = e.clientX - workspaceRect.left;
        const newWidth = Math.max(120, Math.min(localX, workspace.clientWidth * 0.45));
        sidebar.classList.remove('collapsed');
        sidebar.style.width = `${newWidth}px`;
        sidebar.style.flexBasis = `${newWidth}px`;
        requestAnimationFrame(checkPreviewStack);
    });

    makeResizable(splitPreview, (e) => {
        const workspaceRect = workspace.getBoundingClientRect();
        const remaining = workspaceRect.right - e.clientX - 12;
        const newWidth = Math.max(200, Math.min(remaining, workspace.clientWidth * 0.65));
        previewPane.style.width = `${newWidth}px`;
        requestAnimationFrame(checkPreviewStack);
    });

    // ==========================
    // CHAT: DRAG, SNAP & RESIZE
    // ==========================
    const MIN_W = 260;
    const MIN_H = 240;
    const FLOAT_W = 360;
    const FLOAT_H = 480;
    const SNAP_THRESHOLD = 25;

    let isDragging = false;
    let isResizing = false;
    let resizeDir = null;
    let snapTarget = null;
    let startX = 0, startY = 0, startLeft = 0, startTop = 0, startWidth = 0, startHeight = 0;
    let offsetX = 0, offsetY = 0;

    function setMode(mode) {
        chat.classList.remove('split', 'fullscreen');
        if (mode === 'split') {
            chat.classList.add('split');
            chat.style.width = '50vw';
            chat.style.height = '100vh';
            chat.style.top = '0';
            chat.style.right = '0';
            chat.style.left = 'auto';
            chat.style.bottom = 'auto';
        } else if (mode === 'full') {
            chat.classList.add('fullscreen');
        } else {
            chat.style.width = `${FLOAT_W}px`;
            chat.style.height = `${FLOAT_H}px`;
        }
    }

    header.addEventListener('mousedown', (e) => {
        if (e.target.closest('button')) return;
        isDragging = true;
        chat.classList.add('interacting');
        if (chat.classList.contains('split') || chat.classList.contains('fullscreen')) {
            setMode('float');
            offsetX = FLOAT_W / 2;
            offsetY = 20;
        } else {
            const rect = chat.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;
        }
        chat.style.left = `${e.clientX - offsetX}px`;
        chat.style.top = `${e.clientY - offsetY}px`;
        chat.style.right = 'auto';
        chat.style.bottom = 'auto';
    });

    resizers.forEach((handle) => {
        handle.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            isResizing = true;
            resizeDir = handle.dataset.dir;
            chat.classList.add('interacting');
            const rect = chat.getBoundingClientRect();
            startX = e.clientX;
            startY = e.clientY;
            startLeft = rect.left;
            startTop = rect.top;
            startWidth = rect.width;
            startHeight = rect.height;
            if (!chat.classList.contains('split')) {
                chat.style.left = `${startLeft}px`;
                chat.style.top = `${startTop}px`;
                chat.style.right = 'auto';
                chat.style.bottom = 'auto';
            }
        });
    });

    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            const maxLeft = window.innerWidth - chat.offsetWidth;
            const maxTop = window.innerHeight - chat.offsetHeight;
            chat.style.left = `${Math.max(0, Math.min(e.clientX - offsetX, maxLeft))}px`;
            chat.style.top = `${Math.max(0, Math.min(e.clientY - offsetY, maxTop))}px`;

            snapIndicator.className = '';
            if (e.clientY <= SNAP_THRESHOLD) {
                snapTarget = 'full';
                snapIndicator.classList.add('snap-top');
            } else if (e.clientX >= window.innerWidth - SNAP_THRESHOLD) {
                snapTarget = 'split';
                snapIndicator.classList.add('snap-right');
            } else {
                snapTarget = null;
            }
        }

        if (isResizing) {
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            if (chat.classList.contains('split')) {
                chat.style.width = `${Math.max(MIN_W, Math.min(startWidth - dx, window.innerWidth - 50))}px`;
                return;
            }
            if (resizeDir.includes('right')) {
                chat.style.width = `${Math.max(MIN_W, Math.min(startWidth + dx, window.innerWidth - startLeft))}px`;
            }
            if (resizeDir.includes('left')) {
                const maxWidth = startLeft + startWidth;
                const newWidth = Math.max(MIN_W, Math.min(startWidth - dx, maxWidth));
                chat.style.width = `${newWidth}px`;
                chat.style.left = `${startLeft + (startWidth - newWidth)}px`;
            }
            if (resizeDir.includes('bottom')) {
                chat.style.height = `${Math.max(MIN_H, Math.min(startHeight + dy, window.innerHeight - startTop))}px`;
            }
        }
    });

    document.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            chat.classList.remove('interacting');
            snapIndicator.className = '';
            if (snapTarget) {
                setMode(snapTarget);
                snapTarget = null;
            }
        }
        if (isResizing) {
            isResizing = false;
            resizeDir = null;
            chat.classList.remove('interacting');
        }
    });

    // ==========================
    // CHAT: send messages to Gemini
    // ==========================
    // Best first. gemini-2.5-flash is removed: no longer available to new users.
    const CHAT_MODELS = ['gemini-4-hydrogen', 'gemini-3.6-flash', 'gemini-3.5-flash'];
    const CHAT_TIMEOUT_MS = 30000;

    // Site facts the assistant uses to answer questions about the site.
    const SITE_DEVELOPER = 'Edom, a full-stack web development learner';
    const SITE_INFO = 'Lode-Code is a learning website. Its services are: a Tutor that teaches HTML, CSS and JavaScript step by step by having the learner type the code, with a Run button that opens a live preview; a lessons workspace with a sidebar, line numbers and syntax colors; a Languages section with a Spanish path that offers vocabulary units, listening, quizzes, a daily streak calendar, settings and a translator; an English page that is still being built; and this chat assistant that answers questions.';
    const CHAT_SYSTEM = 'You are the assistant inside the Lode-Code learning site. ' + SITE_INFO + ' ' +
        (SITE_DEVELOPER
            ? 'The site was developed by ' + SITE_DEVELOPER + '.'
            : 'The developer name has not been set yet. If asked who built the site, say the name is not set yet and that the developer can add it.') +
        ' Give clear, complete answers. Use short paragraphs and simple lists when they help. If you are unsure, say so.';

    const CHAT_HISTORY_LIMIT = 20;
    const chatHistory = [];
    let chatBusy = false;
    let speakingBtn = null;

    const STARTER_QUESTIONS = [
        'Who is the developer of this site?',
        'What is this website about?',
        'What services does this site offer?',
        'How do I learn HTML step by step here?',
        'How do I practice Spanish on this site?'
    ];

    // Small line icons for the message actions
    function svgIcon(inner) {
        return `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
    }

    const ICONS = {
        edit: svgIcon('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
        copy: svgIcon('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
        check: svgIcon('<path d="M20 6 9 17l-5-5"/>'),
        retry: svgIcon('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
        speak: svgIcon('<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>'),
        stop: svgIcon('<rect x="6" y="6" width="12" height="12" rx="2"/>')
    };

    // Escapes all text first, then turns simple Markdown into safe HTML
    function escapeText(s) {
        return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function inlineMarkdown(s) {
        let out = escapeText(s);
        out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
        out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        out = out.replace(/\*([^*\s][^*]*)\*/g, '<em>$1</em>');
        return out;
    }

    function formatReply(text) {
        const lines = text.replace(/\r/g, '').split('\n');
        let html = '';
        let inList = false;
        let inCode = false;
        let code = '';

        const closeList = () => {
            if (inList) { html += '</ul>'; inList = false; }
        };

        for (const raw of lines) {
            const line = raw.trim();

            if (line.startsWith('```')) {
                if (inCode) {
                    html += `<pre><code>${escapeText(code.replace(/\n$/, ''))}</code></pre>`;
                    code = '';
                    inCode = false;
                } else {
                    closeList();
                    inCode = true;
                }
                continue;
            }
            if (inCode) { code += raw + '\n'; continue; }
            if (!line) { closeList(); continue; }

            const heading = line.match(/^#{1,6}\s+(.*)$/);
            const item = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);

            if (heading) {
                closeList();
                html += `<p><strong>${inlineMarkdown(heading[1])}</strong></p>`;
            } else if (item) {
                if (!inList) { html += '<ul>'; inList = true; }
                html += `<li>${inlineMarkdown(item[1])}</li>`;
            } else {
                closeList();
                html += `<p>${inlineMarkdown(line)}</p>`;
            }
        }

        closeList();
        if (inCode) html += `<pre><code>${escapeText(code)}</code></pre>`;
        return html;
    }

    // Plain text for read-aloud: drops code blocks and Markdown symbols
    function plainText(md) {
        return md
            .replace(/```[\s\S]*?```/g, ' ')
            .replace(/[*_`#>]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function setIcon(btn, icon, label) {
        btn.innerHTML = ICONS[icon];
        btn.title = label;
        btn.setAttribute('aria-label', label);
        btn.dataset.icon = icon;
    }

    function makeAction(icon, label, onClick) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chat-act';
        setIcon(btn, icon, label);
        btn.addEventListener('click', () => onClick(btn));
        return btn;
    }

    // Creates a message row: bubble on top, action icons below
    function addRow(who) {
        const row = document.createElement('div');
        row.className = `chat-row ${who}`;
        const bubble = document.createElement('div');
        bubble.className = `chat-msg ${who}`;
        const actions = document.createElement('div');
        actions.className = 'chat-actions';
        row.append(bubble, actions);
        messages.appendChild(row);
        messages.scrollTop = messages.scrollHeight;
        return { row, bubble, actions };
    }

    // Removes a row and every row after it
    function removeFrom(row) {
        let node = row;
        while (node) {
            const next = node.nextElementSibling;
            node.remove();
            node = next;
        }
    }

    // Removes only the rows after a row
    function removeAfter(row) {
        let node = row.nextElementSibling;
        while (node) {
            const next = node.nextElementSibling;
            node.remove();
            node = next;
        }
    }

    async function copyText(text, btn) {
        try {
            await navigator.clipboard.writeText(text);
        } catch (e) {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (_) {}
            ta.remove();
        }
        const label = btn.getAttribute('aria-label');
        setIcon(btn, 'check', 'Copied');
        setTimeout(() => setIcon(btn, 'copy', label), 1500);
    }

    // ==========================
    // READ ALOUD: British English voice first
    // Online: network voices are preferred. Offline: installed voices only.
    // ==========================
    function voiceLang(v) {
        return (v.lang || '').toLowerCase().replace('_', '-');
    }

    function chooseVoice() {
        if (!('speechSynthesis' in window)) return null;
        const voices = speechSynthesis.getVoices();
        if (!voices.length) return null;

        const online = navigator.onLine;
        let pool = voices.filter((v) => voiceLang(v).startsWith('en') && (online || v.localService));
        if (!pool.length) pool = voices.filter((v) => voiceLang(v).startsWith('en'));
        if (!pool.length) return null;

        const score = (v) => {
            const name = (v.name || '').toLowerCase();
            const lang = voiceLang(v);
            let s = 0;
            if (lang.startsWith('en-gb')) s += 200;
            if (/british|united kingdom|uk english|\buk\b/.test(name)) s += 60;
            if (/natural|neural|wavenet|premium|enhanced/.test(name)) s += 50;
            if (/google/.test(name)) s += 40;
            if (online && !v.localService) s += 30;
            if (!online && v.localService) s += 30;
            if (v.default) s += 5;
            return s;
        };

        return pool.slice().sort((a, b) => score(b) - score(a))[0] || null;
    }

    // Browsers load voices late; wait briefly so the default voice is not used by mistake
    function whenVoicesReady() {
        return new Promise((resolve) => {
            if (!('speechSynthesis' in window) || speechSynthesis.getVoices().length) return resolve();
            const done = () => { clearTimeout(timer); resolve(); };
            const timer = setTimeout(done, 1500);
            speechSynthesis.addEventListener('voiceschanged', done, { once: true });
        });
    }

    function toggleSpeak(btn, text) {
        if (!('speechSynthesis' in window)) return;

        const wasThis = speakingBtn === btn;
        speechSynthesis.cancel();
        if (speakingBtn) {
            setIcon(speakingBtn, 'speak', 'Read aloud');
            speakingBtn = null;
        }
        if (wasThis) return;

        const u = new SpeechSynthesisUtterance(plainText(text));
        u.rate = 1;
        u.pitch = 1;

        const reset = () => {
            if (speakingBtn === btn) {
                speakingBtn = null;
                setIcon(btn, 'speak', 'Read aloud');
            }
        };
        u.onend = reset;
        u.onerror = reset;

        speakingBtn = btn;
        setIcon(btn, 'stop', 'Stop reading');

        whenVoicesReady().then(() => {
            if (speakingBtn !== btn) return;
            const voice = (typeof window.chooseBritishVoice === "function" && window.chooseBritishVoice()) || chooseVoice();
            if (voice) {
                u.voice = voice;
                u.lang = voice.lang;
            } else {
                u.lang = 'en-GB';
            }
            speechSynthesis.speak(u);
        });
    }

    if ('speechSynthesis' in window) {
        speechSynthesis.addEventListener('voiceschanged', () => chooseVoice());
    }

    // Actions under one of your messages: edit and copy
    function fillUserActions(row, actions, index, text) {
        actions.append(
            makeAction('edit', 'Edit message', () => {
                if (chatBusy) return;
                chatHistory.length = index;   // drop this message and everything after it
                removeFrom(row);
                textarea.value = text;
                textarea.focus();
            }),
            makeAction('copy', 'Copy message', (btn) => copyText(text, btn))
        );
    }

    // Actions under a bot reply: copy, try again and read aloud
    function fillBotActions(row, bubble, actions, index) {
        const getText = () => (chatHistory[index] || {}).text || '';
        actions.append(
            makeAction('copy', 'Copy reply', (btn) => copyText(getText(), btn)),
            makeAction('retry', 'Try again', () => {
                if (chatBusy) return;
                chatHistory.length = index;   // drop this reply; the question stays
                removeAfter(row);
                runReply(row, bubble, actions, index);
            }),
            makeAction('speak', 'Read aloud', (btn) => toggleSpeak(btn, getText()))
        );
    }

    function renderStarters() {
        if (chatHistory.length) return;
        const wrap = document.createElement('div');
        wrap.id = 'chat-starters';
        wrap.className = 'chat-starters';
        STARTER_QUESTIONS.forEach((q) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'chat-starter';
            b.textContent = q;
            b.addEventListener('click', () => {
                textarea.value = q;
                sendChatMessage();
            });
            wrap.appendChild(b);
        });
        messages.appendChild(wrap);
    }

    async function askGemini(history) {
        if (localStorage.getItem('lode-provider') !== 'gemini' && window.askGroq) {
            return window.askGroq(CHAT_SYSTEM, history);
        }
        const key = getChatKey();
        if (!key) throw new Error('No Gemini key saved. Open settings (gear icon) and save your key.');

        const base = 'https://generativelanguage.googleapis.com/v1beta/';
        const body = JSON.stringify({
            systemInstruction: { parts: [{ text: CHAT_SYSTEM }] },
            contents: history.map((m) => ({ role: m.role, parts: [{ text: m.text }] }))
        });

        const failures = [];

        for (const model of CHAT_MODELS) {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);

            try {
                const res = await fetch(base + 'models/' + model + ':generateContent', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
                    body,
                    signal: controller.signal
                });

                let data = {};
                try { data = await res.json(); } catch (e) {}

                if (!res.ok) {
                    const msg = (data.error && data.error.message) || '';
                    // A bad key fails for every model, so stop here instead of trying the rest
                    if (res.status === 401 || res.status === 403 || /api key/i.test(msg)) {
                        throw new Error('Your Gemini key was not accepted. Open settings and paste it again.');
                    }
                    failures.push(`${model}: ${res.status}${msg ? ' ' + msg : ''}`);
                    continue;
                }

                const candidate = (data.candidates || [])[0];
                const text = candidate && candidate.content
                    ? (candidate.content.parts || []).map((p) => p.text || '').join('').trim()
                    : '';

                if (text) {
                    console.info('Chat answered by:', model);
                    return text;
                }
                failures.push(`${model}: no text returned`);
            } catch (err) {
                // Our own key message is passed up; anything else is only this model's failure
                if (err && err.message && err.message.startsWith('Your Gemini key')) throw err;
                failures.push(`${model}: ${err && err.name === 'AbortError' ? 'timed out after 30s' : 'could not connect'}`);
            } finally {
                clearTimeout(timer);
            }
        }

        console.warn('All chat models failed:', failures);
        throw new Error('All models are busy or failed right now. Try again in a minute.');
    }

    // Fills one bot row with a reply. The history must end with the question
    // that this reply answers; index is the reply's position in the history.
    async function runReply(row, bubble, actions, index) {
        chatBusy = true;
        sendBtn.disabled = true;
        actions.innerHTML = '';
        bubble.classList.remove('error');
        bubble.textContent = 'Thinking…';

        try {
            const reply = await askGemini(chatHistory.slice(-CHAT_HISTORY_LIMIT));
            chatHistory.push({ role: 'model', text: reply });
            bubble.innerHTML = formatReply(reply);
            fillBotActions(row, bubble, actions, index);
        } catch (err) {
            chatHistory.pop(); // the question got no answer, so drop it from the history
            bubble.textContent = err instanceof TypeError
                ? 'Could not reach Gemini. Check your internet connection.'
                : (err.message || 'Something went wrong.');
            bubble.classList.add('error');
        } finally {
            chatBusy = false;
            sendBtn.disabled = false;
            messages.scrollTop = messages.scrollHeight;
        }
    }

    async function sendChatMessage() {
        const text = textarea.value.trim();
        if (!text || chatBusy || inChatSettings) return;

        if (isListening && recognition) recognition.stop();

        const starters = document.getElementById('chat-starters');
        if (starters) starters.remove();

        textarea.value = '';
        resizeChatInput();
        const userIndex = chatHistory.length;
        chatHistory.push({ role: 'user', text });

        const userRow = addRow('user');
        userRow.bubble.textContent = text;
        fillUserActions(userRow.row, userRow.actions, userIndex, text);

        const bot = addRow('bot');
        await runReply(bot.row, bot.bubble, bot.actions, chatHistory.length);
    }

    // ==========================
    // MICROPHONE: speech to text in the chat box
    // ==========================
    const micBtn = $('mic');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    let isListening = false;
    let micBaseText = '';
    let micFinalText = '';

    function resizeChatInput() {
        textarea.style.height = 'auto';
        const maxHeight = Math.min(120, Math.max(40, chat.clientHeight * 0.28));
        textarea.style.height = `${Math.min(Math.max(textarea.scrollHeight, 40), maxHeight)}px`;
        textarea.style.overflowY = textarea.scrollHeight > maxHeight ? 'auto' : 'hidden';
    }

    textarea.addEventListener('input', resizeChatInput);
    window.addEventListener('resize', resizeChatInput);

    function setListening(active) {
        isListening = active;
        if (!micBtn) return;
        micBtn.classList.toggle('listening', active);
        micBtn.setAttribute('aria-pressed', String(active));
        micBtn.title = active ? 'Stop voice input' : 'Start voice input';
    }

    function joinSpoken(base, spoken) {
        if (!spoken) return base;
        const spacer = base && !/\s$/.test(base) ? ' ' : '';
        return base + spacer + spoken.trimStart();
    }

    if (micBtn) {
        if (SpeechRecognition) {
            recognition = new SpeechRecognition();
            recognition.lang = 'en-GB';
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.maxAlternatives = 1;

            recognition.addEventListener('start', () => {
                setListening(true);
                micBaseText = textarea.value;
                micFinalText = '';
                micBtn.title = 'Listening… tap to stop';
            });

            recognition.addEventListener('result', (event) => {
                let interim = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const result = event.results[i];
                    if (result.isFinal) micFinalText += result[0].transcript;
                    else interim += result[0].transcript;
                }
                textarea.value = joinSpoken(micBaseText, micFinalText + interim);
                resizeChatInput();
                micBtn.title = interim ? `Hearing: ${interim.trim()}` : 'Listening… tap to stop';
            });

            recognition.addEventListener('error', (event) => {
                setListening(false);
                if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
                    micBtn.title = 'Microphone permission was denied';
                } else if (event.error === 'no-speech') {
                    micBtn.title = 'No speech detected. Tap to try again.';
                } else if (event.error === 'network') {
                    micBtn.title = 'Voice input needs an internet connection.';
                } else if (event.error !== 'aborted') {
                    micBtn.title = `Voice input error: ${event.error}`;
                }
            });

            recognition.addEventListener('end', () => {
                setListening(false);
                if (micBtn.title.startsWith('Listening')) micBtn.title = 'Start voice input';
                textarea.focus();
            });

            micBtn.addEventListener('click', () => {
                if (isListening) {
                    recognition.stop();
                    return;
                }
                try {
                    recognition.start();
                } catch (error) {
                    // start() throws if it is already running; restart cleanly
                    recognition.stop();
                    micBtn.title = 'Voice input could not start. Tap again.';
                }
            });
        } else {
            micBtn.disabled = true;
            micBtn.title = 'Voice input is not supported in this browser';
            micBtn.setAttribute('aria-label', 'Voice input is not supported');
        }
    }

    sendBtn.addEventListener('click', sendChatMessage);

    textarea.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
            e.preventDefault();
            sendChatMessage();
        }
    });

    renderStarters();
    resizeChatInput();

    // ==========================
    // CHAT SETTINGS: Gemini key, saved on this device only
    // ==========================
    const CHAT_KEY_STORAGE = 'lode-code-gemini-key';
    const chatSettingsBtn = $('chat-settings');
    const texting = $('texting');
    const chatTitle = header.querySelector('h1');
    const GEAR_ICON = chatSettingsBtn.innerHTML;
    const BACK_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

    let inChatSettings = false;
    let savedChatMessages = document.createDocumentFragment();

    function getChatKey() {
        try { return localStorage.getItem(CHAT_KEY_STORAGE) || ''; }
        catch (e) { return ''; }
    }

    function maskKey(key) {
        return '•'.repeat(12) + key.slice(-4);
    }

    function renderChatSettings(notice) {
        const key = getChatKey();
        messages.innerHTML = `
            <h3 class="chat-settings-title">Gemini API key</h3>
            <p class="chat-settings-help">The key is saved only in this browser on this device. Anyone who can use this browser could read it.</p>
            <label class="chat-settings-label" for="chat-key-input">Paste your key</label>
            <input id="chat-key-input" type="password" autocomplete="off" placeholder="AIza..." />
            <button id="chat-key-save" class="primary" type="button">Save key</button>
            <button id="chat-key-clear" type="button">Remove key</button>
            <p class="chat-settings-status">${key ? 'Saved on this device: ' + maskKey(key) : 'No key saved yet.'}</p>
            <p class="chat-settings-status">${notice || ''}</p>`;

        $('chat-key-save').addEventListener('click', () => {
            const value = $('chat-key-input').value.trim();
            if (value.length < 20) {
                renderChatSettings('That does not look like a full key. Check it and try again.');
                return;
            }
            try {
                localStorage.setItem(CHAT_KEY_STORAGE, value);
            } catch (e) {
                renderChatSettings('This browser would not save the key.');
                return;
            }
            renderChatSettings('Key saved.');
        });

        $('chat-key-clear').addEventListener('click', () => {
            try { localStorage.removeItem(CHAT_KEY_STORAGE); } catch (e) {}
            renderChatSettings('Key removed.');
        });
    }

    function openChatSettings() {
        inChatSettings = true;
        savedChatMessages = document.createDocumentFragment();
        while (messages.firstChild) savedChatMessages.appendChild(messages.firstChild);
        messages.classList.add('settings-mode');
        texting.style.display = 'none';
        chatTitle.textContent = 'Settings';
        chatSettingsBtn.setAttribute('aria-label', 'Back to chat');
        chatSettingsBtn.innerHTML = BACK_ICON;
        renderChatSettings();
    }

    function closeChatSettings() {
        inChatSettings = false;
        messages.innerHTML = '';
        messages.appendChild(savedChatMessages);
        messages.classList.remove('settings-mode');
        texting.style.display = '';
        chatTitle.textContent = 'Start chatting right away!';
        chatSettingsBtn.setAttribute('aria-label', 'Settings');
        chatSettingsBtn.innerHTML = GEAR_ICON;
    }

    chatSettingsBtn.addEventListener('click', () => {
        if (inChatSettings) closeChatSettings();
        else openChatSettings();
    });

    window.addEventListener('resize', () => {
        if (chat.classList.contains('fullscreen')) return;
        if (chat.classList.contains('split')) {
            const rect = chat.getBoundingClientRect();
            if (rect.width > window.innerWidth - 50) {
                chat.style.width = `${window.innerWidth - 50}px`;
            }
            return;
        }
        const rect = chat.getBoundingClientRect();
        const maxLeft = window.innerWidth - rect.width;
        const maxTop = window.innerHeight - rect.height;
        if (chat.style.left) {
            chat.style.left = `${Math.max(0, Math.min(rect.left, maxLeft))}px`;
            chat.style.top = `${Math.max(0, Math.min(rect.top, maxTop))}px`;
        }
    });
});

// ==========================================================
// SPANISH PAGE (Español Path)
// Everything here is scoped to #spanish-page, and its helper
// names live inside this function so they can't clash with
// the tutor code above.
// ==========================================================
function initSpanish() {
    const spanishEl = document.getElementById('spanish-page');
    const sel = (s) => spanishEl.querySelector(s);
    const g = (id) => document.getElementById(id);

    /* Hosting outside Claude? Put your translator Worker URL here. */
    const TRANSLATE_URL = "";
    /* Optional: your email raises MyMemory's free daily limit from 5,000 to 50,000 characters. */
    const MYMEMORY_EMAIL = "";
    /* Optional: paste a Gemini key between the quotes. Anyone can read it on a public site. */
    const GEMINI_KEY = "";

    const U = [
        ["Basics", "Greetings and manners", [["Greetings", [["hola", "hello"], ["adiós", "goodbye"], ["gracias", "thank you"], ["por favor", "please"]]], ["Politeness", [["buenos días", "good morning"], ["buenas noches", "good night"], ["de nada", "you’re welcome"], ["lo siento", "I’m sorry"]]], ["Introductions", [["me llamo", "my name is"], ["¿cómo estás?", "how are you?"], ["mucho gusto", "nice to meet you"], ["¿y tú?", "and you?"]]]]],
        ["People", "Family and friends", [["Family", [["madre", "mother"], ["padre", "father"], ["hermano", "brother"], ["hermana", "sister"]]], ["Friends", [["amigo", "friend"], ["niño", "boy"], ["niña", "girl"], ["persona", "person"]]], ["Pronouns", [["yo", "I"], ["tú", "you"], ["él", "he"], ["ella", "she"]]]]],
        ["Food", "Eating and drinking", [["Basics", [["agua", "water"], ["pan", "bread"], ["leche", "milk"], ["manzana", "apple"]]], ["Meals", [["café", "coffee"], ["queso", "cheese"], ["arroz", "rice"], ["pollo", "chicken"]]], ["Restaurant", [["tengo hambre", "I’m hungry"], ["la cuenta", "the bill"], ["quiero", "I want"], ["una mesa", "a table"]]]]],
        ["Places", "Getting around", [["Around town", [["casa", "house"], ["escuela", "school"], ["ciudad", "city"], ["calle", "street"]]], ["Directions", [["¿dónde está?", "where is it?"], ["a la derecha", "to the right"], ["a la izquierda", "to the left"], ["todo recto", "straight ahead"]]], ["Transport", [["tren", "train"], ["autobús", "bus"], ["aeropuerto", "airport"], ["estación", "station"]]]]],
        ["Time", "Days and numbers", [["Today", [["hoy", "today"], ["mañana", "tomorrow"], ["ayer", "yesterday"], ["ahora", "now"]]], ["Weekdays", [["lunes", "Monday"], ["martes", "Tuesday"], ["sábado", "Saturday"], ["domingo", "Sunday"]]], ["Numbers", [["uno", "one"], ["dos", "two"], ["tres", "three"], ["diez", "ten"]]]]]
    ];

    const LS = [];
    U.forEach((u, ui) => u[2].forEach((l, li) => LS.push({ id: ui + "." + li, ui, li, name: l[0], pairs: l[1] })));
    const ALL = LS.flatMap(l => l.pairs);

    const TIPS = [
        ["The Spanish ‘h’ is silent, so hola sounds like ‘OH-la’. In adiós, stress the last syllable.", "Hola, un café, por favor.", "Hello, a coffee, please."],
        ["Use buenos días in the morning and buenas noches after dark. Días is masculine and noches is feminine, so the endings differ.", "Buenos días, ¿cómo estás?", "Good morning, how are you?"],
        ["Me llamo literally means ‘I call myself’. Questions start with an upside-down ¿ and end with a normal ?.", "Me llamo Ana. Mucho gusto.", "My name is Ana. Nice to meet you."],
        ["Every noun has a gender. Words ending in -o are usually masculine and -a feminine, like hermano and hermana.", "Mi madre y mi padre.", "My mother and my father."],
        ["Swap the ending to change gender: niño becomes niña, and amigo becomes amiga.", "Mi amigo es una buena persona.", "My friend is a good person."],
        ["Spanish often drops the pronoun because the verb ending already shows who is acting. Use yo and tú for emphasis.", "Yo soy Ana, ella es mi hermana.", "I am Ana, she is my sister."],
        ["El and la both mean ‘the’. Use el with masculine nouns and la with feminine ones, like la leche and el pan.", "Tengo pan y leche.", "I have bread and milk."],
        ["Plurals add -s after a vowel: manzana becomes manzanas, and pollo becomes pollos.", "Café con leche, por favor.", "Coffee with milk, please."],
        ["Tengo literally means ‘I have’, so tengo hambre is ‘I have hunger’. Spanish uses tener for hunger and thirst.", "Quiero una mesa, por favor.", "I want a table, please."],
        ["Casa and calle are feminine, so they take la: la casa, la calle.", "La escuela está en la ciudad.", "The school is in the city."],
        ["Estar is the verb for location. Accent marks on dónde show that it is a question word.", "¿Dónde está la estación?", "Where is the station?"],
        ["The accent in autobús shows where to stress the word: au-to-BÚS.", "El tren está en la estación.", "The train is at the station."],
        ["Mañana means both ‘tomorrow’ and ‘morning’. The rest of the sentence tells you which one.", "Hoy no, mañana sí.", "Not today, tomorrow yes."],
        ["Days of the week are lowercase and masculine in Spanish. El lunes means ‘on Monday’.", "El lunes y el sábado.", "On Monday and on Saturday."],
        ["Uno shortens to un before a masculine noun: un amigo, but uno alone when you count.", "Tengo dos hermanos y tres amigos.", "I have two brothers and three friends."]
    ];

    const ACC = ["#2563eb", "#0f9d6b", "#7c3aed", "#d9480f", "#c2255c"];

    const key = (o) => {
        const d = new Date();
        d.setDate(d.getDate() - o);
        return d.toLocaleDateString("en-CA");
    };

    let PKEY = "espanol-path";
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
    let S = { done: {}, days: {}, prefs: {} };
    try { Object.assign(S, JSON.parse(localStorage.getItem("espanol-path") || "{}")); } catch (e) {}
    const save = () => { try { localStorage.setItem(PKEY, JSON.stringify(S)); } catch (e) {} };
    const P = () => Object.assign({ theme: "auto", accent: ACC[0], goal: 20, dir: "mixed", sound: true }, S.prefs);

    // Theme and accent are set on #spanish-page itself, because its styles are scoped there
    function applyPrefs() {
        const p = P();
        if (p.theme === "auto") spanishEl.removeAttribute("data-theme");
        else spanishEl.setAttribute("data-theme", p.theme);
        spanishEl.style.setProperty("--accent", p.accent);
    }

    const streak = () => {
        let n = 0, o = S.days[key(0)] ? 0 : 1;
        while (S.days[key(o)]) { n++; o++; }
        return n;
    };
    const nextLesson = () => LS.find(l => !S.done[l.id]);
    const unlocked = (i) => i === 0 || S.done[LS[i - 1].id] !== undefined;
    const shuffle = (a) => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

    function say(t, force) {
        try {
            if (!(force || P().sound)) return;
            const dev = () => {
                try {
                    const u = new SpeechSynthesisUtterance(t);
                    u.lang = TTS;
                    speechSynthesis.cancel();
                    speechSynthesis.speak(u);
                } catch (e) {}
            };
            if (!navigator.onLine || t.length > 200) return dev();
            try { speechSynthesis.cancel(); } catch (e) {}
            if (window._a) window._a.pause();
            let done = false;
            const fb = () => { if (!done) { done = true; dev(); } };
            const a = new Audio("https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=" + encodeURIComponent(TTS.slice(0, 2)) + "&q=" + encodeURIComponent(t));
            window._a = a;
            a.onerror = fb;
            a.play().catch(fb);
        } catch (e) {}
    }

    const bar = (v, m) => `<div class="bar"><i style="width:${m ? Math.round(100 * v / m) : 0}%"></i></div>`;

    function home() {
        const t = S.days[key(0)] || 0, goal = +P().goal, n = nextLesson(), done = Object.keys(S.done).length;
        let cal = "";
        for (let i = 34; i >= 0; i--) {
            const x = S.days[key(i)] || 0;
            cal += `<i class="${x >= goal ? "l3" : x >= goal / 2 ? "l2" : x > 0 ? "l1" : ""} ${i ? "" : "today"}" title="${key(i)}: ${x} XP"></i>`;
        }
        return `<div><h1>${META.greeting} Ready to practice?</h1>${META.voiceSupported ? "" : `<p class="muted">Browser voice audio is not available for ${META.name}; text and quiz practice still work.</p>`}<p class="muted">Small daily sessions beat long weekly ones.</p></div>
 <div class="grid">
  <div class="card stat"><span class="muted">Current streak</span><b>${streak()} ${streak() === 1 ? "day" : "days"}</b></div>
  <div class="card stat"><span class="muted">Today’s XP</span><b>${t} / ${goal}</b>${bar(Math.min(t, goal), goal)}</div>
  <div class="card stat"><span class="muted">Lessons done</span><b>${done} / ${LS.length}</b>${bar(done, LS.length)}</div>
 </div>
 <div class="card row"><div><h2>${n ? "Up next: " + U[n.ui][0] + ", " + n.name : "Course complete"}</h2><p class="muted">${n ? "Four words, about two minutes." : "Replay any lesson from the map to keep your streak."}</p></div>
  <button class="btn primary" data-learn="${n ? n.id : "0.0"}">${n ? "Start lesson" : "Review"}</button></div>
 <div class="card"><div class="row"><h2>Streak calendar</h2><span class="muted">Last 5 weeks</span></div><br><div class="cal">${cal}</div>
  <p class="muted" style="margin-top:12px">Darker squares mean you reached more of your daily goal.</p></div>`;
    }

    function map() {
        const wholeMap = S.view === "all", n = nextLesson(), cur = n ? n.ui : U.length - 1;
        const units = U.map((u, ui) => ({ u, ui })).filter(x => wholeMap || x.ui === cur);
        const html = units.map(({ u, ui }) => {
            const ls = LS.filter(l => l.ui === ui);
            const d = ls.filter(l => S.done[l.id] !== undefined).length;
            return `<section class="card"><div class="unit-head"><div><h2>Unit ${ui + 1}: ${u[0]}</h2><p class="muted">${u[1]}</p></div><span class="muted">${d}/${ls.length}</span></div>
  <div class="path">${ls.map(l => {
                const i = LS.indexOf(l), isDone = S.done[l.id] !== undefined, locked = !unlocked(i), isNow = n && n.id === l.id;
                return `<button class="node ${isDone ? "done" : ""} ${isNow ? "now" : ""} ${locked ? "lock" : ""}" ${locked ? "disabled" : ""} data-learn="${l.id}"><b>${l.name}</b><small>${isDone ? "Best " + S.done[l.id] + "/4" : locked ? "Locked" : isNow ? "Current" : "Ready"}</small></button>`;
            }).join("")}</div></section>`;
        }).join("");
        return `<div class="row"><div><h1>Your map</h1><p class="muted">${wholeMap ? "All " + U.length + " units" : "Current unit"}</p></div>
 <div class="seg"><button data-view="cur" aria-pressed="${!wholeMap}">Current</button><button data-view="all" aria-pressed="${wholeMap}">Whole map</button></div></div>
 <div class="card"><div class="row"><h3>Overall progress</h3><span class="muted">${Object.keys(S.done).length} of ${LS.length} lessons</span></div><br>${bar(Object.keys(S.done).length, LS.length)}</div>${html}`;
    }

    let LID = "0.0";
    let Q = null;

    function learn() {
        const l = LS.find(x => x.id === LID), T = TIPS[LS.indexOf(l)];
        return `<div class="row"><div><h1>${l.name}</h1><p class="muted">Unit ${l.ui + 1}: ${U[l.ui][0]}. Learn the words, then take the quiz.</p></div><a href="#map" class="muted">Back to map</a></div>
 <div class="card tip"><h3>Tip</h3><p>${T[0]}</p></div>
 <div class="card"><h2>New words</h2><br><div class="wl">${l.pairs.map(p => `<div><span><b>${p[0]}</b><br><span class="muted">${p[1]}</span></span><button class="btn" data-say="${p[0]}">Listen</button></div>`).join("")}</div></div>
 <div class="card"><h3>In a sentence</h3><p class="word" style="font-size:22px;margin-bottom:4px">${T[1]}</p><p class="muted">${T[2]}</p><br><button class="btn" data-say="${T[1]}">Listen</button></div>
 <div class="row" style="justify-content:flex-start"><button class="btn primary" data-go="${l.id}">Start quiz</button></div>`;
    }

    function startQuiz(id) {
        const l = LS.find(x => x.id === id), dir = P().dir;
        Q = {
            l, i: 0, score: 0, picked: null,
            qs: shuffle(l.pairs).map(p => {
                const es = dir === "es" ? true : dir === "en" ? false : Math.random() < .5;
                const a = es ? 1 : 0, q = es ? 0 : 1;
                const wrong = shuffle(ALL.filter(x => x[a] !== p[a])).slice(0, 3).map(x => x[a]);
                return { es, q: p[q], a: p[a], o: shuffle([p[a], ...wrong]) };
            })
        };
        location.hash = "#quiz";
        render();
    }

    function quiz() {
        if (!Q) {
            return `<div class="card"><h2>No lesson open</h2><p class="muted">Pick one from the map.</p><br><a class="btn primary" href="#map" style="text-decoration:none;display:inline-block">Open map</a></div>`;
        }
        if (Q.i >= Q.qs.length) {
            const ok = Q.score >= 3;
            return `<div class="card"><h1>${ok ? "Lesson complete" : "Almost there"}</h1><p class="muted">You got ${Q.score} of ${Q.qs.length} right and earned ${Q.score * 10} XP. ${ok ? "The next lesson is unlocked." : "Score 3 or more to finish this lesson."}</p><br>
  <div class="row" style="justify-content:flex-start"><button class="btn" data-learn="${Q.l.id}">Review words</button><button class="btn" data-go="${Q.l.id}">Try again</button><a class="btn primary" href="#map" style="text-decoration:none">Back to map</a></div></div>`;
        }
        const c = Q.qs[Q.i];
        return `<div class="card"><div class="row"><span class="muted">${Q.l.name}, question ${Q.i + 1} of ${Q.qs.length}</span><a href="#map" class="muted">Exit</a></div><br>${bar(Q.i, Q.qs.length)}
 <p class="word">${c.q}</p><p class="muted" style="margin-bottom:var(--s2)">() => '${c.es ? "Choose the " + META.native + " meaning" : "Choose the " + META.name + " word"}'</p>
 <div class="opts">${c.o.map(o => `<button class="opt ${Q.picked !== null ? (o === c.a ? "ok" : o === Q.picked ? "bad" : "") : ""}" ${Q.picked !== null ? "disabled" : ""} data-opt="${o.replace(/"/g, "&quot;")}">${o}</button>`).join("")}</div>
 ${Q.picked !== null ? `<br><button class="btn primary" id="next">${Q.i + 1 < Q.qs.length ? "Continue" : "Finish"}</button>` : ""}</div>`;
    }

    function settings() {
        const p = P();
        return `<h1>Settings</h1>
 <div class="card row"><div><h3>Theme</h3><p class="muted">Match your device or choose one.</p></div><div class="seg">${["auto", "light", "dark"].map(t => `<button data-pref="theme" data-v="${t}" aria-pressed="${p.theme === t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join("")}</div></div>
 <div class="card row"><div><h3>Accent color</h3><p class="muted">Used for buttons and progress.</p></div><div class="sw">${ACC.map(c => `<button aria-label="Accent ${c}" style="background:${c}" data-pref="accent" data-v="${c}" aria-pressed="${p.accent === c}"></button>`).join("")}</div></div>
 <div class="card row"><div><h3>Daily goal</h3><p class="muted">XP needed to fill today’s streak square.</p></div><select data-sel="goal">${[10, 20, 30, 50].map(v => `<option value="${v}" ${+p.goal === v ? "selected" : ""}>${v} XP</option>`).join("")}</select></div>
 <div class="card row"><div><h3>Quiz direction</h3><p class="muted">What the questions show you.</p></div><select data-sel="dir">${[["mixed", "Mixed"], ["es", "Spanish to English"], ["en", "English to Spanish"]].map(o => `<option value="${o[0]}" ${p.dir === o[0] ? "selected" : ""}>${o[1]}</option>`).join("")}</select></div>
 <div class="card row"><div><h3>Pronunciation</h3><p class="muted">Read Spanish words aloud when your device allows it.</p></div><div class="seg"><button data-pref="sound" data-v="1" aria-pressed="${p.sound}">On</button><button data-pref="sound" data-v="" aria-pressed="${!p.sound}">Off</button></div></div>
 <div class="card"><h3>Translator key (Gemini)</h3><p class="muted">Optional. Adds smarter translations and tips. The key is saved only on this device.</p><br>
  <div class="row" style="flex-wrap:nowrap"><input id="gk" type="password" autocomplete="off" placeholder="Paste your key"><button class="btn" data-gkey="save">Save</button><button class="btn" data-gkey="clear">Remove</button></div>
  <p class="muted" style="margin-top:var(--s1)">${S.prefs.gkey ? "A key is saved on this device." : "No key saved yet."}</p></div>
 <div class="card row"><div><h3>Reset progress</h3><p class="muted">Clears lessons, XP and streak on this device.</p></div><button class="btn danger" id="reset">Reset progress</button></div>`;
    }

    function render() {
        const r = (location.hash || "#home").slice(1);
        const v = ["home", "map", "settings", "quiz", "learn"].includes(r) ? r : "home";
        sel("#app").innerHTML = { home, map, settings, quiz, learn }[v]();
        spanishEl.classList.toggle("in-quiz", v === "quiz");
        spanishEl.querySelectorAll("#nav a").forEach((a) => {
            const target = "#" + (v === "quiz" || v === "learn" ? "map" : v);
            if (a.getAttribute("href") === target) a.setAttribute("aria-current", "page");
            else a.removeAttribute("aria-current");
        });
        if (v === "quiz" && Q && Q.i < Q.qs.length && Q.picked === null && Q.qs[Q.i].es) say(Q.qs[Q.i].q);
    }

    spanishEl.addEventListener("click", (e) => {
        const t = e.target.closest("button");
        if (!t) return;

        if (t.dataset.gkey) {
            const v = sel("#gk").value.trim();
            if (t.dataset.gkey === "save" && v) { S.prefs.gkey = v; S.models = null; }
            else if (t.dataset.gkey === "clear") { delete S.prefs.gkey; S.models = null; }
            save();
            return render();
        }
        if (t.dataset.learn) {
            LID = t.dataset.learn;
            if (location.hash === "#learn") render();
            else location.hash = "#learn";
            window.scrollTo(0, 0);
            return;
        }
        if (t.dataset.say) return say(t.dataset.say, true);
        if (t.dataset.go) return startQuiz(t.dataset.go);
        if (t.dataset.view) { S.view = t.dataset.view; save(); return render(); }
        if (t.dataset.pref) {
            S.prefs[t.dataset.pref] = t.dataset.pref === "sound" ? !!t.dataset.v : t.dataset.v;
            save();
            applyPrefs();
            return render();
        }
        if (t.dataset.opt !== undefined) {
            const c = Q.qs[Q.i];
            Q.picked = t.dataset.opt;
            if (Q.picked === c.a) Q.score++;
            if (!c.es) say(c.a);
            render();
            return;
        }
        if (t.id === "next") {
            Q.i++;
            Q.picked = null;
            if (Q.i >= Q.qs.length) {
                const k = key(0);
                S.days[k] = (S.days[k] || 0) + Q.score * 10;
                if (Q.score >= 3) S.done[Q.l.id] = Math.max(S.done[Q.l.id] || 0, Q.score);
                save();
            }
            return render();
        }
        if (t.id === "reset") {
            if (t.dataset.sure) {
                S = { done: {}, days: {}, prefs: S.prefs };
                save();
                return render();
            }
            t.dataset.sure = 1;
            t.textContent = "Click again to confirm";
        }
    });

    spanishEl.addEventListener("change", (e) => {
        const s = e.target.dataset.sel;
        if (s) {
            S.prefs[s] = e.target.value;
            save();
        }
    });

    // Re-render when the hash changes while this page is visible
    window.addEventListener("hashchange", () => {
        if (spanishEl && !spanishEl.hidden) render();
    });

    // Translator: Chrome's built-in translator, then MyMemory, Gemini or a Worker
    (async () => {
        let sample = null;
        try { sample = await claude.use("sample"); } catch (e) {}

        const free = async (t, to) => {
            const s = to === "en" ? "es" : "en";
            try {
                if ("Translator" in self) {
                    const av = await Translator.availability({ sourceLanguage: s, targetLanguage: to });
                    if (av !== "unavailable") {
                        const tr = await Translator.create({ sourceLanguage: s, targetLanguage: to });
                        return { text: await tr.translate(t) };
                    }
                }
            } catch (e) {}
            const q = new URLSearchParams({ q: t.slice(0, 400), langpair: s + "|" + to });
            if (MYMEMORY_EMAIL) q.set("de", MYMEMORY_EMAIL);
            const r = await fetch("https://api.mymemory.translated.net/get?" + q);
            if (r.status === 429) throw { code: "rate_limited" };
            const d = await r.json();
            const x = (d.responseData && d.responseData.translatedText) || "";
            if (/MYMEMORY WARNING/i.test(x)) throw { code: "rate_limited" };
            if (!r.ok || !x) throw { code: "failed" };
            const el = document.createElement("textarea");
            el.innerHTML = x;
            return { text: el.value };
        };

        const gem = async (p) => {
            const base = "https://generativelanguage.googleapis.com/v1beta/";
            const h = { "x-goog-api-key": S.prefs.gkey || GEMINI_KEY, "Content-Type": "application/json" };
            const MODELS = ["gemini-4-hydrogen", "gemini-3.6-flash", "gemini-3.5-flash"];
            try {
                const r = await fetch(base + "interactions", { method: "POST", headers: h, body: JSON.stringify({ model: MODELS[0], input: p }) });
                if (r.ok) {
                    const d = await r.json();
                    const tx = (d.steps || []).filter(s => s.type === "model_output").flatMap(s => s.content || []).map(c => c.text || "").join("");
                    if (tx) return { text: tx };
                }
            } catch (e) {}
            let limited = false;
            for (const m of MODELS) {
                const r = await fetch(base + "models/" + m + ":generateContent", { method: "POST", headers: h, body: JSON.stringify({ contents: [{ parts: [{ text: p }] }] }) });
                if (!r.ok) {
                    let msg = "";
                    try { msg = ((await r.json()).error || {}).message || ""; } catch (x) {}
                    if (r.status === 401 || /api key/i.test(msg)) throw { code: "badkey" };
                    if (r.status === 429) limited = true;
                    continue;
                }
                const d = await r.json();
                const c = ((d.candidates || [])[0] || {}).content;
                const tx = c && (c.parts || []).map(q => q.text || "").join("");
                if (tx) return { text: tx };
            }
            throw { code: limited ? "rate_limited" : "failed" };
        };

        const ask = async (sm, t, to, p, o) => {
            if (sm) return sm(p, o);
            if (S.prefs.gkey || GEMINI_KEY) {
                try { return await gem(p); }
                catch (e) { if (e && e.code === "badkey") throw e; }
            }
            if (!TRANSLATE_URL) return free(t, to);
            const r = await fetch(TRANSLATE_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: t, to }) });
            if (r.status === 429) throw { code: "rate_limited" };
            if (!r.ok) throw { code: "failed" };
            return r.json();
        };

        let to = "en", busy = false;
        g("tr-root").hidden = false;
        g("tr-open").onclick = () => {
            g("tr").hidden = !g("tr").hidden;
            if (!g("tr").hidden) g("tr-in").focus();
        };
        g("tr-x").onclick = () => { g("tr").hidden = true; };
        g("tr-dir").onclick = (e) => {
            const b = e.target.closest("button");
            if (!b) return;
            to = b.dataset.d;
            [...g("tr-dir").children].forEach(x => x.setAttribute("aria-pressed", x === b));
        };
        g("tr-go").onclick = async () => {
            const t = g("tr-in").value.trim();
            if (!t || busy) return;
            busy = true;
            g("tr-go").disabled = true;
            g("tr-out").textContent = "Translating…";
            g("tr-note").textContent = "";
            g("tr-say").hidden = true;
            try {
                const r = await ask(sample, t, to,
                    "Translate the text between the markers into " + (to === "en" ? "English" : "Spanish") +
                    ". Reply with the translation on the first line. On a second line add one short learner tip (under 15 words) only if useful, such as gender or a common alternative. No other text.\n<<<" + t + ">>>",
                    { cache: false });
                const [a, ...b] = r.text.trim().split("\n").filter(Boolean);
                g("tr-out").textContent = a || "";
                g("tr-note").textContent = b.join(" ");
                g("tr-say").hidden = false;
                g("tr-say").onclick = () => say(to === "es" ? a : t, true);
            } catch (err) {
                const c = err && err.code;
                g("tr-out").textContent =
                    c === "rate_limited" ? "Too many requests. Wait a moment and try again." :
                    c === "badkey" ? "Your Gemini key was not accepted. Check it in Settings." :
                    c === "not_granted" ? "Translation is turned off for this page." :
                    "Translation failed. Try again.";
            }
            busy = false;
            g("tr-go").disabled = false;
        };
    })();

    applyPrefs();
    render();

    const SPANISH = {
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
    return { refresh: render, setPath };
}

// CHRISTMAS SEASON: seasonal styling and falling snow are active in December.
document.addEventListener('DOMContentLoaded', () => {
    const isDecember = new Date().getMonth() === 11;
    document.body.classList.toggle('holiday-season', isDecember);
    const snow = document.getElementById('snow');
    if (isDecember && snow) {
        for (let i = 0; i < 40; i++) {
            const flake = document.createElement('span');
            flake.classList.add('snowflake');
            flake.style.left = Math.random() * 100 + 'vw';
            flake.style.fontSize = 8 + Math.random() * 12 + 'px';
            flake.style.animationDuration = 6 + Math.random() * 8 + 's';
            flake.style.animationDelay = -Math.random() * 10 + 's';
            flake.textContent = '❄';
            snow.appendChild(flake);
        }
    }
});