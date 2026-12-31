const P = {
 ajustes:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
 calc:'M6 3h12v18H6zM9 7h6M9 12h.1M15 12h.1M9 16h.1M15 16h.1',
 notas:'M5 3h10l4 4v14H5zM9 11h6M9 15h6',
 reloj:'M12 3a9 9 0 1 0 .1 0M12 7v5l4 2',
 term:'M4 6l6 6-6 6M12 18h8',
 nav:'M12 3a9 9 0 1 0 .1 0M3 12h18M12 3c-8 6-8 12 0 18c8-6 8-12 0-18',
 apk:'M12 3v11M8 10l4 4 4-4M4 16v5h16v-5',
 recent:'M8 8h12v12H8zM4 16V4h12', cc:'M6 9l6 6 6-6',
 net:'M3 9q9-8 18 0M6 13q6-5 12 0M10 17q2-2 4 0', bat:'M3 8h15v8H3zM21 11v2',
 start:'M8 5l11 7-11 7z', info:'M12 11v7M12 6v.1', theme:'M12 4a8 8 0 1 0 0 16zM12 4a8 8 0 0 1 0 16',
 reboot:'M19 12a7 7 0 1 1-3-6M16 2v5h-5', poweroff:'M12 3v9M7 6a8 8 0 1 0 10 0'
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${P[n]}"/></svg>`;
