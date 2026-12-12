// Small helpers that more than one tool needs, written once.
//
// Before this file each of these lived as a private copy in every script that wanted it:
// escapeHtml in six files, formatTime and shuffleArray in two each, the furigana stripper in two.
// The copies had already drifted -- Word Match's shuffleArray shuffled the array it was handed
// and Grammar Connect's shuffled a copy, under the same name -- which is the kind of difference
// nobody notices until a caller is moved from one page to the other.
//
// Classic script, loaded before auth-shared.js on the pages that use it. These are function
// declarations, so each is a global that the page scripts loaded after it can call by bare name.
// A page script must not declare a function of the same name again: a second declaration
// silently replaces this one for the whole page.

// Text into something safe to put inside element content. NOT sufficient inside an attribute
// value: it leaves quotes alone. Every current caller writes element content, or an attribute
// built from this repo's own data files.
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

// 125 -> "02:05"
function formatTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

// Fisher-Yates, IN PLACE, and returns the same array so a call can be chained. Word Match
// relies on the in-place half (it shuffles a deck and ignores the return value); pass a copy
// when the original order still matters.
function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Furigana markup down to the written form: <ruby>目<rp>(</rp><rt>め</rt><rp>)</rp></ruby> -> 目.
// <rp> goes first: its content is the fallback parenthesis, which must leave WITH the reading
// rather than stay behind as a stray "()" once <rt> is removed. Any other tag is dropped too.
function stripFurigana(str) {
    return String(str == null ? '' : str)
        .replace(/<rp>[\s\S]*?<\/rp>/gi, '')
        .replace(/<rt>[\s\S]*?<\/rt>/gi, '')
        .replace(/<\/?ruby>/gi, '')
        .replace(/<[^>]*>/g, '')
        .trim();
}

// EVERY ENTRANCE HAS ITS EXIT, for content a script REPLACES rather than hides (2026-12-12). A
// panel rebuilt with innerHTML used to fade its new contents in while the old ones vanished in a
// single frame. This keeps a copy of `host` as it stood -- inert, hidden from assistive tech, its
// ids stripped so nothing can find it -- laid exactly over the real one, runs `render`, and fades
// the copy out on top while the new contents make their own entrance underneath. The copy is
// appended at the END of the parent so no sibling's :nth-child changes, and nothing in it plays
// its entrance again (.khanjp-ghost in style.css). Skipped under reduced motion, and wherever the
// host is not on screen to be copied.
function ghostSwap(host, render, ms) {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !host || !host.offsetParent || !host.childNodes.length) { render(); return; }
    const g = host.cloneNode(true);
    g.removeAttribute('id');
    g.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    g.classList.add('khanjp-ghost');
    g.setAttribute('aria-hidden', 'true');
    g.inert = true;
    g.style.top = host.offsetTop + 'px';
    g.style.left = host.offsetLeft + 'px';
    g.style.width = host.offsetWidth + 'px';
    g.style.height = host.offsetHeight + 'px';
    const parent = host.parentElement;
    render();
    parent.appendChild(g);
    g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms || 160, easing: 'ease-in', fill: 'forwards' })
        .onfinish = () => g.remove();
}
