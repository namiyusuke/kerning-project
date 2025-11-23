import { NextRequest, NextResponse } from "next/server";

// すべてのHTTPメソッドに対応
export async function GET(request: NextRequest) {
  return handleProxy(request, "GET");
}

export async function POST(request: NextRequest) {
  return handleProxy(request, "POST");
}

export async function PUT(request: NextRequest) {
  return handleProxy(request, "PUT");
}

export async function DELETE(request: NextRequest) {
  return handleProxy(request, "DELETE");
}

export async function PATCH(request: NextRequest) {
  return handleProxy(request, "PATCH");
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
      "Access-Control-Allow-Headers": "*",
      "Access-Control-Max-Age": "86400",
    },
  });
}

async function handleProxy(request: NextRequest, method: string) {
  const url = request.nextUrl.searchParams.get("url");

  if (!url) {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }

  try {
    // リクエストボディを取得（POST/PUT/PATCHの場合）
    let body = null;
    if (["POST", "PUT", "PATCH"].includes(method)) {
      try {
        body = await request.text();
      } catch (e) {
        // ボディがない場合は無視
      }
    }

    // オリジナルのヘッダーをコピー（一部除外）
    const headers: HeadersInit = {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "*/*",
      "Accept-Language": "ja,en-US;q=0.9,en;q=0.8",
      Referer: url,
    };

    // Content-Typeがあればコピー
    const contentType = request.headers.get("content-type");
    if (contentType) {
      headers["Content-Type"] = contentType;
    }

    const response = await fetch(url, {
      method,
      headers,
      body: body || undefined,
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch: ${response.statusText}` },
        {
          status: response.status,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
            "Access-Control-Allow-Headers": "*",
          },
        }
      );
    }

    const responseContentType = response.headers.get("content-type") || "";

    // HTMLの場合のみ書き換え処理
    if (method === "GET" && responseContentType.includes("text/html")) {
      let html = await response.text();
      const baseUrl = new URL(url);
      // リクエストのオリジンを動的に取得
      const requestOrigin = request.headers.get("origin") || request.headers.get("referer")?.replace(/\/$/, "") || "";
      const proxyBase = requestOrigin || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

      // fetch と XMLHttpRequest をプロキシ経由に書き換えるスクリプト
      const proxyScript = `
        <script>
          (function() {
            const PROXY_URL = '${proxyBase}/api/proxy?url=';
            const originalFetch = window.fetch;

            window.fetch = function(resource, options = {}) {
              let url = resource;
              if (typeof resource === 'string') {
                if (resource.startsWith('http://') || resource.startsWith('https://')) {
                  url = PROXY_URL + encodeURIComponent(resource);
                } else if (resource.startsWith('/')) {
                  url = PROXY_URL + encodeURIComponent('${baseUrl.origin}' + resource);
                }
              }
              return originalFetch(url, options);
            };

            const OriginalXHR = window.XMLHttpRequest;
            window.XMLHttpRequest = function() {
              const xhr = new OriginalXHR();
              const originalOpen = xhr.open;

              xhr.open = function(method, url, ...rest) {
                if (typeof url === 'string') {
                  if (url.startsWith('http://') || url.startsWith('https://')) {
                    url = PROXY_URL + encodeURIComponent(url);
                  } else if (url.startsWith('/')) {
                    url = PROXY_URL + encodeURIComponent('${baseUrl.origin}' + url);
                  }
                }
                return originalOpen.call(this, method, url, ...rest);
              };

              return xhr;
            };
          })();
        </script>
      `;

      // Base URLを設定
      html = html.replace("<head>", `<head><base href="${baseUrl.origin}/">${proxyScript}`);

      // 相対パスを絶対パスに変換
      html = html
        .replace(/src="\/([^"]+)"/g, `src="${baseUrl.origin}/$1"`)
        .replace(/href="\/([^"]+)"/g, `href="${baseUrl.origin}/$1"`)
        .replace(/url\(\/([^)]+)\)/g, `url(${baseUrl.origin}/$1)`)
        .replace(/src='\/([^']+)'/g, `src='${baseUrl.origin}/$1'`)
        .replace(/href='\/([^']+)'/g, `href='${baseUrl.origin}/$1'`);

      // セキュリティヘッダーを削除
      html = html
        .replace(/<meta[^>]*http-equiv=["']Content-Security-Policy["'][^>]*>/gi, "")
        .replace(/<meta[^>]*http-equiv=["']X-Frame-Options["'][^>]*>/gi, "");

      // Kerning ツール用のスタイルを注入
      html = html.replace(
        "</head>",
        `
      <style>
        .kerning-char, .kerning-group {
          outline: 2px solid rgba(102, 126, 234, 0.4) !important;
          outline-offset: 2px;
          background-color: rgba(102, 126, 234, 0.08) !important;
          transition: all 0.15s ease;
          position: relative !important;
        }
        .kerning-char-focused {
          outline: 2px solid #667eea !important;
          background-color: rgba(102, 126, 234, 0.2) !important;
        }
        .kerning-char[data-kerning]:not([data-kerning="0"])::before {
          content: attr(data-kerning) "em";
          position: absolute;
          top: -26px;
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #fff;
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 10px;
          font-family: "SF Mono", Monaco, "Courier New", monospace;
          font-weight: 600;
          white-space: nowrap;
          pointer-events: none;
          z-index: 999999;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
          letter-spacing: 0 !important;
        }
      </style>
      </head>
      `
      );

      // Kerning ツール用のスクリプトを注入
      html = html.replace(
        "</body>",
        `
      <script>
        (function() {
          let isToolActive = false;
          let selectedElement = null;

          window.addEventListener('message', function(event) {
            const { type, elementPath, letterSpacing, lineHeight, isActive, mode, adjustment } = event.data;

            if (type === 'KERNING_APPLY') {
              const element = document.querySelector(elementPath);
              if (element) {
                element.style.letterSpacing = letterSpacing + 'em';
                if (lineHeight) element.style.lineHeight = lineHeight;
                element.setAttribute('data-kerning', letterSpacing.toFixed(3));
                element.classList.add('kerning-char');
              }
            } else if (type === 'KERNING_TOOL_STATE') {
              isToolActive = isActive;
            } else if (type === 'KERNING_ADJUST_REQUEST' && selectedElement) {
              const currentValue = parseFloat(selectedElement.getAttribute('data-kerning') || '0');
              const newValue = currentValue + adjustment;
              selectedElement.style.letterSpacing = newValue + 'em';
              selectedElement.setAttribute('data-kerning', newValue.toFixed(3));

              window.parent.postMessage({
                type: 'KERNING_ADJUST',
                elementPath: getElementPath(selectedElement),
                text: window.getSelection().toString(),
                currentSpacing: newValue,
                adjustment: adjustment
              }, '*');
            } else if (type === 'KERNING_CLEAR_SELECTION') {
              document.querySelectorAll('.kerning-char-focused').forEach(el => {
                el.classList.remove('kerning-char-focused');
              });
              selectedElement = null;
            }
          });

          document.addEventListener('mouseup', function() {
            if (!isToolActive) return;
            const selection = window.getSelection();
            if (!selection || !selection.toString()) return;

            const range = selection.getRangeAt(0);
            const container = range.commonAncestorContainer;
            selectedElement = container.nodeType === 3 ? container.parentElement : container;

            if (selectedElement) {
              document.querySelectorAll('.kerning-char-focused').forEach(el => {
                el.classList.remove('kerning-char-focused');
              });
              selectedElement.classList.add('kerning-char-focused');

              // 既存のdata-kerningがなければ、現在のスタイルから取得（pxをemに変換せず0として扱う）
              let currentSpacing = 0;
              if (selectedElement.hasAttribute('data-kerning')) {
                currentSpacing = parseFloat(selectedElement.getAttribute('data-kerning'));
              }

              window.parent.postMessage({
                type: 'KERNING_SELECTION',
                elementPath: getElementPath(selectedElement),
                text: selection.toString(),
                currentSpacing: currentSpacing
              }, '*');
            }
          });

          // キーボードショートカット（iframe内で処理）
          document.addEventListener('keydown', function(e) {
            console.log('iframe keydown:', e.key, 'altKey:', e.altKey, 'isToolActive:', isToolActive, 'selectedElement:', selectedElement);
            if (!isToolActive || !selectedElement) return;

            const isAltLeft = e.altKey && e.key === 'ArrowLeft';
            const isAltRight = e.altKey && e.key === 'ArrowRight';

            if (isAltLeft || isAltRight) {
              e.preventDefault();
              e.stopPropagation();

              const multiplier = e.shiftKey ? 5 : 1;
              const step = 0.05;
              const adjustment = isAltLeft ? -step * multiplier : step * multiplier;

              const currentValue = parseFloat(selectedElement.getAttribute('data-kerning') || '0');
              const newValue = currentValue + adjustment;
              selectedElement.style.letterSpacing = newValue + 'em';
              selectedElement.setAttribute('data-kerning', newValue.toFixed(3));

              window.parent.postMessage({
                type: 'KERNING_ADJUST',
                elementPath: getElementPath(selectedElement),
                text: window.getSelection().toString() || selectedElement.textContent,
                currentSpacing: newValue
              }, '*');
            }

            if (e.key === 'Escape') {
              e.preventDefault();
              document.querySelectorAll('.kerning-char-focused').forEach(el => {
                el.classList.remove('kerning-char-focused');
              });
              selectedElement = null;
              window.parent.postMessage({ type: 'KERNING_CLEAR_SELECTION' }, '*');
            }
          });

          function getElementPath(element) {
            const path = [];
            let current = element;
            while (current && current !== document.body) {
              let selector = current.tagName.toLowerCase();
              if (current.id) {
                selector += '#' + current.id;
                path.unshift(selector);
                break;
              }
              if (current.className) {
                const classes = current.className.split(' ').filter(c => c && !c.startsWith('kerning-')).slice(0, 1);
                if (classes.length) selector += '.' + classes[0];
              }
              if (current.parentElement) {
                const siblings = Array.from(current.parentElement.children);
                selector += ':nth-child(' + (siblings.indexOf(current) + 1) + ')';
              }
              path.unshift(selector);
              current = current.parentElement;
            }
            return path.join(' > ');
          }

          window.parent.postMessage({ type: 'KERNING_READY' }, '*');
        })();
      </script>
      </body>
      `
      );

      return new NextResponse(html, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
          "Access-Control-Allow-Headers": "*",
          "Cache-Control": "no-cache",
        },
      });
    }

    // HTML以外のリソース（JS, CSS, 画像, API レスポンスなど）
    const buffer = await response.arrayBuffer();
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": responseContentType || "application/octet-stream",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
        "Access-Control-Allow-Headers": "*",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { error: "Failed to fetch", details: error instanceof Error ? error.message : String(error) },
      {
        status: 500,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
          "Access-Control-Allow-Headers": "*",
        },
      }
    );
  }
}
