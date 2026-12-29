import React, { useEffect, useRef, useState } from 'react';
import './page1-base.css';

/* =====================================================================
   Page 1 (Apple built-in apps) — shared kit
   Scoped under .ap1-* so it never clashes with .aspv-* / site styles.
   ===================================================================== */

export const TZ = 'Asia/Riyadh';

export const P1Icon: React.FC<{ n: string; s?: number; className?: string; style?: React.CSSProperties; filled?: boolean; sw?: number }> = ({ n, s = 22, className, style, filled, sw = 1.9 }) => {
    const D: Record<string, string> = {
        search: 'M21 21l-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',
        mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3M8 22h8',
        plus: 'M12 5v14M5 12h14',
        x: 'M6 6l12 12M18 6 6 18',
        'chev-r': 'M9 18l6-6-6-6',
        'chev-l': 'M15 18l-6-6 6-6',
        'chev-d': 'M6 9l6 6 6-6',
        'chev-u': 'M6 15l6-6 6 6',
        play: 'M7 4v16l13-8z',
        pause: 'M7 4h4v16H7zM14 4h4v16h-4z',
        next: 'M5 4l10 8-10 8zM19 5v14',
        prev: 'M19 4 9 12l10 8zM5 5v14',
        shuffle: 'M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5',
        repeat: 'M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3',
        heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21.2l7.8-7.7 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z',
        share: 'M12 3v13M8 7l4-4 4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7',
        bookmark: 'M6 3h12v18l-6-4.2L6 21z',
        clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 7v5l3 2',
        alarm: 'M12 20a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM12 10v3l2 1M5 3 2 6M19 3l3 3',
        stopwatch: 'M12 21a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM12 11v3l2 1M9 2h6M12 3v4',
        timer: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4h3M9 2h6',
        globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z',
        calendar: 'M4 5h16v16H4zM16 3v4M8 3v4M4 10h16',
        camera: 'M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11H3V8a1 1 0 0 1 1-1zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
        map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
        pin: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
        phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
        mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
        notes: 'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5',
        chart: 'M3 17l6-6 4 4 8-9M16 6h5v5',
        news: 'M4 5h13v14H4zM17 8h3v9a2 2 0 0 1-2 2M7 9h7M7 12h7M7 15h4',
        podcasts: 'M12 3a9 9 0 0 0-9 9M12 3a9 9 0 0 1 9 9M12 8a4 4 0 0 0-4 4M12 8a4 4 0 0 1 4 4M12 11a2 2 0 0 1 2 2c0 1-.6 1.4-1 2.2-.4.9-.5 2.6-.5 3.8h-1c0-1.2-.1-2.9-.5-3.8-.4-.8-1-1.2-1-2.2a2 2 0 0 1 2-2z',
        appstore: 'M6 19 12 5l6 14M8.4 14h7.2',
        settings: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.5 1z',
        shortcuts: 'M4 4h9v9H4zM11 11h9v9h-9z',
        tv: 'M4 5h16v12H4zM8 21h8M12 17v4',
        music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z',
        message: 'M21 11.5a8.4 8.4 0 0 1-8.5 8.3H7l-4 2.7V11.5A8.4 8.4 0 0 1 11.5 3h1A8.4 8.4 0 0 1 21 11.5z',
        safari: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3z',
        wifi: 'M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01',
        bluetooth: 'M6.5 6.5l11 11L12 23V1l5.5 5.5-11 11',
        airplane: 'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z',
        lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
        bell: 'M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10.3 21a2 2 0 0 0 3.4 0',
        moon: 'M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z',
        sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
        volume: 'M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.8 5.2a9.5 9.5 0 0 1 0 13.6',
        trash: 'M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6',
        reply: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 6 6v4',
        archive: 'M3 4h18v4H3zM5 8v12h14V8M10 12h4',
        flag: 'M5 21V4h14l-3 5 3 5H5',
        compose: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
        check: 'M20 6 9 17l-5-5',
        circle: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
        star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',
        folder: 'M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
        grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
        list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
        download: 'M12 3v12M7 11l5 5 5-5M4 21h16',
        cloud: 'M18 18H7a4 4 0 0 1-.5-8A6 6 0 0 1 18 8a4.5 4.5 0 0 1 0 10z',
        info: 'M12 22a10 10 0 1 0 0-20 20 20 0 0 0 0 20zM12 16v-5M12 8h.01',
        video: 'M23 7l-7 5 7 5zM14 5H3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z',
        person: 'M20 21a8 8 0 0 0-16 0M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
        keypad: 'M6 4h.01M12 4h.01M18 4h.01M6 10h.01M12 10h.01M18 10h.01M6 16h.01M12 16h.01M18 16h.01M12 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
        voicemail: 'M6.5 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM17.5 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM6.5 16h11',
        home: 'M3 10.6 12 3l9 7.6V21h-6v-6H9v6H3z',
        games: 'M7 8h10a5 5 0 0 1 5 5l-1 4a2 2 0 0 1-3.5.8L16 16H8l-1.5 1.8A2 2 0 0 1 3 17L2 13a5 5 0 0 1 5-5zM7 11v4M5 13h4M15.5 12h.01M18 14h.01',
        arcade: 'M12 3v5M9 8h6M12 8 8 21h8L12 8zM9.5 14h5',
        library: 'M4 4h4v16H4zM10 4h4v16h-4zM16 5l4-1 2 15-4 1z',
        radio: 'M4 12a8 8 0 0 1 16 0M7 12a5 5 0 0 1 10 0M12 12h.01M3 20h18',
        compass: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3z',
        eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
        filter: 'M3 5h18l-7 8v6l-4 2v-8z',
        edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
        send: 'M22 2 11 13M22 2l-7 20-4-9-9-4z',
        paperclip: 'M21.4 11.1 12.3 20.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 1 1-2.8-2.8l8.5-8.5',
        stop: 'M6 6h12v12H6z',
        record: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z',
        markup: 'M3 17l6-6 4 4 8-9M16 6h5v5',
        textformat: 'M4 7V5h16v2M9 19h6M12 5v14',
        crop: 'M6 2v16h16M2 6h16v16',
        wand: 'M15 4V2M15 10V8M11 6H9M21 6h-2M18.4 3.4 17 4.8M18.4 8.6 17 7.2M11.6 3.4 13 4.8M3 21l11-11 3 3L6 24z',
        sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
        face: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM8.5 14s1.2 1.5 3.5 1.5 3.5-1.5 3.5-1.5M9 9h.01M15 9h.01',
        tvplus: 'M4 5h16v12H4zM8 21h8M12 17v4M9 11h6M12 8v6',
        battery: 'M2 7h16v10H2zM20 10v4',
        flash: 'M13 2 4 14h6l-1 8 9-12h-6z',
        pen: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
        drop: 'M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z',
        walk: 'M13 5.2a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2zM9 22l2-6-2-3 1-5 4 2 2 4h4M11 16l-3 6M6 10l2-2',
        menu: 'M4 7h16M4 12h16M4 17h16',
        cart: 'M2 3h3l2.5 12.2a1 1 0 0 0 1 .8h9.3a1 1 0 0 0 1-.8L20.5 7H6M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
        bag: 'M6 8h12l1 13H5zM9 8V6a3 3 0 0 1 6 0v2',
        comment: 'M21 11.5a8.4 8.4 0 0 1-8.5 8.3H7l-4 2.7V11.5A8.4 8.4 0 0 1 11.5 3h1A8.4 8.4 0 0 1 21 11.5z',
        repost: 'M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3',
        like: 'M7 22V11l4-9a3 3 0 0 1 3 3v4h5a2 2 0 0 1 2 2.4l-1.3 7A2 2 0 0 1 17.7 22zM7 11H3v11h4',
        hash: 'M4 9h16M4 15h16M10 3 8 21M16 3l-2 18',
        at: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8',
        live: 'M12 12h.01M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.5 5.5a9 9 0 0 0 0 13M18.5 5.5a9 9 0 0 1 0 13',
        fire: 'M12 22c4 0 7-3 7-7 0-5-4-7-5-12-1 4-3 5-4 8-1-1-1-2-1-3-2 2-4 4-4 7 0 4 3 7 7 7z',
        trophy: 'M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3',
        car: 'M4 17v-4l2-6h12l2 6v4M4 13h16M5 17h14M7 20a1.2 1.2 0 1 0 0-2.4A1.2 1.2 0 0 0 7 20zM17 20a1.2 1.2 0 1 0 0-2.4A1.2 1.2 0 0 0 17 20z',
        food: 'M7 3v7a2 2 0 0 0 4 0V3M9 3v18M17 3c-2 2-2 5-2 7h4V3M17 10v11',
        bank: 'M3 10 12 4l9 6M5 10v9M9 10v9M15 10v9M19 10v9M2 21h20',
        card: 'M2 6h20v12H2zM2 10h20',
        qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z',
        shield: 'M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10z',
        link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
        external: 'M14 3h7v7M10 14 21 3M21 14v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h6',
        briefcase: 'M3 7h18v13H3zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18',
        file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5',
        gift: 'M20 12v9H4v-9M2 7h20v5H2zM12 7v14M12 7S9 7 7.5 5.5 8 2 10 2s2 5 2 5zM12 7s3 0 4.5-1.5S16 2 14 2s-2 5-2 5z',
        wallet: 'M20 7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15V7H5a2 2 0 0 1-2-2zM16 13h2',
        translate: 'M4 5h9M8.5 3v2M6 5c.5 4 3 7 6 8M11 5c-.7 3-3 6-7 8M13 21l4-10 4 10M14.5 17h5',
        wind: 'M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8a2 2 0 1 1-2 2',
        refresh: 'M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6',
        copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
        book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h13',
        truck: 'M1 5h13v11H1zM14 9h4l3 4v3h-7M5.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
        tag: 'M20.6 13.4 12 22 2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8zM7 7h.01',
        'cloud-rain': 'M18 15H7a4 4 0 0 1-.5-8A6 6 0 0 1 18 5a4.5 4.5 0 0 1 0 10zM8 18v3M12 18v3M16 18v3',
        code: 'M8 6l-5 6 5 6M16 6l5 6-5 6M14 4l-4 16',
        branch: 'M6 3v12a3 3 0 0 0 3 3h6M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 15V9a3 3 0 0 0-3-3h-3',
        puzzle: 'M4 10h3V7a2 2 0 1 1 4 0v3h3v3h3a2 2 0 1 1 0 4h-3v3H4z',
        sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 3v4M17 5h4M5 17v4M3 19h4',
        bot: 'M12 3v3M6 8h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM9 13h.01M15 13h.01M9 16h6',
        'user-plus': 'M15 21a7 7 0 0 0-14 0M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M16 11h6',
        megaphone: 'M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1zM14 8a5 5 0 0 1 0 8M17 5a9 9 0 0 1 0 14',
        verified: 'M12 2l2.4 1.9 3-.2 1 2.9 2.6 1.7-.9 2.9.9 2.9-2.6 1.7-1 2.9-3-.2L12 22l-2.4-1.9-3 .2-1-2.9L3 15.7l.9-2.9L3 9.9l2.6-1.7 1-2.9 3 .2zM8.5 12.2l2.3 2.3 4.7-4.7',
        minus: 'M5 12h14',
        plusc: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8v8M8 12h8',
        eyeoff: 'M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.9 5.2A9.6 9.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.5 6.7A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.2-1',
    };
    const filledSet = new Set(['play', 'pause', 'bookmark', 'heart', 'star', 'record', 'stop', 'phone']);
    const isFilled = filled ?? filledSet.has(n);
    if (n === 'photos') return (
        <svg width={s} height={s} viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
            {[0, 60, 120, 180, 240, 300].map(a => <ellipse key={a} cx="12" cy="7.2" rx="3" ry="4.6" fill="currentColor" opacity="0.85" transform={`rotate(${a} 12 12)`} />)}
            <circle cx="12" cy="12" r="2.4" fill="#000" opacity="0.25" />
        </svg>
    );
    if (n === 'reminders') return (
        <svg width={s} height={s} viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
            {[[6, 6, '#ff3b30'], [6, 12, '#0a84ff'], [6, 18, '#ff9f0a']].map(([cx, cy, c]) => <circle key={cy as number} cx={cx as number} cy={cy as number} r="2.3" fill={c as string} />)}
            <path d="M11.5 6h8M11.5 12h8M11.5 18h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
    );
    if (n === 'health') return (
        <svg width={s} height={s} viewBox="0 0 24 24" className={className} style={style} aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21.2l7.8-7.7 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z" fill="currentColor" /></svg>
    );
    if (n === 'more') return (
        <svg width={s} height={s} viewBox="0 0 24 24" className={className} style={style} aria-hidden="true"><circle cx="5" cy="12" r="1.7" fill="currentColor" /><circle cx="12" cy="12" r="1.7" fill="currentColor" /><circle cx="19" cy="12" r="1.7" fill="currentColor" /></svg>
    );
    if (n === 'checklist') return (
        <svg width={s} height={s} viewBox="0 0 24 24" className={className} style={style} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="5" cy="6" r="2" /><circle cx="5" cy="12" r="2" /><circle cx="5" cy="18" r="2" /><path d="M11 6h9M11 12h9M11 18h9" /></svg>
    );
    return (
        <svg width={s} height={s} viewBox="0 0 24 24" className={className} style={style} fill={isFilled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={isFilled ? 0.9 : sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={D[n] ?? ''} />
        </svg>
    );
};

/* ---------- time helpers (Riyadh) ---------- */
export const rFmt = (d: Date, opt: Intl.DateTimeFormatOptions, locale = 'ar-SA-u-ca-gregory-nu-latn') => {
    try { return new Intl.DateTimeFormat(locale, { timeZone: TZ, ...opt }).format(d); } catch { return ''; }
};
export const rTime = (d: Date, tz = TZ) => {
    try { return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d); } catch { return '--:--'; }
};
export const hijri = (d: Date) => rFmt(d, { day: 'numeric', month: 'long', year: 'numeric' }, 'ar-SA-u-ca-islamic-umalqura');
export const riyadhParts = (d: Date) => {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' }).formatToParts(d);
    const g = (t: string) => Number(p.find(x => x.type === t)?.value ?? 0);
    return { y: g('year'), m: g('month'), d: g('day') };
};

/* ---------- avatars / atoms ---------- */
export const P1Avatar: React.FC<{ name?: string; from?: string; to?: string; size?: number; img?: string; ring?: boolean }> = ({ name = 'أ', from = '#8e8e93', to = '#636366', size = 36, img, ring }) => (
    <span className={`ap1-av${ring ? ' ring' : ''}`} style={{ width: size, height: size, background: img ? `url(${img}) center/cover` : `linear-gradient(160deg, ${from}, ${to})`, fontSize: size * 0.36 }}>
        {!img && <b>{name}</b>}
    </span>
);

export const P1Switch: React.FC<{ on: boolean; onChange?: (v: boolean) => void; color?: string; label?: string }> = ({ on, onChange, color = '#34c759', label }) => (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`ap1-switch${on ? ' is-on' : ''}`} style={on ? { background: color } : undefined} onClick={(e) => { e.stopPropagation(); onChange?.(!on); }}>
        <i />
    </button>
);

