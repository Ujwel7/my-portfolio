
/* =============================================
   UJWEL GIRISH PORTFOLIO
   COMPLETE INTEGRATED JAVASCRIPT

   GD : 3D WHEEL LEFT TO RIGHT
   MG : 3D WHEEL RIGHT TO LEFT
   VD : 3D CAROUSEL
   CD : LAYERED WATERFALL

   AUTO CATEGORY CHANGE : 10 SECONDS
   IMAGE + VIDEO POPUP
============================================= */


/* GLOBAL VARIABLES */

const CATEGORY_DURATION = 10000;

const categoryOrder = [
    "graphic",
    "motion-graphics",
    "video",
    "color"
];

let activeWorksSection = null;
let activeCards = [];

let autoProgress = 0;
let lastFrameTime = 0;

let currentCategoryIndex = 0;

let animationFrame = null;
let categoryTimer = null;

let sequenceRunning = false;


/* =============================================
   ADD WORK CAPTIONS
============================================= */

function addWorkCaptions() {

    ["graphic", "motion-graphics"].forEach(categoryId => {

        const section = document.getElementById(categoryId);

        if (!section) return;

        section.querySelectorAll(".work-item").forEach((card, index) => {

            if (card.querySelector(".work-caption")) return;

            const caption = document.createElement("div");

            caption.className = "work-caption";

            caption.textContent = categoryId === "graphic"
                ? `Graphic Design ${index + 1}`
                : `Motion Graphics ${index + 1}`;

            card.appendChild(caption);

        });

    });

}


/* =============================================
   CATEGORY BUTTONS
============================================= */

function showWorks(category, button) {

    const index = categoryOrder.indexOf(category);

    if (index === -1) return;

    currentCategoryIndex = index;

    sequenceRunning = true;

    document.querySelectorAll(".work-btn").forEach(btn => {
        btn.classList.remove("active", "completed");
    });

    if (button) {
        button.classList.add("active");
    } else {
        document.querySelectorAll(".work-btn")[index]
            ?.classList.add("active");
    }

    displayCategory(category);

    startAnimationLoop();

    scheduleNextCategory();

}


/* =============================================
   DISPLAY CATEGORY
============================================= */

function displayCategory(category) {

    const selected = document.getElementById(category);

    if (!selected) return;

    document.querySelectorAll(".works-category").forEach(section => {

        section.classList.remove("active");

        section.querySelectorAll("video").forEach(video => {
            video.pause();
        });

        const grid = section.querySelector(".works-grid");

        if (grid) {
            grid.classList.remove("works-active");
            grid.style.opacity = "0";
            grid.style.visibility = "hidden";
            grid.style.pointerEvents = "none";
        }

        section.querySelectorAll(".work-item").forEach(card => {
            card.style.display = "none";
            card.style.opacity = "0";
            card.style.pointerEvents = "none";
        });

    });

    selected.classList.add("active");

    const grid = selected.querySelector(".works-grid");

    if (grid) {
        grid.classList.add("works-active");
        grid.style.opacity = "1";
        grid.style.visibility = "visible";
        grid.style.pointerEvents = "auto";
    }

    activeWorksSection = selected;

    activeCards = Array.from(
        selected.querySelectorAll(".work-item")
    );

    activeCards.forEach(card => {
        card.style.display = "block";
        card.style.opacity = "0";
        card.style.pointerEvents = "auto";
    });

    autoProgress = 0;
    lastFrameTime = 0;

    updateWorksCards();

}


/* =============================================
   AUTOMATIC CATEGORY CHANGE
============================================= */

function scheduleNextCategory() {

    clearTimeout(categoryTimer);

    if (!sequenceRunning) return;

    categoryTimer = setTimeout(() => {

        currentCategoryIndex =
            (currentCategoryIndex + 1) % categoryOrder.length;

        const next = categoryOrder[currentCategoryIndex];

        document.querySelectorAll(".work-btn").forEach(btn => {
            btn.classList.remove("active", "completed");
        });

        document.querySelectorAll(".work-btn")[currentCategoryIndex]
            ?.classList.add("active");

        displayCategory(next);

        scheduleNextCategory();

    }, CATEGORY_DURATION);

}


