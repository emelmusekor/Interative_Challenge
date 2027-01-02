/* 단계마다 늘 같은 문제가 나오게 하는 수 뽑기. 한 반이 같은 문제를 함께 풀 수 있다. */
(function (g) {
    g.icRng = function (key) {
        let h = 1779033703 ^ key.length;
        for (let i = 0; i < key.length; i++) {
            h = Math.imul(h ^ key.charCodeAt(i), 3432918353);
            h = h << 13 | h >>> 19;
        }
        h = Math.imul(h ^ h >>> 16, 2246822507);
        h = Math.imul(h ^ h >>> 13, 3266489909);
        let a = (h ^ h >>> 16) >>> 0;
        const r = () => {
            a = a + 0x6D2B79F5 | 0;
            let t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
        const mix = list => {
            const m = list.slice();
            for (let i = m.length - 1; i > 0; i--) {
                const j = Math.floor(r() * (i + 1));
                [m[i], m[j]] = [m[j], m[i]];
            }
            return m;
        };
        return {
            r,
            mix,
            int: (lo, hi) => lo + Math.floor(r() * (hi - lo + 1)),
            pick: list => list[Math.floor(r() * list.length)],
            take: (list, n) => mix(list).slice(0, n),
            yes: p => r() < p
        };
    };
})(typeof window === 'undefined' ? globalThis : window);
