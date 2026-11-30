const T=4,v=document.querySelector(".welcome-visual"),q=window.matchMedia("(display-mode: fullscreen)");function f(){return!!document.fullscreenElement||q.matches||window.outerWidth>=screen.width-T&&window.outerHeight>=screen.height-T}function u(){v&&(v.style.display=f()?"flex":"none")}u();requestAnimationFrame(u);addEventListener("load",u);addEventListener("pageshow",u);addEventListener("resize",u);document.addEventListener("fullscreenchange",u);q.addEventListener("change",u);
const container = document.querySelector(".cards");

function createCard(title, id) {
    const card = document.createElement("button");

    card.id = id;
    card.textContent = title;
    card.className = "card";

    container.appendChild(card);
    
nextButton.addEventListener("click", () => {
    welcomeScreen.style.display = "none";
    lessonsScreen.style.display = "block";
});
}

createCard("</> HTML Frontend", "html");
createCard("# CSS Styling", "css");
createCard("{ } JavaScript", "javascript");


document.getElementById("html").addEventListener("click", () => {
    lessonsScreen.style.display = "none";
    css2.style.display = "none";
    html1.style.display = "block";
    javascript3.style.display = "none"
    toggle.style.display = "block";
     lessons.style.display = "block";
   
});

document.getElementById("css").addEventListener("click", () => {
    lessonsScreen.style.display = "none";
    css2.style.display = "block";
    html1.style.display = "none";
    javascript3.style.display = "none";
    toggle.style.display = "block";
    lessons.style.display = "block";
});

document.getElementById("javascript").addEventListener("click", () => {
    lessonsScreen.style.display = "none";
    css2.style.display = "none";
    html1.style.display = "none";
    javascript3.style.display = "block";
    toggle.style.display = "block";
    lessons.style.display = "block";
});