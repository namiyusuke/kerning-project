import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ランダムな色を生成
export function generateUserColor(): string {
  const colors = [
    "#667eea", // 紫
    "#ea6778", // 赤
    "#48bb78", // 緑
    "#f6ad55", // オレンジ
    "#9f7aea", // 藤色
    "#4299e1", // 青
    "#ed8936", // 橙
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

// 要素のセレクターを生成
export function getElementPath(element: HTMLElement): string {
  const path: string[] = [];
  let current: HTMLElement | null = element;

  while (current && current !== document.body) {
    let selector = current.tagName.toLowerCase();

    // IDがあれば最優先
    if (current.id) {
      selector += `#${current.id}`;
      path.unshift(selector);
      break;
    }

    // クラスがあれば追加
    if (current.className && typeof current.className === "string") {
      const classes = current.className
        .split(" ")
        .filter((c) => c && !c.startsWith("kerning-"))
        .slice(0, 1);
      if (classes.length > 0) {
        selector += `.${classes[0]}`;
      }
    }

    // nth-child を追加
    if (current.parentElement) {
      const siblings = Array.from(current.parentElement.children);
      const index = siblings.indexOf(current) + 1;
      selector += `:nth-child(${index})`;
    }

    path.unshift(selector);
    current = current.parentElement;
  }

  return path.join(" > ");
}

// 読みやすいセレクター表示
export function getReadablePath(element: HTMLElement): string {
  const parts: string[] = [];
  let current: HTMLElement | null = element;
  let depth = 0;
  const maxDepth = 4;

  while (current && current !== document.body && depth < maxDepth) {
    let part = null;

    if (current.id) {
      part = `id="${current.id}"`;
      parts.push(part);
      break;
    }

    if (current.className && typeof current.className === "string") {
      const classes = current.className
        .split(" ")
        .filter((c) => c && !c.startsWith("kerning-"))
        .filter((c) => c.length > 1);

      if (classes.length > 0) {
        const tag = current.tagName.toLowerCase();
        part = `${tag}.${classes[0]}`;
        parts.push(part);
      }
    }

    if (!part) {
      const tag = current.tagName.toLowerCase();
      if (["header", "footer", "main", "nav", "article", "section"].includes(tag)) {
        parts.push(`<${tag}>`);
      }
    }

    current = current.parentElement;
    depth++;
  }

  if (parts.length === 0) return "ページ内";
  return parts.reverse().join(" > ");
}
