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

const embedStyles = {
  "pac-man": `
    body { box-sizing: border-box; display: grid; place-items: center; min-height: 100dvh; margin: 0; padding: 6px; }
    .container { min-width: 0; max-width: 100%; }
    #papan { display: block; width: auto; height: auto; max-width: 100%; max-height: calc(100dvh - 54px); }
    .bar-player { align-items: center; height: 36px; margin-top: 6px; font-size: clamp(13px, 4vw, 20px); }
  `,
  "tic-tac-toe": `
    body {
      --board-space: 134px;
      --board-size: min(450px, calc(100vw - 16px), max(108px, calc(100dvh - var(--board-space))));
      box-sizing: border-box; margin: 0; padding: 8px; color: #1c2a24;
      background: #fcfbf5; font-family: system-ui, sans-serif;
    }
    body:has(#game-container:not(.tersembunyi) #kontrol-bot:not(.tersembunyi)) { --board-space: 186px; }
    h1 { margin: 0 0 8px; font-size: 1.25rem; line-height: 1.2; }
    hr, body > br { display: none; }
    #menu-container h2, #status-tampilan { margin: 8px 0; font-size: 1rem; line-height: 1.25; }
    #papan {
      display: grid; width: var(--board-size); height: var(--board-size);
      grid-template: repeat(3, minmax(0, 1fr)) / repeat(3, minmax(0, 1fr));
    }
    .tile {
      box-sizing: border-box; width: 100%; height: 100%;
      font-size: calc(var(--board-size) / 3.7); line-height: 1;
      touch-action: manipulation;
    }
    .menang { background: #e1eee4; color: #245e4c; }
    button {
      min-height: 44px; margin: 4px 2px; font: inherit; font-size: .85rem;
      border: 1px solid #8f9b8f; border-radius: 6px;
      background: #e5ece1; color: #1c2a24; touch-action: manipulation;
    }
    @media (max-height: 360px) {
      body:has(#game-container:not(.tersembunyi)) > h1 { display: none; }
      body { --board-space: 102px; }
      body:has(#game-container:not(.tersembunyi) #kontrol-bot:not(.tersembunyi)) { --board-space: 154px; }
    }
    @media (min-width: 480px) and (max-height: 360px) {
      body { --board-size: min(450px, calc(100vw - 176px), calc(100dvh - 16px)); }
      #game-container:not(.tersembunyi) {
        display: grid; max-width: 620px; margin-inline: auto;
        grid-template-columns: minmax(0, 1fr) minmax(114px, 150px);
        grid-template-rows: auto auto 1fr; gap: 0 10px;
      }
      #papan { grid-column: 1; grid-row: 1 / 4; }
      #status-tampilan { grid-column: 2; grid-row: 1; margin-top: 0; }
      #kontrol-bot { grid-column: 2; grid-row: 2; }
      .kontrol { grid-column: 2; grid-row: 3; display: flex; flex-direction: column; align-self: start; }
    }
  `
};

function movePacman(direction) {
  pacmanDocument?.dispatchEvent(new KeyboardEvent("keyup", {
    key: direction, code: direction, bubbles: true
  }));
}

function connectGame(frame, game) {
  const embeddedDocument = frame.contentDocument;
  if (!embeddedDocument?.querySelector("#papan")) return false;

  const styles = embeddedDocument.createElement("style");
  styles.textContent = embedStyles[game];
  embeddedDocument.head.append(styles);
  if (game === "pac-man") {
    pacmanDocument = embeddedDocument;
    gameControls.hidden = false;
    gameHelp.hidden = false;
  }
  embeddedDocument.addEventListener("keydown", (event) => {
    if (event.key === "Escape") gameDialog.close();
    if (game === "pac-man" && directions[event.code]) event.preventDefault();
  });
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
      const { embedPath, game } = launcher.dataset;
      gameDialog.dataset.game = game;
      if (embedPath && location.protocol !== "file:") {
        frame.addEventListener("load", () => {
          if (!connectGame(frame, game)) frame.src = launcher.href;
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
