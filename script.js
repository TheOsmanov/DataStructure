// AI-assisted JavaScript for the interactive lesson.
// A simulation of the function calls; Python code is provided separately.

"use strict";
const $ = (id) => document.getElementById(id);
const nInput = $("n-input");
let steps = [];
let current = 0;
let timer = null;

// Each snapshot records the logical stack AFTER one push or pop.
function generateSteps(n) {
  const frames = [];
  const trace = [];
  let last = null;
  function snapshot(action, title, explanation, calculation, finalResult = null) {
    trace.push({
      frames: [...frames],
      action, title, explanation, calculation, last, finalResult
    });
  }
  snapshot("READY", "Ready to call", "Press Next to push the first frame.", "factorial(" + n + ")");
  function factorial(k) {
    frames.push(k);
    snapshot("PUSH", "Call factorial(" + k + ")",
      k <= 1 ? "The base case is reached. This call can return 1." :
        "This call needs factorial(" + (k - 1) + ") before it can return.",
      k <= 1 ? "factorial(" + k + ") = 1" : k + " × factorial(" + (k - 1) + ")");
    const smaller = k <= 1 ? 1 : factorial(k - 1);
    const value = k <= 1 ? 1 : k * smaller;
    frames.pop();
    last = value;
    snapshot("POP", "Return " + value + " from factorial(" + k + ")",
      frames.length ? "The completed frame leaves the stack. Its caller resumes." :
        "All factorial frames have returned. The stack is empty.",
      k <= 1 ? "factorial(" + k + ") = 1" : k + " × " + smaller + " = " + value,
      frames.length === 0 ? value : null);
    return value;
  }
  factorial(n);
  return trace;
}
function render() {
  const step = steps[current];
  const total = steps.length - 1;
  $("step-label").textContent = "Step " + current + " of " + total;
  $("depth").textContent = step.frames.length + (step.frames.length === 1 ? " frame" : " frames");
  $("action-badge").textContent = step.action;
  $("action-badge").className = "trace-badge " + step.action.toLowerCase();
  $("event-title").textContent = step.title;
  $("event-message").textContent = step.explanation;
  $("calculation").textContent = step.calculation;
  $("last-value").textContent = step.last === null ? "—" : step.last;
  $("final-value").textContent = step.finalResult === null ? "—" : step.finalResult;
  $("progress-bar").style.width = (100 * current / total) + "%";
  $("progress-bar").setAttribute("aria-valuenow", String(Math.round(100 * current / total)));
  const container = $("frames");
  container.replaceChildren();
  if (step.frames.length === 0) {
    const message = document.createElement("p");
    message.className = "empty";
    message.textContent = current === 0 ? "The stack is empty. Press Next to start." : "The stack is empty. All calls have returned.";
    container.append(message);
  } else {
    [...step.frames].reverse().forEach((k, index) => {
      const frame = document.createElement("div");
      frame.className = "live-frame" + (index === 0 ? " active" : "");
      const title = document.createElement("strong");
      title.textContent = "factorial(" + k + ")";
      const state = document.createElement("small");
      state.textContent = index === 0 ? (k <= 1 ? "BASE CASE" : "ACTIVE") : "WAITING";
      frame.append(title, state);
      container.append(frame);
    });
  }
  $("prev").disabled = current === 0;
  $("next").disabled = current === total;
  $("play").textContent = timer ? "Pause" : current === total ? "Replay" : "Play";
}
function stop() {
  if (timer !== null) clearInterval(timer);
  timer = null;
}
function loadInput() {
  stop();
  const n = Number(nInput.value);
  steps = generateSteps(n);
  current = 0;
  $("lab-title").textContent = "factorial(" + n + ")";
  render();
}
function move(delta) {
  current = Math.min(steps.length - 1, Math.max(0, current + delta));
  render();
}
$("next").addEventListener("click", () => { stop(); move(1); });
$("prev").addEventListener("click", () => { stop(); move(-1); });
$("reset").addEventListener("click", loadInput);
nInput.addEventListener("change", loadInput);
$("play").addEventListener("click", () => {
  if (timer !== null) {
    stop();
    render();
    return;
  }
  if (current === steps.length - 1) current = 0;
  timer = setInterval(() => {
    move(1);
    if (current === steps.length - 1) {
      stop();
      render();
    }
  }, 900);
  render();
});
loadInput();

