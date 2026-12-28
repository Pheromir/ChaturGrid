# ChaturGrid

A userscript for Chaturbate that adds distraction-free full-page playback and a URL-persistent Multi-View grid for up to 10 live streams in a single tab.

![ChaturGrid Multi-View](assets/multiview-mockup.png)

## Key Features

- Full-page video playback in room tabs with automatic highest stream quality, private-show auto-reconnect, Follow/Unfollow & volume controls in the HUD (browser controls hidden)
- Multi-View split-screen supporting up to 10 streams (2x2, 3x2, 3x3, and 3+4+3 grid, adaptive low-letterbox L-layout 1+N focus mode up to 1+9, and temporary Solo full-window view) with direct Follow/Unfollow and per-room volume sliders (0–200%) on tiles and an auto-hiding top bar for a borderless grid
- Live URL state persistence for active rooms, pinned tiles, focus/solo layout, and sidebar state across reloads
- Cross-tab room sending and room card selection without needing to follow a broadcaster
- Drag-and-drop tile swapping and drag-to-replace directly from the stream list
- Live stream sidebar with real-time status verification, search/tag filter, Public-only toggle, per-tile pinning, and configurable Auto-Replace with per-channel exclusions
- Per-room video (brightness, contrast, saturation), transform (zoom, fill/crop, horizontal flip, 90-degree rotation), and Web Audio (0–200% volume/boost, Stereo, Mono, Left/Right, dynamics compressor) presets bound to immutable broadcaster account IDs, with an optional toggle to keep audio changes session-only
- Dedicated settings dialog for language selection (Auto / English / Deutsch), per-room audio persistence toggle, Auto-Replace timers, excluded channel management, and JSON backup export/import
- Live stream quality stats (resolution, FPS, bitrate, buffer, dropped frames) on hover in Multi-View or via `I` in single rooms
- Live tab-title status indicators and room list enhancements (resizable cards, live hover previews, passive real-time status badges for unbadged private/hidden/group/password/offline rooms, private shows sorted to the end on followed cams, native sidebar filters for status badges, gender with auto-disable on gender-specific pages, client-side page sorting by viewers/uptime/name, excluded tags/keywords, viewer range, followed/Multi-View hiding, and a right-click context menu on room-card tags to blacklist them directly)

## Installation

1. Install [Violentmonkey](https://violentmonkey.github.io/) or [Tampermonkey](https://www.tampermonkey.net/).
2. Install [`ChaturGrid.user.js`](https://raw.githubusercontent.com/Pheromir/ChaturGrid/main/ChaturGrid.user.js).

## License

MIT License. See [LICENSE](LICENSE). Inspired by the original Chaturbate Full Page Video userscript, completely rewritten from scratch.