/* =============================================
   ANIMATION LOOP
============================================= */

function startAnimationLoop() {

    if (animationFrame !== null) return;

    lastFrameTime = 0;

    animationFrame = requestAnimationFrame(
        automaticCardMovement
    );

}


function progressAngle(direction) {

    const rotation = autoProgress * Math.PI * 2;

    return direction === "rtl" ? -rotation : rotation;

}


/* =============================================
   GD + MG 3D WHEEL
============================================= */

function updateWheelCarousel(
    stage,
    width,
    height,
    mobile,
    direction
) {

    const cardWidth = mobile ? 145 : 240;
    const cardHeight = mobile ? 190 : 300;

    const centerX = (width - cardWidth) / 2;
    const centerY = (height - cardHeight) / 2;

    const radiusX = mobile ? 155 : 285;

    const radiusY = Math.min(
        mobile ? 25 : 55,
        Math.max(0, (height - cardHeight) / 2 - 8)
    );

    const radiusZ = mobile ? 115 : 190;

    const angleStep = Math.PI * 2 / Math.max(stage.length, 1);

    const baseAngle = progressAngle(direction);

    stage.forEach((card, index) => {

        const angle = baseAngle + index * angleStep;

        const x = Math.sin(angle) * radiusX;
        const y = -Math.cos(angle) * radiusY;
        const z = Math.cos(angle) * radiusZ;

        const depth = (z + radiusZ) / (radiusZ * 2);

        const scale = 0.72 + depth * 0.28;
        const opacity = 0.45 + depth * 0.55;

        const rotateY = Math.sin(angle) * 28;
        const rotateX = -Math.cos(angle) * 5;

        card.style.display = "block";
        card.style.zIndex = String(Math.round(100 + z));
        card.style.opacity = opacity;

        card.style.transform = `
            translate3d(
                ${centerX + x}px,
                ${centerY + y}px,
                ${z}px
            )
            rotateY(${rotateY}deg)
            rotateX(${rotateX}deg)
            scale(${scale})
        `;

        card.style.pointerEvents =
            opacity > 0.55 ? "auto" : "none";

    });

}


/* =============================================
   VD - 3D CAROUSEL
============================================= */

function updateVideoCarousel(stage, width, height, mobile) {

    const cardWidth = mobile ? 145 : 240;
    const cardHeight = mobile ? 190 : 300;

    const centerX = (width - cardWidth) / 2;
    const centerY = (height - cardHeight) / 2 + 45;

    const spacing = mobile ? 115 : 175;

    const total = stage.length;
    const position = autoProgress * total;

    stage.forEach((card, index) => {

        let offset = index - position;

        while (offset > total / 2) offset -= total;
        while (offset < -total / 2) offset += total;

        const x = offset * spacing;
        const z = -Math.abs(offset) * (mobile ? 55 : 75);

        const rotateY = offset * -12;

        const scale = Math.max(
            0.55,
            1 - Math.abs(offset) * 0.12
        );

        const opacity = Math.max(
            0.15,
            1 - Math.abs(offset) * 0.23
        );

        card.style.display = "block";
        card.style.zIndex = String(
            100 - Math.round(Math.abs(offset) * 10)
        );

        card.style.opacity = opacity;

        card.style.transform = `
            translate3d(
                ${centerX + x}px,
                ${centerY}px,
                ${z}px
            )
            rotateY(${rotateY}deg)
            scale(${scale})
        `;

        card.style.pointerEvents =
            Math.abs(offset) < 2.5 ? "auto" : "none";

    });

}


/* =============================================
   CD - LAYERED WATERFALL
============================================= */

