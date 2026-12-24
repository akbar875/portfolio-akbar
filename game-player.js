const gameDialog = document.querySelector(".game-dialog");
const gameBody = gameDialog.querySelector(".player-body");
const gameControls = gameDialog.querySelector(".player-controls");
const gameHelp = gameDialog.querySelector(".player-help");
const gameTitle = gameDialog.querySelector("#player-title");
const gameOriginal = gameDialog.querySelector(".player-original");
const directions = {
  ArrowLeft: "ArrowLeft", ArrowUp: "ArrowUp", ArrowDown: "ArrowDown", ArrowRight: "ArrowRight",
  KeyA: "ArrowLeft", KeyW: "ArrowUp", KeyS: "ArrowDown", KeyD: "ArrowRight"
};
let pacmanDocument = null;

function movePacman(direction) {
  pacmanDocument?.dispatchEvent(new KeyboardEvent("keyup", {
    key: direction, code: direction, bubbles: true
  }));
}

function connectPacman(frame) {
  const embeddedDocument = frame.contentDocument;
  if (!embeddedDocument?.querySelector("#papan")) return false;

  pacmanDocument = embeddedDocument;
  const styles = embeddedDocument.createElement("style");
  styles.textContent = `
    body { margin: 5px; }
    .container { max-inline-size: 100%; }
    #papan { display: block; max-inline-size: 100%; max-block-size: calc(100dvh - 66px); }
    .bar-player { align-items: center; font-size: clamp(13px, 4vw, 20px); }
  `;
  embeddedDocument.head.append(styles);
  embeddedDocument.addEventListener("keydown", (event) => {
    if (event.key === "Escape") gameDialog.close();
    if (directions[event.code]) event.preventDefault();
  });
  gameControls.hidden = false;
  gameHelp.hidden = false;
  return true;
}

if (typeof gameDialog.showModal === "function") {
  document.querySelectorAll("[data-play-game]").forEach((launcher) => {
    launcher.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();

      const frame = document.createElement("iframe");
      frame.title = "Permainan " + launcher.dataset.playGame;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      const embedPath = launcher.dataset.embedPath;
      if (embedPath && location.protocol !== "file:") {
        frame.addEventListener("load", () => {
          if (!connectPacman(frame)) frame.src = launcher.href;
        }, { once: true });
        frame.src = embedPath;
      } else {
        frame.src = launcher.href;
      }
      gameTitle.textContent = launcher.dataset.playGame;
      gameOriginal.href = launcher.href;
      gameBody.replaceChildren(frame);
      gameDialog.showModal();
    });
  });

  gameControls.querySelectorAll("[data-direction]").forEach((button) => {
    button.addEventListener("click", () => movePacman(button.dataset.direction));
  });
  gameDialog.addEventListener("keydown", (event) => {
    if (!pacmanDocument || !directions[event.code] || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
  });
  gameDialog.addEventListener("keyup", (event) => {
    if (!pacmanDocument || !directions[event.code] || event.ctrlKey || event.metaKey || event.altKey) return;
    movePacman(directions[event.code]);
  });
  gameDialog.addEventListener("close", () => {
    gameBody.replaceChildren();
    pacmanDocument = null;
    gameControls.hidden = true;
    gameHelp.hidden = true;
  });
}
