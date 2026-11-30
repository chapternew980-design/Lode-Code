
const IDE_TARGET_PAGE = "s.html";

const HTML_BOILERPLATE = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>

</body>
</html>`;

// Elements
const cardsContainer = document.getElementById("cards");
const output = document.getElementById("code");
const sec0 = document.getElementById("sec0");
const sec1 = document.getElementById("sec1");

// Theme toggle
const root = document.documentElement;
const themeButton = document.createElement("button");

themeButton.type = "button";
themeButton.textContent = "Switch theme";
themeButton.id = "themeButton";

themeButton.addEventListener("click", () => {
    const color = getComputedStyle(root)
        .getPropertyValue("--color").trim();

    const color2 = getComputedStyle(root)
        .getPropertyValue("--color2").trim();

    root.style.setProperty("--color", color2);
    root.style.setProperty("--color2", color);
});

document.getElementById("span1")?.appendChild(themeButton);

// Lesson data
const lessons = [
    {
        num: "#0",
        title: "</>",
        sub: "<htm lang>",
        topic: "Preview",
        code: "hu huy",
        target: IDE_TARGET_PAGE,
        manualBoilerplate: true
    },
    {
        num: "49",
        title: "</>",
        sub: "<htm lang>",
        topic: "Preview",
        code: HTML_BOILERPLATE,
        target: IDE_TARGET_PAGE,
        manualBoilerplate: true
    },
    {
        num: "#50",
        title: "</>",
        sub: "<htm lang>",
        topic: "Preview",
        code: HTML_BOILERPLATE,
        target: IDE_TARGET_PAGE,
        manualBoilerplate: true
    },
    {
        num: "#51",
        title: "</>",
        sub: "<htm lang>",
        topic: "Preview",
        code: HTML_BOILERPLATE,
        target: IDE_TARGET_PAGE,
        manualBoilerplate: true
    },
    {
        num: "#100",
        title: "</>",
        sub: "<htm lang>",
        topic: "Preview",
        code: HTML_BOILERPLATE,
        target: IDE_TARGET_PAGE,
        manualBoilerplate: true
    },
    {
        num: "#101",
        title: "</>",
        sub: "<htm lang>",
        topic: "Preview",
        code: HTML_BOILERPLATE,
        target: IDE_TARGET_PAGE,
        manualBoilerplate: true
    },
    {
        num: "#151",
        title: "</>",
        sub: "<htm lang>",
        topic: "Preview",
        code: HTML_BOILERPLATE,
        target: IDE_TARGET_PAGE,
        manualBoilerplate: true
    }
];

// Lesson unlocking system
let unlockedUpTo = -1;

// Create lesson cards
function createCardElement(item) {
    const card = document.createElement("article");

    card.className = "card locked";
    card.dataset.num = item.num;

    const numEl = document.createElement("span");
    numEl.className = "card-num";
    numEl.textContent = item.num;

    const h2 = document.createElement("h2");
    h2.textContent = item.title;

    const subEl = document.createElement("span");
    subEl.className = "card-sub";
    subEl.textContent = item.sub;

    const topicEl = document.createElement("span");
    topicEl.className = "card-topic";
    topicEl.textContent = item.topic;

    // Open lesson button
    const btn = document.createElement("button");

    btn.className = "open-btn";
    btn.type = "button";
    btn.textContent = "Locked";
    btn.disabled = true;

    btn.addEventListener("click", () => {
        const num = parseInt(
            card.dataset.num.replace("#", ""),
            10
        );

        if (num > unlockedUpTo) return;

        console.log({
            num: item.num,
            heading: item.title,
            sub: item.sub,
            topic: item.topic,
            code: item.code,
            target: item.target
        });
    });

    // Copy button
    const copyBtn = document.createElement("button");

    copyBtn.type = "button";
    copyBtn.textContent = "⧉";
    copyBtn.className = "copy-btn";

    copyBtn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(item.code);

            copyBtn.textContent = "✓";

            setTimeout(() => {
                copyBtn.textContent = "⧉";
            }, 1500);

        } catch (error) {
            console.error("Copy failed:", error);
            copyBtn.textContent = "↻";
        }
    });

    card.append(
        numEl,
        h2,
        subEl,
        topicEl,
        btn,
        copyBtn
    );

    return card;
}

// Render lesson cards
function renderCards(list) {
    if (!cardsContainer) return;

    cardsContainer.replaceChildren(
        ...list.map(createCardElement)
    );
}

// Update shared unlock line position
function updateUnlockTrack(animate = false) {
    if (!cardsContainer) return;

    const unlockedCards = cardsContainer.querySelectorAll(
        ".card.unlocked"
    );

    if (!unlockedCards.length) {
        cardsContainer.classList.remove("track-active");
        cardsContainer.style.setProperty("--unlock-height", "0px");
        return;
    }

    const firstCard = unlockedCards[0];
    const lastCard = unlockedCards[unlockedCards.length - 1];

    const containerRect = cardsContainer.getBoundingClientRect();
    const firstRect = firstCard.getBoundingClientRect();
    const lastRect = lastCard.getBoundingClientRect();

    const left = firstRect.left - containerRect.left - 8;
    const top = firstRect.top - containerRect.top;
    const height = lastRect.bottom - firstRect.top;

    cardsContainer.style.setProperty(
        "--unlock-left",
        `${left}px`
    );

    cardsContainer.style.setProperty(
        "--unlock-top",
        `${top}px`
    );

    cardsContainer.style.setProperty(
        "--unlock-height",
        `${height}px`
    );

    cardsContainer.classList.add("track-active");

    if (animate) {
        cardsContainer.classList.remove("unlock-animate");

        void cardsContainer.offsetWidth;

        cardsContainer.classList.add("unlock-animate");
    }
}

// Update unlocked cards
function updateUnlockedCards() {
    if (!cardsContainer) return;

    cardsContainer.querySelectorAll(".card").forEach(card => {
        const num = parseInt(
            card.dataset.num.replace("#", ""),
            10
        );

        const unlocked = num <= unlockedUpTo;

        const openBtn = card.querySelector(".open-btn");

        card.classList.toggle("locked", !unlocked);
        card.classList.toggle("unlocked", unlocked);

        openBtn.textContent = unlocked
            ? "open lesson"
            : "Locked";

        openBtn.disabled = !unlocked;
        openBtn.style.backgroundColor = unlocked
            ? "var(--style)"
            : "grey";
    });

    updateUnlockTrack(true);
}

// Typewriter animation
function typeCode(text, duration) {
    if (!output) return;

    output.textContent = "";
    output.style.color = "var(--color2)";

    const start = performance.now();

    function write(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);

        const characters = Math.floor(
            progress * text.length
        );

        output.textContent = text.slice(0, characters);

        if (progress < 1) {
            requestAnimationFrame(write);
        } else {
            output.textContent = text;
        }
    }

    requestAnimationFrame(write);
}

// Detect whether #code is beside or below #div0
const firstElement = document.getElementById("div0");
const container = document.getElementById("sec0");

function updateCodePosition() {
    if (!output || !firstElement || !container) return;

    const codeRect = output.getBoundingClientRect();
    const firstRect = firstElement.getBoundingClientRect();

    const isBelow = codeRect.top >= firstRect.bottom - 1;

    output.style.marginTop = isBelow
        ? "20px"
        : "185px";
}

if (container && firstElement && output) {
    const layoutObserver = new ResizeObserver(
        updateCodePosition
    );

    layoutObserver.observe(container);
    layoutObserver.observe(firstElement);

    window.addEventListener("load", updateCodePosition);
    window.addEventListener("resize", updateCodePosition);

    requestAnimationFrame(updateCodePosition);
}

// Skip 10 button
const skipBtn = document.createElement("button");

skipBtn.type = "button";
skipBtn.textContent = "Skip 10";
skipBtn.className = "skip-btn";

skipBtn.addEventListener("click", () => {
    unlockedUpTo += 10;
    updateUnlockedCards();
});

sec1?.appendChild(skipBtn);

// Section selection buttons
sec0?.querySelectorAll("button").forEach((button, index) => {
    button.addEventListener("click", () => {
        if (!sec1) return;

        const startingPoints = [0, 51, 101, 151];

        if (startingPoints[index] === undefined) return;

        sec0.style.display = "none";
        sec1.style.display = "block";

        // Unlock the first 10 lessons from this starting point
        unlockedUpTo = startingPoints[index] + 9;

        updateUnlockedCards();
    });
});

// Keep the shared line aligned after resizing
window.addEventListener("resize", () => {
    updateUnlockTrack(false);
});
const sPicture = document.getElementById("sPicture");
const pComment = document.getElementById("pComment");
const pDots = document.getElementById("pDots");

const pictureData = [
    {
        image: "1.png",
        comment: "Every expert was once a beginner."
    },
    {
        image: "2.png",
        comment: "Errors are clues, not enemies."
    },
    {
        image: "3.png",
        comment: "One line at a time."
    }
];

let index = 0;

pictureData.forEach((picture, i) => {
    const dot = document.createElement("button");

    dot.className = "pDot";
    dot.setAttribute("aria-label", `Show image ${i + 1}`);

    dot.addEventListener("click", () => {
        showPicture(i);
    });

    pDots.appendChild(dot);
});

const dots = pDots.querySelectorAll(".pDot");

function showPicture(newIndex) {
    if (newIndex === index) return;

    sPicture.classList.add("fade");

    setTimeout(() => {
        index = newIndex;

        sPicture.src = pictureData[index].image;
        pComment.textContent = pictureData[index].comment;

        dots.forEach((dot, i) => {
            dot.classList.toggle("active", i === index);
        });

        sPicture.classList.remove("fade");
    }, 600);
}

function changePicture() {
    showPicture((index + 1) % pictureData.length);
}

// Initial content
sPicture.src = pictureData[0].image;
pComment.textContent = pictureData[0].comment;

dots.forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
});

// Automatically change every 5 seconds
setInterval(changePicture, 5000);

// Start
typeCode(HTML_BOILERPLATE, 10000);
renderCards(lessons);
updateCodePosition();
updateUnlockedCards();