// Instant-feedback multiple-choice quiz.
const questions = [
  { question: "What prevents a recursive function from calling itself forever?",
    options: ["A base case that can be reached", "A larger input in every call", "A print statement"],
    correct: 0, explanation: "The base case returns directly and stops the chain of recursive calls." },
  { question: "What is the peak number of factorial frames in factorial(5) using the base case n ≤ 1?",
    options: ["1", "5", "120"], correct: 1,
    explanation: "The active frames are factorial(5), factorial(4), factorial(3), factorial(2), and factorial(1)." },
  { question: "Which frame is removed first after factorial(5) reaches its base case?",
    options: ["factorial(5)", "factorial(3)", "factorial(1)"], correct: 2,
    explanation: "The newest call returns first: last in, first out (LIFO)." },
  { question: "Why is naive recursive Fibonacci slow for large inputs?",
    options: ["It recalculates the same subproblems", "It uses no base case", "It performs only one call"],
    correct: 0, explanation: "For example, F(2) occurs twice in the recursion tree for F(4)." },
  { question: "What is the auxiliary space complexity of iterative factorial under the unit-cost arithmetic model?",
    options: ["O(n²)", "O(n)", "O(1)"], correct: 2,
    explanation: "A loop needs only a fixed number of variables; it does not grow a call stack." }
];
let answers = Array(questions.length).fill(null);
function updateScore() {
  const score = answers.filter((answer, i) => answer === questions[i].correct).length;
  $("quiz-score").textContent = score + " / " + questions.length + " correct";
  $("quiz-answered").textContent = answers.filter((answer) => answer !== null).length + " answered";
}
function renderQuiz() {
  $("quiz-list").replaceChildren();
  questions.forEach((q, i) => {
    const card = document.createElement("div");
    card.className = "quiz-question";
    const title = document.createElement("h3");
    title.id = "q-" + i;
    title.textContent = (i + 1) + ". " + q.question;
    const options = document.createElement("div");
    options.className = "quiz-options";
    options.setAttribute("role", "group");
    options.setAttribute("aria-labelledby", title.id);
    const feedback = document.createElement("p");
    feedback.className = "quiz-feedback";
    feedback.setAttribute("aria-live", "polite");
    const buttons = q.options.map((choice, j) => {
      const button = document.createElement("button");
      button.className = "quiz-option";
      button.textContent = choice;
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        answers[i] = j;
        buttons.forEach((b, index) => {
          b.className = "quiz-option" + (index === j ? " chosen " + (j === q.correct ? "correct" : "wrong") : "");
          b.setAttribute("aria-pressed", String(index === j));
        });
        const isCorrect = j === q.correct;
        feedback.className = "quiz-feedback " + (isCorrect ? "correct" : "wrong");
        feedback.textContent = (isCorrect ? "Correct! " : "Not quite. ") + q.explanation;
        updateScore();
      });
      return button;
    });
    options.append(...buttons);
    card.append(title, options, feedback);
    $("quiz-list").append(card);
  });
  updateScore();
}
$("quiz-reset").addEventListener("click", () => {
  answers = Array(questions.length).fill(null);
  renderQuiz();
});
renderQuiz();

// Highlight the current section while scrolling; anchor links always work.
if ("IntersectionObserver" in window) {
  const nav = [...document.querySelectorAll("[data-nav]")];
  const setActive = (id) => nav.forEach((link) => {
    const active = link.dataset.nav === id;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting);
    if (visible.length) setActive(visible[0].target.id);
  }, { rootMargin: "-80px 0px -55% 0px" });
  document.querySelectorAll(".lesson-section").forEach((section) => observer.observe(section));
  setActive("problem");
}
