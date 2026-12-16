import { findScreen, screens } from "./screens";
import "./style.css";

function element<T extends HTMLElement>(selector: string): T {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`Missing gallery element: ${selector}`);
  return found;
}

const navigation = element<HTMLElement>("#screens");
const title = element<HTMLHeadingElement>("#screen-title");
const description = element<HTMLParagraphElement>("#description");
let preview = element<HTMLIFrameElement>("#preview");
const restart = element<HTMLButtonElement>("#restart");
const standalone = element<HTMLAnchorElement>("#standalone");

const links = screens.map((screen) => {
  const link = document.createElement("a");
  link.href = `#${screen.id}`;
  link.textContent = screen.title;
  link.addEventListener("click", (event) => {
    if (location.hash === link.hash) {
      event.preventDefault();
      showScreen();
    }
  });
  navigation.appendChild(link);
  return { id: screen.id, link };
});

function showScreen(): void {
  const id = location.hash.slice(1) || screens[0].id;
  const screen = findScreen(id);
  for (const { id: screenId, link } of links) {
    if (screenId === screen?.id) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }

  restart.disabled = !screen;
  standalone.hidden = !screen;
  if (!screen) {
    title.textContent = "Unknown screen";
    description.textContent = `No preview exists for "${id}". Select a screen from the sidebar.`;
    description.setAttribute("role", "alert");
    preview.src = "about:blank";
    return;
  }

  description.removeAttribute("role");
  title.textContent = screen.title;
  description.textContent = screen.description;
  standalone.href = `/gallery-preview.html?screen=${encodeURIComponent(screen.id)}`;
  const nextPreview = document.createElement("iframe");
  nextPreview.id = preview.id;
  nextPreview.title = `${screen.title} game preview`;
  nextPreview.allow = preview.allow;
  nextPreview.src = standalone.href;
  preview.replaceWith(nextPreview);
  preview = nextPreview;
}

restart.addEventListener("click", showScreen);
window.addEventListener("hashchange", showScreen);
showScreen();