function updateColorWaterfall(stage, width, height, mobile) {

    const cardW = mobile ? 145 : 240;
    const cardH = mobile ? 190 : 300;

    const centerX = (width - cardW) / 2;
    const centerY = (height - cardH) / 2 + 45;

    const total = stage.length;
    const progress = autoProgress * total;

    stage.forEach((card, index) => {

        let position = index - progress;

        while (position < 0) position += total;

        const layer = position;

        const x = layer * (mobile ? 28 : 42);
        const y = layer * (mobile ? 16 : 23);

        const rotate = layer * 2.5;

        const scale = Math.max(0.48, 1 - layer * 0.055);
        const opacity = Math.max(0.12, 1 - layer * 0.12);

        const z = -layer * 35;

        card.style.display = "block";
        card.style.zIndex = String(100 - Math.round(layer));
        card.style.opacity = opacity;

        card.style.transform = `
            translate3d(
                ${centerX + x}px,
                ${centerY + y}px,
                ${z}px
            )
            rotate(${rotate}deg)
            scale(${scale})
        `;

        card.style.pointerEvents =
            layer < 2.5 ? "auto" : "none";

    });

}


/* =============================================
   UPDATE WORKS
============================================= */

function updateWorksCards() {

    if (!activeWorksSection || !activeCards.length) return;

    const grid = activeWorksSection.querySelector(".works-grid");

    if (!grid) return;

    const width = grid.clientWidth;
    const height = grid.clientHeight;

    const mobile = window.innerWidth <= 650;

    const category = activeWorksSection.id;

    if (category === "graphic" || category === "motion-graphics") {

        updateWheelCarousel(
            activeCards,
            width,
            height,
            mobile,
            category === "graphic" ? "ltr" : "rtl"
        );

    } else if (category === "video") {

        updateVideoCarousel(activeCards, width, height, mobile);

    } else if (category === "color") {

        updateColorWaterfall(activeCards, width, height, mobile);

    }

}


/* =============================================
   AUTOMATIC CARD MOVEMENT
============================================= */

function automaticCardMovement(timestamp) {

    if (!lastFrameTime) lastFrameTime = timestamp;

    const delta = timestamp - lastFrameTime;

    lastFrameTime = timestamp;

    if (activeWorksSection && activeCards.length) {

        autoProgress += delta / CATEGORY_DURATION;

        if (autoProgress >= 1) {
            autoProgress %= 1;
        }

        updateWorksCards();

    }

    animationFrame = requestAnimationFrame(
        automaticCardMovement
    );

}


/* =============================================
   IMAGE + VIDEO POPUP
============================================= */

let imagePopup = null;
let popupContent = null;
let popupClose = null;


/* OPEN POPUP */

function openPopup(card, clickedMedia = null) {

    if (!imagePopup || !popupContent || !card) return;

    popupContent.innerHTML = "";

    const media = clickedMedia ||
        card.querySelector("video") ||
        card.querySelector("img");

    if (!media) return;


    // IMAGE

    if (media.tagName === "IMG") {

        const image = document.createElement("img");

        image.src = media.currentSrc || media.src;
        image.alt = media.alt || "Portfolio work";

        popupContent.appendChild(image);

        imagePopup.classList.add("active");

        document.body.style.overflow = "hidden";

        return;

    }


    // VIDEO

    if (media.tagName === "VIDEO") {

        const source =
            media.currentSrc ||
            media.src ||
            media.getAttribute("src");

        if (!source) {
            console.error("Video source not found");
            return;
        }

        const video = document.createElement("video");

        video.controls = true;
        video.autoplay = false;
        video.playsInline = true;
        video.preload = "auto";
        video.loop = false;
        video.muted = false;

        video.setAttribute("controls", "");
        video.setAttribute("playsinline", "");
        video.setAttribute("preload", "auto");

        video.style.width = "100%";
        video.style.maxWidth = "90vw";
        video.style.maxHeight = "85vh";
        video.style.objectFit = "contain";
        video.style.background = "#000";

        popupContent.appendChild(video);

        imagePopup.classList.add("active");

        document.body.style.overflow = "hidden";

        video.src = source;

        video.load();

        // User can press the popup play control.
        // Autoplay is intentionally disabled to avoid browser blocking.

        video.addEventListener("error", () => {
            console.error(
                "Video loading error:",
                video.error,
                source
            );
        });

    }

}


