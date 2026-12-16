import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

export type SplitScrollTargetsKey = "chars" | "words" | "lines";

export type SplitScrollOptions = {
  /** Atributo `data-*` usado pelo componente pra marcar sua raiz (ex.: "splitCharsRoot"). Isola cada componente das instâncias dos outros. */
  rootAttr: string;
  /** Valor de `type` do GSAP SplitText, ex.: "chars", "words, chars", "lines". */
  splitType: string;
  /** Qual coleção de fragmentos (`self.chars`/`self.words`/`self.lines`) animar. */
  targetsKey: SplitScrollTargetsKey;
  yPercent: number;
  rotation?: number;
  duration: number;
  stagger: number;
  triggerEnd: string;
};

/**
 * Monta um elemento: quebra o texto via GSAP SplitText (com `aria: "hidden"`,
 * que já cuida de aria-hidden nos fragmentos) e anima a entrada via
 * ScrollTrigger. Compartilhado por SplitChars/SplitWords/SplitWordsChars/
 * SplitLines/SplitLinesReverse — só muda o `SplitScrollOptions` de cada um.
 */
function mountSplitScroll(el: HTMLElement, options: SplitScrollOptions) {
  if (el.dataset.splitScrollInitialized === "true") return;
  el.dataset.splitScrollInitialized = "true";

  SplitText.create(el, {
    type: options.splitType,
    charsClass: "split-char",
    wordsClass: "split-word",
    linesClass: "split-line",
    mask: options.targetsKey === "lines" ? "lines" : "chars",
    smartWrap: true,
    aria: "hidden",
    onSplit: (self) => {
      const targets = self[options.targetsKey] ?? [];
      if (!targets.length) return;

      return gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: options.triggerEnd,
          toggleActions: "none play none reset",
          invalidateOnRefresh: true,
        },
      }).from(targets, {
        yPercent: options.yPercent,
        rotation: options.rotation ?? 0,
        autoAlpha: 0,
        duration: options.duration,
        stagger: { amount: options.stagger },
      });
    },
  });

  window.setTimeout(() => ScrollTrigger.refresh(), 300);
}

export function initSplitScroll(options: SplitScrollOptions) {
  const selector = `[data-${toKebabCase(options.rootAttr)}]`;

  const mountAll = () => {
    document
      .querySelectorAll<HTMLElement>(selector)
      .forEach((el) => mountSplitScroll(el, options));
  };

  const start = () => {
    requestAnimationFrame(() => {
      if ("fonts" in document) {
        void document.fonts.ready.then(mountAll);
        return;
      }
      mountAll();
    });
  };

  start();
  document.addEventListener("astro:page-load", () => {
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      delete el.dataset.splitScrollInitialized;
    });
    start();
  });
}

function toKebabCase(value: string): string {
  return value.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}
