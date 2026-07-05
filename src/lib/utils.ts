import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getYouTubeVideoId(url: string | undefined | null): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

export function getYouTubeEmbedUrl(url: string | undefined | null): string | null {
  const videoId = getYouTubeVideoId(url);
  return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : null;
}

export function autoEmbedMedia(content: string) {
  if (!content) return content;

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(content, 'text/html');

    const walk = document.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    let node;
    while ((node = walk.nextNode())) {
      textNodes.push(node);
    }

    for (const textNode of textNodes) {
      const parentName = textNode.parentElement?.nodeName.toLowerCase();
      if (['script', 'style', 'a', 'iframe', 'img'].includes(parentName || '')) continue;
      
      const content = textNode.textContent || '';
      const youtubeRegex = /(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)[a-zA-Z0-9_-]+)/gi;
      const imgRegex = /(https?:\/\/[^\s<"]+\.(?:jpg|jpeg|png|gif|webp)(?:\?[^\s<"]*)?)/gi;
      
      let newHtml = content;
      
      const youtubeMatches = Array.from(content.matchAll(youtubeRegex));
      if (youtubeMatches.length > 0) {
        newHtml = newHtml.replace(youtubeRegex, (url) => {
          const videoId = getYouTubeVideoId(url);
          if (videoId) {
            const uniqueUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&origin=${window.location.origin}&rel=0`;
            return `
              <div class="aspect-video my-6 w-full rounded-xl overflow-hidden shadow-sm relative cursor-pointer bg-slate-900 group" onclick="this.innerHTML = '<iframe src=\\'${uniqueUrl}\\' class=\\'absolute inset-0 w-full h-full object-cover\\' frameborder=\\'0\\' allow=\\'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture\\' allowfullscreen></iframe>'; this.style.cursor='default'; this.onclick=null;">
                <img src="https://img.youtube.com/vi/${videoId}/maxresdefault.jpg" class="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" alt="YouTube Thumbnail" />
                <div class="absolute inset-0 flex items-center justify-center">
                  <div class="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <svg class="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                  </div>
                </div>
              </div>
            `;
          }
          return url;
        });
      } else {
        // Only run imgRegex if there are no YouTube links in this text node to prevent overlapping replacements
        newHtml = newHtml.replace(imgRegex, (url) => {
          return `<img src="${url}" class="w-full max-h-[500px] object-cover rounded-xl my-6 shadow-sm" alt="Embedded Media" />`;
        });
      }
      
      if (newHtml !== content) {
        const span = doc.createElement('span');
        span.innerHTML = newHtml;
        textNode.parentNode?.replaceChild(span, textNode);
      }
    }

    const links = doc.querySelectorAll('a');
    links.forEach(link => {
      const href = link.href;
      
      const videoId = getYouTubeVideoId(href);
      if (videoId) {
        const uniqueUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&origin=${window.location.origin}&rel=0`;
        const wrapper = doc.createElement('div');
        wrapper.className = 'aspect-video my-6 w-full rounded-xl overflow-hidden shadow-sm relative cursor-pointer bg-slate-900 group';
        wrapper.onclick = function() {
          this.innerHTML = `<iframe src="${uniqueUrl}" class="absolute inset-0 w-full h-full object-cover" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
          this.style.cursor = 'default';
          this.onclick = null;
        };
        wrapper.innerHTML = `
          <img src="https://img.youtube.com/vi/${videoId}/maxresdefault.jpg" class="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" alt="YouTube Thumbnail" />
          <div class="absolute inset-0 flex items-center justify-center">
            <div class="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <svg class="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            </div>
          </div>
        `;
        link.parentNode?.replaceChild(wrapper, link);
        return;
      }

      if (href.match(/\.(jpeg|jpg|gif|png|webp)$/i)) {
        const img = doc.createElement('img');
        img.src = href;
        img.alt = 'Embedded Image';
        img.className = 'w-full rounded-xl object-cover my-6 shadow-sm';
        link.parentNode?.replaceChild(img, link);
      }
    });
    
    return doc.body.innerHTML;
  } catch (err) {
    console.error('Error in autoEmbedMedia:', err);
    return html;
  }
}

