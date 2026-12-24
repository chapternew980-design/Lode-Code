(() => {
    const $ = (s) => document.querySelector(s);

    const get = (k) => {
        try {
            return localStorage.getItem(k) || '';
        } catch (_) {
            return '';
        }
    };

    const put = (k, v) => {
        try {
            localStorage.setItem(k, v);
        } catch (_) {}
    };

    if (!get('lode-provider')) {
        put('lode-provider', 'groq');
    }

    const L = (title, note, tip, code) => ({
        title,
        note,
        tip,
        code
    });

    const REF_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Reference Page</title>
</head>
<body>
    <main id="app">
        <h1>Reference Title</h1>
        <p>Read-only HTML structure for this lesson.</p>
        <button id="action-btn" type="button">Run</button>
    </main>
</body>
</html>`;

    const REF_CSS = `
main {
    max-width: 720px;
    margin: 2rem auto;
    font-family: system-ui, sans-serif;
}

h1 {
    color: #38bdf8;
}

#action-btn {
    padding: 8px 16px;
    border-radius: 6px;
    cursor: pointer;
}
`;

    window.COURSE_REFS = {
        HTML: {},

        CSS: {
            HTML: REF_HTML
        },

        JavaScript: {
            HTML: REF_HTML,
            CSS: REF_CSS
        },

        Python: {},

        'All in one': {}
    };


    // ==========================================
    // COURSE LESSONS
    // ==========================================

    window.COURSES = {

        HTML: [
            L(
                'Accessible form & validation',

                'Write the full HTML document with fieldset, legend, required inputs, and pattern.',

                'Include DOCTYPE, html, head, body, and closing tags.',

                [
                    '<!DOCTYPE html>',
                    '<html lang="en">',
                    '<head>',
                    '    <meta charset="UTF-8">',
                    '    <title>Auth</title>',
                    '</head>',
                    '<body>',
                    '    <form novalidate>',
                    '        <fieldset>',
                    '            <legend>Token</legend>',
                    '            <label for="code">Code</label>',
                    '            <input id="code" name="code" pattern="[A-Z]{4}-[0-9]{2}" required>',
                    '            <button type="submit">Verify</button>',
                    '        </fieldset>',
                    '    </form>',
                    '</body>',
                    '</html>'
                ].join('\n')
            ),

            L(
                'Structured table & dialog',

                'Write a full HTML page with thead/tbody scope headers and a native dialog.',

                'Use scope="col" and aria-live on status regions.',

                [
                    '<!DOCTYPE html>',
                    '<html lang="en">',
                    '<head>',
                    '    <meta charset="UTF-8">',
                    '    <title>Audit</title>',
                    '</head>',
                    '<body>',
                    '    <table>',
                    '        <thead>',
                    '            <tr>',
                    '                <th scope="col">Job</th>',
                    '                <th scope="col">Exit</th>',
                    '            </tr>',
                    '        </thead>',
                    '        <tbody>',
                    '            <tr>',
                    '                <td>build</td>',
                    '                <td>0</td>',
                    '            </tr>',
                    '        </tbody>',
                    '    </table>',
                    '    <p aria-live="polite">Ready</p>',
                    '    <dialog open>Session active</dialog>',
                    '</body>',
                    '</html>'
                ].join('\n')
            )
        ],


        CSS: [
            L(
                'Grid tracks & clamp()',

                'Write a complete HTML+CSS document using CSS variables, clamp(), and minmax.',

                'Keep responsive sizing without media-query bloat.',

                [
                    '<!DOCTYPE html>',
                    '<html lang="en">',
                    '<head>',
                    '    <meta charset="UTF-8">',
                    '    <style>',
                    '        :root {',
                    '            --gap: clamp(8px, 2vw, 24px);',
                    '            --ink: #e2e8f0;',
                    '            --bg: #0b1120;',
                    '        }',
                    '',
                    '        body {',
                    '            margin: 0;',
                    '            background: var(--bg);',
                    '            color: var(--ink);',
                    '            font: 500 16px/1.5 system-ui;',
                    '        }',
                    '',
                    '        .board {',
                    '            display: grid;',
                    '            grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));',
                    '            gap: var(--gap);',
                    '            padding: var(--gap);',
                    '        }',
                    '    </style>',
                    '</head>',
                    '<body>',
                    '    <div class="board">',
                    '        <article>A</article>',
                    '        <article>B</article>',
                    '    </div>',
                    '</body>',
                    '</html>'
                ].join('\n')
            ),

            L(
                'Layering, focus-visible & aspect',

                'Write a complete HTML+CSS document with focus-visible and aspect-ratio frames.',

                'Avoid layout shift with explicit aspect-ratio.',

                [
                    '<!DOCTYPE html>',
                    '<html lang="en">',
                    '<head>',
                    '    <meta charset="UTF-8">',
                    '    <style>',
                    '        .frame {',
                    '            aspect-ratio: 16 / 9;',
                    '            display: grid;',
                    '            place-items: center;',
                    '            border: 1px solid #38bdf8;',
                    '        }',
                    '',
                    '        button:focus-visible {',
                    '            outline: 3px solid #f59e0b;',
                    '            outline-offset: 3px;',
                    '        }',
                    '    </style>',
                    '</head>',
                    '<body>',
                    '    <div class="frame">',
                    '        <button type="button">Inspect</button>',
                    '    </div>',
                    '</body>',
                    '</html>'
                ].join('\n')
            )
        ],


        JavaScript: [
            L(
                'Debounce & AbortController',

                'Write a complete HTML+JS page implementing debounced search with request cancellation.',

                'Clear pending timers and abort stale fetches.',

                [
                    '<!DOCTYPE html>',
                    '<html lang="en">',
                    '<head>',
                    '    <meta charset="UTF-8">',
                    '    <title>Search</title>',
                    '</head>',
                    '<body>',
                    '    <input id="q">',
                    '    <pre id="out"></pre>',
                    '    <script>',
                    '        let timer, ctrl;',
                    '',
                    '        q.addEventListener("input", () => {',
                    '            clearTimeout(timer);',
                    '            if (ctrl) ctrl.abort();',
                    '',
                    '            timer = setTimeout(async () => {',
                    '                ctrl = new AbortController();',
                    '                out.textContent = "Query: " + q.value;',
                    '            }, 250);',
                    '        });',
                    '    </' + 'script>',
                    '</body>',
                    '</html>'
                ].join('\n')
            ),

            L(
                'Event delegation & Set state',

                'Write a complete HTML+JS page managing multi-select state with Set and dataset.',

                'Toggle membership cleanly and render derived output.',

                [
                    '<!DOCTYPE html>',
                    '<html lang="en">',
                    '<head>',
                    '    <meta charset="UTF-8">',
                    '    <title>Tags</title>',
                    '</head>',
                    '<body>',
                    '    <div id="tags">',
                    '        <button data-k="sql">SQL</button>',
                    '        <button data-k="wasm">Wasm</button>',
                    '    </div>',
                    '',
                    '    <p id="s"></p>',
                    '',
                    '    <script>',
                    '        const active = new Set();',
                    '',
                    '        tags.addEventListener("click", (e) => {',
                    '            const k = e.target.dataset.k;',
                    '            if (!k) return;',
                    '',
                    '            active.has(k)',
                    '                ? active.delete(k)',
                    '                : active.add(k);',
                    '',
                    '            s.textContent = [...active].join(",") || "none";',
                    '        });',
                    '    </' + 'script>',
                    '</body>',
                    '</html>'
                ].join('\n')
            )
        ],


        'All in one': [
            L(
                'State machine & localStorage',

                'Write a standalone HTML+CSS+JS app with reducer transitions and persisted state.',

                'Keep transitions deterministic.',

                [
                    '<!DOCTYPE html>',
                    '<html lang="en">',
                    '<head>',
                    '    <meta charset="UTF-8">',
                    '    <style>',
                    '        body {',
                    '            font-family: monospace;',
                    '            padding: 20px;',
                    '        }',
                    '    </style>',
                    '</head>',
                    '<body>',
                    '    <button id="go">Next</button>',
                    '    <span id="st">idle</span>',
                    '',
                    '    <script>',
                    '        const next = {',
                    '            idle: "running",',
                    '            running: "done",',
                    '            done: "idle"',
                    '        };',
                    '',
                    '        let state = localStorage.getItem("st") || "idle";',
                    '        st.textContent = state;',
                    '',
                    '        go.onclick = () => {',
                    '            state = next[state];',
                    '            localStorage.setItem("st", state);',
                    '            st.textContent = state;',
                    '        };',
                    '    </' + 'script>',
                    '</body>',
                    '</html>'
                ].join('\n')
            )
        ],


        Python: [
            L(
                'Generators, itertools & heap',

                'Write a standalone Python script merging sorted iterables and taking top-k.',

                'Use heapq.merge for streaming inputs.',

                [
                    'import heapq',
                    '',
                    'a = [1, 4, 9, 16]',
                    'b = [2, 3, 10, 25]',
                    '',
                    'merged = list(heapq.merge(a, b))',
                    '',
                    'print("top3:", heapq.nlargest(3, merged))'
                ].join('\n')
            ),

            L(
                'Memoized DP & dataclass',

                'Write a standalone Python script with functools.cache and a frozen dataclass.',

                'Avoid exponential recursion with memoization.',

                [
                    'from dataclasses import dataclass',
                    'from functools import cache',
                    '',
                    '@dataclass(frozen=True)',
                    'class Task:',
                    '    name: str',
                    '    cost: int',
                    '',
                    '@cache',
                    'def ways(n):',
                    '    return 1 if n <= 1 else ways(n - 1) + ways(n - 2)',
                    '',
                    't = Task("dp", ways(8))',
                    '',
                    'print(t)'
                ].join('\n')
            )
        ]
    };


    // ==========================================
    // CODE EXTRACTION AND CLEANING
    // ==========================================

    // Convert CSS and JavaScript lessons into language-only editable code.
    // Keep each lesson's HTML/CSS as read-only reference material for its tabs and preview.

    const extractBlock = (source, tag) => {
        const re = new RegExp(
            `<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}\\s*>`,
            'i'
        );

        const match = source.match(re);

        return match ? match[1].trim() : '';
    };


    const removeBlock = (source, tag) => {
        return source.replace(
            new RegExp(
                `<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}\\s*>`,
                'ig'
            ),
            ''
        );
    };


    const cleanHtml = (source) => {
        return removeBlock(
            removeBlock(source, 'style'),
            'script'
        )
            .replace(/\n[ \t]*\n[ \t]*\n/g, '\n\n')
            .trim();
    };


    for (const lesson of window.COURSES.CSS || []) {
        const original = lesson.code;

        lesson.htmlRef = cleanHtml(original);
        lesson.cssRef = extractBlock(original, 'style');

        lesson.code = lesson.cssRef || original;
    }


    for (const lesson of window.COURSES.JavaScript || []) {
        const original = lesson.code;

        lesson.htmlRef = cleanHtml(original);
        lesson.cssRef = extractBlock(original, 'style');

        lesson.code = extractBlock(original, 'script') || original;
    }


    // ==========================================
    // REFERENCE TABS
    // ==========================================

    // File tabs inside #editor-surface:
    // switches editor in-place (no drawer, no Hide button)

    const surface = $('#editor-surface');
    const progress = $('#tutor-progress');

    if (surface && progress) {

        if (!$('#ref-tabs')) {
            progress.insertAdjacentHTML(
                'beforebegin',
                '<div id="ref-tabs"></div>'
            );
        }

        if (!$('#ref-view')) {
            surface.insertAdjacentHTML(
                'beforeend',
                '<div id="ref-view" hidden><pre id="ref-code"></pre></div>'
            );
        }


        const tabsEl = $('#ref-tabs');
        const viewEl = $('#ref-view');
        const codeEl = $('#ref-code');


        const showLessonTab = () => {
            viewEl.hidden = true;

            surface.classList.remove('ref-viewing');

            tabsEl.querySelectorAll('button').forEach((b) => {
                b.setAttribute(
                    'aria-pressed',
                    String(b.dataset.mode === 'lesson')
                );
            });
        };


        tabsEl.addEventListener('click', (e) => {
            const btn = e.target.closest('button');

            if (!btn) return;

            const course = window.__currentCourse || 'Preview';

            if (btn.dataset.mode === 'lesson') {
                showLessonTab();
                return;
            }

            const key = btn.dataset.ref;
            const refs = window.COURSE_REFS[course] || {};

            codeEl.textContent = refs[key] || '';

            viewEl.hidden = false;

            surface.classList.add('ref-viewing');

            tabsEl.querySelectorAll('button').forEach((b) => {
                b.setAttribute(
                    'aria-pressed',
                    String(b === btn)
                );
            });
        });


        window.syncCourseRefs = (courseName, lessonIndex = 0) => {

            const lessons = window.COURSES[courseName] || [];

            const lesson = lessons[
                Math.min(
                    Math.max(lessonIndex, 0),
                    Math.max(lessons.length - 1, 0)
                )
            ] || {};


            const refs = courseName === 'CSS'
                ? {
                    HTML: lesson.htmlRef || REF_HTML
                }
                : courseName === 'JavaScript'
                    ? {
                        HTML: lesson.htmlRef || REF_HTML,
                        CSS: lesson.cssRef || ''
                    }
                    : {};


            window.COURSE_REFS[courseName] = refs;

            showLessonTab();

            const keys = Object.keys(refs);

            if (!keys.length) {
                tabsEl.innerHTML = '';
                return;
            }


            const currentLabel = courseName === 'JavaScript'
                ? 'JS'
                : courseName;


            tabsEl.innerHTML = [
                `<button type="button" data-mode="lesson" aria-pressed="true">${currentLabel}</button>`,

                ...keys.map((k) =>
                    `<button type="button" data-ref="${k}" aria-pressed="false">${k}</button>`
                )

            ].join('');
        };
    }


    // ==========================================
    // LIVE PREVIEW
    // ==========================================

    window.previewDoc = (code, course) => {

        const refs = window.COURSE_REFS[course] || {};


        if (course === 'CSS') {
            const html = refs.HTML || REF_HTML;

            return html.replace(
                '</head>',
                `<style>\n${code}\n</style>\n</head>`
            );
        }


        if (course === 'JavaScript') {
            const html = refs.HTML || REF_HTML;
            const css = refs.CSS || '';

            return html
                .replace(
                    '</head>',
                    `<style>\n${css}\n</style>\n</head>`
                )
                .replace(
                    '</body>',
                    `<script>\n${code}\n</script>\n</body>`
                );
        }


        if (course !== 'Python') {
            return code;
        }


        return [
            '<!DOCTYPE html>',
            '<html lang="en">',
            '<head>',
            '    <meta charset="UTF-8">',
            '    <style>',
            '        * {',
            '            box-sizing: border-box;',
            '        }',
            '',
            '        body {',
            '            margin: 0;',
            '            min-height: 100vh;',
            '            background: #090d12;',
            '            color: #d1fae5;',
            '            font: 14px/1.5 "IBM Plex Mono", monospace;',
            '            padding: 14px;',
            '        }',
            '',
            '        .bar {',
            '            color: #64748b;',
            '            border-bottom: 1px solid #1e293b;',
            '            padding-bottom: 8px;',
            '            margin-bottom: 10px;',
            '            font-size: 12px;',
            '        }',
            '',
            '        pre {',
            '            margin: 0;',
            '            white-space: pre-wrap;',
            '        }',
            '',
            '        .err {',
            '            color: #f87171;',
            '        }',
            '    </style>',
            '</head>',
            '<body>',
            '    <div class="bar">$ python3 main.py</div>',
            '    <pre id="o">Loading Python runtime...</pre>',
            '    <script src="https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js"></' + 'script>',
            '    <script>',
            '        loadPyodide().then(async py => {',
            '            const o = document.getElementById("o");',
            '            o.textContent = "";',
            '',
            '            py.setStdout({',
            '                batched: t => {',
            '                    o.textContent += t + "\\n";',
            '                }',
            '            });',
            '',
            '            py.setStderr({',
            '                batched: t => {',
            '                    o.textContent += t + "\\n";',
            '                }',
            '            });',
            '',
            '            try {',
            '                await py.runPythonAsync(' +
                JSON.stringify(code).replace(/</g, '\\u003c') +
                ');',
            '            } catch (e) {',
            '                const s = document.createElement("span");',
            '                s.className = "err";',
            '                s.textContent = e.message;',
            '                o.appendChild(s);',
            '            }',
            '        }).catch(e => {',
            '            document.getElementById("o").textContent = "Runtime error: " + e.message;',
            '        });',
            '    </' + 'script>',
            '</body>',
            '</html>'
        ].join('\n');
    };


    // ==========================================
    // LANGUAGE LEARNING DATA
    // ==========================================

    // Everyday, beginner-friendly non-Spanish paths (Spanish path is untouched)

    const W = (s) => s.split('|');


    const EN_EASY = W(
        'hello|goodbye|thank you|please|yes|no|good morning|good night|' +
        'mother|father|brother|sister|friend|family|house|school|' +
        'water|bread|coffee|milk|one|two|three|today'
    );


    const AM_EASY = W(
        'ሰላም|ደህና ሁን|አመሰግናለሁ|እባክህ|አዎ|አይ|እንደምን አደሩ|ደህና ይደሩ|' +
        'እናት|አባት|ወንድም|እህት|ጓደኛ|ቤተሰብ|ቤት|ትምህርት ቤት|' +
        'ውሃ|ዳቦ|ቡና|ወተት|አንድ|ሁለት|ሶስት|ዛሬ'
    );


    const TI_EASY = W(
        'ሰላም|ደሓን ኩን|የቐንየለይ|በጃኻ|እወ|ኣይፋል|ከመይ ሓዲርኩም|ደሓን ሕደሩ|' +
        'ኣደ|ኣቦ|ሓው|ሓፍቲ|ዓርኪ|ስድራ|ገዛ|ቤት ትምህርቲ|' +
        'ማይ|ባኒ|ቡን|ጸባ|ሓደ|ክልተ|ሰለስተ|ሎሚ'
    );


    const OM_EASY = W(
        'akkam|nagaatti|galatoomi|maaloo|eeyyee|lakki|nagaa bultan|nagaa bulaa|' +
        'haadha|abbaa|obboleessa|obboleettii|hiriyyaa|maatii|mana|mana barumsaa|' +
        'bishaan|buddeena|buna|aannan|tokko|lama|sadii|har’a'
    );


    const AR_EASY = W(
        'مرحبا|مع السلامة|شكرا|من فضلك|نعم|لا|صباح الخير|تصبح على خير|' +
        'أم|أب|أخ|أخت|صديق|عائلة|بيت|مدرسة|' +
        'ماء|خبز|قهوة|حليب|واحد|اثنان|ثلاثة|اليوم'
    );


    // ==========================================
    // LANGUAGE UNITS
    // ==========================================

    const mkUnits = (target, ref, tName, rName) => {

        const lesson = (title, i) => [
            title,
            target.slice(i, i + 4).map((w, k) => [
                w,
                ref[i + k]
            ])
        ];

        return [
            [
                'Basics',
                `${tName} ↔ ${rName}`,
                [
                    lesson('Greetings', 0),
                    lesson('Replies', 4)
                ]
            ],

            [
                'People',
                `Family & places (${rName})`,
                [
                    lesson('Family', 8),
                    lesson('Around town', 12)
                ]
            ],

            [
                'Everyday',
                `Food & numbers (${rName})`,
                [
                    lesson('Food & drink', 16),
                    lesson('Numbers & time', 20)
                ]
            ]
        ];
    };


    // ==========================================
    // LANGUAGE SPECIFICATIONS
    // ==========================================

    const SPECS = [

        [
            'English',
            'en-GB',
            'am-ET',
            'Amharic',
            'Hello!',
            EN_EASY,
            AM_EASY,
            true
        ],

        [
            'Arabic',
            'ar-SA',
            'en-GB',
            'English',
            'مرحبا!',
            AR_EASY,
            EN_EASY,
            true
        ],

        [
            'Amharic',
            'am-ET',
            'en-GB',
            'English',
            'ሰላም!',
            AM_EASY,
            EN_EASY,
            false
        ],

        [
            'Tigrinya',
            'ti-ET',
            'en-GB',
            'English',
            'ሰላም!',
            TI_EASY,
            EN_EASY,
            false
        ],

        [
            'Afan Oromo',
            'om-ET',
            'en-GB',
            'English',
            'Akkam!',
            OM_EASY,
            EN_EASY,
            false
        ]
    ];


    // ==========================================
    // LANGUAGE PATH GENERATION
    // ==========================================

    window.PATHS = {};


    for (const [
        name,
        code,
        refCode,
        native,
        greeting,
        target,
        ref,
        voiceSupported
    ] of SPECS) {

        window.PATHS[name] = {

            name,
            code,
            refCode,
            tts: code,
            native,
            greeting,
            voiceSupported,
            isSpanish: false,

            units: mkUnits(
                target,
                ref,
                name,
                native
            ),

            tips: [0, 8, 16, 20].map((i) => [
                `${name} ← ${native}`,
                target[i],
                ref[i]
            ])
        };
    }


    // ==========================================
    // BRITISH VOICE SELECTION
    // ==========================================

    window.chooseBritishVoice = () => {

        if (!('speechSynthesis' in window)) {
            return null;
        }

        const voices = speechSynthesis.getVoices();

        const gb = voices.filter((v) =>
            (v.lang || '')
                .toLowerCase()
                .replace('_', '-')
                .startsWith('en-gb')
        );

        const pool = gb.length
            ? gb
            : voices.filter((v) =>
                (v.lang || '').toLowerCase().startsWith('en')
            );


        return pool.sort((a, b) => {

            const sa =
                (/natural|neural|google|uk|british/i.test(a.name) ? 10 : 0) +
                (a.localService ? 0 : 2);

            const sb =
                (/natural|neural|google|uk|british/i.test(b.name) ? 10 : 0) +
                (b.localService ? 0 : 2);

            return sb - sa;

        })[0] || null;
    };


    // ==========================================
    // DYNAMIC CARDS
    // ==========================================

    const card = (t, d, attr) => {

        return `
            <div>
                <span class="learning-card">
                    <h3>${t}</h3>
                    <p>${d}</p>
                    <button type="button" ${attr}>Next</button>
                </span>
            </div>
        `;
    };


    if ($('#se2 .back-btn') && !$('#draw')) {

        $('#se2 .back-btn').insertAdjacentHTML(
            'beforebegin',

            card(
                'Explore drawing references',
                'Ideas to practice with.',
                'id="draw"'
            )
        );
    }


    const allInOne = $('[data-course="All in one"]');

    if (allInOne && !$('[data-course="Python"]')) {

        allInOne.closest('.from > div').insertAdjacentHTML(
            'beforebegin',

            card(
                'Python',
                'Python lessons.',
                'data-course="Python"'
            )
        );
    }


    if ($('#lang-cards .back-btn') && !$('[data-lx="Amharic"]')) {

        $('#lang-cards .back-btn').insertAdjacentHTML(
            'beforebegin',

            [
                'Amharic',
                'Afan Oromo',
                'Tigrinya'
            ]
                .map((n) =>
                    card(
                        n,
                        `Learn ${n} (English reference).`,
                        `data-lx="${n}"`
                    )
                )
                .join('')
        );
    }


    // ==========================================
    // NAVIGATION EVENT HANDLER
    // ==========================================

    document.addEventListener('click', (e) => {

        const b = e.target.closest(
            '#draw,#spanish-btn,#english-page,#arabic-btn,[data-course],[data-lx]'
        );

        if (!b) return;

        e.preventDefault();
        e.stopImmediatePropagation();


        if (b.id === 'draw') {
            return void (
                location.href = 'https://chapternew980-design.github.io/Challenge'
            );
        }


        if (
            b.dataset.course &&
            typeof window.openCourse === 'function'
        ) {
            return window.openCourse(b.dataset.course);
        }


        if (b.id === 'spanish-btn') {

            if ($('#spanish-page .brand')) {
                $('#spanish-page .brand').textContent = 'Español Path';
            }

            if (typeof window.openPath === 'function') {
                window.openPath(null);
            }

            return;
        }


        const key =
            b.id === 'english-page'
                ? 'English'
                : b.id === 'arabic-btn'
                    ? 'Arabic'
                    : b.dataset.lx;


        const path = window.PATHS[key] || null;


        if ($('#spanish-page .brand')) {

            $('#spanish-page .brand').textContent = path
                ? `${path.name} Path (${path.native})`
                : 'Español Path';
        }


        if (typeof window.openPath === 'function') {
            window.openPath(path);
        }

    }, true);


    // ==========================================
    // SETTINGS AND PROVIDER SELECTION
    // ==========================================

    const msgs = $('#messages');


    function settings() {

        if (
            !msgs ||
            !msgs.classList.contains('settings-mode') ||
            $('#lx-prov')
        ) {
            return;
        }


        const groq = get('lode-provider') !== 'gemini';


        msgs.insertAdjacentHTML(
            'afterbegin',

            `
                <div id="lx-prov">
                    <button
                        type="button"
                        data-p="groq"
                        aria-pressed="${groq}"
                    >
                        Groq
                    </button>

                    <button
                        type="button"
                        data-p="gemini"
                        aria-pressed="${!groq}"
                    >
                        Gemini
                    </button>
                </div>
            `
        );


        const keyInput = $('#chat-key-input');
        const help = msgs.querySelector('.chat-settings-help');


        if (groq && keyInput) {

            keyInput.placeholder = 'gsk_...';
            keyInput.value = get('lode-groq-key');

            if (help) {
                help.textContent =
                    'Groq is active. Saving below stores your Groq key on this device.';
            }
        }
    }


    // ==========================================
    // SETTINGS EVENT LISTENERS
    // ==========================================

    if (msgs) {

        new MutationObserver(settings).observe(
            msgs,
            {
                childList: true
            }
        );


        msgs.addEventListener('click', (e) => {

            const btn = e.target.closest('#lx-prov button[data-p]');

            if (!btn) return;

            put('lode-provider', btn.dataset.p);

            $('#lx-prov')?.remove();

            settings();

        }, true);


        msgs.addEventListener('click', (e) => {

            if (get('lode-provider') === 'gemini') {
                return;
            }

            const id = e.target.id;

            if (
                id !== 'chat-key-save' &&
                id !== 'chat-key-clear'
            ) {
                return;
            }


            e.stopImmediatePropagation();


            if (id === 'chat-key-clear') {

                put('lode-groq-key', '');

            } else {

                const v = $('#chat-key-input')?.value.trim() || '';

                if (v.length < 10) {
                    return;
                }

                put('lode-groq-key', v);
            }


            $('#lx-prov')?.remove();

            settings();

        }, true);
    }


    // ==========================================
    // GROQ API INTEGRATION
    // ==========================================

    window.askGroq = async (system, history) => {

        const key = get('lode-groq-key');


        if (!key) {
            throw new Error(
                'No Groq key saved. Open settings (gear icon) and save your key.'
            );
        }


        const messages = [

            {
                role: 'system',
                content: system
            },

            ...history.map((m) => ({
                role: m.role === 'model'
                    ? 'assistant'
                    : 'user',

                content: m.text
            }))
        ];


        // Try the available models in order.

        for (const model of [
            'openai/gpt-oss-120b',
            'qwen/qwen3.8-27b'
        ]) {

            const r = await fetch(
                'https://api.groq.com/openai/v1/chat/completions',

                {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: 'Bearer ' + key
                    },

                    body: JSON.stringify({
                        model,
                        messages
                    })
                }
            );


            if (r.status === 401) {
                throw new Error(
                    'Your Groq key was not accepted.'
                );
            }


            const d = await r.json().catch(() => ({}));

            const text = d.choices?.[0]?.message?.content;


            if (r.ok && text) {
                return text;
            }
        }


        throw new Error(
            'Groq could not answer right now.'
        );
    };

})();