export const P1Seg: React.FC<{ items: { k: string; l: string }[]; value: string; onChange: (k: string) => void; dark?: boolean; className?: string }> = ({ items, value, onChange, dark, className }) => (
    <div className={`ap1-seg${dark ? ' is-dark' : ''} ${className || ''}`}>
        {items.map(it => <button key={it.k} type="button" className={value === it.k ? 'is-on' : ''} onClick={() => onChange(it.k)}>{it.l}</button>)}
    </div>
);

export const P1TabBar: React.FC<{ items: { k: string; l: string; icon: string }[]; value: string; onChange: (k: string) => void; dark?: boolean }> = ({ items, value, onChange, dark }) => (
    <nav className={`ap1-tabbar${dark ? ' is-dark' : ''}`}>
        {items.map(it => (
            <button key={it.k} type="button" className={value === it.k ? 'is-on' : ''} onClick={() => onChange(it.k)}>
                <P1Icon n={it.icon} s={23} filled={value === it.k} />
                <em>{it.l}</em>
            </button>
        ))}
    </nav>
);

export const P1Sheet: React.FC<{ onClose: () => void; children: React.ReactNode; className?: string; title?: string }> = ({ onClose, children, className, title }) => (
    <div className="ap1-sheet-wrap" role="dialog">
        <div className="ap1-sheet-dim" onClick={onClose} />
        <div className={`ap1-sheet ${className || ''}`}>
            <span className="ap1-sheet-grab" />
            {title && <div className="ap1-sheet-head"><b>{title}</b><button onClick={onClose} type="button" aria-label="إغلاق"><P1Icon n="x" s={15} /></button></div>}
            {children}
        </div>
    </div>
);

/* small hook: re-render every second (for live clock) */
export const useTick = (ms = 1000) => {
    const [, setT] = useState(0);
    useEffect(() => { const id = setInterval(() => setT(v => v + 1), ms); return () => clearInterval(id); }, [ms]);
};

/* photo helper */
export const ph = (name: string) => `abu-saad/photos/${name}.jpg`;

/* toast for small confirmations */
export const P1Toast: React.FC<{ msg: string | null }> = ({ msg }) => msg ? <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{msg}</span></div> : null;

export const useToast = () => {
    const [msg, setMsg] = useState<string | null>(null);
    const t = useRef<ReturnType<typeof setTimeout> | null>(null);
    const show = (m: string) => { setMsg(m); if (t.current) clearTimeout(t.current); t.current = setTimeout(() => setMsg(null), 1700); };
    return { msg, show };
};

export const useNow = () => {
    const [now, setNow] = useState<Date>(() => new Date());
    useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
    return now;
};
