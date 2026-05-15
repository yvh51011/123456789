const cards = [
    {
        word: "confident",
        pronunciation: "/ˈkɑːnfɪdənt/",
        meaning: "자신감 있는",
        example: "She felt confident before the presentation."
    },
    {
        word: "improve",
        pronunciation: "/ɪmˈpruːv/",
        meaning: "향상시키다, 나아지다",
        example: "Practice every day to improve your English."
    },
    {
        word: "curious",
        pronunciation: "/ˈkjʊriəs/",
        meaning: "호기심 많은",
        example: "The curious student asked many questions."
    },
    {
        word: "decision",
        pronunciation: "/dɪˈsɪʒən/",
        meaning: "결정",
        example: "It was a difficult decision to make."
    },
    {
        word: "opportunity",
        pronunciation: "/ˌɑːpərˈtuːnəti/",
        meaning: "기회",
        example: "This class is a great opportunity to learn."
    },
    {
        word: "habit",
        pronunciation: "/ˈhæbɪt/",
        meaning: "습관",
        example: "Reading in English can become a useful habit."
    },
    {
        word: "explain",
        pronunciation: "/ɪkˈspleɪn/",
        meaning: "설명하다",
        example: "Can you explain this sentence again?"
    },
    {
        word: "achieve",
        pronunciation: "/əˈtʃiːv/",
        meaning: "달성하다, 이루다",
        example: "You can achieve your goal with steady effort."
    }
];

const flashcard = document.getElementById("flashcard");
const word = document.getElementById("word");
const pronunciation = document.getElementById("pronunciation");
const meaning = document.getElementById("meaning");
const example = document.getElementById("example");
const cardCounter = document.getElementById("cardCounter");
const knownCounter = document.getElementById("knownCounter");
const progressFill = document.getElementById("progressFill");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const knowBtn = document.getElementById("knowBtn");
const resetBtn = document.getElementById("resetBtn");
const wordList = document.getElementById("wordList");

let currentIndex = 0;
let knownCards = new Set(JSON.parse(localStorage.getItem("knownEnglishCards") || "[]"));

function saveKnownCards() {
    localStorage.setItem("knownEnglishCards", JSON.stringify([...knownCards]));
}

function renderCard() {
    const card = cards[currentIndex];

    word.textContent = card.word;
    pronunciation.textContent = card.pronunciation;
    meaning.textContent = card.meaning;
    example.textContent = card.example;
    cardCounter.textContent = `${currentIndex + 1} / ${cards.length}`;
    knownCounter.textContent = `알고 있는 단어 ${knownCards.size}개`;
    progressFill.style.width = `${((currentIndex + 1) / cards.length) * 100}%`;

    flashcard.classList.remove("flipped");
    knowBtn.classList.toggle("known", knownCards.has(currentIndex));
    knowBtn.textContent = knownCards.has(currentIndex) ? "알고 있어요" : "알아요";

    renderWordList();
}

function renderWordList() {
    wordList.innerHTML = "";

    cards.forEach((card, index) => {
        const item = document.createElement("li");
        item.classList.toggle("active", index === currentIndex);
        item.classList.toggle("known", knownCards.has(index));

        const title = document.createElement("span");
        title.className = "word-title";
        title.textContent = card.word;

        const meaningText = document.createElement("span");
        meaningText.textContent = card.meaning;

        const dot = document.createElement("span");
        dot.className = "status-dot";
        dot.setAttribute("aria-label", knownCards.has(index) ? "학습 완료" : "미학습");

        item.append(title, meaningText, dot);
        item.addEventListener("click", () => {
            currentIndex = index;
            renderCard();
        });

        wordList.appendChild(item);
    });
}

function moveCard(direction) {
    currentIndex = (currentIndex + direction + cards.length) % cards.length;
    renderCard();
}

function toggleKnown() {
    if (knownCards.has(currentIndex)) {
        knownCards.delete(currentIndex);
    } else {
        knownCards.add(currentIndex);
    }

    saveKnownCards();
    renderCard();
}

flashcard.addEventListener("click", () => {
    flashcard.classList.toggle("flipped");
});

prevBtn.addEventListener("click", () => moveCard(-1));
nextBtn.addEventListener("click", () => moveCard(1));
knowBtn.addEventListener("click", toggleKnown);

resetBtn.addEventListener("click", () => {
    knownCards = new Set();
    saveKnownCards();
    renderCard();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
        moveCard(-1);
    }

    if (event.key === "ArrowRight") {
        moveCard(1);
    }

    const shouldFlipCard = event.target === document.body || event.target === flashcard;

    if ((event.key === " " || event.key === "Enter") && shouldFlipCard) {
        event.preventDefault();
        flashcard.classList.toggle("flipped");
    }
});

renderCard();