/* =============================================
   CLOSE POPUP
============================================= */

function closePopup() {

    if (!imagePopup || !popupContent) return;

    const video = popupContent.querySelector("video");

    if (video) {

        video.pause();

        video.removeAttribute("src");

        video.load();

    }

    imagePopup.classList.remove("active");

    popupContent.innerHTML = "";

    document.body.style.overflow = "";

}


/* =============================================
   INITIALIZE POPUP
============================================= */

function initializePopup() {

    imagePopup = document.getElementById("imagePopup");

    popupContent = document.getElementById("popupContent");

    popupClose = document.getElementById("popupClose");

    if (!imagePopup || !popupContent) return;


    // Thumbnail videos do not show controls.
    // Clicking the card opens the popup.

    document.querySelectorAll(
        ".works-category .work-item video"
    ).forEach(video => {

        video.controls = false;
        video.preload = "metadata";

    });


    // WORK CARD CLICK

    document.addEventListener("click", event => {

        const card = event.target.closest(".work-item");

        if (!card || !card.closest(".works-category")) return;

        // Ignore clicks on a video already inside the popup
        if (imagePopup.contains(event.target)) return;

        const video = card.querySelector("video");
        const image = card.querySelector("img");

        if (video) {

            event.preventDefault();

            openPopup(card, video);

        } else if (image) {

            event.preventDefault();

            openPopup(card, image);

        }

    });


    // CLOSE BUTTON

    if (popupClose) {

        popupClose.addEventListener("click", event => {

            event.preventDefault();
            event.stopPropagation();

            closePopup();

        });

    }


    // OUTSIDE CLICK

    imagePopup.addEventListener("click", event => {

        if (event.target === imagePopup) {
            closePopup();
        }

    });


    // ESCAPE

    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            imagePopup.classList.contains("active")
        ) {
            closePopup();
        }

    });

}


/* =============================================
   MOBILE NAVIGATION
============================================= */

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {

    menuToggle.addEventListener("click", () => {
        navMenu.classList.toggle("active");
    });

    navMenu.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {
            navMenu.classList.remove("active");
        });

    });

}


/* =============================================
   RESIZE
============================================= */

window.addEventListener("resize", () => {
    updateWorksCards();
});


/* =============================================
   INITIALIZE PORTFOLIO
============================================= */

function initializePortfolio() {

    initializePopup();

    addWorkCaptions();

    document.querySelectorAll(".works-category").forEach(category => {

        category.classList.remove("active");

        const grid = category.querySelector(".works-grid");

        if (grid) {

            grid.classList.remove("works-active");

            grid.style.opacity = "0";
            grid.style.visibility = "hidden";
            grid.style.pointerEvents = "none";

        }

        category.querySelectorAll(".work-item").forEach(card => {

            card.style.display = "none";
            card.style.opacity = "0";
            card.style.pointerEvents = "none";

        });

        category.querySelectorAll("video").forEach(video => {
            video.pause();
        });

    });

    document.querySelectorAll(".work-btn").forEach(button => {

        button.classList.remove("active", "completed");

        button.disabled = false;

    });

    activeWorksSection = null;
    activeCards = [];

    autoProgress = 0;
    lastFrameTime = 0;

    currentCategoryIndex = 0;

    sequenceRunning = false;

    clearTimeout(categoryTimer);

    // GD selected on initial page load
    const graphicButton = document.querySelector(
        '.work-btn[onclick*="graphic"]'
    );

    showWorks("graphic", graphicButton);

}


/* =============================================
   SAFE INITIALIZATION
============================================= */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializePortfolio,
        { once: true }
    );

} else {

    initializePortfolio();

}
