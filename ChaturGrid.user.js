// ==UserScript==
// @name         ChaturGrid
// @namespace    https://github.com/Pheromir/ChaturGrid
// @version      1.15.1
// @description  Full-page video and URL-persistent Multi-View (up to 10 streams, 3+4+3 grid & adaptive low-letterbox L-layout 1+9 Focus mode) for Chaturbate with Solo view, auto-hide top bar, tile pinning, Follow/Unfollow & per-room volume sliders in Multi-View and single-room fullscreen, drag-to-swap/replace, quick-filter, configurable auto-replace, live stream stats, account-ID video/transform/audio presets, status-badge, gender, sort & extra room-list filters, passive live-status card badges, right-click tag blacklist menu, settings modal, and EN/DE i18n.
// @author       Pheromir
// @license      MIT
// @homepageURL  https://github.com/Pheromir/ChaturGrid
// @supportURL   https://github.com/Pheromir/ChaturGrid/issues
// @downloadURL  https://raw.githubusercontent.com/Pheromir/ChaturGrid/main/ChaturGrid.user.js
// @updateURL    https://raw.githubusercontent.com/Pheromir/ChaturGrid/main/ChaturGrid.user.js
// @match        https://*.chaturbate.com/*
// @run-at       document-start
// @inject-into  content
// @require      https://cdn.jsdelivr.net/npm/hls.js@1.6.19/dist/hls.min.js
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_registerMenuCommand
// @noframes
// ==/UserScript==

(function () {
    'use strict';

    // =========================================================================
    // Internationalization (i18n) — add additional locale tables under I18N
    // =========================================================================
    const DEFAULT_LOCALE = 'en';
    const I18N = {
        en: {
            // Card size & list page
            'list.cardWidthTitle': 'Room card width (double-click to reset)',
            'list.cardWidthAria': 'Room card width',
            'list.openMvTitle': 'Open Multi-View split-screen in this tab',
            'list.mvLabel': 'Multi-View',
            'list.mvLabelCount': 'Multi-View ({count})',
            'list.settingsTitle': 'ChaturGrid Settings',

            // Room List Status Badge Filter (injected into Chaturbate's right filter menu)
            'badge.sectionTitle': 'STATUS BADGES',
            'badge.reset': '(reset)',
            'badge.resetTitle': 'Show all status badges again',
            'badge.gaming': 'Gaming',
            'badge.promoted': 'Promoted',
            'badge.new': 'New',
            'badge.private': 'Private / Spy',
            'badge.exhib': 'Exhibitionist',
            'badge.recommended': 'Recommended',
            'badge.itemTitle': 'Uncheck to hide cams with the "{label}" badge',
            'badge.hiddenSingle': '1 cam hidden on this page',
            'badge.hiddenPlural': '{count} cams hidden on this page',

            // Room List Extra Filters (Exclude Tags/Keywords, Viewers Min/Max, Hide Followed, Hide In MV)
            'extra.sectionTitle': 'EXTRA FILTERS',
            'extra.reset': '(reset)',
            'extra.resetTitle': 'Clear all extra filters',
            'extra.hideFollowed': 'Hide followed cams',
            'extra.hideFollowedTitle': 'Hide rooms you already follow to discover new broadcasters',
            'extra.hideFollowedDisabledTitle': 'Inactive on the Followed Cams page',
            'extra.hideInMv': 'Hide cams in Multi-View',
            'extra.hideInMvTitle': 'Hide rooms already active or queued in Multi-View',
            'extra.genderLabel': 'Gender',
            'gender.f': 'Women',
            'gender.m': 'Men',
            'gender.c': 'Couples',
            'gender.t': 'Trans',
            'gender.itemTitle': 'Uncheck to hide {label} cams',
            'gender.disabledTitle': 'Automatically disabled on gender-specific pages',
            'extra.sortLabel': 'Sort loaded page',
            'sort.default': 'Default (Chaturbate)',
            'sort.viewers_desc': 'Viewers (high to low)',
            'sort.viewers_asc': 'Viewers (low to high)',
            'sort.uptime_asc': 'Uptime (recently started)',
            'sort.uptime_desc': 'Uptime (longest live)',
            'sort.name_asc': 'Name (A → Z)',
            'extra.viewersLabel': 'Viewers',
            'extra.viewersMinPh': 'Min',
            'extra.viewersMaxPh': 'Max',
            'extra.viewersSep': 'to',
            'extra.excludeLabel': 'Exclude tags / keywords',
            'extra.excludePh': 'e.g. #lovense, asmr, feet…',
            'extra.excludeAddTitle': 'Add excluded tag or keyword (comma-separated allowed)',
            'extra.excludeChipTitle': 'Remove "{term}" from exclusion list',
            'extra.hiddenSingle': '1 cam hidden by extra filters',
            'extra.hiddenPlural': '{count} cams hidden by extra filters',

            // Right-Click Tag Context Menu on Room Cards
            'tagMenu.countSingle': '1 cam',
            'tagMenu.countPlural': '{count} cams',
            'tagMenu.excludeTag': '🚫 Exclude #{tag} (exact tag)',
            'tagMenu.restoreTag': '✓ Remove #{tag} from exclusions',
            'tagMenu.excludeKw': '🚫 Exclude "{tag}" (title & tags)',
            'tagMenu.restoreKw': '✓ Remove "{tag}" from exclusions',
            'tagMenu.openNewTab': '↗ Open #{tag} in new tab',
            'tagMenu.copyTag': '📋 Copy #{tag}',
            'tagMenu.shiftHint': 'Shift + Right-click: Browser menu',
            'tagMenu.toastExcluded': '🚫 {term} added to blacklist filter',
            'tagMenu.toastRestored': '✓ {term} removed from blacklist filter',
            'tagMenu.toastCopied': '📋 Copied #{tag}',

            // Video & Audio Filter Panel
            'filter.btnTitle': 'Video, Transform & Audio presets (Brightness / Contrast / Saturation / Zoom / Fill / Flip / Rotate / Audio)',
            'filter.title': 'Video & Audio: {label}',
            'filter.uidResolved': 'Account ID: {uid} (preserved across username changes)',
            'filter.uidPending': 'Resolving account ID…',
            'filter.reset': 'Reset',
            'filter.dblClickReset': 'Double-click to reset',
            'filter.brightness': 'Brightness',
            'filter.contrast': 'Contrast',
            'filter.saturation': 'Saturation',
            'filter.zoom': 'Zoom',
            'filter.transform.fill': '⤢ Fill',
            'filter.transform.fillTitle': 'Crop to fill container (removes black bars on portrait/vertical streams)',
            'filter.transform.flip': '⇄ Flip',
            'filter.transform.flipTitle': 'Mirror video horizontally',
            'filter.transform.rotate': '↻ Rotate',
            'filter.transform.rotateDeg': '↻ {deg}°',
            'filter.transform.rotateTitle': 'Rotate video 90° clockwise (0° / 90° / 180° / 270°)',
            'filter.audio.stereo': 'Stereo',
            'filter.audio.stereoTitle': 'Original stereo',
            'filter.audio.mono': 'Mono',
            'filter.audio.monoTitle': 'Mono (mix Left + Right to both channels)',
            'filter.audio.left': 'Left',
            'filter.audio.leftTitle': 'Left channel only (mirrored to both ears)',
            'filter.audio.right': 'Right',
            'filter.audio.rightTitle': 'Right channel only (mirrored to both ears)',
            'filter.audio.compLabel': '⚡ Compressor',
            'filter.audio.compTitle': 'Dynamics compressor: tames loud peaks (e.g. tip alerts) and lifts quiet speech',
            'filter.audio.volume': 'Volume',
            'filter.audio.volumeTitle': 'Per-room volume (0–200%, >100% boost via Web Audio · double-click to reset)',
            'filter.audio.on': 'On',
            'filter.audio.off': 'Off',

            // Settings Modal & Backup
            'menu.settings': '⚙ ChaturGrid Settings',
            'hud.settingsTitle': 'ChaturGrid Settings (Language, Auto-Replace timers, Backup)',
            'settings.title': 'ChaturGrid Settings',
            'settings.closeTitle': 'Close settings (Esc)',
            'settings.secGeneral': 'General',
            'settings.language': 'Language',
            'settings.langAuto': 'Auto ({lang})',
            'settings.langEn': 'English',
            'settings.langDe': 'Deutsch',
            'settings.saveAudioLabel': 'Save audio settings per room',
            'settings.saveAudioHint': 'Persist volume, channel mode & compressor per account ID (Off = session only)',
            'settings.secAutoReplace': 'Multi-View & Auto-Replace',
            'settings.arOfflineLabel': 'Offline delay',
            'settings.arOfflineHint': 'Seconds before an offline tile is replaced (5–300 s)',
            'settings.arPrivateLabel': 'Private / Hidden delay',
            'settings.arPrivateHint': 'Seconds before a private/ticket/password tile is replaced (10–600 s)',
            'settings.arResetTimers': 'Reset defaults',
            'settings.arExcludedLabel': 'Excluded from Auto-Replace ({count})',
            'settings.arExcludedEmpty': 'No channels excluded.',
            'settings.arClearExcluded': 'Clear all',
            'settings.arRemoveChipTitle': 'Allow {slug} for Auto-Replace again',
            'settings.secBackup': 'Data & Backup',
            'settings.backupSummary': '{filters} room presets · {uids} account IDs',
            'settings.unitSec': 's',
            'backup.export': '⬇ Export JSON',
            'backup.exportTitle': 'Save all stored account presets & settings as JSON',
            'backup.import': '⬆ Import JSON',
            'backup.importTitle': 'Load a JSON backup and merge with current settings',
            'backup.exportedToast': '✓ Backup exported ({filters} presets, {uids} account IDs)',
            'backup.importedToast': '✓ Imported: {filters} presets, {uids} account IDs',
            'backup.invalidToast': 'Invalid JSON backup file',
            'backup.readErrorToast': 'Failed to read backup file',

            // Stats OSD & Pills
            'stats.drops': '{count} drops',
            'stats.bitrate': '{mbps} Mbps',
            'stats.buffer': 'Buffer: {sec} s',
            'stats.dropsDetail': 'Drops: {dropped}{total}',
            'stats.noStream': 'No active video stream',
            'stats.active': 'Active',

            // HUD Buttons
            'hud.openMvTitle': 'Start Multi-View split-screen here',
            'hud.openMvQueuedTitle': 'Start Multi-View here with {count} queued streams',
            'hud.sendToMv': '↗ To Multi-View',
            'hud.inMv': '✓ In Multi-View',
            'hud.removeFromRemoteTitle': 'Remove from open Multi-View tab',
            'hud.sendToRemoteTitle': 'Send this room directly to the open Multi-View tab (no following required)',
            'hud.addToQueue': '+ Multi-View List',
            'hud.inQueue': '✓ List ({count})',
            'hud.queueTitle': 'Queue room for Multi-View (cross-tab, no following required)',
            'hud.closeMv': '✕ Close',
            'hud.closeMvTitle': 'Exit Multi-View',
            'hud.hideBarTitle': 'Auto-hide top bar for fullscreen grid (H)',
            'hud.pinBarTitle': 'Keep top bar permanently visible (H)',
            'hud.revealTitle': 'Show Multi-View top bar (H)',
            'hud.fullPageToggle': 'Toggle full-page video',
            'hud.fullPageExitTitle': 'Exit full-page video (show chat)',
            'hud.fullPageEnterTitle': 'Show video in full-page mode',
            'hud.roomMuteTitle': 'Mute / unmute stream',
            'hud.roomVolumeTitle': 'Room volume: {vol}% (double-click to reset to 100%)',
            'hud.layoutBackToGrid': '⊞ Back to {grid}',
            'hud.layoutBackToGridTitle': 'Exit Solo view and return to {grid} (Esc)',
            'hud.layoutFocus': '⊞ 1+{others} Focus',
            'hud.layoutGrid': '⊞ {grid}',
            'hud.layoutSwitchTitle': 'Switch between {grid} and 1+{others} Focus layout',
            'hud.drawerBtn': '+ Cams ({count}/{max})',
            'hud.drawerBtnTitle': 'Add streams / Open tabs & Followed cams',

            // Room Card Floating Button & Queue Bar
            'card.badgeLive': '⊞ Live {index}',
            'card.badgeQueued': '⊞ {index}',
            'card.livePrivate': 'PRIVATE',
            'card.liveHidden': 'TICKET / HIDDEN',
            'card.liveGroup': 'GROUP',
            'card.livePassword': 'PASSWORD',
            'card.liveAway': 'AWAY',
            'card.liveOffline': 'OFFLINE',
            'card.inRemote': '✓ Multi-View',
            'card.sendRemote': '↗ Multi-View',
            'card.removeRemoteTitle': 'Remove from open Multi-View tab',
            'card.sendRemoteTitle': 'Send directly to open Multi-View tab (no following required)',
            'card.selected': '✓ Selected',
            'card.select': '⊞ Multi-View',
            'card.removeQueueTitle': 'Remove from Multi-View selection',
            'card.addQueueTitle': 'Select for Multi-View (no following required)',
            'queue.openHere': '▶ Open here',
            'queue.clearTitle': 'Clear selection',
            'queue.barText': '⊞ Multi-View ({count}/{max}): {list}',

            // Cross-Tab & Queue Toasts
            'toast.sentToMv': '✓ {label} sent to Multi-View ({count}/{max})',
            'toast.sentReplacedInMv': '✓ {next} sent to Multi-View (replaced {old})',
            'toast.removedFromMv': 'Removed from Multi-View ({count}/{max})',
            'toast.alreadyInMv': '{label} is already in Multi-View',
            'toast.mvFull': 'Multi-View is full ({max}/{max})',
            'toast.maxStreams': 'Maximum of {max} simultaneous streams reached',
            'toast.removedFromQueue': 'Removed {label} from Multi-View selection',
            'toast.alreadyQueued': '{label} is already queued ({count}/{max})',
            'toast.queueFull': 'Selection full ({max}/{max}) – click "Open here"',
            'toast.invalidRoom': 'Invalid room name or Chaturbate link',
            'toast.invalidDrop': 'No valid Chaturbate room found in dropped link',
            'toast.replaced': '⇄ {old} → {next}',
            'toast.autoReplaced': '↻ {old} → {next} (auto-replaced)',
            'toast.arExcluded': '🚫 {label} excluded from auto-replace',
            'toast.arIncluded': '↻ {label} re-enabled for auto-replace',
            'toast.arExcludedCleared': 'Cleared all Auto-Replace exclusions',
            'toast.arEnabled': '↻ Auto-Replace active (Offline > {off}s / Private > {priv}s)',
            'toast.arDisabled': 'Auto-Replace disabled',
            'toast.pinned': '📌 {label} pinned (protected from Auto-Replace)',
            'toast.unpinned': 'Unpinned {label}',
            'toast.followed': '♥ Following {label}',
            'toast.unfollowed': '♡ Unfollowed {label}',
            'toast.followLoginRequired': 'Sign in on Chaturbate to follow or unfollow rooms',
            'toast.followError': 'Follow action failed ({reason})',
            'toast.hudHidden': 'Top bar hidden – hover top-right or press H to show',
            'toast.hudPinned': 'Top bar pinned visible',
            'toast.mvClosedUndoSingle': 'Multi-View closed (1 cam) – press Back to restore',
            'toast.mvClosedUndo': 'Multi-View closed ({count} cams) – press Back to restore',

            // Multi-View Drawer
            'drawer.title': 'Manage streams ({count}/{max})',
            'drawer.titleInitial': 'Add streams',
            'drawer.refreshTitle': 'Refresh open tabs & followed cams',
            'drawer.addPlaceholder': 'Enter room name or URL…',
            'drawer.filterPlaceholder': 'Filter list (name / tag)…',
            'drawer.clearSearchTitle': 'Clear search',
            'drawer.onlyPublic': '🟢 Public only',
            'drawer.onlyPublicTitle': 'Only show public streams in the followed list',
            'drawer.autoReplace': '↻ Auto-Replace',
            'drawer.autoReplaceTitle': 'Automatically replace Offline (> {off}s) or Private/Ticket (> {priv}s) tiles with a free followed cam',
            'drawer.autoReplaceTitleExcluded': 'Automatically replace Offline (> {off}s) or Private/Ticket (> {priv}s) tiles with a free followed cam ({count} excluded)',
            'drawer.openTabsTitle': 'Open Tabs ({count})',
            'drawer.openTabsFiltered': 'Open Tabs ({shown}/{total})',
            'drawer.addAllOpenTabs': 'Add all',
            'drawer.thisTab': 'This tab',
            'drawer.openTab': 'Open tab',
            'drawer.followedTitle': 'Followed Online ({count})',
            'drawer.followedFiltered': 'Followed Online ({shown}/{total})',
            'drawer.fillTo': 'Fill to {target}',
            'drawer.fillTop4': 'Fill top 4',
            'drawer.viewers': '{count} viewers',
            'drawer.emptyFollowed': 'No online followed cams loaded (or not logged in). You can enter any room name/URL above or send rooms from other tabs.',
            'drawer.emptyFiltered': 'No followed cams match the current filter.',
            'drawer.rowTitle': 'Click to add/remove · Drag onto an active tile to replace',
            'drawer.rowActive': '✓ Active',
            'drawer.arExcludeTitle': 'Exclude from auto-replace',
            'drawer.arIncludeTitle': 'Excluded from auto-replace – click to allow again',

            // Multi-View Stage & Tiles
            'stage.emptyTitle': 'Multi-View ready (up to {max} streams)',
            'stage.emptyBody': 'Pick open browser tabs or followed cams on the right, enter any room name/URL, or send rooms from other Chaturbate tabs using "↗ To Multi-View".',
            'stage.loadTop4': 'Load top 4 followed cams',
            'stage.restoreLast': '↺ Restore last session ({count})',
            'tile.gripTitle': 'Drag onto another tile to swap positions',
            'tile.prevTitle': 'Previous cam (←)',
            'tile.nextTitle': 'Next cam (→)',
            'tile.openRoomTitle': 'Open room in new tab',
            'tile.followTitle': 'Follow {label}',
            'tile.unfollowTitle': 'Unfollow {label}',
            'tile.followLoadingTitle': 'Checking follow status…',
            'tile.pinTitle': 'Pin tile (protect from Auto-Replace)',
            'tile.unpinTitle': 'Pinned (protected from Auto-Replace) – click to unpin',
            'tile.muteTitle': 'Toggle audio for this tile',
            'tile.volumeTitle': 'Room volume: {vol}% (double-click to reset to 100%)',
            'tile.focusTitle': 'Enlarge (1+N Focus) / back to grid',
            'tile.soloEnterTitle': 'Solo full-window view',
            'tile.soloExitTitle': 'Back to grid view (Esc)',
            'tile.reloadTitle': 'Reconnect stream',
            'tile.closeTitle': 'Close tile',
            'tile.connecting': '🟡 Connecting to {label}…',
            'tile.private': '🔒 {label} – Private Show (reconnecting automatically…)',
            'tile.hidden': '🔒 {label} – Ticket / Hidden Show (reconnecting automatically…)',
            'tile.group': '🔒 {label} – Group Show (reconnecting automatically…)',
            'tile.offline': '🔴 {label} is offline',
            'tile.away': '🟡 {label} is away',
            'tile.password': '🔒 {label} is password protected',
            'tile.waiting': '🟡 {label} – waiting for stream ({status})…',
            'tile.noSource': 'no source',
            'tile.noHls': 'No HLS support',
            'tile.retrying': '🟡 {label} – retrying connection…',
            'tile.arSearching': 'Finding next free followed cam…',
            'tile.arCountdown': 'Auto-replacing in {sec}s…',
            'tile.arNoCandidate': 'No free followed cam · retry in {sec}s',
            'tile.arPinned': '📌 Pinned – auto-replace skipped',

            // Room Status Labels
            'status.password': 'Password',
            'status.public': 'Public',
            'status.hiddenWatching': 'Ticket (watching)',
            'status.privateWatching': 'Private (watching)',
            'status.groupWatching': 'Group (watching)',
            'status.passwordWatching': 'Password (unlocked)',
            'status.watching': 'Watching',
            'status.away': 'Away',
            'status.private': 'Private',
            'status.hidden': 'Ticket / Hidden',
            'status.group': 'Group Show',
            'status.offline': 'Offline',
            'status.connecting': 'Connecting…',

            // Tab Title
            'title.mv': 'Multi-View',
        },
        de: {
            // Card size & list page
            'list.cardWidthTitle': 'Kachelbreite (Doppelklick zum Zurücksetzen)',
            'list.cardWidthAria': 'Kachelbreite',
            'list.openMvTitle': 'Multi-View Split-Screen in diesem Tab öffnen',
            'list.mvLabel': 'Multi-View',
            'list.mvLabelCount': 'Multi-View ({count})',
            'list.settingsTitle': 'ChaturGrid-Einstellungen',

            // Room List Status Badge Filter (injected into Chaturbate's right filter menu)
            'badge.sectionTitle': 'STATUS-BADGES',
            'badge.reset': '(zurücksetzen)',
            'badge.resetTitle': 'Alle Status-Badges wieder einblenden',
            'badge.gaming': 'Gaming',
            'badge.promoted': 'Gesponsert',
            'badge.new': 'Neu',
            'badge.private': 'Privat / Spy',
            'badge.exhib': 'Exhibitionist',
            'badge.recommended': 'Empfohlen',
            'badge.itemTitle': 'Abwählen, um Cams mit dem Badge „{label}“ auszublenden',
            'badge.hiddenSingle': '1 Cam auf dieser Seite ausgeblendet',
            'badge.hiddenPlural': '{count} Cams auf dieser Seite ausgeblendet',

            // Room List Extra Filters (Exclude Tags/Keywords, Viewers Min/Max, Hide Followed, Hide In MV)
            'extra.sectionTitle': 'ERWEITERTE FILTER',
            'extra.reset': '(zurücksetzen)',
            'extra.resetTitle': 'Alle erweiterten Filter zurücksetzen',
            'extra.hideFollowed': 'Gefolgte Cams ausblenden',
            'extra.hideFollowedTitle': 'Bereits gefolgte Räume ausblenden, um neue Cams zu entdecken',
            'extra.hideFollowedDisabledTitle': 'Auf der Seite „Gefolgte Cams“ inaktiv',
            'extra.hideInMv': 'Bereits in Multi-View ausblenden',
            'extra.hideInMvTitle': 'Räume ausblenden, die bereits in Multi-View aktiv oder vorgemerkt sind',
            'extra.genderLabel': 'Geschlecht',
            'gender.f': 'Frauen',
            'gender.m': 'Männer',
            'gender.c': 'Paare',
            'gender.t': 'Trans',
            'gender.itemTitle': 'Abwählen, um {label}-Cams auszublenden',
            'gender.disabledTitle': 'Auf geschlechtsspezifischen Seiten automatisch deaktiviert',
            'extra.sortLabel': 'Geladene Seite sortieren',
            'sort.default': 'Standard (Chaturbate)',
            'sort.viewers_desc': 'Zuschauer (meiste zuerst)',
            'sort.viewers_asc': 'Zuschauer (wenigste zuerst)',
            'sort.uptime_asc': 'Online-Zeit (frisch gestartet)',
            'sort.uptime_desc': 'Online-Zeit (am längsten live)',
            'sort.name_asc': 'Name (A → Z)',
            'extra.viewersLabel': 'Zuschauer',
            'extra.viewersMinPh': 'Min',
            'extra.viewersMaxPh': 'Max',
            'extra.viewersSep': 'bis',
            'extra.excludeLabel': 'Tags / Begriffe ausblenden',
            'extra.excludePh': 'z. B. #lovense, asmr, feet…',
            'extra.excludeAddTitle': 'Tag oder Begriff ausschließen (kommagetrennt möglich)',
            'extra.excludeChipTitle': '„{term}“ aus Ausschlussliste entfernen',
            'extra.hiddenSingle': '1 Cam durch erweiterte Filter ausgeblendet',
            'extra.hiddenPlural': '{count} Cams durch erweiterte Filter ausgeblendet',

            // Right-Click Tag Context Menu on Room Cards
            'tagMenu.countSingle': '1 Cam',
            'tagMenu.countPlural': '{count} Cams',
            'tagMenu.excludeTag': '🚫 #{tag} ausblenden (exakter Tag)',
            'tagMenu.restoreTag': '✓ #{tag} wieder einblenden',
            'tagMenu.excludeKw': '🚫 „{tag}“ ausblenden (Titel & Tags)',
            'tagMenu.restoreKw': '✓ „{tag}“ wieder einblenden',
            'tagMenu.openNewTab': '↗ #{tag} in neuem Tab öffnen',
            'tagMenu.copyTag': '📋 #{tag} kopieren',
            'tagMenu.shiftHint': 'Shift + Rechtsklick: Browsermenü',
            'tagMenu.toastExcluded': '🚫 {term} zum Blacklist-Filter hinzugefügt',
            'tagMenu.toastRestored': '✓ {term} aus Blacklist-Filter entfernt',
            'tagMenu.toastCopied': '📋 #{tag} kopiert',

            // Video & Audio Filter Panel
            'filter.btnTitle': 'Video-, Transform- & Audio-Presets (Helligkeit / Kontrast / Sättigung / Zoom / Fill / Spiegeln / Drehen / Audio)',
            'filter.title': 'Video & Audio: {label}',
            'filter.uidResolved': 'Account-ID: {uid} (bleibt bei Namensänderung erhalten)',
            'filter.uidPending': 'Account-ID wird ermittelt…',
            'filter.reset': 'Reset',
            'filter.dblClickReset': 'Doppelklick zum Zurücksetzen',
            'filter.brightness': 'Helligkeit',
            'filter.contrast': 'Kontrast',
            'filter.saturation': 'Sättigung',
            'filter.zoom': 'Zoom',
            'filter.transform.fill': '⤢ Ausfüllen',
            'filter.transform.fillTitle': 'Zuschneiden zum Ausfüllen (entfernt schwarze Ränder bei Hochkant-Streams)',
            'filter.transform.flip': '⇄ Spiegeln',
            'filter.transform.flipTitle': 'Video horizontal spiegeln',
            'filter.transform.rotate': '↻ Drehen',
            'filter.transform.rotateDeg': '↻ {deg}°',
            'filter.transform.rotateTitle': 'Video um 90° im Uhrzeigersinn drehen (0° / 90° / 180° / 270°)',
            'filter.audio.stereo': 'Stereo',
            'filter.audio.stereoTitle': 'Originales Stereo',
            'filter.audio.mono': 'Mono',
            'filter.audio.monoTitle': 'Mono (Links + Rechts auf beide Kanäle mischen)',
            'filter.audio.left': 'Links',
            'filter.audio.leftTitle': 'Nur linker Kanal (auf beide Ohren)',
            'filter.audio.right': 'Rechts',
            'filter.audio.rightTitle': 'Nur rechter Kanal (auf beide Ohren)',
            'filter.audio.compLabel': '⚡ Kompressor',
            'filter.audio.compTitle': 'Dynamik-Kompressor: dämpft laute Spitzen (z. B. Tip-Alerts) und hebt leise Stimmen an',
            'filter.audio.volume': 'Lautstärke',
            'filter.audio.volumeTitle': 'Lautstärke pro Raum (0–200 %, >100 % Boost per Web Audio · Doppelklick = 100 %)',
            'filter.audio.on': 'An',
            'filter.audio.off': 'Aus',

            // Settings Modal & Backup
            'menu.settings': '⚙ ChaturGrid-Einstellungen',
            'hud.settingsTitle': 'ChaturGrid-Einstellungen (Sprache, Auto-Replace-Timer, Backup)',
            'settings.title': 'ChaturGrid-Einstellungen',
            'settings.closeTitle': 'Einstellungen schließen (Esc)',
            'settings.secGeneral': 'Allgemein',
            'settings.language': 'Sprache',
            'settings.langAuto': 'Auto ({lang})',
            'settings.langEn': 'English',
            'settings.langDe': 'Deutsch',
            'settings.saveAudioLabel': 'Audio-Einstellungen pro Raum speichern',
            'settings.saveAudioHint': 'Speichert Lautstärke, Kanalwahl & Kompressor pro Account-ID (Aus = nur temporär in diesem Tab)',
            'settings.secAutoReplace': 'Multi-View & Auto-Replace',
            'settings.arOfflineLabel': 'Offline-Wartezeit',
            'settings.arOfflineHint': 'Sekunden bis eine Offline-Kachel ersetzt wird (5–300 s)',
            'settings.arPrivateLabel': 'Privat-/Hidden-Wartezeit',
            'settings.arPrivateHint': 'Sekunden bis eine Privat-/Ticket-/Passwort-Kachel ersetzt wird (10–600 s)',
            'settings.arResetTimers': 'Standard',
            'settings.arExcludedLabel': 'Von Auto-Replace ausgeschlossen ({count})',
            'settings.arExcludedEmpty': 'Keine Kanäle ausgeschlossen.',
            'settings.arClearExcluded': 'Alle entfernen',
            'settings.arRemoveChipTitle': '{slug} wieder für Auto-Replace zulassen',
            'settings.secBackup': 'Daten & Backup',
            'settings.backupSummary': '{filters} Raum-Presets · {uids} Account-IDs',
            'settings.unitSec': 's',
            'backup.export': '⬇ JSON exportieren',
            'backup.exportTitle': 'Alle gespeicherten Raum-Presets & Einstellungen als JSON speichern',
            'backup.import': '⬆ JSON importieren',
            'backup.importTitle': 'JSON-Backup laden und mit aktuellen Einstellungen zusammenführen',
            'backup.exportedToast': '✓ Backup exportiert ({filters} Presets, {uids} Account-IDs)',
            'backup.importedToast': '✓ Importiert: {filters} Presets, {uids} Account-IDs',
            'backup.invalidToast': 'Ungültige JSON-Backup-Datei',
            'backup.readErrorToast': 'Backup-Datei konnte nicht gelesen werden',

            // Stats OSD & Pills
            'stats.drops': '{count} Drops',
            'stats.bitrate': '{mbps} Mbit/s',
            'stats.buffer': 'Puffer: {sec} s',
            'stats.dropsDetail': 'Drops: {dropped}{total}',
            'stats.noStream': 'Kein aktiver Videostream',
            'stats.active': 'Aktiv',

            // HUD Buttons
            'hud.openMvTitle': 'Multi-View Split-Screen hier starten',
            'hud.openMvQueuedTitle': 'Multi-View hier mit {count} vorgemerkten Streams starten',
            'hud.sendToMv': '↗ An Multi-View',
            'hud.inMv': '✓ In Multi-View',
            'hud.removeFromRemoteTitle': 'Aus offenem Multi-View-Tab entfernen',
            'hud.sendToRemoteTitle': 'Diesen Raum direkt an den offenen Multi-View-Tab senden (ohne Folgen)',
            'hud.addToQueue': '+ Multi-View-Liste',
            'hud.inQueue': '✓ Liste ({count})',
            'hud.queueTitle': 'Raum für Multi-View vormerken (tabübergreifend, ohne Folgen)',
            'hud.closeMv': '✕ Schließen',
            'hud.closeMvTitle': 'Multi-View beenden',
            'hud.hideBarTitle': 'Leiste automatisch ausblenden für randloses Grid (H)',
            'hud.pinBarTitle': 'Leiste dauerhaft eingeblendet lassen (H)',
            'hud.revealTitle': 'Multi-View-Leiste einblenden (H)',
            'hud.fullPageToggle': 'Vollbild-Video umschalten',
            'hud.fullPageExitTitle': 'Vollbild-Video beenden (Chat anzeigen)',
            'hud.fullPageEnterTitle': 'Video im Vollbild-Modus anzeigen',
            'hud.roomMuteTitle': 'Ton umschalten',
            'hud.roomVolumeTitle': 'Raum-Lautstärke: {vol}% (Doppelklick = 100%)',
            'hud.layoutBackToGrid': '⊞ Zurück zu {grid}',
            'hud.layoutBackToGridTitle': 'Solo-Ansicht beenden und zurück zu {grid} (Esc)',
            'hud.layoutFocus': '⊞ 1+{others} Fokus',
            'hud.layoutGrid': '⊞ {grid}',
            'hud.layoutSwitchTitle': 'Zwischen {grid} und 1+{others} Fokus-Layout wechseln',
            'hud.drawerBtn': '+ Cams ({count}/{max})',
            'hud.drawerBtnTitle': 'Streams verwalten / Offene Tabs & Gefolgte Cams',

            // Room Card Floating Button & Queue Bar
            'card.badgeLive': '⊞ Live {index}',
            'card.badgeQueued': '⊞ {index}',
            'card.livePrivate': 'PRIVAT',
            'card.liveHidden': 'TICKET / HIDDEN',
            'card.liveGroup': 'GRUPPE',
            'card.livePassword': 'PASSWORT',
            'card.liveAway': 'ABWESEND',
            'card.liveOffline': 'OFFLINE',
            'card.inRemote': '✓ Multi-View',
            'card.sendRemote': '↗ Multi-View',
            'card.removeRemoteTitle': 'Aus offenem Multi-View-Tab entfernen',
            'card.sendRemoteTitle': 'Direkt an offenen Multi-View-Tab senden (ohne Folgen)',
            'card.selected': '✓ Gewählt',
            'card.select': '⊞ Multi-View',
            'card.removeQueueTitle': 'Aus Multi-View-Auswahl entfernen',
            'card.addQueueTitle': 'Für Multi-View auswählen (ohne Folgen)',
            'queue.openHere': '▶ Hier öffnen',
            'queue.clearTitle': 'Auswahl leeren',
            'queue.barText': '⊞ Multi-View ({count}/{max}): {list}',

            // Cross-Tab & Queue Toasts
            'toast.sentToMv': '✓ {label} an Multi-View gesendet ({count}/{max})',
            'toast.sentReplacedInMv': '✓ {next} an Multi-View gesendet ({old} ersetzt)',
            'toast.removedFromMv': 'Aus Multi-View entfernt ({count}/{max})',
            'toast.alreadyInMv': '{label} ist bereits in Multi-View',
            'toast.mvFull': 'Multi-View ist voll ({max}/{max})',
            'toast.maxStreams': 'Maximum von {max} gleichzeitigen Streams erreicht',
            'toast.removedFromQueue': '{label} aus Multi-View-Auswahl entfernt',
            'toast.alreadyQueued': '{label} ist bereits vorgemerkt ({count}/{max})',
            'toast.queueFull': 'Auswahl voll ({max}/{max}) – klicke „Hier öffnen“',
            'toast.invalidRoom': 'Ungültiger Raumname oder Chaturbate-Link',
            'toast.invalidDrop': 'Kein gültiger Chaturbate-Raum im gezogenen Link gefunden',
            'toast.replaced': '⇄ {old} → {next}',
            'toast.autoReplaced': '↻ {old} → {next} (automatisch ersetzt)',
            'toast.arExcluded': '🚫 {label} von Auto-Replace ausgeschlossen',
            'toast.arIncluded': '↻ {label} wieder für Auto-Replace aktiviert',
            'toast.arExcludedCleared': 'Alle Auto-Replace-Ausschlüsse entfernt',
            'toast.arEnabled': '↻ Auto-Replace aktiv (Offline > {off}s / Privat > {priv}s)',
            'toast.arDisabled': 'Auto-Replace deaktiviert',
            'toast.pinned': '📌 {label} angepinnt (vor Auto-Replace geschützt)',
            'toast.unpinned': 'Pin für {label} gelöst',
            'toast.followed': '♥ Du folgst jetzt {label}',
            'toast.unfollowed': '♡ {label} entfolgt',
            'toast.followLoginRequired': 'Bitte auf Chaturbate anmelden, um Räumen zu folgen',
            'toast.followError': 'Follow-Aktion fehlgeschlagen ({reason})',
            'toast.hudHidden': 'Leiste ausgeblendet – Maus oben rechts oder H zum Einblenden',
            'toast.hudPinned': 'Leiste dauerhaft eingeblendet',
            'toast.mvClosedUndoSingle': 'Multi-View geschlossen (1 Cam) – „Zurück“ stellt wieder her',
            'toast.mvClosedUndo': 'Multi-View geschlossen ({count} Cams) – „Zurück“ stellt wieder her',

            // Multi-View Drawer
            'drawer.title': 'Streams verwalten ({count}/{max})',
            'drawer.titleInitial': 'Streams hinzufügen',
            'drawer.refreshTitle': 'Offene Tabs & gefolgte Cams aktualisieren',
            'drawer.addPlaceholder': 'Raumname oder Link eingeben…',
            'drawer.filterPlaceholder': 'Liste filtern (Name / Tag)…',
            'drawer.clearSearchTitle': 'Suche leeren',
            'drawer.onlyPublic': '🟢 Nur Public',
            'drawer.onlyPublicTitle': 'Nur öffentliche Streams in der Followed-Liste anzeigen',
            'drawer.autoReplace': '↻ Auto-Replace',
            'drawer.autoReplaceTitle': 'Offline- (> {off}s) oder Privat-/Ticket-Kacheln (> {priv}s) automatisch durch freie gefolgte Cam ersetzen',
            'drawer.autoReplaceTitleExcluded': 'Offline- (> {off}s) oder Privat-/Ticket-Kacheln (> {priv}s) automatisch durch freie gefolgte Cam ersetzen ({count} ausgeschlossen)',
            'drawer.openTabsTitle': 'Offene Tabs ({count})',
            'drawer.openTabsFiltered': 'Offene Tabs ({shown}/{total})',
            'drawer.addAllOpenTabs': 'Alle hinzu',
            'drawer.thisTab': 'Dieser Tab',
            'drawer.openTab': 'Offener Tab',
            'drawer.followedTitle': 'Gefolgte Online ({count})',
            'drawer.followedFiltered': 'Gefolgte Online ({shown}/{total})',
            'drawer.fillTo': 'Auf {target} füllen',
            'drawer.fillTop4': 'Top 4 laden',
            'drawer.viewers': '{count} Zuschauer',
            'drawer.emptyFollowed': 'Keine gefolgten Online-Cams geladen (oder nicht eingeloggt). Du kannst oben jeden Raumnamen/Link eingeben oder Räume aus anderen Tabs senden.',
            'drawer.emptyFiltered': 'Keine gefolgten Cams passen zum aktuellen Filter.',
            'drawer.rowTitle': 'Klicken zum Hinzufügen/Entfernen · Auf aktive Kachel ziehen zum Ersetzen',
            'drawer.rowActive': '✓ Aktiv',
            'drawer.arExcludeTitle': 'Von Auto-Replace ausschließen',
            'drawer.arIncludeTitle': 'Von Auto-Replace ausgeschlossen – klicken zum Wiederzulassen',

            // Multi-View Stage & Tiles
            'stage.emptyTitle': 'Multi-View bereit (bis zu {max} Streams)',
            'stage.emptyBody': 'Wähle rechts offene Browser-Tabs oder gefolgte Cams aus, gib einen Raumnamen/Link ein oder sende Räume aus anderen Tabs über „↗ An Multi-View“.',
            'stage.loadTop4': 'Top 4 gefolgte Cams laden',
            'stage.restoreLast': '↺ Letzte Sitzung wiederherstellen ({count})',
            'tile.gripTitle': 'Auf andere Kachel ziehen zum Tauschen',
            'tile.prevTitle': 'Vorherige Cam (←)',
            'tile.nextTitle': 'Nächste Cam (→)',
            'tile.openRoomTitle': 'Raum in neuem Tab öffnen',
            'tile.followTitle': '{label} folgen',
            'tile.unfollowTitle': '{label} nicht mehr folgen',
            'tile.followLoadingTitle': 'Prüfe Follow-Status…',
            'tile.pinTitle': 'Kachel anpinnen (vor Auto-Replace schützen)',
            'tile.unpinTitle': 'Angepinnt (vor Auto-Replace geschützt) – zum Lösen klicken',
            'tile.muteTitle': 'Ton für diese Kachel umschalten',
            'tile.volumeTitle': 'Raum-Lautstärke: {vol}% (Doppelklick = 100%)',
            'tile.focusTitle': 'Vergrößern (1+N Fokus) / zurück zum Grid',
            'tile.soloEnterTitle': 'Solo-Vollbildansicht',
            'tile.soloExitTitle': 'Zurück zur Grid-Ansicht (Esc)',
            'tile.reloadTitle': 'Stream neu verbinden',
            'tile.closeTitle': 'Kachel schließen',
            'tile.connecting': '🟡 Verbinde mit {label}…',
            'tile.private': '🔒 {label} – Private Show (verbindet automatisch neu…)',
            'tile.hidden': '🔒 {label} – Ticket / Hidden Show (verbindet automatisch neu…)',
            'tile.group': '🔒 {label} – Group Show (verbindet automatisch neu…)',
            'tile.offline': '🔴 {label} ist offline',
            'tile.away': '🟡 {label} ist abwesend',
            'tile.password': '🔒 {label} ist passwortgeschützt',
            'tile.waiting': '🟡 {label} – warte auf Stream ({status})…',
            'tile.noSource': 'keine Quelle',
            'tile.noHls': 'Kein HLS-Support',
            'tile.retrying': '🟡 {label} – Verbindungsversuch…',
            'tile.arSearching': 'Suche nächste freie gefolgte Cam…',
            'tile.arCountdown': 'Auto-Replace in {sec}s…',
            'tile.arNoCandidate': 'Keine freie gefolgte Cam · neu in {sec}s',
            'tile.arPinned': '📌 Angepinnt – Auto-Replace pausiert',

            // Room Status Labels
            'status.password': 'Passwort',
            'status.public': 'Public',
            'status.hiddenWatching': 'Ticket (aktiv)',
            'status.privateWatching': 'Privat (aktiv)',
            'status.groupWatching': 'Group Show (aktiv)',
            'status.passwordWatching': 'Passwort (frei)',
            'status.watching': 'Aktiv',
            'status.away': 'Abwesend',
            'status.private': 'Privat',
            'status.hidden': 'Ticket / Hidden',
            'status.group': 'Group Show',
            'status.offline': 'Offline',
            'status.connecting': 'Verbindet…',

            // Tab Title
            'title.mv': 'Multi-View',
        },
    };

    const LOCALE_KEY = 'uiLocale';
    const SUPPORTED_LOCALES = ['auto', 'en', 'de'];

    function detectBrowserLocale() {
        const lang = (navigator.language || DEFAULT_LOCALE).toLowerCase().split('-')[0];
        return I18N[lang] ? lang : DEFAULT_LOCALE;
    }

    function normalizeLocalePref(raw) {
        const val = typeof raw === 'string' ? raw.trim().toLowerCase() : 'auto';
        return SUPPORTED_LOCALES.includes(val) ? val : 'auto';
    }

    let uiLocalePref = normalizeLocalePref(GM_getValue(LOCALE_KEY, 'auto'));

    function activeLocale() {
        return uiLocalePref === 'auto' ? detectBrowserLocale() : (I18N[uiLocalePref] ? uiLocalePref : DEFAULT_LOCALE);
    }

    function t(key, vars = null) {
        const locale = activeLocale();
        const dict = I18N[locale] || I18N[DEFAULT_LOCALE];
        let str = dict[key] ?? I18N[DEFAULT_LOCALE][key] ?? key;
        if (vars) {
            str = str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : ''));
        }
        return str;
    }

    // Both room lists and the player can change without a page reload.
    const DEFAULT_CARD_WIDTH = 320; // default preferred minimum in CSS pixels
    const MIN_CARD_WIDTH = 160;
    const MAX_CARD_WIDTH = 640;
    const CARD_WIDTH_STEP = 10;
    const CARD_WIDTH_KEY = 'cardWidth';
    const HIDDEN_BADGES_KEY = 'hiddenRoomBadges';
    const HIDDEN_GENDERS_KEY = 'hiddenRoomGenders';
    const EXCLUDED_KEYWORDS_KEY = 'excludedRoomKeywords';
    const MIN_VIEWERS_KEY = 'filterMinViewers';
    const MAX_VIEWERS_KEY = 'filterMaxViewers';
    const HIDE_FOLLOWED_KEY = 'filterHideFollowed';
    const HIDE_IN_MV_KEY = 'filterHideInMv';
    const LIST_SORT_KEY = 'listSortMode';
    const VALID_LIST_SORTS = new Set(['default', 'viewers_desc', 'viewers_asc', 'uptime_asc', 'uptime_desc', 'name_asc']);
    const MAX_EXCLUDED_KEYWORDS = 100;
    const ROOM_STATUS_BADGES = [
        {
            id: 'gaming',
            labelKey: 'badge.gaming',
            color: '#7f26b1',
            selector: '.thumbnail_label_c_gaming, .RoomCardLabelPill--gaming',
        },
        {
            id: 'promoted',
            labelKey: 'badge.promoted',
            color: '#0471a1',
            selector: '.thumbnail_label_c_promoted, .RoomCardLabelPill--promoted',
        },
        {
            id: 'new',
            labelKey: 'badge.new',
            color: '#71b404',
            selector: '.thumbnail_label_c_new, .RoomCardLabelPill--new',
        },
        {
            id: 'private',
            labelKey: 'badge.private',
            color: '#cc0000',
            selector: '.thumbnail_label_c_private_show, .privateSpyBadge.spyTokens, .RoomCardLabelPill--private:not([href*="private_price"]), .RoomCardLabelPill--spy',
        },
        {
            id: 'exhib',
            labelKey: 'badge.exhib',
            color: '#6d85b5',
            selector: '.thumbnail_label_exhibitionist',
        },
        {
            id: 'recommended',
            labelKey: 'badge.recommended',
            color: '#0c6a93',
            selector: '.thumbnail_label_recommender',
        },
    ];
    const VALID_BADGE_IDS = new Set(ROOM_STATUS_BADGES.map((b) => b.id));
    const ROOM_GENDERS = [
        { id: 'f', labelKey: 'gender.f', color: '#e91e8c' },
        { id: 'm', labelKey: 'gender.m', color: '#2b82d9' },
        { id: 'c', labelKey: 'gender.c', color: '#e07b1a' },
        { id: 't', labelKey: 'gender.t', color: '#8b46d6' },
    ];
    const VALID_GENDER_IDS = new Set(ROOM_GENDERS.map((g) => g.id));
    const VIDEO_FILTERS_KEY = 'roomVideoFilters';
    const SAVE_ROOM_AUDIO_KEY = 'saveRoomAudioSettings';
    const ROOM_UID_MAP_KEY = 'roomUidBySlug';
    const MAX_UID_CACHE_ENTRIES = 1000;
    const MV_BUS_KEY = 'mvBusEvent';
    const MV_HOST_KEY = 'mvActiveHost';
    const MV_QUEUE_KEY = 'mvPendingQueue';
    const MV_ONLY_PUBLIC_KEY = 'mvOnlyPublic';
    const MV_AUTO_REPLACE_KEY = 'mvAutoReplace';
    const MV_AUTO_REPLACE_EXCLUDE_KEY = 'mvAutoReplaceExcluded';
    const MV_AR_OFFLINE_SEC_KEY = 'mvAutoReplaceOfflineSec';
    const MV_AR_PRIVATE_SEC_KEY = 'mvAutoReplacePrivateSec';
    const MV_HUD_AUTOHIDE_KEY = 'mvHudAutoHide';
    const MV_LAST_SESSION_KEY = 'mvLastSession';
    const MAX_MV_TILES = 10;
    const MV_HOST_TTL_MS = 25000;
    const MV_STALL_MS = 6500;
    const MV_CONNECT_TIMEOUT_MS = 15000;
    const MV_UNAVAILABLE_POLL_MS = 20000;
    const MV_RECONNECT_BACKOFF_MS = [1000, 2000, 5000, 10000, 30000];
    const MV_MAX_MEDIA_RECOVERIES = 2;
    const MV_MAX_LIVE_LAG_SEC = 6; // skip ahead when a resumed tile is further behind than this
    const FETCH_TIMEOUT_MS = 10000;
    const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
    const MAX_BACKUP_ENTRIES = 2000;
    const DEFAULT_AR_OFFLINE_SEC = 10;
    const DEFAULT_AR_PRIVATE_SEC = 60;
    const MIN_AR_OFFLINE_SEC = 5;
    const MAX_AR_OFFLINE_SEC = 300;
    const MIN_AR_PRIVATE_SEC = 10;
    const MAX_AR_PRIVATE_SEC = 600;

    function clampArOfflineSec(val) {
        const n = Number(val);
        if (!Number.isFinite(n)) return DEFAULT_AR_OFFLINE_SEC;
        return Math.min(MAX_AR_OFFLINE_SEC, Math.max(MIN_AR_OFFLINE_SEC, Math.round(n)));
    }

    function clampArPrivateSec(val) {
        const n = Number(val);
        if (!Number.isFinite(n)) return DEFAULT_AR_PRIVATE_SEC;
        return Math.min(MAX_AR_PRIVATE_SEC, Math.max(MIN_AR_PRIVATE_SEC, Math.round(n)));
    }

    let arOfflineSec = clampArOfflineSec(GM_getValue(MV_AR_OFFLINE_SEC_KEY, DEFAULT_AR_OFFLINE_SEC));
    let arPrivateSec = clampArPrivateSec(GM_getValue(MV_AR_PRIVATE_SEC_KEY, DEFAULT_AR_PRIVATE_SEC));
    const getAutoReplaceOfflineMs = () => arOfflineSec * 1000;
    const getAutoReplacePrivateMs = () => arPrivateSec * 1000;
    const ALL_THUMBNAILS = '.RoomCardGrid .RoomCardThumbnail[data-room]';
    const HOVER_DELAY_MS = 220;     // skip cards the pointer only crosses
    const STREAM_TIMEOUT_MS = 4500; // keep snapshots if live playback is slow
    const STREAM_STALL_MS = 2000;   // return to snapshots if playback stops
    const FRAME_DELAY_MS = 300;     // wait after each loaded frame
    // Match known list routes immediately (before the grid finishes rendering),
    // and fall back to detecting #roomlist_root .RoomCardGrid for any other list page.
    const LIST_PATH = /^\/(?:(?:[\w-]+-cams|tags?\/[^/]+)(?:\/.*)?|)?$/i;
    const FOLLOWED_ONLINE_PATH = /^\/followed-cams(?:\/(?!offline(?:\/|$)).*)?$/i;
    const THUMBNAIL = '#roomlist_root .RoomCardGrid .RoomCardThumbnail[data-room]';

    // How long the full page view stays without a running stream. Reconnects and
    // quality changes are shorter, private shows and going offline are not.
    const BLACK_LIMIT_MS = 3000;         // no picture / player stopped or emptied
    const FROZEN_LIMIT_MS = 5000;        // last picture still there, stream is stuck
    const HIDDEN_PLAYER_LIMIT_MS = 1500; // site hid the player wrapper (.vjs-hidden)
    const TAB_WAKE_GRACE_MS = 1500;      // max grace after switching back to a hidden tab
    const RECOVERY_MS = 3500;            // continuous playback needed after a stall timeout

    // A running video sends progress about four times a second. After this time
    // without any, another running video may take over at once.
    const STALLED_MS = 1000;

    // A pause this soon after a click on the video or a key press is the user's.
    const USER_INPUT_MS = 1000;

    const CHECK_INTERVAL_MS = 1000;
    const PRIVATE_POLL_MS = 12000;          // poll room_status while waiting out a private show
    const PRIVATE_RECONNECT_GRACE_MS = 4500; // let Chaturbate's own player recover first
    const RECONNECT_COOLDOWN_MS = 30000;    // guard against rapid reload loops

    // true: writes to the console (F12) what the script sees and decides.
    const DEBUG = false;

    // A fallback for players without the site's usual #chat-player wrapper.
    const MIN_VIDEO_WIDTH = 300;

    // Rooms are a single path segment. User names consist of letters, digits and
    // underscores, so list pages such as /followed-cams/ do not match.
    const ROOM_PATH = /^\/(\w+)\/?$/;

    // Addresses that look like a room but may contain other videos, plus JS Object prototype keys.
    const NOT_ROOMS = ['discover', 'fullvideo', 'messages', 'my_collection', 'photo_videos'];
    const RESERVED_SLUGS = new Set([
        ...NOT_ROOMS,
        '__proto__', 'constructor', 'prototype',
        'tostring', 'valueof', 'hasownproperty', 'isprototypeof', 'propertyisenumerable', 'tolocalestring',
    ]);

    function isValidRoomSlug(raw) {
        if (typeof raw !== 'string') return false;
        const slug = raw.trim().toLowerCase();
        return /^\w+$/.test(slug) && !RESERVED_SLUGS.has(slug);
    }

    function createNullObj(raw) {
        const out = Object.create(null);
        if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
            for (const key of Object.keys(raw)) {
                if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
                out[key] = raw[key];
            }
        }
        return out;
    }

    function toPlainObject(nullObj) {
        const plain = {};
        for (const key of Object.keys(nullObj)) {
            plain[key] = nullObj[key];
        }
        return plain;
    }

    async function fetchWithTimeout(url, options = {}, timeoutMs = FETCH_TIMEOUT_MS) {
        const controller = new AbortController();
        const outerSignal = options.signal;
        const onOuterAbort = () => controller.abort();
        if (outerSignal) {
            if (outerSignal.aborted) {
                controller.abort();
            } else {
                outerSignal.addEventListener('abort', onOuterAbort, { once: true });
            }
        }
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            return await fetch(url, { ...options, signal: controller.signal });
        } finally {
            clearTimeout(timer);
            outerSignal?.removeEventListener('abort', onOuterAbort);
        }
    }

    // Recorded clips (e.g. in a profile) are plain files, live streams are not.
    const CLIP_URL = /^https?:[^?#]+\.(?:mp4|m4v|mov|webm)(?:[?#]|$)/i;

    // z-index 999 covers the page but not the dialogs of the site.
    const ATTRIBUTE = 'data-full-page-video';
    const CSS = `
        html[data-fpv-list] #roomlist_root .RoomCardGrid {
            grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--fpv-card-width, ${DEFAULT_CARD_WIDTH}px)), 1fr)) !important;
        }
        html[data-fpv-list] #roomlist_root .RoomCardGrid > .RoomCard {
            width: auto !important;
            min-width: 0;
            justify-self: stretch;
            contain: layout style;
        }
        html[data-fpv-followed] #roomlist_root .RoomCardGrid > .RoomCard[data-fpv-private-sort] {
            order: 1;
        }
        html[data-fpv-list] #roomlist_root .RoomCardGrid > .RoomCard[data-fpv-filtered] {
            display: none !important;
        }
        html[data-fpv-list][data-fpv-filters-active] [data-testid="filter-button"] {
            position: relative;
        }
        html[data-fpv-list][data-fpv-filters-active] [data-testid="filter-button"]::after {
            content: '';
            position: absolute;
            top: 4px;
            right: 4px;
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background: #4cc2ff;
            box-shadow: 0 0 0 1.5px rgba(12, 20, 30, 0.85);
            pointer-events: none;
        }
        #fpv-badge-filter-section .fpv-bf-hdr,
        #fpv-extra-filter-section .fpv-bf-hdr {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding-right: 16px;
        }
        #fpv-badge-filter-section .fpv-bf-hdr {
            padding-right: 28px;
        }
        #fpv-badge-filter-section .fpv-bf-reset,
        #fpv-extra-filter-section .fpv-bf-reset {
            all: initial;
            color: #0c6a93;
            font: 500 11px/1 UbuntuRegular, Arial, Helvetica, sans-serif;
            text-transform: none;
            letter-spacing: 0;
            cursor: pointer;
        }
        #fpv-badge-filter-section .fpv-bf-reset:hover,
        #fpv-extra-filter-section .fpv-bf-reset:hover {
            text-decoration: underline;
        }
        .darkmode #fpv-badge-filter-section .fpv-bf-reset,
        .darkmode #fpv-extra-filter-section .fpv-bf-reset {
            color: #68b5f0;
        }
        #fpv-badge-filter-section .fpv-bf-reset[hidden],
        #fpv-extra-filter-section .fpv-bf-reset[hidden] {
            display: none !important;
        }
        #fpv-badge-filter-section .fpv-bf-list,
        #fpv-extra-filter-section .fpv-bf-list {
            display: flex;
            flex-direction: column;
            gap: 5px;
            padding-right: 16px;
        }
        #fpv-badge-filter-section .fpv-bf-item,
        #fpv-extra-filter-section .fpv-bf-item {
            display: flex;
            align-items: center;
            gap: 7px;
            padding: 5px 8px;
            border-radius: 5px;
            border: 1px solid #d9d9d9;
            background: rgba(12, 106, 147, 0.04);
            color: #2b2b2b;
            font: 500 12px/1.2 UbuntuRegular, Arial, Helvetica, sans-serif;
            cursor: pointer;
            user-select: none;
            transition: background 0.12s ease, border-color 0.12s ease, opacity 0.12s ease;
        }
        #fpv-badge-filter-section .fpv-bf-item:hover,
        #fpv-extra-filter-section .fpv-bf-item:hover {
            border-color: #0c6a93;
            background: rgba(12, 106, 147, 0.1);
        }
        #fpv-badge-filter-section .fpv-bf-item[data-hidden-badge] {
            opacity: 0.58;
            background: transparent;
            border-style: dashed;
        }
        #fpv-badge-filter-section .fpv-bf-item[data-hidden-badge] .fpv-bf-name {
            text-decoration: line-through;
        }
        #fpv-extra-filter-section .fpv-bf-item[data-active-filter] {
            border-color: #0c6a93;
            background: rgba(12, 106, 147, 0.14);
        }
        #fpv-extra-filter-section .fpv-bf-item[data-disabled] {
            opacity: 0.45;
            cursor: not-allowed;
        }
        .darkmode #fpv-badge-filter-section .fpv-bf-item,
        .darkmode #fpv-extra-filter-section .fpv-bf-item {
            border-color: #2d3e50;
            background: rgba(104, 181, 240, 0.07);
            color: #dce6f0;
        }
        .darkmode #fpv-badge-filter-section .fpv-bf-item:hover,
        .darkmode #fpv-extra-filter-section .fpv-bf-item:hover {
            border-color: #68b5f0;
            background: rgba(104, 181, 240, 0.15);
        }
        .darkmode #fpv-badge-filter-section .fpv-bf-item[data-hidden-badge] {
            background: transparent;
            border-color: rgba(45, 62, 80, 0.85);
            color: #8c9aab;
        }
        .darkmode #fpv-extra-filter-section .fpv-bf-item[data-active-filter] {
            border-color: #68b5f0;
            background: rgba(104, 181, 240, 0.2);
            color: #fff;
        }
        #fpv-badge-filter-section .fpv-bf-cb,
        #fpv-extra-filter-section .fpv-bf-cb {
            margin: 0;
            width: 14px;
            height: 14px;
            accent-color: #0c6a93;
            cursor: pointer;
            flex-shrink: 0;
        }
        .darkmode #fpv-badge-filter-section .fpv-bf-cb,
        .darkmode #fpv-extra-filter-section .fpv-bf-cb {
            accent-color: #68b5f0;
        }
        #fpv-badge-filter-section .fpv-bf-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            flex-shrink: 0;
        }
        #fpv-badge-filter-section .fpv-bf-name,
        #fpv-extra-filter-section .fpv-bf-name {
            flex: 1 1 auto;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        #fpv-badge-filter-section .fpv-bf-count,
        #fpv-extra-filter-section .fpv-bf-count {
            font-size: 11px;
            font-variant-numeric: tabular-nums;
            color: #777;
            flex-shrink: 0;
        }
        .darkmode #fpv-badge-filter-section .fpv-bf-count,
        .darkmode #fpv-extra-filter-section .fpv-bf-count {
            color: #8496aa;
        }
        #fpv-badge-filter-section .fpv-bf-summary,
        #fpv-extra-filter-section .fpv-bf-summary {
            margin-top: 7px;
            padding-right: 16px;
            font-size: 11px;
            color: #0c6a93;
            font-variant-numeric: tabular-nums;
        }
        .darkmode #fpv-badge-filter-section .fpv-bf-summary,
        .darkmode #fpv-extra-filter-section .fpv-bf-summary {
            color: #68b5f0;
        }
        #fpv-badge-filter-section .fpv-bf-summary[hidden],
        #fpv-extra-filter-section .fpv-bf-summary[hidden] {
            display: none !important;
        }
        #fpv-extra-filter-section .fpv-ef-group {
            margin-top: 10px;
            padding-right: 16px;
            display: flex;
            flex-direction: column;
            gap: 5px;
        }
        #fpv-extra-filter-section .fpv-ef-sublabel {
            font: 600 11px/1.2 UbuntuMedium, Arial, Helvetica, sans-serif;
            color: #555;
        }
        .darkmode #fpv-extra-filter-section .fpv-ef-sublabel {
            color: #a3b3c4;
        }
        #fpv-extra-filter-section .fpv-ef-gender-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 5px;
        }
        #fpv-extra-filter-section .fpv-ef-gender-grid .fpv-bf-item {
            padding: 4px 6px;
            gap: 5px;
        }
        #fpv-extra-filter-section .fpv-ef-gender-grid .fpv-bf-dot {
            width: 7px;
            height: 7px;
            border-radius: 50%;
            flex-shrink: 0;
        }
        #fpv-extra-filter-section .fpv-ef-gender-grid .fpv-bf-item[data-hidden-gender] {
            opacity: 0.58;
            background: transparent;
            border-style: dashed;
        }
        #fpv-extra-filter-section .fpv-ef-gender-grid .fpv-bf-item[data-hidden-gender] .fpv-bf-name {
            text-decoration: line-through;
        }
        .darkmode #fpv-extra-filter-section .fpv-ef-gender-grid .fpv-bf-item[data-hidden-gender] {
            background: transparent;
            border-color: rgba(45, 62, 80, 0.85);
            color: #8c9aab;
        }
        #fpv-extra-filter-section .fpv-ef-range {
            display: flex;
            align-items: center;
            gap: 6px;
        }
        #fpv-extra-filter-section .fpv-ef-input {
            all: initial;
            box-sizing: border-box;
            flex: 1 1 0;
            min-width: 0;
            height: 27px;
            padding: 0 8px;
            border-radius: 5px;
            border: 1px solid #cfcfcf;
            background: #fff;
            color: #222;
            font: 400 12px/1 UbuntuRegular, Arial, Helvetica, sans-serif;
            font-variant-numeric: tabular-nums;
        }
        #fpv-extra-filter-section .fpv-ef-input:focus {
            border-color: #0c6a93;
        }
        .darkmode #fpv-extra-filter-section .fpv-ef-input {
            border-color: #2d3e50;
            background: #17202a;
            color: #e6eef7;
        }
        .darkmode #fpv-extra-filter-section .fpv-ef-input:focus {
            border-color: #68b5f0;
        }
        #fpv-extra-filter-section .fpv-ef-select {
            box-sizing: border-box;
            width: 100%;
            height: 27px;
            padding: 0 7px;
            border-radius: 5px;
            border: 1px solid #cfcfcf;
            background: #fff;
            color: #222;
            font: 400 12px/1 UbuntuRegular, Arial, Helvetica, sans-serif;
            cursor: pointer;
            color-scheme: light;
        }
        #fpv-extra-filter-section .fpv-ef-select:focus {
            outline: none;
            border-color: #0c6a93;
        }
        .darkmode #fpv-extra-filter-section .fpv-ef-select {
            border-color: #2d3e50;
            background: #17202a;
            color: #e6eef7;
            color-scheme: dark;
        }
        .darkmode #fpv-extra-filter-section .fpv-ef-select:focus {
            border-color: #68b5f0;
        }
        #fpv-extra-filter-section .fpv-ef-sep {
            font-size: 11px;
            color: #777;
            flex-shrink: 0;
        }
        .darkmode #fpv-extra-filter-section .fpv-ef-sep {
            color: #8496aa;
        }
        #fpv-extra-filter-section .fpv-ef-kw-form {
            display: flex;
            gap: 5px;
        }
        #fpv-extra-filter-section .fpv-ef-add-btn {
            all: initial;
            box-sizing: border-box;
            width: 27px;
            height: 27px;
            border-radius: 5px;
            border: 1px solid #0c6a93;
            background: #0c6a93;
            color: #fff;
            font: 700 14px/1 system-ui, Arial, sans-serif;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            flex-shrink: 0;
        }
        #fpv-extra-filter-section .fpv-ef-add-btn:hover {
            background: #0f82b5;
        }
        .darkmode #fpv-extra-filter-section .fpv-ef-add-btn {
            border-color: #4aa3df;
            background: #146a9c;
        }
        .darkmode #fpv-extra-filter-section .fpv-ef-add-btn:hover {
            background: #1a83bf;
        }
        #fpv-extra-filter-section .fpv-ef-chips {
            display: flex;
            flex-wrap: wrap;
            gap: 4px;
            margin-top: 2px;
        }
        #fpv-extra-filter-section .fpv-ef-chips:empty {
            display: none;
        }
        #fpv-extra-filter-section .fpv-ef-chip {
            all: initial;
            box-sizing: border-box;
            padding: 3px 7px;
            border-radius: 999px;
            border: 1px solid rgba(204, 51, 68, 0.45);
            background: rgba(204, 51, 68, 0.1);
            color: #a61c2b;
            font: 600 11px/1.2 UbuntuRegular, system-ui, Arial, sans-serif;
            display: inline-flex;
            align-items: center;
            gap: 4px;
            cursor: pointer;
            max-width: 100%;
            word-break: break-all;
        }
        #fpv-extra-filter-section .fpv-ef-chip:hover {
            background: rgba(204, 51, 68, 0.22);
        }
        .darkmode #fpv-extra-filter-section .fpv-ef-chip {
            border-color: rgba(255, 118, 118, 0.45);
            background: rgba(215, 58, 73, 0.18);
            color: #ffd0d4;
        }
        .darkmode #fpv-extra-filter-section .fpv-ef-chip:hover {
            background: rgba(215, 58, 73, 0.34);
            color: #fff;
        }
        #fpv-tag-ctx-menu {
            position: fixed;
            z-index: 2147483647;
            min-width: 224px;
            max-width: 300px;
            padding: 6px;
            border-radius: 10px;
            border: 1px solid rgba(0, 0, 0, 0.14);
            background: rgba(255, 255, 255, 0.98);
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.22);
            color: #1f2933;
            font: 500 12px/1.3 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            user-select: none;
            box-sizing: border-box;
        }
        #fpv-tag-ctx-menu[hidden] {
            display: none !important;
        }
        .darkmode #fpv-tag-ctx-menu {
            border-color: rgba(255, 255, 255, 0.16);
            background: rgba(15, 20, 28, 0.96);
            box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6);
            color: #eaf0f7;
        }
        .fpv-tag-ctx-hdr {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding: 4px 8px 6px;
            margin-bottom: 4px;
            border-bottom: 1px solid rgba(0, 0, 0, 0.08);
            font-weight: 700;
            font-size: 12px;
            color: #0c6a93;
        }
        .darkmode .fpv-tag-ctx-hdr {
            border-bottom-color: rgba(255, 255, 255, 0.1);
            color: #68b5f0;
        }
        .fpv-tag-ctx-tag {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .fpv-tag-ctx-cnt {
            font-size: 11px;
            font-weight: 500;
            color: #6b7785;
            flex-shrink: 0;
            font-variant-numeric: tabular-nums;
        }
        .darkmode .fpv-tag-ctx-cnt {
            color: #8fa1b5;
        }
        .fpv-tag-ctx-btn {
            all: initial;
            box-sizing: border-box;
            width: 100%;
            padding: 6px 8px;
            border-radius: 6px;
            color: inherit;
            font: 500 12px/1.25 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            text-align: left;
            display: flex;
            align-items: center;
            gap: 6px;
            cursor: pointer;
            transition: background 0.1s ease, color 0.1s ease;
        }
        .fpv-tag-ctx-btn:hover {
            background: rgba(12, 106, 147, 0.12);
            color: #0a577a;
        }
        .darkmode .fpv-tag-ctx-btn:hover {
            background: rgba(104, 181, 240, 0.16);
            color: #fff;
        }
        .fpv-tag-ctx-btn[data-danger]:hover {
            background: rgba(215, 58, 73, 0.14);
            color: #b51f2e;
        }
        .darkmode .fpv-tag-ctx-btn[data-danger]:hover {
            background: rgba(215, 58, 73, 0.24);
            color: #ffd0d4;
        }
        .fpv-tag-ctx-sep {
            height: 1px;
            margin: 4px 4px;
            background: rgba(0, 0, 0, 0.08);
        }
        .darkmode .fpv-tag-ctx-sep {
            background: rgba(255, 255, 255, 0.1);
        }
        .fpv-tag-ctx-hint {
            padding: 4px 8px 2px;
            font-size: 10px;
            color: #7c8794;
        }
        .darkmode .fpv-tag-ctx-hint {
            color: #708296;
        }
        html[data-fpv-list] #roomlist_root .RoomCardThumbnail {
            width: 100% !important;
            height: auto !important;
            aspect-ratio: 16 / 9;
            position: relative;
        }
        html[data-fpv-list] #roomlist_root .RoomCardThumbnail__image,
        html[data-fpv-list] #roomlist_root .fpv-preview {
            width: 100% !important;
            height: 100% !important;
            object-fit: contain;
        }
        #roomlist_root .RoomCardThumbnail > .fpv-preview {
            position: absolute;
            inset: 0;
            background: #000;
            pointer-events: none;
        }
        html body [${ATTRIBUTE}][${ATTRIBUTE}][${ATTRIBUTE}],
        html body [${ATTRIBUTE}][${ATTRIBUTE}][${ATTRIBUTE}] > video {
            inset: 0 !important;
            width: 100% !important;
            height: 100% !important;
            min-width: 0 !important;
            min-height: 0 !important;
            max-width: none !important;
            max-height: none !important;
            aspect-ratio: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 0 !important;
            box-sizing: border-box !important;
            translate: none !important;
            scale: none !important;
            rotate: none !important;
            clip-path: none !important;
        }
        html body [${ATTRIBUTE}][${ATTRIBUTE}][${ATTRIBUTE}] {
            position: fixed !important;
            display: block !important;
            overflow: hidden !important;
            z-index: 999 !important;
            background: #000 !important;
            transform: none !important;
        }
        html body [${ATTRIBUTE}][${ATTRIBUTE}][${ATTRIBUTE}] > video {
            position: absolute !important;
            display: block !important;
            margin: auto !important;
            object-fit: contain !important;
            object-position: center !important;
            transform-origin: center center !important;
            background: transparent !important;
            z-index: 2147483647 !important;
        }
        html[data-fpv-room-active] [data-fpv-ancestor] {
            transform: none !important;
            translate: none !important;
            scale: none !important;
            rotate: none !important;
            filter: none !important;
            backdrop-filter: none !important;
            perspective: none !important;
            contain: none !important;
            will-change: auto !important;
            clip-path: none !important;
            mask: none !important;
        }
        html[data-fpv-room-active], html[data-fpv-room-active] > body {
            overflow: hidden !important;
        }
        html[data-fpv-room-active] [${ATTRIBUTE}] > video::-webkit-media-controls {
            display: none !important;
        }
        #fpv-hud {
            position: fixed;
            top: 6px;
            right: 6px;
            z-index: 2147483646;
            display: flex;
            align-items: center;
            gap: 6px;
            opacity: 0.45;
            transition: opacity 0.18s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.18s ease;
            font: 500 12px/1 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            user-select: none;
        }
        #fpv-hud:hover,
        #fpv-hud[data-open],
        #fpv-hud[data-mv-open],
        html[data-fpv-room-active] #fpv-hud {
            opacity: 1;
        }
        html[data-fpv-room-active][data-fpv-room-idle] #fpv-hud:not(:hover):not([data-open]),
        html[data-fpv-room-active][data-fpv-room-idle] #fpv-room-identity:not(:hover),
        html[data-fpv-room-active][data-fpv-room-idle] #fpv-room-subject:not(:hover) {
            opacity: 0;
        }
        #fpv-hud[data-mv-open] {
            top: 4px;
            right: 8px;
            transition: none;
        }
        #fpv-hud[data-mv-open][data-hud-hidden] {
            padding: 4px 6px;
            border-radius: 10px;
            background: rgba(10, 14, 20, 0.95);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.65);
        }
        #fpv-hud[data-mv-open][data-hud-hidden]:not([data-hud-peek]):not([data-open]):not(:hover) {
            display: none;
        }
        #fpv-hud-reveal {
            position: fixed;
            top: 0;
            right: 0;
            z-index: 2147483645;
            width: 240px;
            height: 14px;
            cursor: pointer;
        }
        #fpv-hud-reveal[hidden] {
            display: none !important;
        }
        #fpv-hud-reveal::after {
            content: '';
            position: absolute;
            top: 2px;
            right: 16px;
            width: 56px;
            height: 4px;
            border-radius: 3px;
            background: rgba(255, 255, 255, 0.26);
            box-shadow: 0 1px 4px rgba(0, 0, 0, 0.65);
        }
        #fpv-hud-reveal:hover::after {
            width: 72px;
            background: rgba(76, 194, 255, 0.85);
        }
        #fpv-hud-reveal[data-hud-peek]::after {
            opacity: 0;
        }
        #fpv-hud[data-mv-solo][data-solo-idle]:not(:hover):not([data-open]):not([data-hud-hidden]) {
            opacity: 0.25;
        }
        .fpv-hud-btn,
        #full-page-video-toggle {
            all: initial;
            box-sizing: border-box;
            height: 32px;
            min-width: 32px;
            padding: 0 8px;
            border: 1px solid rgba(255, 255, 255, 0.24);
            border-radius: 999px;
            background: rgba(16, 20, 26, 0.92);
            color: #f3f6fa;
            font: 500 12px/1 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            cursor: pointer;
            user-select: none;
            white-space: nowrap;
        }
        #full-page-video-toggle {
            width: 32px;
            padding: 0;
        }
        .fpv-hud-btn[hidden],
        #full-page-video-toggle[hidden],
        #fpv-hud[data-mv-open] > #full-page-video-toggle,
        #fpv-hud[data-mv-open] > #fpv-send-mv-btn,
        #fpv-hud[data-mv-open] > #fpv-open-mv-btn,
        #fpv-hud[data-mv-open] > #fpv-room-vol-wrap,
        #fpv-room-identity[hidden],
        #fpv-room-subject[hidden],
        #fpv-room-follow-btn[hidden],
        #fpv-room-vol-wrap[hidden],
        .fpv-mv-tbtn[hidden],
        .fpv-mv-qbtn[hidden],
        #fpv-list-mv-btn[hidden] {
            display: none !important;
        }
        .fpv-hud-btn:hover,
        #full-page-video-toggle:hover {
            background: rgba(30, 38, 50, 0.95);
            border-color: rgba(255, 255, 255, 0.5);
        }
        .fpv-hud-btn[data-active] {
            border-color: #4cc2ff;
            color: #7ad4ff;
            background: rgba(14, 45, 68, 0.88);
        }
        #fpv-room-identity {
            position: fixed;
            top: 6px;
            left: 6px;
            z-index: 2147483646;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            height: 32px;
            max-width: min(320px, calc(100vw - 440px));
            padding: 0 4px 0 12px;
            border: 1px solid rgba(255, 255, 255, 0.24);
            border-radius: 999px;
            background: rgba(16, 20, 26, 0.92);
            color: #f3f6fa;
            font: 600 12px/1 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            user-select: none;
            box-sizing: border-box;
            opacity: 1;
            transition: opacity 0.18s ease, background-color 0.18s ease, border-color 0.18s ease;
        }
        #fpv-room-identity:hover {
            opacity: 1;
            background: rgba(24, 30, 40, 0.95);
            border-color: rgba(255, 255, 255, 0.42);
        }
        #fpv-room-name {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            min-width: 0;
        }
        #fpv-room-subject {
            position: fixed;
            right: 10px;
            bottom: 10px;
            z-index: 2147483646;
            max-width: min(68vw, 760px);
            padding: 5px 11px;
            border: 1px solid rgba(255, 255, 255, 0.22);
            border-radius: 12px;
            background: rgba(16, 20, 26, 0.92);
            color: #eef4fb;
            font: 500 12px/1.35 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            user-select: text;
            box-sizing: border-box;
            opacity: 1;
            transition: opacity 0.18s ease, background-color 0.18s ease, border-color 0.18s ease;
        }
        #fpv-room-subject:hover {
            opacity: 1;
            background: rgba(24, 30, 40, 0.95);
            border-color: rgba(255, 255, 255, 0.42);
        }
        #fpv-room-subject-text {
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            line-clamp: 2;
            overflow: hidden;
            overflow-wrap: anywhere;
        }
        #fpv-room-subject-tip {
            position: absolute;
            bottom: calc(100% + 6px);
            right: 0;
            width: max-content;
            max-width: min(640px, calc(100vw - 24px));
            box-sizing: border-box;
            z-index: 12;
            padding: 7px 11px;
            border-radius: 8px;
            border: 1px solid rgba(255, 255, 255, 0.2);
            background: rgba(10, 14, 20, 0.96);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.65);
            color: #eef4fb;
            font: 500 12px/1.45 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            white-space: normal;
            overflow-wrap: anywhere;
            pointer-events: none;
            display: none;
        }
        #fpv-room-subject:hover #fpv-room-subject-tip {
            display: block;
        }
        #fpv-room-subject[data-full] #fpv-room-subject-tip {
            display: none !important;
        }
        #fpv-room-follow-btn {
            width: 24px;
            min-width: 24px;
            height: 24px;
            padding: 0;
            border-color: transparent;
            background: rgba(255, 255, 255, 0.08);
            flex-shrink: 0;
        }
        #fpv-room-follow-btn:hover {
            background: rgba(255, 255, 255, 0.2);
            border-color: rgba(255, 255, 255, 0.4);
        }
        #fpv-room-follow-btn svg {
            width: 14px;
            height: 14px;
            fill: none;
            stroke: currentColor;
            stroke-width: 1.9;
            stroke-linecap: round;
            stroke-linejoin: round;
            pointer-events: none;
        }
        #fpv-room-follow-btn[data-following] {
            border-color: rgba(244, 63, 94, 0.72);
            background: rgba(190, 24, 68, 0.88);
            color: #fff;
        }
        #fpv-room-follow-btn[data-following]:hover {
            border-color: rgba(251, 113, 133, 0.95);
            background: rgba(225, 29, 72, 0.95);
        }
        #fpv-room-follow-btn[data-following] svg {
            fill: #ff5c7c;
            stroke: #fff;
        }
        #fpv-room-follow-btn[data-follow-unknown] {
            opacity: 0.75;
        }
        #fpv-room-follow-btn[data-busy] {
            opacity: 0.5;
            pointer-events: none;
        }
        #fpv-room-vol-wrap {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            height: 32px;
            padding: 0 10px 0 4px;
            border: 1px solid rgba(255, 255, 255, 0.24);
            border-radius: 999px;
            background: rgba(16, 20, 26, 0.92);
            color: #e9eff7;
            box-sizing: border-box;
        }
        #fpv-room-vol-wrap:hover {
            background: rgba(30, 38, 50, 0.95);
            border-color: rgba(255, 255, 255, 0.45);
        }
        #fpv-room-mute-btn {
            all: initial;
            box-sizing: border-box;
            width: 24px;
            height: 24px;
            border-radius: 999px;
            color: #e9eff7;
            font: 600 13px/1 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
        }
        #fpv-room-mute-btn:hover {
            background: rgba(255, 255, 255, 0.14);
        }
        #fpv-room-vol-slider {
            width: 78px;
            margin: 0;
            accent-color: #4cc2ff;
            cursor: pointer;
        }
        #fpv-room-vol-slider[data-boost] {
            accent-color: #f6b94c;
        }
        #fpv-room-vol-val {
            min-width: 34px;
            text-align: right;
            font: 600 11px/1 ui-monospace, SFMono-Regular, Consolas, Menlo, monospace;
            font-variant-numeric: tabular-nums;
            color: #cfe4f5;
        }
        #fpv-room-vol-val[data-boost] {
            color: #f6b94c;
        }
        .fpv-hud-btn svg {
            width: 15px;
            height: 15px;
            flex-shrink: 0;
        }
        #fpv-filter-panel {
            position: fixed;
            top: 44px;
            right: 6px;
            z-index: 2147483646;
            width: 262px;
            padding: 12px 14px;
            border-radius: 12px;
            border: 1px solid rgba(255, 255, 255, 0.18);
            background: rgba(14, 18, 24, 0.96);
            box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
            color: #eef2f7;
            font: 500 12px/1.3 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            user-select: none;
        }
        #fpv-filter-panel[hidden] {
            display: none !important;
        }
        .fpv-filter-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            margin-bottom: 10px;
            padding-bottom: 8px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        #fpv-filter-title {
            font-weight: 600;
            font-size: 12px;
            color: #fff;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        #fpv-filter-reset {
            all: initial;
            padding: 3px 8px;
            border-radius: 6px;
            border: 1px solid rgba(255, 255, 255, 0.2);
            background: rgba(255, 255, 255, 0.07);
            color: #cdd6e2;
            font: 500 11px/1.2 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            cursor: pointer;
        }
        #fpv-filter-reset:hover {
            background: rgba(255, 255, 255, 0.16);
            color: #fff;
        }
        .fpv-filter-row {
            display: grid;
            grid-template-columns: 68px 1fr 38px;
            align-items: center;
            gap: 8px;
            margin-top: 8px;
        }
        .fpv-filter-label {
            color: #c2ccd8;
            font-size: 12px;
            cursor: pointer;
        }
        .fpv-filter-val {
            text-align: right;
            font-variant-numeric: tabular-nums;
            color: #8fa1b5;
            font-size: 11px;
            cursor: pointer;
        }
        .fpv-filter-slider {
            -webkit-appearance: none;
            appearance: none;
            width: 100%;
            height: 4px;
            margin: 0;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.2);
            outline: none;
            cursor: pointer;
        }
        .fpv-filter-slider::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 13px;
            height: 13px;
            border-radius: 50%;
            border: 0;
            background: #4cc2ff;
            cursor: pointer;
        }
        .fpv-filter-slider::-moz-range-thumb {
            width: 13px;
            height: 13px;
            border-radius: 50%;
            border: 0;
            background: #4cc2ff;
            cursor: pointer;
        }
        .fpv-transform-row {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 4px;
            margin-top: 10px;
        }
        .fpv-audio-section {
            margin-top: 11px;
            padding-top: 10px;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .fpv-audio-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
        }
        .fpv-audio-seg {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 3px;
            flex: 1 1 auto;
        }
        .fpv-audio-seg-btn {
            all: initial;
            box-sizing: border-box;
            padding: 5px 4px;
            border-radius: 6px;
            border: 1px solid rgba(255, 255, 255, 0.16);
            background: rgba(255, 255, 255, 0.05);
            color: #c2ccd8;
            font: 600 11px/1 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            text-align: center;
            cursor: pointer;
            white-space: nowrap;
            transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
        }
        .fpv-audio-seg-btn:hover {
            background: rgba(255, 255, 255, 0.14);
            color: #fff;
        }
        .fpv-audio-seg-btn[data-active] {
            border-color: #4cc2ff;
            background: rgba(14, 98, 145, 0.88);
            color: #fff;
        }
        .fpv-audio-comp-btn {
            all: initial;
            box-sizing: border-box;
            width: 100%;
            padding: 6px 9px;
            border-radius: 7px;
            border: 1px solid rgba(255, 255, 255, 0.16);
            background: rgba(255, 255, 255, 0.05);
            color: #c7d2de;
            font: 600 11px/1.2 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            cursor: pointer;
            transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
        }
        .fpv-audio-comp-btn:hover {
            background: rgba(255, 255, 255, 0.13);
            color: #fff;
        }
        .fpv-audio-comp-btn[data-on] {
            border-color: #4cc2ff;
            background: rgba(14, 98, 145, 0.85);
            color: #fff;
        }
        .fpv-audio-comp-state {
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 0.03em;
            text-transform: uppercase;
            opacity: 0.85;
        }
        .fpv-backup-btn {
            all: initial;
            box-sizing: border-box;
            padding: 6px 11px;
            border-radius: 7px;
            border: 1px solid rgba(255, 255, 255, 0.2);
            background: rgba(255, 255, 255, 0.07);
            color: #d6dfea;
            font: 600 12px/1.2 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            cursor: pointer;
            white-space: nowrap;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
        }
        .fpv-backup-btn:hover {
            background: rgba(255, 255, 255, 0.16);
            border-color: rgba(255, 255, 255, 0.35);
            color: #fff;
        }
        #fpv-settings-backdrop {
            position: fixed;
            inset: 0;
            z-index: 2147483647;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(3, 6, 10, 0.78);
            box-sizing: border-box;
            font: 500 12px/1.35 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            user-select: none;
        }
        #fpv-settings-backdrop[hidden] {
            display: none !important;
        }
        #fpv-settings-modal {
            width: 100%;
            max-width: 430px;
            max-height: calc(100vh - 40px);
            display: flex;
            flex-direction: column;
            border-radius: 14px;
            border: 1px solid rgba(255, 255, 255, 0.18);
            background: rgba(13, 18, 25, 0.97);
            box-shadow: 0 18px 50px rgba(0, 0, 0, 0.65);
            color: #eef3f8;
            overflow: hidden;
        }
        .fpv-settings-hdr {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 13px 16px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        .fpv-settings-title {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            font-size: 14px;
            font-weight: 700;
            color: #fff;
        }
        .fpv-settings-title svg {
            width: 16px;
            height: 16px;
            color: #4cc2ff;
        }
        .fpv-settings-close {
            all: initial;
            box-sizing: border-box;
            width: 26px;
            height: 26px;
            border-radius: 7px;
            border: 1px solid rgba(255, 255, 255, 0.16);
            background: rgba(255, 255, 255, 0.06);
            color: #cfd8e4;
            font: 600 12px/1 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
        }
        .fpv-settings-close:hover {
            background: rgba(255, 255, 255, 0.16);
            color: #fff;
        }
        .fpv-settings-body {
            overflow-y: auto;
            padding: 14px 16px 16px;
            display: flex;
            flex-direction: column;
            gap: 16px;
        }
        .fpv-settings-sec {
            display: flex;
            flex-direction: column;
            gap: 9px;
        }
        .fpv-settings-sec + .fpv-settings-sec {
            padding-top: 14px;
            border-top: 1px solid rgba(255, 255, 255, 0.09);
        }
        .fpv-settings-sec-hdr {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            color: #8fa1b5;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        .fpv-settings-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
        }
        .fpv-settings-label-wrap {
            display: flex;
            flex-direction: column;
            gap: 2px;
            min-width: 0;
        }
        .fpv-settings-label {
            color: #e4ebf4;
            font-size: 12px;
            font-weight: 600;
        }
        .fpv-settings-hint {
            color: #8496aa;
            font-size: 11px;
            line-height: 1.3;
        }
        .fpv-settings-seg {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 4px;
            width: 100%;
        }
        .fpv-settings-num-wrap {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            flex-shrink: 0;
        }
        .fpv-settings-num {
            all: initial;
            box-sizing: border-box;
            width: 66px;
            height: 28px;
            padding: 0 8px;
            border-radius: 7px;
            border: 1px solid rgba(255, 255, 255, 0.2);
            background: rgba(255, 255, 255, 0.07);
            color: #f3f7fb;
            font: 600 12px/1 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            text-align: right;
            font-variant-numeric: tabular-nums;
        }
        .fpv-settings-num:focus {
            border-color: #4cc2ff;
            background: rgba(255, 255, 255, 0.11);
        }
        .fpv-settings-unit {
            color: #8fa1b5;
            font-size: 11px;
        }
        .fpv-settings-chips {
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
            max-height: 92px;
            overflow-y: auto;
        }
        .fpv-settings-chip {
            all: initial;
            box-sizing: border-box;
            padding: 3px 8px;
            border-radius: 999px;
            border: 1px solid rgba(255, 118, 118, 0.45);
            background: rgba(215, 58, 73, 0.16);
            color: #ffd0d4;
            font: 600 11px/1.2 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            display: inline-flex;
            align-items: center;
            gap: 5px;
            cursor: pointer;
        }
        .fpv-settings-chip:hover {
            background: rgba(215, 58, 73, 0.32);
            border-color: rgba(255, 148, 148, 0.75);
            color: #fff;
        }
        .fpv-settings-backup-btns {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
        }
        .fpv-settings-link-btn {
            all: initial;
            color: #7ad4ff;
            font: 600 11px/1 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            cursor: pointer;
        }
        .fpv-settings-link-btn:hover {
            text-decoration: underline;
            color: #a8e4ff;
        }
        .fpv-settings-link-btn[hidden] {
            display: none !important;
        }
        .fpv-mv-stats {
            position: absolute;
            left: 8px;
            bottom: 8px;
            z-index: 4;
            padding: 2px 7px;
            border-radius: 5px;
            background: rgba(12, 16, 22, 0.86);
            border: 1px solid rgba(255, 255, 255, 0.16);
            color: #b7c8da;
            font: 500 10px/1.3 ui-monospace, SFMono-Regular, Consolas, Menlo, monospace;
            font-variant-numeric: tabular-nums;
            white-space: nowrap;
            cursor: default;
            opacity: 0;
            pointer-events: none;
        }
        .fpv-mv-tile:hover .fpv-mv-stats {
            opacity: 1;
            pointer-events: auto;
        }
        .fpv-mv-stats[hidden] {
            display: none !important;
        }
        .fpv-mv-stats[data-warn] {
            border-color: rgba(255, 196, 77, 0.55);
            color: #ffd37a;
        }
        .fpv-mv-stats-tip {
            position: absolute;
            bottom: calc(100% + 5px);
            left: 0;
            width: max-content;
            max-width: calc(100cqw - 16px);
            box-sizing: border-box;
            z-index: 12;
            padding: 6px 9px;
            border-radius: 7px;
            border: 1px solid rgba(255, 255, 255, 0.18);
            background: rgba(10, 14, 20, 0.96);
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.6);
            color: #e6eef7;
            font: 500 11px/1.4 ui-monospace, SFMono-Regular, Consolas, Menlo, monospace;
            font-variant-numeric: tabular-nums;
            white-space: normal;
            pointer-events: none;
            display: none;
        }
        .fpv-mv-stats:hover .fpv-mv-stats-tip {
            display: block;
        }
        .fpv-mv-subject {
            position: absolute;
            right: 8px;
            bottom: 8px;
            z-index: 4;
            max-width: min(62%, calc(100cqw - 150px));
            padding: 3px 8px;
            border-radius: 6px;
            background: rgba(12, 16, 22, 0.86);
            border: 1px solid rgba(255, 255, 255, 0.16);
            color: #e6eef7;
            font: 500 11px/1.35 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            cursor: default;
            user-select: text;
            opacity: 0;
            pointer-events: none;
            box-sizing: border-box;
        }
        .fpv-mv-subject-text {
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            line-clamp: 2;
            overflow: hidden;
            overflow-wrap: anywhere;
        }
        .fpv-mv-tile:hover .fpv-mv-subject {
            opacity: 1;
            pointer-events: auto;
        }
        .fpv-mv-subject[hidden] {
            display: none !important;
        }
        .fpv-mv-subject-tip {
            position: absolute;
            bottom: calc(100% + 5px);
            right: 0;
            width: max-content;
            max-width: min(460px, calc(100cqw - 16px));
            box-sizing: border-box;
            z-index: 12;
            padding: 7px 10px;
            border-radius: 7px;
            border: 1px solid rgba(255, 255, 255, 0.18);
            background: rgba(10, 14, 20, 0.96);
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.6);
            color: #eef4fb;
            font: 500 11.5px/1.45 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            white-space: normal;
            overflow-wrap: anywhere;
            pointer-events: none;
            display: none;
        }
        .fpv-mv-subject:hover .fpv-mv-subject-tip {
            display: block;
        }
        .fpv-mv-subject[data-full] .fpv-mv-subject-tip {
            display: none !important;
        }
        #fpv-stats-osd {
            position: fixed;
            top: 10px;
            left: 10px;
            z-index: 2147483646;
            padding: 8px 11px;
            border-radius: 9px;
            border: 1px solid rgba(255, 255, 255, 0.18);
            background: rgba(10, 14, 20, 0.94);
            color: #e6eef7;
            font: 500 11px/1.45 ui-monospace, SFMono-Regular, Consolas, Menlo, monospace;
            font-variant-numeric: tabular-nums;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
            pointer-events: none;
            user-select: none;
            white-space: pre;
        }
        #fpv-stats-osd[hidden] {
            display: none !important;
        }
        html[data-fpv-room-active] #fpv-stats-osd {
            top: 46px;
            left: 6px;
        }
        #fpv-card-size {
            flex: 0 0 auto;
            align-self: flex-start;
            height: 34px;
            margin-right: 16px;
            display: flex;
            align-items: center;
            gap: 8px;
            color: #525252;
            font: 500 12px/1 UbuntuMedium, UbuntuRegular, Arial, Helvetica, sans-serif;
            user-select: none;
            white-space: nowrap;
        }
        .DesktopHeaderContainer > #fpv-card-size {
            position: absolute;
            right: 24px;
            bottom: 0;
            height: 38px;
            margin-right: 0;
            z-index: 1;
        }
        .darkmode #fpv-card-size {
            color: #b3b3b3;
        }
        #fpv-card-size-icon {
            width: 14px;
            height: 14px;
            flex-shrink: 0;
            cursor: pointer;
            opacity: 0.85;
        }
        #fpv-card-size-icon:hover {
            opacity: 1;
            color: #222;
        }
        .darkmode #fpv-card-size-icon:hover {
            color: #fff;
        }
        #fpv-card-size-slider {
            -webkit-appearance: none;
            appearance: none;
            width: 120px;
            height: 4px;
            margin: 0;
            border-radius: 999px;
            background: #e0e0e0;
            outline: none;
            cursor: pointer;
        }
        .darkmode #fpv-card-size-slider {
            background: #2d3e50;
        }
        #fpv-card-size-slider::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 14px;
            height: 14px;
            border-radius: 50%;
            border: 0;
            background: #0c6a93;
            cursor: pointer;
            transition: transform 0.1s ease;
        }
        #fpv-card-size-slider::-webkit-slider-thumb:hover {
            transform: scale(1.15);
        }
        .darkmode #fpv-card-size-slider::-webkit-slider-thumb {
            background: #68b5f0;
        }
        #fpv-card-size-slider::-moz-range-thumb {
            width: 14px;
            height: 14px;
            border-radius: 50%;
            border: 0;
            background: #0c6a93;
            cursor: pointer;
        }
        .darkmode #fpv-card-size-slider::-moz-range-thumb {
            background: #68b5f0;
        }
        #fpv-card-size-value {
            min-width: 40px;
            text-align: right;
            font-variant-numeric: tabular-nums;
            cursor: pointer;
        }
        #fpv-list-mv-btn,
        #fpv-list-settings-btn {
            all: initial;
            box-sizing: border-box;
            height: 26px;
            padding: 0 10px;
            margin-left: 4px;
            border-radius: 6px;
            border: 1px solid rgba(12, 106, 147, 0.45);
            background: rgba(12, 106, 147, 0.12);
            color: #0c6a93;
            font: 600 12px/1 UbuntuMedium, system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            cursor: pointer;
            user-select: none;
            white-space: nowrap;
        }
        #fpv-list-settings-btn {
            width: 26px;
            padding: 0;
        }
        #fpv-list-mv-btn:hover,
        #fpv-list-settings-btn:hover {
            background: rgba(12, 106, 147, 0.22);
        }
        .darkmode #fpv-list-mv-btn,
        .darkmode #fpv-list-settings-btn {
            border-color: rgba(104, 181, 240, 0.45);
            background: rgba(104, 181, 240, 0.14);
            color: #7ec4f8;
        }
        .darkmode #fpv-list-mv-btn:hover,
        .darkmode #fpv-list-settings-btn:hover {
            background: rgba(104, 181, 240, 0.26);
        }
        #fpv-list-mv-btn svg,
        #fpv-list-settings-btn svg {
            width: 13px;
            height: 13px;
        }
        .RoomCardThumbnail[data-fpv-mv-badge]::after {
            content: attr(data-fpv-mv-badge);
            position: absolute;
            top: 6px;
            left: 6px;
            z-index: 6;
            padding: 2px 6px;
            border-radius: 5px;
            background: rgba(10, 122, 178, 0.92);
            color: #fff;
            font: 700 11px/1.2 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.45);
            pointer-events: none;
        }
        .RoomCardThumbnail__labelContainer[data-fpv-live-label]::before {
            content: attr(data-fpv-live-label);
            display: inline-block;
            vertical-align: baseline;
            margin: 0 2px;
            padding: 2px 6px;
            border-radius: 2px;
            background: #cc0000;
            color: #fff;
            font: 400 10px/normal UbuntuRegular, Arial, Helvetica, sans-serif;
            text-transform: uppercase;
            pointer-events: none;
        }
        .RoomCardThumbnail__labelContainer[data-fpv-live-label] > .thumbnail_label:empty {
            display: none;
        }
        .RoomCardThumbnail__labelContainer[data-fpv-live-replace-cb] > .thumbnail_label_c_private_show,
        .RoomCardThumbnail__labelContainer[data-fpv-live-replace-cb] > .RoomCardLabelPill--private:not([href*="private_price"]) {
            display: none;
        }
        .RoomCardThumbnail__labelContainer[data-fpv-live-status="away"]::before {
            background: #b8730e;
        }
        .RoomCardThumbnail__labelContainer[data-fpv-live-status="offline"]::before {
            background: #4e5663;
        }
        .RoomCardThumbnail[data-fpv-live-label]::before {
            content: attr(data-fpv-live-label);
            position: absolute;
            bottom: 4px;
            right: 5px;
            z-index: 6;
            padding: 2px 6px;
            border-radius: 2px;
            background: #cc0000;
            color: #fff;
            font: 400 10px/normal UbuntuRegular, Arial, Helvetica, sans-serif;
            text-transform: uppercase;
            pointer-events: none;
        }
        .RoomCardThumbnail[data-fpv-live-status="away"]::before {
            background: #b8730e;
        }
        .RoomCardThumbnail[data-fpv-live-status="offline"]::before {
            background: #4e5663;
        }
        #fpv-card-mv-float {
            all: initial;
            position: fixed;
            z-index: 99990;
            box-sizing: border-box;
            height: 24px;
            padding: 0 7px;
            border-radius: 6px;
            border: 1px solid rgba(255, 255, 255, 0.35);
            background: rgba(14, 19, 26, 0.94);
            color: #f2f6fa;
            font: 600 11px/1 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            display: inline-flex;
            align-items: center;
            gap: 4px;
            cursor: pointer;
            user-select: none;
            box-shadow: 0 3px 10px rgba(0, 0, 0, 0.45);
        }
        #fpv-card-mv-float[hidden] {
            display: none !important;
        }
        #fpv-card-mv-float:hover {
            background: rgba(14, 96, 142, 0.95);
            border-color: #6bd0ff;
            color: #fff;
        }
        #fpv-card-mv-float[data-active] {
            background: rgba(12, 118, 172, 0.95);
            border-color: #7ad4ff;
            color: #fff;
        }
        #fpv-mv-queue-bar {
            position: fixed;
            right: 16px;
            bottom: 16px;
            z-index: 2147483644;
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 8px 12px;
            border-radius: 10px;
            border: 1px solid rgba(76, 194, 255, 0.45);
            background: rgba(12, 17, 24, 0.96);
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
            color: #eef3f8;
            font: 500 12px/1.2 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            user-select: none;
        }
        #fpv-mv-queue-bar[hidden] {
            display: none !important;
        }
        #fpv-mv-queue-text {
            max-width: 280px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .fpv-mv-qbtn {
            all: initial;
            box-sizing: border-box;
            padding: 5px 10px;
            border-radius: 6px;
            border: 1px solid rgba(255, 255, 255, 0.2);
            background: rgba(255, 255, 255, 0.08);
            color: #e6edf5;
            font: 600 11px/1 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            cursor: pointer;
            user-select: none;
        }
        .fpv-mv-qbtn:hover {
            background: rgba(255, 255, 255, 0.16);
        }
        .fpv-mv-qbtn[data-primary] {
            border-color: #3db8ff;
            background: #0d74ab;
            color: #fff;
        }
        .fpv-mv-qbtn[data-primary]:hover {
            background: #1189c9;
        }
        #fpv-toast {
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 2147483647;
            padding: 8px 14px;
            border-radius: 999px;
            border: 1px solid rgba(122, 212, 255, 0.45);
            background: rgba(12, 18, 26, 0.96);
            color: #f2f7fc;
            font: 600 12px/1.2 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
            pointer-events: none;
        }
        #fpv-toast[hidden] {
            display: none !important;
        }
        html[data-fpv-mv-open],
        html[data-fpv-mv-open] > body {
            overflow: hidden !important;
        }
        html[data-fpv-mv-open] > body > :not(#fpv-multiview):not(#fpv-hud):not(#fpv-hud-reveal):not(#fpv-filter-panel):not(#fpv-settings-backdrop):not(#fpv-toast) {
            display: none !important;
        }
        #fpv-multiview {
            position: fixed;
            inset: 0;
            z-index: 2147483645;
            display: flex;
            width: 100vw;
            height: 100vh;
            padding-top: 40px;
            box-sizing: border-box;
            background: #05070a;
            color: #eef3f8;
            font: 500 12px/1.3 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
            user-select: none;
        }
        #fpv-multiview[hidden] {
            display: none !important;
        }
        #fpv-multiview[data-layout="solo"]:not([data-drawer-open]),
        #fpv-multiview[data-hud-hidden]:not([data-drawer-open]) {
            padding-top: 0;
        }
        #fpv-multiview[data-layout="solo"]:not([data-drawer-open]) > #fpv-mv-stage,
        #fpv-multiview[data-hud-hidden]:not([data-drawer-open]) > #fpv-mv-stage {
            border-top: 0;
        }
        #fpv-mv-stage {
            flex: 1 1 auto;
            min-width: 0;
            height: 100%;
            display: grid;
            gap: 3px;
            background: #05070a;
            border-top: 1px solid rgba(255, 255, 255, 0.08);
            box-sizing: border-box;
            position: relative;
        }
        #fpv-mv-stage[data-count="0"] {
            grid-template-columns: 1fr;
            grid-template-rows: 1fr;
        }
        #fpv-mv-stage[data-layout="grid"][data-count="1"],
        #fpv-mv-stage[data-layout="focus"][data-count="1"] {
            grid-template-columns: 1fr;
            grid-template-rows: 1fr;
        }
        #fpv-mv-stage[data-layout="grid"][data-count="2"] {
            grid-template-columns: 1fr 1fr;
            grid-template-rows: 1fr;
        }
        @media (max-aspect-ratio: 1/1) {
            #fpv-mv-stage[data-layout="grid"][data-count="2"] {
                grid-template-columns: 1fr;
                grid-template-rows: 1fr 1fr;
            }
        }
        #fpv-mv-stage[data-layout="grid"][data-count="3"] {
            grid-template-columns: 1fr 1fr;
            grid-template-rows: 1fr 1fr;
        }
        #fpv-mv-stage[data-layout="grid"][data-count="3"] > .fpv-mv-tile[data-mv-center-row] {
            grid-column: 1 / -1;
            width: calc(50% - 1.5px);
            justify-self: center;
        }
        #fpv-mv-stage[data-layout="grid"][data-count="4"] {
            grid-template-columns: 1fr 1fr;
            grid-template-rows: 1fr 1fr;
        }
        #fpv-mv-stage[data-layout="grid"][data-count="5"],
        #fpv-mv-stage[data-layout="grid"][data-count="6"] {
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: repeat(2, 1fr);
        }
        #fpv-mv-stage[data-layout="grid"][data-count="7"],
        #fpv-mv-stage[data-layout="grid"][data-count="8"],
        #fpv-mv-stage[data-layout="grid"][data-count="9"] {
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: repeat(3, 1fr);
        }
        #fpv-mv-stage[data-layout="grid"][data-count="10"] {
            grid-template-columns: repeat(12, 1fr);
            grid-template-rows: 4fr 3fr 4fr;
        }
        #fpv-mv-stage[data-layout="grid"][data-count="10"] > .fpv-mv-tile {
            grid-column: span 4;
        }
        #fpv-mv-stage[data-layout="grid"][data-count="10"] > .fpv-mv-tile[data-mv-grid-narrow] {
            grid-column: span 3;
        }
        #fpv-mv-stage[data-layout="focus"] {
            grid-auto-flow: dense;
        }
        #fpv-mv-stage[data-layout="focus"][data-count="2"] {
            grid-template-columns: 3fr 1fr;
            grid-template-rows: 1fr;
        }
        #fpv-mv-stage[data-layout="focus"][data-count="3"] {
            grid-template-columns: 3fr 1fr;
            grid-template-rows: repeat(2, 1fr);
        }
        #fpv-mv-stage[data-layout="focus"][data-count="4"] {
            grid-template-columns: 3fr 1fr;
            grid-template-rows: repeat(3, 1fr);
        }
        #fpv-mv-stage[data-layout="focus"][data-count="5"] {
            grid-template-columns: 3fr 1fr;
            grid-template-rows: repeat(4, 1fr);
        }
        #fpv-mv-stage[data-layout="focus"][data-count="6"] {
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: repeat(3, 1fr);
        }
        #fpv-mv-stage[data-layout="focus"][data-count="7"],
        #fpv-mv-stage[data-layout="focus"][data-count="8"] {
            grid-template-columns: repeat(4, 1fr);
            grid-template-rows: repeat(4, 1fr);
        }
        #fpv-mv-stage[data-layout="focus"][data-count="9"],
        #fpv-mv-stage[data-layout="focus"][data-count="10"] {
            grid-template-columns: repeat(5, 1fr);
            grid-template-rows: repeat(5, 1fr);
        }
        #fpv-mv-stage[data-layout="focus"] > .fpv-mv-tile[data-focused] {
            grid-column: 1;
            grid-row: 1 / -1;
        }
        #fpv-mv-stage[data-layout="focus"][data-count="6"] > .fpv-mv-tile[data-focused] {
            grid-column: 1 / 3;
            grid-row: 1 / 3;
        }
        #fpv-mv-stage[data-layout="focus"][data-count="7"] > .fpv-mv-tile[data-focused],
        #fpv-mv-stage[data-layout="focus"][data-count="8"] > .fpv-mv-tile[data-focused] {
            grid-column: 1 / 4;
            grid-row: 1 / 4;
        }
        #fpv-mv-stage[data-layout="focus"][data-count="9"] > .fpv-mv-tile[data-focused],
        #fpv-mv-stage[data-layout="focus"][data-count="10"] > .fpv-mv-tile[data-focused] {
            grid-column: 1 / 5;
            grid-row: 1 / 5;
        }
        #fpv-mv-stage[data-layout="focus"][data-count="2"] > .fpv-mv-tile:not([data-focused]),
        #fpv-mv-stage[data-layout="focus"][data-count="3"] > .fpv-mv-tile:not([data-focused]),
        #fpv-mv-stage[data-layout="focus"][data-count="4"] > .fpv-mv-tile:not([data-focused]),
        #fpv-mv-stage[data-layout="focus"][data-count="5"] > .fpv-mv-tile:not([data-focused]) {
            grid-column: 2;
        }
        #fpv-mv-stage[data-layout="solo"] {
            grid-template-columns: 1fr;
            grid-template-rows: 1fr;
        }
        #fpv-mv-stage[data-layout="solo"] > .fpv-mv-tile:not([data-solo]) {
            display: none !important;
        }
        #fpv-mv-stage[data-layout="solo"] > .fpv-mv-tile[data-solo] .fpv-mv-grip {
            display: none !important;
        }
        #fpv-mv-stage[data-layout="solo"] > .fpv-mv-tile[data-solo] .fpv-mv-identity {
            padding-left: 9px;
        }
        #fpv-mv-stage[data-layout="solo"] > .fpv-mv-tile[data-solo] .fpv-mv-bar {
            top: auto;
            bottom: 0;
            padding: 10px 14px;
            background: linear-gradient(0deg, rgba(0, 0, 0, 0.84) 0%, rgba(0, 0, 0, 0) 100%);
            opacity: 1;
            pointer-events: auto;
        }
        #fpv-mv-stage[data-layout="solo"] > .fpv-mv-tile[data-solo] .fpv-mv-stats {
            left: 14px;
            bottom: 52px;
            opacity: 1;
            pointer-events: auto;
        }
        #fpv-mv-stage[data-layout="solo"] > .fpv-mv-tile[data-solo] .fpv-mv-subject {
            right: 14px;
            bottom: 52px;
            max-width: min(68%, calc(100cqw - 220px));
            padding: 4px 10px;
            font-size: 12px;
            opacity: 1;
            pointer-events: auto;
        }
        #fpv-mv-stage[data-layout="solo"] > .fpv-mv-tile[data-solo] .fpv-mv-subject-tip {
            max-width: min(620px, calc(100cqw - 28px));
        }
        #fpv-multiview[data-layout="solo"][data-solo-idle] .fpv-mv-bar:not(:hover),
        #fpv-multiview[data-layout="solo"][data-solo-idle] .fpv-mv-stats:not(:hover),
        #fpv-multiview[data-layout="solo"][data-solo-idle] .fpv-mv-subject:not(:hover) {
            opacity: 0 !important;
            pointer-events: none;
        }
        #fpv-mv-stage[data-layout="solo"] > .fpv-mv-tile[data-solo] .fpv-mv-stats-tip {
            max-width: calc(100cqw - 28px);
        }
        .fpv-mv-solo-nav {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            flex-shrink: 0;
        }
        .fpv-mv-solo-nav[hidden] {
            display: none !important;
        }
        .fpv-mv-solo-pos {
            color: #9fb4ca;
            font: 600 11px/1 ui-monospace, SFMono-Regular, Consolas, Menlo, monospace;
            font-variant-numeric: tabular-nums;
            padding: 0 2px;
            white-space: nowrap;
        }
        .fpv-mv-empty {
            margin: auto;
            text-align: center;
            color: #8fa1b5;
            max-width: 380px;
            padding: 24px;
        }
        .fpv-mv-empty h3 {
            margin: 0 0 8px;
            color: #eef3f8;
            font-size: 16px;
        }
        .fpv-mv-empty p {
            margin: 0 0 14px;
            font-size: 12px;
            line-height: 1.5;
        }
        .fpv-mv-empty-actions {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }
        .fpv-mv-tile {
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            container-type: size;
            contain: style paint;
            width: 100%;
            height: 100%;
            min-width: 0;
            min-height: 0;
            background: #000;
            overflow: hidden;
            cursor: pointer;
        }
        .fpv-mv-tile[data-dragging] {
            opacity: 0.52;
        }
        .fpv-mv-tile[data-drop]::after {
            content: '';
            position: absolute;
            inset: 0;
            box-shadow: inset 0 0 0 3px #42e695;
            background: rgba(66, 230, 149, 0.08);
            pointer-events: none;
            z-index: 5;
        }
        .fpv-mv-grip {
            color: rgba(255, 255, 255, 0.55);
            font-size: 13px;
            line-height: 1;
            letter-spacing: -1px;
            cursor: grab;
            flex-shrink: 0;
            padding: 2px 2px 2px 0;
        }
        .fpv-mv-bar:active .fpv-mv-grip {
            cursor: grabbing;
        }
        .fpv-mv-video {
            width: 100% !important;
            height: 100% !important;
            display: block !important;
            object-fit: contain !important;
            transform-origin: center center !important;
            background: transparent !important;
        }
        .fpv-mv-video[data-fpv-ar] {
            width: min(100cqw, calc(100cqh * var(--fpv-ar))) !important;
            height: min(100cqh, calc(100cqw / var(--fpv-ar))) !important;
            object-fit: contain !important;
        }
        .fpv-mv-video[data-fpv-fit="cover"] {
            width: 100% !important;
            height: 100% !important;
            object-fit: cover !important;
        }
        .fpv-mv-video[data-fpv-ar][data-fpv-rot90] {
            width: min(100cqh, calc(100cqw * var(--fpv-ar))) !important;
            height: min(100cqw, calc(100cqh / var(--fpv-ar))) !important;
            object-fit: contain !important;
            flex-shrink: 0 !important;
        }
        .fpv-mv-video[data-fpv-ar][data-fpv-rot90][data-fpv-fit="cover"] {
            width: max(100cqh, calc(100cqw * var(--fpv-ar))) !important;
            height: max(100cqw, calc(100cqh / var(--fpv-ar))) !important;
            object-fit: contain !important;
            flex-shrink: 0 !important;
        }
        .fpv-mv-bar {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            z-index: 3;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding: 7px 9px;
            background: linear-gradient(180deg, rgba(0, 0, 0, 0.78) 0%, rgba(0, 0, 0, 0) 100%);
            opacity: 0;
            pointer-events: none;
        }
        .fpv-mv-tile:hover .fpv-mv-bar {
            opacity: 1;
            pointer-events: auto;
        }
        .fpv-mv-title-wrap {
            flex: 1 1 auto;
            display: flex;
            align-items: center;
            gap: 6px;
            min-width: 0;
            overflow: hidden;
        }
        .fpv-mv-identity {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            min-width: 0;
            max-width: 100%;
            height: 26px;
            padding: 0 3px 0 7px;
            border-radius: 7px;
            border: 1px solid rgba(255, 255, 255, 0.18);
            background: rgba(14, 18, 24, 0.82);
            box-sizing: border-box;
        }
        .fpv-mv-identity .fpv-mv-grip {
            padding: 0 1px 0 0;
            flex-shrink: 0;
        }
        .fpv-mv-room-link {
            color: #f3f7fb;
            font-weight: 600;
            font-size: 12px;
            line-height: 1.2;
            text-decoration: none;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            min-width: 0;
        }
        .fpv-mv-room-link:hover {
            color: #7ad4ff;
            text-decoration: underline;
        }
        .fpv-mv-vol-pill {
            padding: 1px 6px;
            border-radius: 999px;
            background: rgba(15, 118, 175, 0.85);
            color: #fff;
            font-size: 10px;
            font-variant-numeric: tabular-nums;
        }
        .fpv-mv-vol-pill[hidden] {
            display: none !important;
        }
        .fpv-mv-actions {
            display: flex;
            align-items: center;
            gap: 4px;
            flex-shrink: 0;
        }
        .fpv-mv-tbtn {
            all: initial;
            box-sizing: border-box;
            width: 26px;
            height: 26px;
            border-radius: 6px;
            border: 1px solid rgba(255, 255, 255, 0.18);
            background: rgba(14, 18, 24, 0.78);
            color: #e9eff7;
            font: 600 12px/1 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
        }
        .fpv-mv-tbtn:hover {
            background: rgba(32, 42, 56, 0.95);
            border-color: rgba(255, 255, 255, 0.45);
        }
        .fpv-mv-tbtn[data-on] {
            border-color: #4cc2ff;
            background: rgba(14, 98, 145, 0.9);
            color: #fff;
        }
        .fpv-mv-tbtn[data-pinned] {
            border-color: #f6b94c;
            background: rgba(164, 110, 18, 0.88);
            color: #fff;
        }
        .fpv-mv-identity .fpv-mv-follow-btn {
            width: 20px;
            height: 20px;
            border-radius: 5px;
            border-color: transparent;
            background: rgba(255, 255, 255, 0.06);
            flex-shrink: 0;
        }
        .fpv-mv-identity .fpv-mv-follow-btn:hover {
            background: rgba(255, 255, 255, 0.18);
            border-color: rgba(255, 255, 255, 0.35);
        }
        .fpv-mv-tbtn.fpv-mv-follow-btn svg {
            width: 13px;
            height: 13px;
            fill: none;
            stroke: currentColor;
            stroke-width: 1.9;
            stroke-linecap: round;
            stroke-linejoin: round;
            pointer-events: none;
        }
        .fpv-mv-tbtn.fpv-mv-follow-btn[data-following] {
            border-color: rgba(244, 63, 94, 0.72);
            background: rgba(190, 24, 68, 0.88);
            color: #fff;
        }
        .fpv-mv-tbtn.fpv-mv-follow-btn[data-following]:hover {
            border-color: rgba(251, 113, 133, 0.95);
            background: rgba(225, 29, 72, 0.95);
        }
        .fpv-mv-tbtn.fpv-mv-follow-btn[data-following] svg {
            fill: #ff5c7c;
            stroke: #fff;
        }
        .fpv-mv-tbtn.fpv-mv-follow-btn[data-follow-unknown] {
            opacity: 0.72;
        }
        .fpv-mv-tbtn.fpv-mv-follow-btn[data-busy] {
            opacity: 0.5;
            pointer-events: none;
        }
        .fpv-mv-vol-slider {
            width: 60px;
            height: 24px;
            margin: 0 2px;
            accent-color: #4cc2ff;
            cursor: pointer;
            flex-shrink: 0;
        }
        .fpv-mv-vol-slider[data-boost] {
            accent-color: #f6b94c;
        }
        @container (max-width: 420px) {
            .fpv-mv-bar {
                padding: 5px 6px;
                gap: 5px;
            }
            .fpv-mv-identity {
                height: 22px;
                gap: 4px;
                padding: 0 2px 0 5px;
                border-radius: 5px;
            }
            .fpv-mv-room-link {
                font-size: 11px;
            }
            .fpv-mv-identity .fpv-mv-follow-btn {
                width: 18px;
                height: 18px;
                border-radius: 4px;
            }
            .fpv-mv-actions {
                gap: 2px;
            }
            .fpv-mv-tbtn {
                width: 22px;
                height: 22px;
                font-size: 11px;
                border-radius: 5px;
            }
            .fpv-mv-tbtn.fpv-mv-follow-btn svg {
                width: 11px;
                height: 11px;
            }
            .fpv-mv-vol-slider {
                width: 42px;
                height: 22px;
                margin: 0 1px;
            }
            .fpv-mv-subject {
                right: 6px;
                bottom: 6px;
                max-width: min(58%, calc(100cqw - 120px));
                padding: 2px 6px;
                font-size: 10px;
            }
        }
        .fpv-mv-status {
            position: absolute;
            inset: 0;
            z-index: 2;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 16px;
            text-align: center;
            background: rgba(6, 9, 13, 0.86);
            color: #c5d0dc;
            font-size: 13px;
            pointer-events: none;
        }
        .fpv-mv-status[hidden] {
            display: none !important;
        }
        #fpv-mv-drawer {
            width: 320px;
            flex: 0 0 320px;
            height: 100%;
            display: flex;
            flex-direction: column;
            background: rgba(12, 16, 22, 0.98);
            border-top: 1px solid rgba(255, 255, 255, 0.08);
            border-left: 1px solid rgba(255, 255, 255, 0.12);
            box-sizing: border-box;
        }
        #fpv-mv-drawer[hidden] {
            display: none !important;
        }
        .fpv-mv-drawer-top {
            padding: 10px 12px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .fpv-mv-drawer-title {
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-weight: 600;
            font-size: 13px;
            color: #fff;
        }
        .fpv-mv-add-form {
            display: flex;
            gap: 6px;
        }
        .fpv-mv-filter-row {
            display: flex;
            gap: 6px;
            align-items: center;
        }
        .fpv-mv-toggle-row {
            display: flex;
            gap: 6px;
            flex-wrap: wrap;
        }
        .fpv-mv-pill-toggle {
            all: initial;
            box-sizing: border-box;
            flex: 1 1 auto;
            height: 26px;
            padding: 0 8px;
            border-radius: 7px;
            border: 1px solid rgba(255, 255, 255, 0.16);
            background: rgba(255, 255, 255, 0.05);
            color: #c2ccd8;
            font: 600 11px/1 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 4px;
            cursor: pointer;
            user-select: none;
            white-space: nowrap;
        }
        .fpv-mv-pill-toggle:hover {
            background: rgba(255, 255, 255, 0.12);
            color: #fff;
        }
        .fpv-mv-pill-toggle[data-on] {
            border-color: #4cc2ff;
            background: rgba(14, 92, 138, 0.55);
            color: #e6f6ff;
        }
        .fpv-mv-status-sub {
            font-size: 11px;
            color: #8fa1b5;
        }
        .fpv-mv-add-input {
            all: initial;
            box-sizing: border-box;
            flex: 1 1 auto;
            min-width: 0;
            height: 30px;
            padding: 0 10px;
            border-radius: 7px;
            border: 1px solid rgba(255, 255, 255, 0.18);
            background: rgba(255, 255, 255, 0.06);
            color: #f2f6fa;
            font: 400 12px/1 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
        }
        .fpv-mv-add-input:focus {
            border-color: #4cc2ff;
            background: rgba(255, 255, 255, 0.1);
        }
        .fpv-mv-drawer-list {
            contain: strict;
            flex: 1 1 auto;
            overflow-y: auto;
            padding: 8px 10px 16px;
        }
        .fpv-mv-sec-hdr {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin: 10px 2px 6px;
            color: #8fa1b5;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.04em;
        }
        .fpv-mv-sec-hdr:first-child {
            margin-top: 2px;
        }
        .fpv-mv-item {
            display: flex;
            align-items: center;
            gap: 9px;
            padding: 6px 8px;
            margin-bottom: 4px;
            border-radius: 8px;
            border: 1px solid rgba(255, 255, 255, 0.06);
            background: rgba(255, 255, 255, 0.03);
            cursor: pointer;
            transition: background 0.12s ease, border-color 0.12s ease;
        }
        .fpv-mv-item:hover {
            background: rgba(255, 255, 255, 0.09);
            border-color: rgba(255, 255, 255, 0.16);
        }
        .fpv-mv-item[data-selected] {
            border-color: rgba(76, 194, 255, 0.55);
            background: rgba(14, 92, 138, 0.28);
        }
        .fpv-mv-item[data-dragging] {
            opacity: 0.45;
        }
        .fpv-mv-thumb {
            width: 56px;
            height: 32px;
            border-radius: 4px;
            object-fit: cover;
            background: #10151c;
            flex-shrink: 0;
        }
        .fpv-mv-meta {
            flex: 1 1 auto;
            min-width: 0;
        }
        .fpv-mv-name {
            color: #eef3f8;
            font-weight: 600;
            font-size: 12px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .fpv-mv-sub {
            color: #8899ac;
            font-size: 11px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .fpv-mv-badge {
            font-size: 11px;
            font-weight: 600;
            color: #7ad4ff;
            flex-shrink: 0;
        }
        .fpv-mv-ar-btn {
            all: initial;
            box-sizing: border-box;
            width: 22px;
            height: 22px;
            border-radius: 5px;
            border: 1px solid rgba(255, 255, 255, 0.14);
            background: rgba(255, 255, 255, 0.05);
            color: #a9bbd0;
            font: 600 11px/1 system-ui, -apple-system, Segoe UI, Arial, sans-serif;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            cursor: pointer;
            opacity: 0.34;
            transition: opacity 0.12s ease, background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
        }
        .fpv-mv-ar-btn[hidden] {
            display: none !important;
        }
        .fpv-mv-item:hover .fpv-mv-ar-btn {
            opacity: 0.85;
        }
        .fpv-mv-ar-btn:hover {
            opacity: 1 !important;
            border-color: rgba(255, 130, 130, 0.55);
            background: rgba(215, 58, 73, 0.18);
            color: #ffd3d6;
        }
        .fpv-mv-ar-btn[data-excluded] {
            opacity: 1 !important;
            border-color: rgba(255, 118, 118, 0.6);
            background: rgba(215, 58, 73, 0.24);
            color: #ffb8bd;
        }
        .fpv-mv-ar-btn[data-excluded]:hover {
            background: rgba(215, 58, 73, 0.38);
            border-color: rgba(255, 148, 148, 0.8);
        }
    `;

    let room = null;       // name of the open room, null on all other pages
    let enabled = true;    // false after switching the view off in this room
    let live = null;       // running stream: { video, lastProgress, pausedByUser, hiddenSince, stoppedSince }
    let stalledInRoom = false; // true after a freeze timeout so dead HLS tail reloads do not bounce back
    let previous = null;   // old room's video, any other video is preferred to it
    let lastInput = -Infinity;    // last click on the video or key press in this room
    let shown = null;      // applied view: { video, container, controls }
    let style = null;
    let preview = null;
    const progressByVideo = new WeakMap();

    function stopPreview() {
        if (!preview) return;
        const state = preview;
        preview = null;
        state.stopFrames();
        state.stopStream?.();
    }

    // Keep the original lazy-loaded image in place. Show snapshots until
    // the video is playing, and again if the stream fails or stalls.
    function startPreview(link) {
        const name = link.dataset.room;
        const original = link.querySelector('img.RoomCardThumbnail__image');
        if (!original || !isValidRoomSlug(name)) return;
        const image = new Image();
        image.className = 'fpv-preview';
        image.alt = '';
        image.referrerPolicy = 'no-referrer';
        const state = { link, image, stopFrames, started: performance.now() };
        preview = state;
        let timer, fallback = false;

        function active() {
            if (preview !== state) return false;
            if (!document.hidden && link.matches(':hover') && link.dataset.room === name
                && original.parentElement === link && link.isConnected) return true;
            stopPreview();
            return false;
        }

        function stopFrames() {
            clearTimeout(timer);
            image.onload = image.onerror = null;
            image.removeAttribute('src');
            image.remove();
        }

        function loadFrame() {
            if (!active()) return;
            image.onload = showFrame;
            image.onerror = frameError;
            if (fallback) {
                const url = new URL(original.currentSrc || original.src, location.href);
                if (url.origin !== 'https://thumb.live.mmcdn.com') return stopFrames();
                url.search = String(Date.now());
                image.src = url.href;
            } else {
                image.src = `https://jpeg.live.mmcdn.com/stream?room=${name}&f=${Date.now()}`;
            }
        }

        function showFrame() {
            if (!active()) return;
            if (!image.isConnected) original.after(image);
            timer = setTimeout(loadFrame, fallback ? 3000 : FRAME_DELAY_MS);
        }
        function frameError() {
            if (!active()) return;
            image.remove();
            if (fallback || !original.src) return stopFrames();
            fallback = true;
            timer = setTimeout(loadFrame, 500);
        }
        timer = setTimeout(() => {
            if (!active()) return;
            loadFrame();
            startStream(state, name, original, active, loadFrame);
        }, HOVER_DELAY_MS);
    }

    const liveRoomStatuses = new Map(); // slug -> { status, ts }
    const LIVE_STATUS_CARD_TTL_MS = 180000;
    const MAX_LIVE_STATUS_ENTRIES = 500;
    let liveRoomStatusVersion = 0;
    let onLiveRoomStatusChanged = null;
    let broadcastLiveRoomStatus = null;

    const knownFollowStates = new Map(); // slug -> boolean (true = following, false = not following)
    const followBusySlugs = new Set();
    let knownFollowVersion = 0;
    let followLoggedOut = false;
    let onFollowStatesChanged = null;
    let broadcastFollowState = null;

    function setKnownFollowState(roomSlug, following, { broadcast = false } = {}) {
        const cleanSlug = String(roomSlug || '').trim().toLowerCase();
        if (!isValidRoomSlug(cleanSlug) || typeof following !== 'boolean') return false;
        const prev = knownFollowStates.get(cleanSlug);
        knownFollowStates.set(cleanSlug, following);
        if (knownFollowStates.size > 1000) {
            const oldest = knownFollowStates.keys().next().value;
            if (oldest) knownFollowStates.delete(oldest);
        }
        if (prev !== following) {
            knownFollowVersion += 1;
            if (typeof onFollowStatesChanged === 'function') {
                onFollowStatesChanged(cleanSlug, following);
            }
            if (broadcast && typeof broadcastFollowState === 'function') {
                broadcastFollowState(cleanSlug, following);
            }
            return true;
        }
        return false;
    }

    function recordLiveRoomStatus(roomSlug, rawStatus, { broadcast = true, notifyUi = true } = {}) {
        const cleanSlug = String(roomSlug || '').trim().toLowerCase();
        const status = String(rawStatus || '').trim().toLowerCase();
        if (!isValidRoomSlug(cleanSlug) || !status) return false;
        const now = Date.now();
        const prevEntry = liveRoomStatuses.get(cleanSlug);
        const prev = prevEntry?.status;
        const wasExpired = Boolean(prevEntry && now - prevEntry.ts >= LIVE_STATUS_CARD_TTL_MS);
        liveRoomStatuses.set(cleanSlug, { status, ts: now });
        if (liveRoomStatuses.size > MAX_LIVE_STATUS_ENTRIES) {
            const oldestKey = liveRoomStatuses.keys().next().value;
            if (oldestKey) liveRoomStatuses.delete(oldestKey);
        }
        if (prev !== status || wasExpired) {
            liveRoomStatusVersion += 1;
            if (notifyUi && typeof onLiveRoomStatusChanged === 'function') {
                onLiveRoomStatusChanged(cleanSlug, status);
            }
            if (broadcast && typeof broadcastLiveRoomStatus === 'function') {
                broadcastLiveRoomStatus(cleanSlug, status);
            }
            return true;
        }
        return false;
    }

    function isPlayableRoomStatus(rawStatus) {
        const s = String(rawStatus || '').trim().toLowerCase();
        return s === 'public' || s === 'watching' || s.endsWith('_watching');
    }

    function isStreamableRoomInfo(data) {
        if (!data?.success || !isPlayableRoomStatus(data.room_status) || !data.url) return false;
        try {
            return new URL(data.url).protocol === 'https:';
        } catch {
            return false;
        }
    }

    function getCsrfToken() {
        return document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/)?.[1] || '';
    }

    async function fetchRoomStreamInfo(roomSlug, signal, timeoutMs = FETCH_TIMEOUT_MS, { notifyUi = true } = {}) {
        const cleanSlug = String(roomSlug || '').trim().toLowerCase();
        if (!isValidRoomSlug(cleanSlug)) throw new Error('Invalid room slug');
        const headers = { 'X-Requested-With': 'XMLHttpRequest' };
        const csrf = getCsrfToken();
        if (csrf) headers['X-CSRFToken'] = csrf;
        const response = await fetchWithTimeout('/get_edge_hls_url_ajax/', {
            method: 'POST',
            headers,
            body: new URLSearchParams({ room_slug: cleanSlug, bandwidth: 'high' }),
            signal,
        }, timeoutMs);
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json();
        const liveStatus = String(data?.room_status || '').toLowerCase();
        if (cleanSlug && liveStatus) {
            recordLiveRoomStatus(cleanSlug, liveStatus, { broadcast: true, notifyUi });
        }
        return data;
    }

    async function startStream(state, name, original, active, loadFrame) {
        const controller = new AbortController();
        const { signal } = controller;
        const video = document.createElement('video');
        video.className = 'fpv-preview';
        video.muted = video.defaultMuted = true;
        video.playsInline = true;
        video.disablePictureInPicture = true;
        video.style.opacity = '0';
        let hls, playing = false;
        let timeout = setTimeout(() => fail('startup timeout'), STREAM_TIMEOUT_MS);

        state.stopStream = () => {
            clearTimeout(timeout);
            controller.abort();
            hls?.destroy();
            video.pause();
            video.removeAttribute('src');
            video.load();
            video.remove();
            state.stopStream = null;
        };

        function fail(reason) {
            if (signal.aborted) return;
            log('preview fallback', reason);
            state.image.dataset.fallback = reason;
            state.stopStream();
            if (playing && active()) loadFrame();
        }

        function watchPlayback() {
            clearTimeout(timeout);
            timeout = setTimeout(() => fail('stalled'), STREAM_STALL_MS);
        }

        video.addEventListener('error', () => fail('video error'), { signal });
        video.addEventListener('playing', () => {
            if (!active()) return;
            watchPlayback();
            if (playing) return;
            playing = true;
            state.stopFrames();
            video.style.opacity = '1';
            video.dataset.startMs = Math.round(performance.now() - state.started);
            log('preview playing after', video.dataset.startMs, 'ms');
        }, { signal });
        video.addEventListener('timeupdate', () => {
            if (playing && active()) watchPlayback();
        }, { signal });
        video.addEventListener('ended', () => fail('ended'), { signal });

        try {
            // Ask the site for this room's playable stream without opening a chat.
            const data = await fetchRoomStreamInfo(name, signal);
            if (signal.aborted || !active()) return;
            if (!isStreamableRoomInfo(data)) return fail('no playable stream');

            original.after(video);
            if (typeof Hls !== 'undefined' && Hls.isSupported()) {
                hls = new Hls({
                    startLevel: 0,
                    capLevelToPlayerSize: true,
                    lowLatencyMode: false,
                    maxBufferLength: 4,
                    maxMaxBufferLength: 8,
                    backBufferLength: 0,
                    enableDateRangeMetadataCues: false,
                    enableEmsgMetadataCues: false,
                    enableID3MetadataCues: false,
                    subtitleStreamController: undefined,
                    subtitleTrackController: undefined,
                    timelineController: undefined,
                    emeController: undefined,
                    cmcdController: undefined,
                    contentSteeringController: undefined,
                    interstitialsController: undefined,
                });
                hls.on(Hls.Events.ERROR, (_, error) => {
                    if (error.fatal) fail(error.details);
                });
                hls.attachMedia(video);
                hls.loadSource(data.url);
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = data.url;
            } else {
                return fail('no HLS support');
            }
            await video.play();
        } catch (error) {
            fail(error.name);
        }
    }

    let cardFloatScrollRaf = 0;

    document.addEventListener('pointerover', (event) => {
        if (event.pointerType === 'touch' || isMultiViewOpen()) return;
        const targetEl = event.target instanceof Element ? event.target : null;
        if (!targetEl) return;
        const anyThumb = targetEl.closest(ALL_THUMBNAILS);
        if (anyThumb && (anyThumb !== hoveredCardThumb || cardMvFloatBtn.hidden)) {
            positionCardMvButton(anyThumb);
        }
        if (!document.documentElement.hasAttribute('data-fpv-list')
            || location.pathname.includes('/offline')) return;
        const link = targetEl.closest(THUMBNAIL);
        if (!link || link === preview?.link) return;
        stopPreview();
        startPreview(link);
    }, true);

    document.addEventListener('pointerout', ({ target, relatedTarget }) => {
        if (preview && preview.link.contains(target) && !preview.link.contains(relatedTarget)) stopPreview();
        if (hoveredCardThumb && (hoveredCardThumb.contains(target) || target === cardMvFloatBtn)
            && !hoveredCardThumb.contains(relatedTarget) && relatedTarget !== cardMvFloatBtn
            && !cardMvFloatBtn.contains(relatedTarget)) {
            hideCardMvButton();
        }
    }, true);
    window.addEventListener('scroll', () => {
        if (hoveredCardThumb && !cardFloatScrollRaf) {
            cardFloatScrollRaf = requestAnimationFrame(() => {
                cardFloatScrollRaf = 0;
                if (hoveredCardThumb) positionCardMvButton(hoveredCardThumb, { geometryOnly: true });
            });
        }
        closeTagContextMenu();
    }, { passive: true });
    window.addEventListener('resize', () => closeTagContextMenu(), { passive: true });
    window.addEventListener('blur', () => closeTagContextMenu());
    window.addEventListener('pagehide', () => {
        stopPreview();
        hideCardMvButton();
        closeTagContextMenu();
        handleTabPageHide();
    });

    function clampCardWidth(value) {
        const num = Number(value);
        if (!Number.isFinite(num)) return DEFAULT_CARD_WIDTH;
        const stepped = Math.round(num / CARD_WIDTH_STEP) * CARD_WIDTH_STEP;
        return Math.min(MAX_CARD_WIDTH, Math.max(MIN_CARD_WIDTH, stepped));
    }

    let cardWidth = clampCardWidth(GM_getValue(CARD_WIDTH_KEY, DEFAULT_CARD_WIDTH));

    const sizeControl = document.createElement('div');
    sizeControl.id = 'fpv-card-size';
    sizeControl.title = t('list.cardWidthTitle');

    const sizeIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sizeIcon.id = 'fpv-card-size-icon';
    sizeIcon.setAttribute('viewBox', '0 0 16 16');
    sizeIcon.setAttribute('fill', 'currentColor');
    sizeIcon.setAttribute('aria-hidden', 'true');
    for (const [x, y] of [[1, 1], [9, 1], [1, 9], [9, 9]]) {
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', String(x));
        rect.setAttribute('y', String(y));
        rect.setAttribute('width', '6');
        rect.setAttribute('height', '6');
        rect.setAttribute('rx', '1');
        sizeIcon.append(rect);
    }

    const sizeSlider = document.createElement('input');
    sizeSlider.id = 'fpv-card-size-slider';
    sizeSlider.type = 'range';
    sizeSlider.min = String(MIN_CARD_WIDTH);
    sizeSlider.max = String(MAX_CARD_WIDTH);
    sizeSlider.step = String(CARD_WIDTH_STEP);
    sizeSlider.setAttribute('aria-label', t('list.cardWidthAria'));

    const sizeValue = document.createElement('span');
    sizeValue.id = 'fpv-card-size-value';

    function setText(el, val) {
        if (el && el.textContent !== val) el.textContent = val;
    }

    function setAttr(el, name, val) {
        if (!el) return;
        if (val === null || val === undefined || val === false) {
            if (el.hasAttribute(name)) el.removeAttribute(name);
        } else {
            const str = val === true ? '' : String(val);
            if (el.getAttribute(name) !== str) el.setAttribute(name, str);
        }
    }

    function applyCardWidth(value, persist = false) {
        cardWidth = clampCardWidth(value);
        const px = `${cardWidth}px`;
        const root = document.documentElement;
        if (root && root.style.getPropertyValue('--fpv-card-width') !== px) {
            root.style.setProperty('--fpv-card-width', px);
        }
        const strVal = String(cardWidth);
        if (sizeSlider.value !== strVal) sizeSlider.value = strVal;
        setText(sizeValue, px);
        if (persist) GM_setValue(CARD_WIDTH_KEY, cardWidth);
    }

    sizeSlider.addEventListener('input', () => applyCardWidth(sizeSlider.value));
    sizeSlider.addEventListener('change', () => applyCardWidth(sizeSlider.value, true));
    sizeSlider.addEventListener('dblclick', () => applyCardWidth(DEFAULT_CARD_WIDTH, true));
    sizeIcon.addEventListener('dblclick', () => applyCardWidth(DEFAULT_CARD_WIDTH, true));
    sizeValue.addEventListener('dblclick', () => applyCardWidth(DEFAULT_CARD_WIDTH, true));

    const listMvBtn = document.createElement('button');
    listMvBtn.id = 'fpv-list-mv-btn';
    listMvBtn.type = 'button';
    listMvBtn.title = t('list.openMvTitle');

    const listSettingsBtn = document.createElement('button');
    listSettingsBtn.id = 'fpv-list-settings-btn';
    listSettingsBtn.type = 'button';
    listSettingsBtn.title = t('list.settingsTitle');

    sizeControl.append(sizeIcon, sizeSlider, sizeValue, listMvBtn, listSettingsBtn);

    function parseHiddenBadges(raw) {
        const out = new Set();
        if (Array.isArray(raw)) {
            for (const item of raw) {
                const id = String(item || '').trim().toLowerCase();
                if (VALID_BADGE_IDS.has(id)) out.add(id);
            }
        }
        return out;
    }

    let hiddenRoomBadges = parseHiddenBadges(GM_getValue(HIDDEN_BADGES_KEY, []));

    function parseHiddenGenders(raw) {
        const out = new Set();
        if (Array.isArray(raw)) {
            for (const item of raw) {
                const id = String(item || '').trim().toLowerCase();
                if (VALID_GENDER_IDS.has(id)) out.add(id);
            }
        }
        return out;
    }

    let hiddenRoomGenders = parseHiddenGenders(GM_getValue(HIDDEN_GENDERS_KEY, []));

    function parseExcludedKeywords(raw) {
        const seen = new Set();
        const out = [];
        if (Array.isArray(raw)) {
            for (const item of raw) {
                const term = String(item || '').trim().toLowerCase().slice(0, 60);
                if (!term || term === '#' || seen.has(term)) continue;
                seen.add(term);
                out.push(term);
                if (out.length >= MAX_EXCLUDED_KEYWORDS) break;
            }
        }
        return out;
    }

    function parseOptionalViewerBound(raw) {
        if (raw === null || raw === undefined || raw === '') return null;
        const n = Number(raw);
        if (!Number.isFinite(n) || n < 0) return null;
        return Math.min(999999, Math.floor(n));
    }

    let excludedRoomKeywords = parseExcludedKeywords(GM_getValue(EXCLUDED_KEYWORDS_KEY, []));
    let filterMinViewers = parseOptionalViewerBound(GM_getValue(MIN_VIEWERS_KEY, null));
    let filterMaxViewers = parseOptionalViewerBound(GM_getValue(MAX_VIEWERS_KEY, null));
    let filterHideFollowed = Boolean(GM_getValue(HIDE_FOLLOWED_KEY, false));
    let filterHideInMv = Boolean(GM_getValue(HIDE_IN_MV_KEY, false));

    function normalizeListSort(raw) {
        const val = typeof raw === 'string' ? raw.trim().toLowerCase() : 'default';
        return VALID_LIST_SORTS.has(val) ? val : 'default';
    }

    let listSortMode = normalizeListSort(GM_getValue(LIST_SORT_KEY, 'default'));

    const badgeFilterSection = document.createElement('div');
    badgeFilterSection.id = 'fpv-badge-filter-section';
    badgeFilterSection.className = 'filterSection';

    const badgeFilterHdr = document.createElement('div');
    badgeFilterHdr.className = 'filterSectionHeader fpv-bf-hdr';
    const badgeFilterTitleEl = document.createElement('span');
    badgeFilterTitleEl.textContent = t('badge.sectionTitle');
    const badgeFilterResetBtn = document.createElement('button');
    badgeFilterResetBtn.id = 'fpv-bf-reset';
    badgeFilterResetBtn.className = 'fpv-bf-reset';
    badgeFilterResetBtn.type = 'button';
    badgeFilterResetBtn.textContent = t('badge.reset');
    badgeFilterResetBtn.title = t('badge.resetTitle');
    badgeFilterResetBtn.hidden = true;
    badgeFilterResetBtn.addEventListener('click', () => {
        if (!hiddenRoomBadges.size) return;
        hiddenRoomBadges = new Set();
        GM_setValue(HIDDEN_BADGES_KEY, []);
        applyListCardFilters();
    });
    badgeFilterHdr.append(badgeFilterTitleEl, badgeFilterResetBtn);

    const badgeFilterList = document.createElement('div');
    badgeFilterList.className = 'filterSectionOptions fpv-bf-list';
    const badgeRowMap = new Map();

    for (const badge of ROOM_STATUS_BADGES) {
        const row = document.createElement('label');
        row.className = 'fpv-bf-item';
        row.dataset.badgeId = badge.id;

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'fpv-bf-cb';
        cb.checked = !hiddenRoomBadges.has(badge.id);

        const dot = document.createElement('span');
        dot.className = 'fpv-bf-dot';
        dot.style.backgroundColor = badge.color;

        const nameEl = document.createElement('span');
        nameEl.className = 'fpv-bf-name';
        nameEl.textContent = t(badge.labelKey);

        const countEl = document.createElement('span');
        countEl.className = 'fpv-bf-count';
        countEl.textContent = '0';

        cb.addEventListener('change', () => {
            const latest = parseHiddenBadges(GM_getValue(HIDDEN_BADGES_KEY, []));
            if (cb.checked) latest.delete(badge.id);
            else latest.add(badge.id);
            hiddenRoomBadges = latest;
            GM_setValue(HIDDEN_BADGES_KEY, [...latest].sort());
            applyListCardFilters();
        });

        row.append(cb, dot, nameEl, countEl);
        badgeFilterList.append(row);
        badgeRowMap.set(badge.id, { row, cb, nameEl, countEl, badge });
    }

    const badgeFilterSummary = document.createElement('div');
    badgeFilterSummary.className = 'fpv-bf-summary';
    badgeFilterSummary.hidden = true;

    badgeFilterSection.append(badgeFilterHdr, badgeFilterList, badgeFilterSummary);

    // Extra Filters section (#1 Exclude Tags/Keywords, #3 Min/Max Viewers, #4 Hide Followed, #5 Hide In Multi-View)
    const extraFilterSection = document.createElement('div');
    extraFilterSection.id = 'fpv-extra-filter-section';
    extraFilterSection.className = 'filterSection';

    const extraFilterHdr = document.createElement('div');
    extraFilterHdr.className = 'filterSectionHeader fpv-bf-hdr';
    const extraFilterTitleEl = document.createElement('span');
    extraFilterTitleEl.textContent = t('extra.sectionTitle');
    const extraFilterResetBtn = document.createElement('button');
    extraFilterResetBtn.id = 'fpv-ef-reset';
    extraFilterResetBtn.className = 'fpv-bf-reset';
    extraFilterResetBtn.type = 'button';
    extraFilterResetBtn.textContent = t('extra.reset');
    extraFilterResetBtn.title = t('extra.resetTitle');
    extraFilterResetBtn.hidden = true;
    extraFilterResetBtn.addEventListener('click', () => {
        hiddenRoomGenders = new Set();
        excludedRoomKeywords = [];
        filterMinViewers = null;
        filterMaxViewers = null;
        filterHideFollowed = false;
        filterHideInMv = false;
        listSortMode = 'default';
        GM_setValue(HIDDEN_GENDERS_KEY, []);
        GM_setValue(EXCLUDED_KEYWORDS_KEY, []);
        GM_setValue(MIN_VIEWERS_KEY, null);
        GM_setValue(MAX_VIEWERS_KEY, null);
        GM_setValue(HIDE_FOLLOWED_KEY, false);
        GM_setValue(HIDE_IN_MV_KEY, false);
        GM_setValue(LIST_SORT_KEY, 'default');
        applyListCardFilters();
    });
    extraFilterHdr.append(extraFilterTitleEl, extraFilterResetBtn);

    const extraToggleList = document.createElement('div');
    extraToggleList.className = 'filterSectionOptions fpv-bf-list';

    const makeExtraToggle = (id) => {
        const row = document.createElement('label');
        row.className = 'fpv-bf-item';
        row.dataset.extraToggle = id;
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'fpv-bf-cb';
        const nameEl = document.createElement('span');
        nameEl.className = 'fpv-bf-name';
        const countEl = document.createElement('span');
        countEl.className = 'fpv-bf-count';
        countEl.textContent = '0';
        row.append(cb, nameEl, countEl);
        return { row, cb, nameEl, countEl };
    };

    const hideFollowedToggle = makeExtraToggle('followed');
    hideFollowedToggle.cb.addEventListener('change', () => {
        filterHideFollowed = hideFollowedToggle.cb.checked;
        GM_setValue(HIDE_FOLLOWED_KEY, filterHideFollowed);
        applyListCardFilters();
    });

    const hideInMvToggle = makeExtraToggle('mv');
    hideInMvToggle.cb.addEventListener('change', () => {
        filterHideInMv = hideInMvToggle.cb.checked;
        GM_setValue(HIDE_IN_MV_KEY, filterHideInMv);
        applyListCardFilters();
    });
    extraToggleList.append(hideFollowedToggle.row, hideInMvToggle.row);

    // Gender Filter group (auto-disabled on dedicated gender pages like /female-cams/ or /tag/.../female/)
    const genderGroup = document.createElement('div');
    genderGroup.className = 'fpv-ef-group';
    const genderSublabel = document.createElement('span');
    genderSublabel.className = 'fpv-ef-sublabel';
    const genderGrid = document.createElement('div');
    genderGrid.className = 'fpv-ef-gender-grid';
    const genderRowMap = new Map();

    for (const gender of ROOM_GENDERS) {
        const row = document.createElement('label');
        row.className = 'fpv-bf-item';
        row.dataset.genderId = gender.id;

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'fpv-bf-cb';
        cb.checked = !hiddenRoomGenders.has(gender.id);

        const dot = document.createElement('span');
        dot.className = 'fpv-bf-dot';
        dot.style.backgroundColor = gender.color;

        const nameEl = document.createElement('span');
        nameEl.className = 'fpv-bf-name';
        nameEl.textContent = t(gender.labelKey);

        const countEl = document.createElement('span');
        countEl.className = 'fpv-bf-count';
        countEl.textContent = '0';

        cb.addEventListener('change', () => {
            const latest = parseHiddenGenders(GM_getValue(HIDDEN_GENDERS_KEY, []));
            if (cb.checked) latest.delete(gender.id);
            else latest.add(gender.id);
            hiddenRoomGenders = latest;
            GM_setValue(HIDDEN_GENDERS_KEY, [...latest].sort());
            applyListCardFilters();
        });

        row.append(cb, dot, nameEl, countEl);
        genderGrid.append(row);
        genderRowMap.set(gender.id, { row, cb, nameEl, countEl, gender });
    }
    genderGroup.append(genderSublabel, genderGrid);

    // Sort loaded page group (pure CSS grid order, React-safe)
    const sortGroup = document.createElement('div');
    sortGroup.className = 'fpv-ef-group';
    const sortSublabel = document.createElement('span');
    sortSublabel.className = 'fpv-ef-sublabel';
    const sortSelect = document.createElement('select');
    sortSelect.id = 'fpv-ef-sort';
    sortSelect.className = 'fpv-ef-select';
    const sortOptionMap = new Map();
    for (const sortId of VALID_LIST_SORTS) {
        const opt = document.createElement('option');
        opt.value = sortId;
        opt.textContent = t(`sort.${sortId}`);
        sortSelect.append(opt);
        sortOptionMap.set(sortId, opt);
    }
    sortSelect.value = listSortMode;
    sortSelect.addEventListener('change', () => {
        listSortMode = normalizeListSort(sortSelect.value);
        GM_setValue(LIST_SORT_KEY, listSortMode);
        applyListCardFilters();
    });
    sortGroup.append(sortSublabel, sortSelect);

    // Viewers Min / Max group
    const viewersGroup = document.createElement('div');
    viewersGroup.className = 'fpv-ef-group';
    const viewersSublabel = document.createElement('span');
    viewersSublabel.className = 'fpv-ef-sublabel';
    const viewersRange = document.createElement('div');
    viewersRange.className = 'fpv-ef-range';

    const minViewersInput = document.createElement('input');
    minViewersInput.id = 'fpv-ef-min-viewers';
    minViewersInput.className = 'fpv-ef-input';
    minViewersInput.type = 'number';
    minViewersInput.min = '0';
    minViewersInput.max = '999999';
    minViewersInput.step = '10';

    const viewersSep = document.createElement('span');
    viewersSep.className = 'fpv-ef-sep';

    const maxViewersInput = document.createElement('input');
    maxViewersInput.id = 'fpv-ef-max-viewers';
    maxViewersInput.className = 'fpv-ef-input';
    maxViewersInput.type = 'number';
    maxViewersInput.min = '0';
    maxViewersInput.max = '999999';
    maxViewersInput.step = '10';

    const commitViewerBounds = (persist) => {
        filterMinViewers = parseOptionalViewerBound(minViewersInput.value);
        filterMaxViewers = parseOptionalViewerBound(maxViewersInput.value);
        if (persist) {
            GM_setValue(MIN_VIEWERS_KEY, filterMinViewers);
            GM_setValue(MAX_VIEWERS_KEY, filterMaxViewers);
        }
        applyListCardFilters({ skipInputSync: !persist });
    };
    minViewersInput.addEventListener('input', () => commitViewerBounds(false));
    minViewersInput.addEventListener('change', () => commitViewerBounds(true));
    maxViewersInput.addEventListener('input', () => commitViewerBounds(false));
    maxViewersInput.addEventListener('change', () => commitViewerBounds(true));

    viewersRange.append(minViewersInput, viewersSep, maxViewersInput);
    viewersGroup.append(viewersSublabel, viewersRange);

    // Exclude Tags / Keywords group
    const excludeKwGroup = document.createElement('div');
    excludeKwGroup.className = 'fpv-ef-group';
    const excludeKwSublabel = document.createElement('span');
    excludeKwSublabel.className = 'fpv-ef-sublabel';

    const excludeKwForm = document.createElement('form');
    excludeKwForm.className = 'fpv-ef-kw-form';
    const excludeKwInput = document.createElement('input');
    excludeKwInput.id = 'fpv-ef-kw-input';
    excludeKwInput.className = 'fpv-ef-input';
    excludeKwInput.type = 'text';
    excludeKwInput.maxLength = 120;
    const excludeKwAddBtn = document.createElement('button');
    excludeKwAddBtn.id = 'fpv-ef-kw-add';
    excludeKwAddBtn.className = 'fpv-ef-add-btn';
    excludeKwAddBtn.type = 'submit';
    excludeKwAddBtn.textContent = '+';
    excludeKwForm.append(excludeKwInput, excludeKwAddBtn);

    const excludeKwChips = document.createElement('div');
    excludeKwChips.className = 'fpv-ef-chips';

    excludeKwForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const rawParts = excludeKwInput.value.split(/[,;]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
        if (!rawParts.length) return;
        const latest = parseExcludedKeywords(GM_getValue(EXCLUDED_KEYWORDS_KEY, []));
        const set = new Set(latest);
        let changed = false;
        for (const part of rawParts) {
            const clean = part.slice(0, 60);
            if (!clean || clean === '#' || set.has(clean) || latest.length >= MAX_EXCLUDED_KEYWORDS) continue;
            set.add(clean);
            latest.push(clean);
            changed = true;
        }
        excludeKwInput.value = '';
        if (changed) {
            excludedRoomKeywords = latest;
            GM_setValue(EXCLUDED_KEYWORDS_KEY, excludedRoomKeywords);
            applyListCardFilters();
        }
    });

    excludeKwGroup.append(excludeKwSublabel, excludeKwForm, excludeKwChips);

    const extraFilterSummary = document.createElement('div');
    extraFilterSummary.className = 'fpv-bf-summary';
    extraFilterSummary.hidden = true;

    extraFilterSection.append(extraFilterHdr, extraToggleList, genderGroup, sortGroup, viewersGroup, excludeKwGroup, extraFilterSummary);

    function hasAnyExtraFilterActive() {
        return hiddenRoomGenders.size > 0
            || listSortMode !== 'default'
            || excludedRoomKeywords.length > 0
            || filterMinViewers !== null
            || filterMaxViewers !== null
            || filterHideFollowed
            || filterHideInMv;
    }

    function normalizeGenderSymbol(raw) {
        const s = String(raw || '').trim().toLowerCase();
        if (s === 'f' || s === 'female') return 'f';
        if (s === 'm' || s === 'male') return 'm';
        if (s === 'c' || s === 'couple' || s === 'couples') return 'c';
        if (s === 't' || s === 's' || s === 'trans' || s === 'tf' || s === 'tm' || s === 'tn') return 't';
        return null;
    }

    function detectPageGenderRestriction() {
        let pathname = location.pathname || '/';
        if (/^\/[a-z]{2}\//i.test(pathname)) pathname = pathname.slice(3);
        const segments = pathname.split('/').filter(Boolean);
        // /female-cams/... /male-cams/... /couple-cams/... /trans-cams/...
        if (segments.length > 0) {
            const first = segments[0].toLowerCase();
            if (first.endsWith('-cams')) {
                const firstGender = normalizeGenderSymbol(first.slice(0, -5));
                if (firstGender) return firstGender;
            }
        }
        // /tag/<tag>/ (e.g. /tag/trans/ or /tag/couple/) is a tag filter, not a gender sub-tab
        const isBareTagPath = segments.length === 2 && segments[0].toLowerCase() === 'tag';
        if (!isBareTagPath && segments.length > 0) {
            const last = segments[segments.length - 1].toLowerCase();
            const base = last.endsWith('-cams') ? last.slice(0, -5) : last;
            const pathGender = normalizeGenderSymbol(base);
            if (pathGender) return pathGender;
        }
        if (location.search) {
            const params = new URLSearchParams(location.search);
            for (const key of ['gender', 'genders', 'g']) {
                const val = params.get(key);
                if (!val) continue;
                const tokens = val.split(/[,+\s]+/).map(normalizeGenderSymbol).filter(Boolean);
                if (tokens.length > 0) return 'query';
            }
        }
        return null;
    }

    function detectCardGender(card, stateRoom) {
        const gEl = card.querySelector('[data-testid="room-card-gender"], .age_gender_container .gender');
        if (gEl) {
            const cl = gEl.classList;
            if (cl.contains('genderf')) return 'f';
            if (cl.contains('genderm')) return 'm';
            if (cl.contains('genderc')) return 'c';
            if (cl.contains('genders') || cl.contains('gendert')) return 't';
        }
        return normalizeGenderSymbol(stateRoom?.gender);
    }

    function parseDomCardViewers(card) {
        const camsEl = card.querySelector('.cams');
        const txt = camsEl?.textContent?.trim();
        if (!txt) return null;
        const parts = txt.split(',');
        const viewerPart = parts[parts.length - 1] || txt;
        const digits = viewerPart.replace(/\D+/g, '');
        if (!digits) return null;
        const num = Number(digits);
        return Number.isFinite(num) ? num : null;
    }

    function parseDomCardUptimeSec(card) {
        const camsEl = card.querySelector('.cams');
        const txt = camsEl?.textContent?.trim();
        if (!txt) return null;
        const durationPart = txt.split(',')[0]?.trim().toLowerCase() || '';
        if (!durationPart) return null;
        if (/^<\s*1\b/.test(durationPart)) {
            if (/std|hr|hour/.test(durationPart)) return 1800;
            return 30;
        }
        const m = durationPart.match(/(\d+(?:[.,]\d+)?)/);
        if (!m) return null;
        const val = parseFloat(m[1].replace(',', '.'));
        if (!Number.isFinite(val)) return null;
        if (/tag|day|\bd\b/.test(durationPart)) return Math.round(val * 86400);
        if (/std|hr|hour|\bh\b/.test(durationPart)) return Math.round(val * 3600);
        if (/min|\bm\b/.test(durationPart)) return Math.round(val * 60);
        if (/sek|sec|\bs\b/.test(durationPart)) return Math.round(val);
        return null;
    }

    function cardMatchesExcludedKeyword(slug, fullSubjectLower, tagsSet, parsedRules) {
        for (const rule of parsedRules) {
            if (rule.isTagOnly) {
                if (tagsSet.has(rule.cleanTag)) return true;
                if (rule.tagRe.test(fullSubjectLower)) return true;
            } else {
                if (tagsSet.has(rule.term)) return true;
                if (fullSubjectLower.includes(rule.term)) return true;
                if (slug && slug.includes(rule.term)) return true;
            }
        }
        return false;
    }

    const ANY_BADGE_SELECTOR = ROOM_STATUS_BADGES.map((b) => b.selector).join(', ');
    let listFilterLastSig = '';
    let mvCardBadgeSig = '';
    let cachedStateRoomsRef = null;
    let cachedStateVersion = 0;
    let cachedStateBySlug = new Map();
    let cachedKwRulesRef = null;
    let cachedCompiledKwRules = [];
    let roomGridMutationSeq = 0;

    function getCompiledExcludedKwRules() {
        if (excludedRoomKeywords === cachedKwRulesRef) return cachedCompiledKwRules;
        cachedKwRulesRef = excludedRoomKeywords;
        cachedCompiledKwRules = excludedRoomKeywords.map((term) => {
            const isTagOnly = term.startsWith('#');
            const cleanTag = isTagOnly ? term.slice(1) : term;
            const escaped = cleanTag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            return {
                term,
                isTagOnly,
                cleanTag,
                tagRe: new RegExp(`#${escaped}(?![a-z0-9_])`, 'i'),
            };
        });
        return cachedCompiledKwRules;
    }

    function getCachedStateBySlug() {
        const stateRooms = Array.isArray(history.state?.rmlstResult?.rooms) ? history.state.rmlstResult.rooms : null;
        if (stateRooms === cachedStateRoomsRef) {
            return cachedStateBySlug;
        }
        const map = new Map();
        if (stateRooms) {
            for (const r of stateRooms) {
                const s = String(r?.username || '').toLowerCase();
                if (s) map.set(s, r);
            }
        }
        cachedStateRoomsRef = stateRooms;
        cachedStateVersion += 1;
        cachedStateBySlug = map;
        return map;
    }

    function applyHiddenBadgeAttrs() {
        const root = document.documentElement;
        if (!root) return;
        const anyActive = hiddenRoomBadges.size > 0 || hasAnyExtraFilterActive();
        setAttr(root, 'data-fpv-filters-active', anyActive);
    }

    function resolveCardLiveStatusBadge(slug, stateRoom) {
        let status = '';
        let fromLive = false;
        const cached = slug ? liveRoomStatuses.get(slug) : null;
        if (cached && Date.now() - cached.ts < LIVE_STATUS_CARD_TTL_MS) {
            status = cached.status;
            fromLive = true;
        } else if (stateRoom) {
            if (stateRoom.has_password === true) status = 'password';
            else status = String(stateRoom.current_show || '').trim().toLowerCase();
        }
        if (!status || isPlayableRoomStatus(status)) return null;
        if (status === 'private') {
            return { kind: 'private', label: t('card.livePrivate'), isPrivateLike: true, fromLive };
        }
        if (status === 'hidden') {
            return { kind: 'hidden', label: t('card.liveHidden'), isPrivateLike: true, fromLive };
        }
        if (status === 'group') {
            return { kind: 'group', label: t('card.liveGroup'), isPrivateLike: true, fromLive };
        }
        if (status === 'password' || status === 'password protected') {
            return { kind: 'password', label: t('card.livePassword'), isPrivateLike: true, fromLive };
        }
        if (status === 'away') {
            return { kind: 'away', label: t('card.liveAway'), isPrivateLike: false, fromLive };
        }
        if (status === 'offline') {
            return { kind: 'offline', label: t('card.liveOffline'), isPrivateLike: false, fromLive };
        }
        return null;
    }

    function syncListFilterUis({ skipInputSync = false, force = false } = {}) {
        const isFollowedPage = FOLLOWED_ONLINE_PATH.test(location.pathname);
        const isGenderRestrictedPage = detectPageGenderRestriction() !== null;
        const grid = observedRoomGrid?.isConnected
            ? observedRoomGrid
            : document.querySelector('#roomlist_root .RoomCardGrid');
        const cardCount = grid ? grid.childElementCount : 0;
        const stateBySlug = getCachedStateBySlug();
        const firstSlug = grid?.firstElementChild?.querySelector?.('.RoomCardThumbnail[data-room]')?.dataset.room || '';
        const lastSlug = cardCount > 1
            ? (grid?.lastElementChild?.querySelector?.('.RoomCardThumbnail[data-room]')?.dataset.room || '')
            : firstSlug;
        const filterSig = [
            location.href,
            cardCount,
            roomGridMutationSeq,
            firstSlug,
            lastSlug,
            activeLocale(),
            [...hiddenRoomBadges].sort().join(','),
            [...hiddenRoomGenders].sort().join(','),
            listSortMode,
            excludedRoomKeywords.join(','),
            filterMinViewers ?? '',
            filterMaxViewers ?? '',
            filterHideFollowed ? 1 : 0,
            filterHideInMv ? 1 : 0,
            followedRoomsCache.length,
            mvCardBadgeSig,
            cachedStateVersion,
            liveRoomStatusVersion,
            knownFollowVersion,
        ].join('|');
        if (!force && filterSig === listFilterLastSig) return;
        listFilterLastSig = filterSig;

        const cards = grid ? grid.querySelectorAll(':scope > .RoomCard') : [];
        const followedCacheSet = new Set(
            followedRoomsCache.map((r) => String(r?.username || '').toLowerCase()).filter(Boolean)
        );

        const parsedKwRules = getCompiledExcludedKwRules();

        const badgeCounts = Object.create(null);
        for (const badge of ROOM_STATUS_BADGES) badgeCounts[badge.id] = 0;
        const genderCounts = Object.create(null);
        for (const g of ROOM_GENDERS) genderCounts[g.id] = 0;

        let badgeHiddenTotal = 0;
        let extraHiddenTotal = 0;
        let followedOnPage = 0;
        let inMvOnPage = 0;

        const needKeywordCheck = parsedKwRules.length > 0;
        const needViewerCheck = filterMinViewers !== null || filterMaxViewers !== null;
        const needSort = listSortMode !== 'default';
        const needViewersForSort = listSortMode === 'viewers_desc' || listSortMode === 'viewers_asc';
        const needUptimeForSort = listSortMode === 'uptime_asc' || listSortMode === 'uptime_desc';
        const sortNowSec = needUptimeForSort ? Math.floor(Date.now() / 1000) : 0;
        const sortEntries = needSort ? [] : null;
        const applyFollowedFilter = filterHideFollowed && !isFollowedPage;
        const applyGenderFilter = !isGenderRestrictedPage && hiddenRoomGenders.size > 0;
        const filterPanelPresent = Boolean(document.querySelector('.homepageFilterPanel'));
        const needBadgeScan = filterPanelPresent || hiddenRoomBadges.size > 0 || isFollowedPage;
        const needGenderScan = filterPanelPresent || applyGenderFilter;

        let cardIdx = 0;
        for (const card of cards) {
            const origIdx = cardIdx++;
            const thumb = card.querySelector('.RoomCardThumbnail[data-room]');
            const slug = thumb?.dataset.room?.toLowerCase() || '';
            const stateRoom = slug ? stateBySlug.get(slug) : null;

            let hiddenByBadge = false;
            let hasCbPrivateBadge = false;
            if (needBadgeScan && card.querySelector(ANY_BADGE_SELECTOR)) {
                for (const badge of ROOM_STATUS_BADGES) {
                    if (card.querySelector(badge.selector)) {
                        badgeCounts[badge.id] += 1;
                        if (badge.id === 'private') hasCbPrivateBadge = true;
                        if (hiddenRoomBadges.has(badge.id)) hiddenByBadge = true;
                    }
                }
            }

            // Passive live-status & rmlstResult badge enrichment (0 extra requests, unified native CB look)
            const liveBadge = resolveCardLiveStatusBadge(slug, stateRoom);
            if (thumb) {
                const labelContainer = thumb.querySelector('.RoomCardThumbnail__labelContainer');
                const badgeHost = labelContainer || thumb;
                const hasCbOfflineBadge = liveBadge?.kind === 'offline'
                    && Boolean(card.querySelector('.thumbnail_label_c_offline, .RoomCardLabelPill--offline'));
                const showPassivePill = Boolean(
                    liveBadge
                    && !(hasCbPrivateBadge && liveBadge.kind === 'private')
                    && !hasCbOfflineBadge
                );
                const replaceCbPrivate = Boolean(showPassivePill && hasCbPrivateBadge && liveBadge.isPrivateLike);
                if (labelContainer) {
                    setAttr(thumb, 'data-fpv-live-status', null);
                    setAttr(thumb, 'data-fpv-live-label', null);
                }
                setAttr(badgeHost, 'data-fpv-live-status', showPassivePill ? liveBadge.kind : null);
                setAttr(badgeHost, 'data-fpv-live-label', showPassivePill ? liveBadge.label : null);
                setAttr(badgeHost, 'data-fpv-live-replace-cb', replaceCbPrivate);
            }
            if (liveBadge?.isPrivateLike && !hasCbPrivateBadge) {
                badgeCounts.private += 1;
                if (hiddenRoomBadges.has('private')) hiddenByBadge = true;
            }
            if (hiddenByBadge) badgeHiddenTotal += 1;

            const isPrivateSort = Boolean(isFollowedPage && (hasCbPrivateBadge || liveBadge));
            if (isFollowedPage) {
                setAttr(card, 'data-fpv-private-sort', isPrivateSort);
            } else if (card.hasAttribute('data-fpv-private-sort')) {
                card.removeAttribute('data-fpv-private-sort');
            }

            const isInMv = Boolean(thumb?.hasAttribute('data-fpv-mv-badge'));
            if (isInMv) inMvOnPage += 1;

            const knownFollow = slug && knownFollowStates.has(slug) ? knownFollowStates.get(slug) : null;
            const isFollowed = knownFollow !== null
                ? knownFollow
                : Boolean(stateRoom?.is_following === true || (slug && followedCacheSet.has(slug)));
            if (isFollowed) followedOnPage += 1;

            const cardGender = needGenderScan ? detectCardGender(card, stateRoom) : null;
            if (cardGender && Object.hasOwn(genderCounts, cardGender)) {
                genderCounts[cardGender] += 1;
            }

            const cardViewers = (needViewerCheck || needViewersForSort)
                ? (typeof stateRoom?.num_users === 'number' && Number.isFinite(stateRoom.num_users)
                    ? stateRoom.num_users
                    : parseDomCardViewers(card))
                : null;

            let hiddenByExtra = false;
            if (filterHideInMv && isInMv) {
                hiddenByExtra = true;
            }
            if (!hiddenByExtra && applyFollowedFilter && isFollowed) {
                hiddenByExtra = true;
            }
            if (!hiddenByExtra && applyGenderFilter && cardGender && hiddenRoomGenders.has(cardGender)) {
                hiddenByExtra = true;
            }
            if (!hiddenByExtra && needViewerCheck && cardViewers !== null) {
                if (filterMinViewers !== null && cardViewers < filterMinViewers) hiddenByExtra = true;
                if (filterMaxViewers !== null && cardViewers > filterMaxViewers) hiddenByExtra = true;
            }
            if (!hiddenByExtra && needKeywordCheck) {
                const subjEl = card.querySelector('.RoomCardSubject, .subject');
                const domSubj = (subjEl?.getAttribute('title') || subjEl?.textContent || '').trim();
                const fullSubjectLower = (stateRoom?.room_subject || domSubj).toLowerCase();
                const tagsSet = new Set();
                if (Array.isArray(stateRoom?.tags)) {
                    for (const tg of stateRoom.tags) tagsSet.add(String(tg).toLowerCase());
                }
                for (const a of card.querySelectorAll('a[href*="/tag/"]')) {
                    const txt = a.textContent.trim().replace(/^#/, '').toLowerCase();
                    if (txt) tagsSet.add(txt);
                }
                if (cardMatchesExcludedKeyword(slug, fullSubjectLower, tagsSet, parsedKwRules)) {
                    hiddenByExtra = true;
                }
            }

            if (hiddenByExtra) extraHiddenTotal += 1;
            setAttr(card, 'data-fpv-filtered', hiddenByBadge || hiddenByExtra);

            if (needSort) {
                let uptimeSec = null;
                if (needUptimeForSort) {
                    const st = stateRoom?.start_timestamp;
                    uptimeSec = typeof st === 'number' && Number.isFinite(st) && st > 0
                        ? Math.max(0, sortNowSec - st)
                        : parseDomCardUptimeSec(card);
                }
                sortEntries.push({
                    card,
                    origIdx,
                    privateBucket: isPrivateSort ? 1 : 0,
                    slug,
                    viewers: cardViewers,
                    uptimeSec,
                });
            } else if (card.style.order) {
                card.style.order = '';
            }
        }

        if (needSort && sortEntries.length > 0) {
            sortEntries.sort((a, b) => {
                if (a.privateBucket !== b.privateBucket) return a.privateBucket - b.privateBucket;
                if (listSortMode === 'viewers_desc') {
                    const av = a.viewers ?? -1;
                    const bv = b.viewers ?? -1;
                    if (bv !== av) return bv - av;
                } else if (listSortMode === 'viewers_asc') {
                    const av = a.viewers ?? Number.MAX_SAFE_INTEGER;
                    const bv = b.viewers ?? Number.MAX_SAFE_INTEGER;
                    if (av !== bv) return av - bv;
                } else if (listSortMode === 'uptime_asc') {
                    const av = a.uptimeSec ?? Number.MAX_SAFE_INTEGER;
                    const bv = b.uptimeSec ?? Number.MAX_SAFE_INTEGER;
                    if (av !== bv) return av - bv;
                } else if (listSortMode === 'uptime_desc') {
                    const av = a.uptimeSec ?? -1;
                    const bv = b.uptimeSec ?? -1;
                    if (bv !== av) return bv - av;
                } else if (listSortMode === 'name_asc') {
                    const cmp = a.slug.localeCompare(b.slug);
                    if (cmp !== 0) return cmp;
                }
                return a.origIdx - b.origIdx;
            });
            for (let i = 0; i < sortEntries.length; i++) {
                const desiredOrder = String(i + 1);
                if (sortEntries[i].card.style.order !== desiredOrder) {
                    sortEntries[i].card.style.order = desiredOrder;
                }
            }
        }

        // Clean up hover preview / floating MV button if their card was just hidden
        if (preview?.link?.closest('.RoomCard')?.hasAttribute('data-fpv-filtered')) {
            stopPreview();
        }
        if (hoveredCardThumb?.closest('.RoomCard')?.hasAttribute('data-fpv-filtered')) {
            hideCardMvButton();
        }

        // Update Status Badges UI (only mutate when text/attrs actually changed)
        setText(badgeFilterTitleEl, t('badge.sectionTitle'));
        setText(badgeFilterResetBtn, t('badge.reset'));
        setAttr(badgeFilterResetBtn, 'title', t('badge.resetTitle'));
        badgeFilterResetBtn.hidden = hiddenRoomBadges.size === 0;
        for (const { row, cb, nameEl, countEl, badge } of badgeRowMap.values()) {
            const label = t(badge.labelKey);
            const isHidden = hiddenRoomBadges.has(badge.id);
            if (cb.checked !== !isHidden) cb.checked = !isHidden;
            setAttr(row, 'data-hidden-badge', isHidden);
            setAttr(row, 'title', t('badge.itemTitle', { label }));
            setText(nameEl, label);
            setText(countEl, String(badgeCounts[badge.id]));
        }
        if (badgeHiddenTotal > 0) {
            setText(badgeFilterSummary, badgeHiddenTotal === 1
                ? t('badge.hiddenSingle')
                : t('badge.hiddenPlural', { count: badgeHiddenTotal }));
            badgeFilterSummary.hidden = false;
        } else {
            badgeFilterSummary.hidden = true;
        }

        // Update Extra Filters UI
        setText(extraFilterTitleEl, t('extra.sectionTitle'));
        setText(extraFilterResetBtn, t('extra.reset'));
        setAttr(extraFilterResetBtn, 'title', t('extra.resetTitle'));
        extraFilterResetBtn.hidden = !hasAnyExtraFilterActive();

        setText(hideFollowedToggle.nameEl, t('extra.hideFollowed'));
        if (hideFollowedToggle.cb.checked !== filterHideFollowed) hideFollowedToggle.cb.checked = filterHideFollowed;
        if (hideFollowedToggle.cb.disabled !== isFollowedPage) hideFollowedToggle.cb.disabled = isFollowedPage;
        setAttr(hideFollowedToggle.row, 'data-disabled', isFollowedPage);
        setAttr(hideFollowedToggle.row, 'data-active-filter', applyFollowedFilter);
        setAttr(hideFollowedToggle.row, 'title', isFollowedPage
            ? t('extra.hideFollowedDisabledTitle')
            : t('extra.hideFollowedTitle'));
        setText(hideFollowedToggle.countEl, String(followedOnPage));

        setText(hideInMvToggle.nameEl, t('extra.hideInMv'));
        if (hideInMvToggle.cb.checked !== filterHideInMv) hideInMvToggle.cb.checked = filterHideInMv;
        setAttr(hideInMvToggle.row, 'data-active-filter', filterHideInMv);
        setAttr(hideInMvToggle.row, 'title', t('extra.hideInMvTitle'));
        setText(hideInMvToggle.countEl, String(inMvOnPage));

        setText(genderSublabel, t('extra.genderLabel'));
        for (const { row, cb, nameEl, countEl, gender } of genderRowMap.values()) {
            const label = t(gender.labelKey);
            const isHidden = hiddenRoomGenders.has(gender.id);
            if (cb.checked !== !isHidden) cb.checked = !isHidden;
            if (cb.disabled !== isGenderRestrictedPage) cb.disabled = isGenderRestrictedPage;
            setAttr(row, 'data-disabled', isGenderRestrictedPage);
            setAttr(row, 'data-hidden-gender', !isGenderRestrictedPage && isHidden);
            setAttr(row, 'title', isGenderRestrictedPage
                ? t('gender.disabledTitle')
                : t('gender.itemTitle', { label }));
            setText(nameEl, label);
            setText(countEl, String(genderCounts[gender.id]));
        }

        setText(sortSublabel, t('extra.sortLabel'));
        for (const [sortId, opt] of sortOptionMap.entries()) {
            setText(opt, t(`sort.${sortId}`));
        }
        if (sortSelect.value !== listSortMode) sortSelect.value = listSortMode;

        setText(viewersSublabel, t('extra.viewersLabel'));
        setAttr(minViewersInput, 'placeholder', t('extra.viewersMinPh'));
        setAttr(maxViewersInput, 'placeholder', t('extra.viewersMaxPh'));
        setText(viewersSep, t('extra.viewersSep'));
        if (!skipInputSync) {
            const desiredMin = filterMinViewers === null ? '' : String(filterMinViewers);
            const desiredMax = filterMaxViewers === null ? '' : String(filterMaxViewers);
            if (document.activeElement !== minViewersInput && minViewersInput.value !== desiredMin) {
                minViewersInput.value = desiredMin;
            }
            if (document.activeElement !== maxViewersInput && maxViewersInput.value !== desiredMax) {
                maxViewersInput.value = desiredMax;
            }
        }

        setText(excludeKwSublabel, t('extra.excludeLabel'));
        setAttr(excludeKwInput, 'placeholder', t('extra.excludePh'));
        setAttr(excludeKwAddBtn, 'title', t('extra.excludeAddTitle'));

        const chipSig = excludedRoomKeywords.join('\0') + '|' + activeLocale();
        if (excludeKwChips.dataset.sig !== chipSig) {
            excludeKwChips.dataset.sig = chipSig;
            excludeKwChips.textContent = '';
            for (const term of excludedRoomKeywords) {
                const chip = document.createElement('button');
                chip.className = 'fpv-ef-chip';
                chip.type = 'button';
                chip.textContent = `${term} ✕`;
                chip.title = t('extra.excludeChipTitle', { term });
                chip.addEventListener('click', () => {
                    const latest = parseExcludedKeywords(GM_getValue(EXCLUDED_KEYWORDS_KEY, [])).filter((x) => x !== term);
                    excludedRoomKeywords = latest;
                    GM_setValue(EXCLUDED_KEYWORDS_KEY, excludedRoomKeywords);
                    applyListCardFilters({ force: true });
                });
                excludeKwChips.append(chip);
            }
        }

        if (extraHiddenTotal > 0) {
            setText(extraFilterSummary, extraHiddenTotal === 1
                ? t('extra.hiddenSingle')
                : t('extra.hiddenPlural', { count: extraHiddenTotal }));
            extraFilterSummary.hidden = false;
        } else {
            extraFilterSummary.hidden = true;
        }

        // Fallback: if hideFollowed is active on a non-SPA page without state rooms, load followed cache once
        if (applyFollowedFilter && stateBySlug.size === 0 && followedRoomsCache.length === 0
            && performance.now() - lastFollowedFetchAt > 30000) {
            fetchFollowedOnlineRooms(false).then(() => applyListCardFilters({ force: true })).catch(() => {});
        }
    }

    function applyListCardFilters(opts = {}) {
        applyHiddenBadgeAttrs();
        syncListFilterUis({ force: true, ...opts });
    }

    function syncBadgeFilterUi() {
        syncListFilterUis({ force: true });
    }

    let listGridObserver = null;
    let observedRoomGrid = null;
    let listFilterTimer = 0;

    function scheduleListFilterSync() {
        if (listFilterTimer) return;
        listFilterTimer = setTimeout(() => {
            listFilterTimer = 0;
            if (document.documentElement?.hasAttribute('data-fpv-list')) {
                syncNativeFilterPanel();
            }
        }, 120);
    }

    function ensureRoomGridObserver() {
        const grid = document.querySelector('#roomlist_root .RoomCardGrid');
        if (grid === observedRoomGrid) return;
        listGridObserver?.disconnect();
        observedRoomGrid = grid;
        roomGridMutationSeq += 1;
        if (grid) {
            listGridObserver = new MutationObserver(() => {
                roomGridMutationSeq += 1;
                scheduleListFilterSync();
            });
            listGridObserver.observe(grid, { childList: true });
        }
    }

    function syncNativeFilterPanel() {
        ensureRoomGridObserver();
        // Wait until page finished hydrating Chaturbate's native filter panel before inserting our sections.
        if (document.readyState === 'complete') {
            const panel = document.querySelector('.homepageFilterPanel');
            if (panel && panel.querySelector('.filterSection:not(#fpv-badge-filter-section):not(#fpv-extra-filter-section)')) {
                if (badgeFilterSection.parentElement !== panel) {
                    const closeBtn = panel.querySelector(':scope > .closeButton');
                    if (closeBtn) closeBtn.after(badgeFilterSection);
                    else panel.prepend(badgeFilterSection);
                }
                if (extraFilterSection.parentElement !== panel || extraFilterSection.previousElementSibling !== badgeFilterSection) {
                    badgeFilterSection.after(extraFilterSection);
                }
            }
        }
        applyHiddenBadgeAttrs();
        syncListFilterUis();
    }

    // Right-click context menu on room-card tag links (#tag -> blacklist, open, copy)
    const tagCtxMenu = document.createElement('div');
    tagCtxMenu.id = 'fpv-tag-ctx-menu';
    tagCtxMenu.setAttribute('role', 'menu');
    tagCtxMenu.hidden = true;

    function closeTagContextMenu() {
        if (!tagCtxMenu.hidden) tagCtxMenu.hidden = true;
    }

    function toggleExcludedKeywordTerm(rawTerm) {
        const clean = String(rawTerm || '').trim().toLowerCase().slice(0, 60);
        if (!clean || clean === '#') return false;
        const latest = parseExcludedKeywords(GM_getValue(EXCLUDED_KEYWORDS_KEY, []));
        const idx = latest.indexOf(clean);
        let added = false;
        if (idx !== -1) {
            latest.splice(idx, 1);
        } else {
            if (latest.length >= MAX_EXCLUDED_KEYWORDS) return false;
            latest.push(clean);
            added = true;
        }
        excludedRoomKeywords = latest;
        GM_setValue(EXCLUDED_KEYWORDS_KEY, excludedRoomKeywords);
        applyListCardFilters();
        showToast(added
            ? t('tagMenu.toastExcluded', { term: clean })
            : t('tagMenu.toastRestored', { term: clean }));
        return added;
    }

    function extractTagFromLink(linkEl) {
        if (!linkEl) return '';
        const href = linkEl.getAttribute('href') || '';
        const match = /\/tag\/([^/?#]+)/i.exec(href);
        let raw = '';
        if (match?.[1]) {
            try { raw = decodeURIComponent(match[1]); } catch { raw = match[1]; }
        } else {
            raw = (linkEl.textContent || '').trim().replace(/^#/, '');
        }
        return raw.trim().toLowerCase().slice(0, 58);
    }

    function countRoomsWithTagOnPage(tag) {
        const stateRooms = Array.isArray(history.state?.rmlstResult?.rooms) ? history.state.rmlstResult.rooms : [];
        if (stateRooms.length > 0) {
            let n = 0;
            for (const r of stateRooms) {
                if (Array.isArray(r?.tags) && r.tags.some((tg) => String(tg).toLowerCase() === tag)) {
                    n += 1;
                }
            }
            if (n > 0) return n;
        }
        let n = 0;
        for (const card of document.querySelectorAll('#roomlist_root .RoomCardGrid > .RoomCard')) {
            for (const a of card.querySelectorAll('a[href*="/tag/"]')) {
                if (extractTagFromLink(a) === tag) {
                    n += 1;
                    break;
                }
            }
        }
        return n;
    }

    function openTagContextMenu(tag, linkEl, clientX, clientY) {
        if (!document.body || !tag) return;
        if (!style?.isConnected) style = GM_addStyle(CSS);
        if (!tagCtxMenu.isConnected) document.body.append(tagCtxMenu);

        const hashTerm = `#${tag}`;
        const isTagExcluded = excludedRoomKeywords.includes(hashTerm);
        const isKwExcluded = excludedRoomKeywords.includes(tag);
        const count = countRoomsWithTagOnPage(tag);

        tagCtxMenu.textContent = '';

        const hdr = document.createElement('div');
        hdr.className = 'fpv-tag-ctx-hdr';
        const tagSpan = document.createElement('span');
        tagSpan.className = 'fpv-tag-ctx-tag';
        tagSpan.textContent = hashTerm;
        const cntSpan = document.createElement('span');
        cntSpan.className = 'fpv-tag-ctx-cnt';
        cntSpan.textContent = count === 1
            ? t('tagMenu.countSingle')
            : t('tagMenu.countPlural', { count });
        hdr.append(tagSpan, cntSpan);

        const makeItem = (label, onClick, { danger = false } = {}) => {
            const btn = document.createElement('button');
            btn.className = 'fpv-tag-ctx-btn';
            btn.type = 'button';
            btn.setAttribute('role', 'menuitem');
            if (danger) btn.dataset.danger = '';
            btn.textContent = label;
            btn.addEventListener('click', (ev) => {
                ev.stopPropagation();
                closeTagContextMenu();
                onClick();
            });
            return btn;
        };

        const excludeTagBtn = makeItem(
            isTagExcluded ? t('tagMenu.restoreTag', { tag }) : t('tagMenu.excludeTag', { tag }),
            () => toggleExcludedKeywordTerm(hashTerm),
            { danger: !isTagExcluded }
        );
        excludeTagBtn.dataset.action = 'exclude-tag';

        const excludeKwBtn = makeItem(
            isKwExcluded ? t('tagMenu.restoreKw', { tag }) : t('tagMenu.excludeKw', { tag }),
            () => toggleExcludedKeywordTerm(tag),
            { danger: !isKwExcluded }
        );
        excludeKwBtn.dataset.action = 'exclude-kw';

        const sep = document.createElement('div');
        sep.className = 'fpv-tag-ctx-sep';

        const openTabBtn = makeItem(
            t('tagMenu.openNewTab', { tag }),
            () => {
                try {
                    const url = new URL(linkEl.href, location.origin);
                    if (url.origin === location.origin) window.open(url.href, '_blank', 'noopener');
                } catch {}
            }
        );
        openTabBtn.dataset.action = 'open-tab';

        const copyBtn = makeItem(
            t('tagMenu.copyTag', { tag }),
            () => {
                navigator.clipboard?.writeText(hashTerm).catch(() => {});
                showToast(t('tagMenu.toastCopied', { tag }));
            }
        );
        copyBtn.dataset.action = 'copy-tag';

        const hint = document.createElement('div');
        hint.className = 'fpv-tag-ctx-hint';
        hint.textContent = t('tagMenu.shiftHint');

        tagCtxMenu.append(hdr, excludeTagBtn, excludeKwBtn, sep, openTabBtn, copyBtn, hint);
        tagCtxMenu.hidden = false;

        // Position cleanly inside viewport bounds
        const pad = 8;
        const w = tagCtxMenu.offsetWidth || 240;
        const h = tagCtxMenu.offsetHeight || 160;
        const x = Math.min(Math.max(pad, clientX), Math.max(pad, window.innerWidth - w - pad));
        const y = Math.min(Math.max(pad, clientY), Math.max(pad, window.innerHeight - h - pad));
        tagCtxMenu.style.left = `${Math.round(x)}px`;
        tagCtxMenu.style.top = `${Math.round(y)}px`;
    }

    document.addEventListener('contextmenu', (event) => {
        if (event.shiftKey || event.ctrlKey || event.altKey) {
            closeTagContextMenu();
            return;
        }
        if (!document.documentElement?.hasAttribute('data-fpv-list') || isMultiViewOpen()) {
            closeTagContextMenu();
            return;
        }
        const tagLink = event.target?.closest?.('#roomlist_root .RoomCard a[href*="/tag/"], .homepageFilterPanel .tagSection a[href*="/tag/"]');
        if (!tagLink) {
            closeTagContextMenu();
            return;
        }
        const tag = extractTagFromLink(tagLink);
        if (!tag) return;
        event.preventDefault();
        event.stopPropagation();
        stopPreview();
        openTagContextMenu(tag, tagLink, event.clientX, event.clientY);
    }, true);

    function isListPage() {
        if (isMultiViewOpen() || effectiveRoom()) return false;
        if (document.querySelector('#chat-player') && !document.querySelector('#roomlist_root .RoomCardGrid')) {
            return false;
        }
        return LIST_PATH.test(location.pathname)
            || Boolean(document.querySelector('#roomlist_root .RoomCardGrid'));
    }

    function updateList() {
        const root = document.documentElement;
        if (!root) return;
        const list = isListPage();
        if (list) {
            if (!style?.isConnected) style = GM_addStyle(CSS);
            applyCardWidth(cardWidth);
            // Wait until initial hydration completes before inserting into React-managed header/top-section.
            if (document.readyState === 'complete') {
                const topSection = document.querySelector('.top-section');
                const filterControls = topSection?.querySelector('.advanced-search-button-container');
                if (filterControls) {
                    if (sizeControl.nextElementSibling !== filterControls) {
                        topSection.insertBefore(sizeControl, filterControls);
                    }
                } else if (topSection) {
                    if (sizeControl.parentElement !== topSection) topSection.append(sizeControl);
                } else {
                    const header = document.querySelector('.DesktopHeaderContainer');
                    if (header && sizeControl.parentElement !== header) header.append(sizeControl);
                }
            }
        } else if (sizeControl.isConnected) {
            sizeControl.remove();
        }
        const followed = list && FOLLOWED_ONLINE_PATH.test(location.pathname);
        setAttr(root, 'data-fpv-list', list);
        setAttr(root, 'data-fpv-followed', followed);
        if (list) {
            syncCardBadgesAndBars();
            syncNativeFilterPanel();
        } else {
            if (listGridObserver) {
                listGridObserver.disconnect();
                observedRoomGrid = null;
            }
            applyHiddenBadgeAttrs();
        }
        if (preview && (!list || isMultiViewOpen() || !preview.link.isConnected || !preview.link.matches(':hover')
            || location.pathname.includes('/offline'))) stopPreview();
    }

    const hud = document.createElement('div');
    hud.id = 'fpv-hud';
    hud.addEventListener('mousedown', (event) => {
        if (!event.target.closest('input')) event.preventDefault();
    });

    function createSvgIcon(paths, viewBox = '0 0 16 16') {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', viewBox);
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '1.5');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');
        for (const d of paths) {
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', d);
            svg.append(path);
        }
        return svg;
    }

    function createGearIcon() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 16 16');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '1.45');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');
        const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        ring.setAttribute('cx', '8');
        ring.setAttribute('cy', '8');
        ring.setAttribute('r', '2.3');
        const gear = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        gear.setAttribute('d', 'M8 1.6v1.6M8 12.8v1.6M1.6 8h1.6M12.8 8h1.6M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M12.5 3.5l-1.1 1.1M4.6 11.4l-1.1 1.1M12.6 8a4.6 4.6 0 1 1-9.2 0 4.6 4.6 0 0 1 9.2 0z');
        svg.append(gear, ring);
        return svg;
    }

    listSettingsBtn.append(createGearIcon());

    const AUDIO_MODES = ['stereo', 'mono', 'left', 'right'];
    const VALID_ROTATIONS = [0, 90, 180, 270];

    function defaultFilter() {
        return {
            b: 100,
            c: 100,
            s: 100,
            z: 100,
            fit: 'contain',
            flip: false,
            rot: 0,
            am: 'stereo',
            comp: false,
            vol: 100,
        };
    }

    function sanitizeFilterObj(raw) {
        const clamp = (val, min, max, fallback = 100) => {
            if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
            return Math.min(max, Math.max(min, Math.round(val)));
        };
        const rawAm = typeof raw?.am === 'string' ? raw.am.toLowerCase() : 'stereo';
        const rawFit = typeof raw?.fit === 'string' ? raw.fit.toLowerCase() : 'contain';
        const rawRot = typeof raw?.rot === 'number' && Number.isFinite(raw.rot)
            ? ((Math.round(raw.rot / 90) * 90) % 360 + 360) % 360
            : 0;
        return {
            b: clamp(raw?.b, 50, 200, 100),
            c: clamp(raw?.c, 50, 200, 100),
            s: clamp(raw?.s, 0, 200, 100),
            z: clamp(raw?.z, 100, 250, 100),
            fit: rawFit === 'cover' ? 'cover' : 'contain',
            flip: raw?.flip === true,
            rot: VALID_ROTATIONS.includes(rawRot) ? rawRot : 0,
            am: AUDIO_MODES.includes(rawAm) ? rawAm : 'stereo',
            comp: raw?.comp === true,
            vol: clamp(raw?.vol, 0, 200, 100),
        };
    }

    function compactFilterForStorage(clean) {
        const out = { b: clean.b, c: clean.c, s: clean.s };
        if (clean.z !== 100) out.z = clean.z;
        if (clean.fit !== 'contain') out.fit = clean.fit;
        if (clean.flip) out.flip = true;
        if (clean.rot !== 0) out.rot = clean.rot;
        if (clean.am !== 'stereo') out.am = clean.am;
        if (clean.comp) out.comp = true;
        if (clean.vol !== 100) out.vol = clean.vol;
        return out;
    }

    function loadStoredObject(storageKey) {
        return createNullObj(GM_getValue(storageKey, {}));
    }

    let roomFiltersCache = loadStoredObject(VIDEO_FILTERS_KEY);
    let roomUidMapCache = loadStoredObject(ROOM_UID_MAP_KEY);
    let saveRoomAudioSettings = GM_getValue(SAVE_ROOM_AUDIO_KEY, true) !== false;
    const sessionAudioOverrides = new Map(); // slug -> { vol, am, comp }
    const pendingUidLookups = new Set();
    const uidLookupBackoff = new Map(); // slug -> { tries, retryAfter }
    let dossierScannedRoom = null;

    function isDefaultFilter(filter) {
        return filter.b === 100 && filter.c === 100 && filter.s === 100
            && filter.z === 100 && filter.fit === 'contain' && !filter.flip && filter.rot === 0
            && filter.am === 'stereo' && !filter.comp && filter.vol === 100;
    }

    function getKnownRoomUid(roomName) {
        const slug = roomName?.toLowerCase();
        return slug && Object.hasOwn(roomUidMapCache, slug) ? roomUidMapCache[slug] : null;
    }

    function filterStorageKey(roomName) {
        const slug = roomName?.toLowerCase();
        if (!slug || !isValidRoomSlug(slug)) return null;
        const uid = getKnownRoomUid(slug);
        return uid ? `uid:${uid}` : slug;
    }

    function trimUidMapPreserveFiltered(uidMap, filtersMap) {
        const keys = Object.keys(uidMap);
        let excess = keys.length - MAX_UID_CACHE_ENTRIES;
        if (excess <= 0) return;
        // Evict oldest mappings without an active filter first so saved presets stay linked.
        for (const k of keys) {
            if (excess <= 0) break;
            const uid = uidMap[k];
            if (!Object.hasOwn(filtersMap, `uid:${uid}`) && !Object.hasOwn(filtersMap, k)) {
                delete uidMap[k];
                excess -= 1;
            }
        }
        if (excess > 0) {
            for (const k of Object.keys(uidMap)) {
                if (excess <= 0) break;
                delete uidMap[k];
                excess -= 1;
            }
        }
    }

    function registerRoomUid(roomName, rawUid) {
        const slug = roomName?.toLowerCase();
        const uid = typeof rawUid === 'string' ? rawUid.trim().toUpperCase() : '';
        if (!isValidRoomSlug(slug) || !/^[A-Z0-9_-]{3,32}$/.test(uid)) return false;

        uidLookupBackoff.delete(slug);

        // Fresh read-modify-write merge to prevent cross-tab lost updates.
        const latestUidMap = loadStoredObject(ROOM_UID_MAP_KEY);
        const latestFilters = loadStoredObject(VIDEO_FILTERS_KEY);
        const uidKey = `uid:${uid}`;
        let mapChanged = false;
        let filtersChanged = false;

        for (const existingSlug of Object.keys(latestUidMap)) {
            if (latestUidMap[existingSlug] === uid && existingSlug !== slug) {
                if (Object.hasOwn(latestFilters, existingSlug)) {
                    if (!Object.hasOwn(latestFilters, uidKey)) {
                        latestFilters[uidKey] = latestFilters[existingSlug];
                    }
                    delete latestFilters[existingSlug];
                    filtersChanged = true;
                }
                delete latestUidMap[existingSlug];
                mapChanged = true;
            }
        }

        // If a slug-keyed filter exists while resolving UID (e.g. edited before UID resolved
        // or after cache eviction), prefer the newer slug-keyed entry over a stale uid entry.
        const localSlugFilter = Object.hasOwn(roomFiltersCache, slug) ? roomFiltersCache[slug] : null;
        const storedSlugFilter = Object.hasOwn(latestFilters, slug) ? latestFilters[slug] : null;
        if (localSlugFilter || storedSlugFilter) {
            latestFilters[uidKey] = localSlugFilter || storedSlugFilter;
            delete latestFilters[slug];
            filtersChanged = true;
        }

        if (latestUidMap[slug] !== uid) {
            latestUidMap[slug] = uid;
            trimUidMapPreserveFiltered(latestUidMap, latestFilters);
            mapChanged = true;
        }

        roomUidMapCache = latestUidMap;
        roomFiltersCache = latestFilters;

        if (mapChanged) GM_setValue(ROOM_UID_MAP_KEY, toPlainObject(roomUidMapCache));
        if (filtersChanged) GM_setValue(VIDEO_FILTERS_KEY, toPlainObject(roomFiltersCache));
        if (mapChanged || filtersChanged) refreshAllVideoFilters();
        return Object.hasOwn(roomUidMapCache, slug);
    }

    function tryExtractUidFromDossier(targetSlug) {
        const slug = targetSlug?.toLowerCase();
        if (!isValidRoomSlug(slug)) return null;
        if (dossierScannedRoom === slug) return getKnownRoomUid(slug);
        if (document.readyState !== 'loading') dossierScannedRoom = slug;
        for (const script of document.scripts) {
            const text = script.textContent;
            if (!text || !text.includes('initialRoomDossier')) continue;
            const raw = /initialRoomDossier\s*=\s*"((?:\\.|[^"\\])*)"/.exec(text)?.[1];
            if (!raw) break;
            try {
                const dossier = JSON.parse(JSON.parse(`"${raw}"`));
                const dSlug = dossier?.broadcaster_username?.toLowerCase();
                const dUid = String(dossier?.broadcaster_uid || dossier?.room_uid || '').trim().toUpperCase();
                if (dSlug && typeof dossier?.room_title === 'string') {
                    recordRoomSubject(dSlug, dossier.room_title, { notify: true });
                }
                if (dSlug && dUid) {
                    registerRoomUid(dSlug, dUid);
                    if (dSlug === slug) return getKnownRoomUid(slug);
                }
            } catch {}
            break;
        }
        return getKnownRoomUid(slug);
    }

    function ensureRoomUid(roomName) {
        const slug = roomName?.toLowerCase();
        if (!isValidRoomSlug(slug)) return;
        if (getKnownRoomUid(slug)) return;
        if (pendingUidLookups.has(slug)) return;
        const backoff = uidLookupBackoff.get(slug);
        if (backoff && performance.now() < backoff.retryAfter) return;
        if (slug === room && tryExtractUidFromDossier(slug)) return;
        if (slug === room && document.readyState === 'loading') {
            pendingUidLookups.add(slug);
            document.addEventListener('DOMContentLoaded', () => {
                pendingUidLookups.delete(slug);
                ensureRoomUid(slug);
            }, { once: true });
            return;
        }
        pendingUidLookups.add(slug);
        fetchWithTimeout(`/api/chatvideocontext/${encodeURIComponent(slug)}/`, {
            headers: { 'X-Requested-With': 'XMLHttpRequest' },
        }, FETCH_TIMEOUT_MS)
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
                if (typeof data?.room_title === 'string') {
                    recordRoomSubject(slug, data.room_title, { notify: true });
                }
                const uid = String(data?.broadcaster_uid || data?.room_uid || '').trim().toUpperCase();
                if (!uid || !registerRoomUid(slug, uid)) {
                    const prevTries = uidLookupBackoff.get(slug)?.tries || 0;
                    const delay = [30000, 120000, 600000][Math.min(prevTries, 2)];
                    uidLookupBackoff.set(slug, { tries: prevTries + 1, retryAfter: performance.now() + delay });
                }
            })
            .catch(() => {
                const prevTries = uidLookupBackoff.get(slug)?.tries || 0;
                const delay = [30000, 120000, 600000][Math.min(prevTries, 2)];
                uidLookupBackoff.set(slug, { tries: prevTries + 1, retryAfter: performance.now() + delay });
            })
            .finally(() => {
                pendingUidLookups.delete(slug);
            });
    }

    const ROOM_SUBJECT_TTL_MS = 25000;
    const ROOM_SUBJECT_ERROR_BACKOFF_MS = 30000;
    const MAX_ROOM_SUBJECT_ENTRIES = 300;
    const roomSubjectsCache = new Map(); // slug -> { text, ts }
    const pendingSubjectFetches = new Set();
    const subjectFetchBackoff = new Map(); // slug -> retryAfter (performance.now())
    let onRoomSubjectUpdated = () => {};

    function normalizeRoomSubject(raw) {
        return String(raw || '').replace(/\s+/g, ' ').trim();
    }

    function recordRoomSubject(roomName, rawSubject, { ts = Date.now(), notify = true } = {}) {
        const slug = String(roomName || '').trim().toLowerCase();
        if (!isValidRoomSlug(slug)) return false;
        const text = normalizeRoomSubject(rawSubject);
        const prev = roomSubjectsCache.get(slug);
        roomSubjectsCache.set(slug, { text, ts });
        if (roomSubjectsCache.size > MAX_ROOM_SUBJECT_ENTRIES) {
            const oldestKey = roomSubjectsCache.keys().next().value;
            if (oldestKey) roomSubjectsCache.delete(oldestKey);
        }
        if (notify && prev?.text !== text) {
            onRoomSubjectUpdated(slug, text);
        }
        return prev?.text !== text;
    }

    function getCachedRoomSubject(roomName) {
        const slug = String(roomName || '').trim().toLowerCase();
        if (!slug) return '';
        return roomSubjectsCache.get(slug)?.text || '';
    }

    function refreshRoomSubject(roomName, { force = false } = {}) {
        const slug = String(roomName || '').trim().toLowerCase();
        if (!isValidRoomSlug(slug) || pendingSubjectFetches.has(slug)) return;
        const cached = roomSubjectsCache.get(slug);
        if (!force && cached && Date.now() - cached.ts < ROOM_SUBJECT_TTL_MS) return;
        const retryAfter = subjectFetchBackoff.get(slug) || 0;
        if (!force && performance.now() < retryAfter) return;
        pendingSubjectFetches.add(slug);
        fetchWithTimeout(`/api/chatvideocontext/${encodeURIComponent(slug)}/`, {
            headers: { 'X-Requested-With': 'XMLHttpRequest' },
        }, FETCH_TIMEOUT_MS)
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
                if (!data || typeof data !== 'object') {
                    subjectFetchBackoff.set(slug, performance.now() + ROOM_SUBJECT_ERROR_BACKOFF_MS);
                    return;
                }
                subjectFetchBackoff.delete(slug);
                const uid = String(data.broadcaster_uid || data.room_uid || '').trim().toUpperCase();
                if (uid && !getKnownRoomUid(slug)) registerRoomUid(slug, uid);
                if (typeof data.room_title === 'string') {
                    recordRoomSubject(slug, data.room_title, { notify: true });
                }
            })
            .catch(() => {
                subjectFetchBackoff.set(slug, performance.now() + ROOM_SUBJECT_ERROR_BACKOFF_MS);
            })
            .finally(() => {
                pendingSubjectFetches.delete(slug);
            });
    }

    function getRoomFilter(roomName) {
        const slug = roomName?.toLowerCase();
        if (!isValidRoomSlug(slug)) return defaultFilter();
        const uid = getKnownRoomUid(slug);
        const uidKey = uid ? `uid:${uid}` : null;
        const raw = (uidKey && Object.hasOwn(roomFiltersCache, uidKey) ? roomFiltersCache[uidKey] : null)
            || (Object.hasOwn(roomFiltersCache, slug) ? roomFiltersCache[slug] : null);
        const base = raw ? sanitizeFilterObj(raw) : defaultFilter();
        const override = sessionAudioOverrides.get(slug);
        if (override) {
            return {
                ...base,
                vol: override.vol,
                am: override.am,
                comp: override.comp,
            };
        }
        return base;
    }

    function formatFilterCss(filter) {
        return filter.b === 100 && filter.c === 100 && filter.s === 100
            ? 'none'
            : `brightness(${filter.b}%) contrast(${filter.c}%) saturate(${filter.s}%)`;
    }

    function formatTransformCss(filter, centerTranslate = false) {
        const parts = [];
        if (centerTranslate) parts.push('translate(-50%, -50%)');
        if (filter.z !== 100 || filter.flip) {
            const sy = filter.z / 100;
            const sx = filter.flip ? -sy : sy;
            parts.push(`scale(${sx}, ${sy})`);
        }
        if (filter.rot) parts.push(`rotate(${filter.rot}deg)`);
        return parts.length ? parts.join(' ') : 'none';
    }

    // Web Audio API per-video audio filter graph (lazy-attached only when audio filter is active)
    let sharedAudioCtx = null;
    const audioGraphByVideo = new Map();
    const pendingAudioVideos = new Map(); // HTMLVideoElement -> roomName

    function hasActiveWebAudioVideo() {
        for (const vid of audioGraphByVideo.keys()) {
            if (vid.isConnected && !vid.muted && !vid.paused) return true;
        }
        return false;
    }

    function syncSharedAudioContextIdle() {
        if (!sharedAudioCtx || sharedAudioCtx.state !== 'running') return;
        if (!hasActiveWebAudioVideo()) {
            sharedAudioCtx.suspend().catch(() => {});
        }
    }

    function disposeAudioGraph(videoEl) {
        if (!videoEl) return;
        pendingAudioVideos.delete(videoEl);
        const graph = audioGraphByVideo.get(videoEl);
        if (!graph) return;
        try { graph.source.disconnect(); } catch {}
        try { graph.monoNode.disconnect(); } catch {}
        try { graph.splitter.disconnect(); } catch {}
        try { graph.merger.disconnect(); } catch {}
        try { graph.compressor.disconnect(); } catch {}
        try { graph.makeupGain.disconnect(); } catch {}
        try { graph.volumeGain.disconnect(); } catch {}
        audioGraphByVideo.delete(videoEl);
        syncSharedAudioContextIdle();
    }

    function flushPendingAudioVideos() {
        if (!sharedAudioCtx || sharedAudioCtx.state !== 'running' || pendingAudioVideos.size === 0) return;
        const queued = [...pendingAudioVideos.entries()];
        for (const [vid, rName] of queued) {
            if (!vid.isConnected) {
                pendingAudioVideos.delete(vid);
                continue;
            }
            if (!vid.muted) {
                pendingAudioVideos.delete(vid);
                applyAudioFilter(vid, rName, { fromUserGesture: true });
            }
        }
    }

    function ensureAudioContext() {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!sharedAudioCtx) {
            try {
                sharedAudioCtx = new AudioCtx();
                sharedAudioCtx.addEventListener?.('statechange', () => {
                    if (sharedAudioCtx?.state === 'running') flushPendingAudioVideos();
                });
            } catch {
                return null;
            }
        }
        if (sharedAudioCtx.state === 'suspended' || sharedAudioCtx.state === 'interrupted') {
            sharedAudioCtx.resume().then(() => flushPendingAudioVideos()).catch(() => {});
        }
        return sharedAudioCtx;
    }

    function createVideoAudioGraph(videoEl, ctx) {
        try {
            const source = ctx.createMediaElementSource(videoEl);
            const monoNode = ctx.createGain();
            monoNode.channelCount = 1;
            monoNode.channelCountMode = 'explicit';
            monoNode.channelInterpretation = 'speakers';

            const splitter = ctx.createChannelSplitter(2);
            const merger = ctx.createChannelMerger(2);

            const compressor = ctx.createDynamicsCompressor();
            compressor.threshold.value = -20;
            compressor.knee.value = 16;
            compressor.ratio.value = 6;
            compressor.attack.value = 0.005;
            compressor.release.value = 0.22;

            const makeupGain = ctx.createGain();
            makeupGain.gain.value = 1.65;

            const volumeGain = ctx.createGain();
            volumeGain.gain.value = 1;

            const graph = {
                ctx,
                source,
                monoNode,
                splitter,
                merger,
                compressor,
                makeupGain,
                volumeGain,
                mode: null,
                comp: null,
            };
            audioGraphByVideo.set(videoEl, graph);
            return graph;
        } catch {
            return null;
        }
    }

    function applyAudioFilter(videoEl, roomName, { fromUserGesture = false } = {}) {
        if (!videoEl) return;
        const filter = getRoomFilter(roomName);
        const mode = filter.am;
        const comp = Boolean(filter.comp);
        const volPct = typeof filter.vol === 'number' && Number.isFinite(filter.vol) ? filter.vol : 100;
        const gainVal = Math.min(2, Math.max(0, volPct / 100));
        const needsProcessing = mode !== 'stereo' || comp || volPct > 100;

        let graph = audioGraphByVideo.get(videoEl);
        if (!graph) {
            const nativeVol = Math.min(1, gainVal);
            if (Math.abs(videoEl.volume - nativeVol) > 0.005) {
                try { videoEl.volume = nativeVol; } catch {}
            }
            if (!needsProcessing) {
                pendingAudioVideos.delete(videoEl);
                return;
            }
            if (videoEl.muted && !fromUserGesture) {
                pendingAudioVideos.set(videoEl, roomName);
                return;
            }
            const ctx = ensureAudioContext();
            if (!ctx) return;
            if (ctx.state !== 'running' && !fromUserGesture) {
                pendingAudioVideos.set(videoEl, roomName);
                return;
            }
            graph = createVideoAudioGraph(videoEl, ctx);
            if (!graph) return;
        } else {
            // Once attached to Web Audio, always ensure the shared context is running
            // even when resetting back to Stereo passthrough.
            ensureAudioContext();
        }

        pendingAudioVideos.delete(videoEl);
        // Keep native element volume at 1.0 so volumeGain controls 0%–200% cleanly without double attenuation.
        if (Math.abs(videoEl.volume - 1) > 0.005) {
            try { videoEl.volume = 1; } catch {}
        }
        if (Math.abs(graph.volumeGain.gain.value - gainVal) > 0.002) {
            graph.volumeGain.gain.value = gainVal;
        }
        if (graph.mode === mode && graph.comp === comp) return;

        try { graph.source.disconnect(); } catch {}
        try { graph.monoNode.disconnect(); } catch {}
        try { graph.splitter.disconnect(); } catch {}
        try { graph.merger.disconnect(); } catch {}
        try { graph.compressor.disconnect(); } catch {}
        try { graph.makeupGain.disconnect(); } catch {}
        try { graph.volumeGain.disconnect(); } catch {}

        let tail = graph.source;
        if (mode === 'mono') {
            graph.source.connect(graph.monoNode);
            tail = graph.monoNode;
        } else if (mode === 'left' || mode === 'right') {
            const ch = mode === 'left' ? 0 : 1;
            graph.source.connect(graph.splitter);
            graph.splitter.connect(graph.merger, ch, 0);
            graph.splitter.connect(graph.merger, ch, 1);
            tail = graph.merger;
        }

        if (comp) {
            tail.connect(graph.compressor);
            graph.compressor.connect(graph.makeupGain);
            graph.makeupGain.connect(graph.volumeGain);
        } else {
            tail.connect(graph.volumeGain);
        }
        graph.volumeGain.connect(graph.ctx.destination);

        graph.mode = mode;
        graph.comp = comp;
    }

    function applyVideoFilter(videoEl, roomName, opts = {}) {
        if (!videoEl) return;
        if (roomName) ensureRoomUid(roomName);
        const filter = getRoomFilter(roomName);
        const val = formatFilterCss(filter);
        if (videoEl.style.getPropertyValue('filter') !== val
            || videoEl.style.getPropertyPriority('filter') !== 'important') {
            videoEl.style.setProperty('filter', val, 'important');
        }
        if (videoEl.classList.contains('fpv-mv-video')) {
            if (filter.fit === 'cover') videoEl.setAttribute('data-fpv-fit', 'cover');
            else videoEl.removeAttribute('data-fpv-fit');
            const isRot90 = filter.rot === 90 || filter.rot === 270;
            videoEl.toggleAttribute('data-fpv-rot90', isRot90);
            const tf = formatTransformCss(filter, false);
            if (videoEl.style.getPropertyValue('transform') !== tf
                || videoEl.style.getPropertyPriority('transform') !== 'important') {
                videoEl.style.setProperty('transform', tf, 'important');
            }
        } else if (opts.applyTransform !== false) {
            const tf = formatTransformCss(filter, Boolean(opts.centerTranslate));
            if (videoEl.style.getPropertyValue('transform') !== tf
                || videoEl.style.getPropertyPriority('transform') !== 'important') {
                videoEl.style.setProperty('transform', tf, 'important');
            }
        }
        applyAudioFilter(videoEl, roomName, opts);
    }

    let isMultiViewOpen = () => false;
    let getActiveMultiViewRoom = () => null;
    let applyMultiViewFilters = () => {};

    function getFilterTarget() {
        const mvTarget = getActiveMultiViewRoom();
        if (mvTarget) return mvTarget;
        if (room) return { slug: room, label: roomDisplayName || room };
        return null;
    }

    const filterBtn = document.createElement('button');
    filterBtn.id = 'fpv-filter-btn';
    filterBtn.className = 'fpv-hud-btn';
    filterBtn.type = 'button';
    filterBtn.title = t('filter.btnTitle');
    filterBtn.append(createSvgIcon([
        'M2 4h12', 'M5 2.5v3',
        'M2 8h12', 'M11 6.5v3',
        'M2 12h12', 'M7 10.5v3',
    ]));

    const filterPanel = document.createElement('div');
    filterPanel.id = 'fpv-filter-panel';
    filterPanel.hidden = true;

    const filterHeader = document.createElement('div');
    filterHeader.className = 'fpv-filter-header';
    const filterTitle = document.createElement('span');
    filterTitle.id = 'fpv-filter-title';
    const filterReset = document.createElement('button');
    filterReset.id = 'fpv-filter-reset';
    filterReset.type = 'button';
    filterReset.textContent = t('filter.reset');
    filterHeader.append(filterTitle, filterReset);
    filterPanel.append(filterHeader);

    const filterControlsMap = {};
    for (const [key, labelKey, min, max] of [
        ['b', 'filter.brightness', 50, 200],
        ['c', 'filter.contrast', 50, 200],
        ['s', 'filter.saturation', 0, 200],
        ['z', 'filter.zoom', 100, 250],
    ]) {
        const row = document.createElement('div');
        row.className = 'fpv-filter-row';
        const lbl = document.createElement('span');
        lbl.className = 'fpv-filter-label';
        lbl.textContent = t(labelKey);
        lbl.title = t('filter.dblClickReset');
        const input = document.createElement('input');
        input.className = 'fpv-filter-slider';
        input.type = 'range';
        input.min = String(min);
        input.max = String(max);
        input.step = '5';
        input.value = '100';
        const val = document.createElement('span');
        val.className = 'fpv-filter-val';
        val.textContent = '100%';
        val.title = t('filter.dblClickReset');

        const onSliderChange = (persist) => {
            const target = getFilterTarget();
            if (!target) return;
            const next = { ...getRoomFilter(target.slug), [key]: Number(input.value) };
            setRoomFilter(target.slug, next, persist);
        };
        const onResetSingle = () => {
            const target = getFilterTarget();
            if (!target) return;
            const next = { ...getRoomFilter(target.slug), [key]: 100 };
            setRoomFilter(target.slug, next, true);
        };
        input.addEventListener('input', () => onSliderChange(false));
        input.addEventListener('change', () => onSliderChange(true));
        input.addEventListener('dblclick', onResetSingle);
        lbl.addEventListener('dblclick', onResetSingle);
        val.addEventListener('dblclick', onResetSingle);

        row.append(lbl, input, val);
        filterPanel.append(row);
        filterControlsMap[key] = { input, val, lbl, labelKey };
    }

    const transformRow = document.createElement('div');
    transformRow.className = 'fpv-transform-row';

    const fillBtn = document.createElement('button');
    fillBtn.className = 'fpv-audio-seg-btn';
    fillBtn.type = 'button';
    fillBtn.dataset.transform = 'fill';
    fillBtn.textContent = t('filter.transform.fill');
    fillBtn.title = t('filter.transform.fillTitle');
    fillBtn.addEventListener('click', () => {
        const target = getFilterTarget();
        if (!target) return;
        const cur = getRoomFilter(target.slug);
        setRoomFilter(target.slug, { ...cur, fit: cur.fit === 'cover' ? 'contain' : 'cover' }, true);
    });

    const flipBtn = document.createElement('button');
    flipBtn.className = 'fpv-audio-seg-btn';
    flipBtn.type = 'button';
    flipBtn.dataset.transform = 'flip';
    flipBtn.textContent = t('filter.transform.flip');
    flipBtn.title = t('filter.transform.flipTitle');
    flipBtn.addEventListener('click', () => {
        const target = getFilterTarget();
        if (!target) return;
        const cur = getRoomFilter(target.slug);
        setRoomFilter(target.slug, { ...cur, flip: !cur.flip }, true);
    });

    const rotateBtn = document.createElement('button');
    rotateBtn.className = 'fpv-audio-seg-btn';
    rotateBtn.type = 'button';
    rotateBtn.dataset.transform = 'rotate';
    rotateBtn.textContent = t('filter.transform.rotate');
    rotateBtn.title = t('filter.transform.rotateTitle');
    rotateBtn.addEventListener('click', () => {
        const target = getFilterTarget();
        if (!target) return;
        const cur = getRoomFilter(target.slug);
        const nextRot = (cur.rot + 90) % 360;
        setRoomFilter(target.slug, { ...cur, rot: nextRot }, true);
    });

    transformRow.append(fillBtn, flipBtn, rotateBtn);
    filterPanel.append(transformRow);

    const audioSection = document.createElement('div');
    audioSection.className = 'fpv-audio-section';

    const audioVolRow = document.createElement('div');
    audioVolRow.className = 'fpv-filter-row';
    const audioVolLbl = document.createElement('span');
    audioVolLbl.className = 'fpv-filter-label';
    audioVolLbl.textContent = t('filter.audio.volume');
    audioVolLbl.title = t('filter.audio.volumeTitle');
    const audioVolVal = document.createElement('span');
    audioVolVal.className = 'fpv-filter-val';
    audioVolVal.textContent = '100%';
    audioVolVal.title = t('filter.dblClickReset');
    const audioVolInput = document.createElement('input');
    audioVolInput.className = 'fpv-filter-slider';
    audioVolInput.type = 'range';
    audioVolInput.min = '0';
    audioVolInput.max = '200';
    audioVolInput.step = '5';
    audioVolInput.value = '100';
    audioVolInput.addEventListener('input', () => {
        const target = getFilterTarget();
        if (!target) return;
        const v = Number(audioVolInput.value);
        if (v > 100) ensureAudioContext();
        setRoomVolume(target.slug, v, false);
    });
    audioVolInput.addEventListener('change', () => {
        const target = getFilterTarget();
        if (!target) return;
        setRoomVolume(target.slug, Number(audioVolInput.value), true);
    });
    const resetAudioVol = () => {
        const target = getFilterTarget();
        if (!target) return;
        setRoomVolume(target.slug, 100, true);
    };
    audioVolInput.addEventListener('dblclick', resetAudioVol);
    audioVolLbl.addEventListener('dblclick', resetAudioVol);
    audioVolVal.addEventListener('dblclick', resetAudioVol);
    audioVolRow.append(audioVolLbl, audioVolInput, audioVolVal);

    const audioModeRow = document.createElement('div');
    audioModeRow.className = 'fpv-audio-row';
    const audioSeg = document.createElement('div');
    audioSeg.className = 'fpv-audio-seg';
    const audioModeBtns = {};
    for (const [modeKey, labelKey, titleKey] of [
        ['stereo', 'filter.audio.stereo', 'filter.audio.stereoTitle'],
        ['mono', 'filter.audio.mono', 'filter.audio.monoTitle'],
        ['left', 'filter.audio.left', 'filter.audio.leftTitle'],
        ['right', 'filter.audio.right', 'filter.audio.rightTitle'],
    ]) {
        const btn = document.createElement('button');
        btn.className = 'fpv-audio-seg-btn';
        btn.type = 'button';
        btn.textContent = t(labelKey);
        btn.title = t(titleKey);
        btn.addEventListener('click', () => {
            const target = getFilterTarget();
            if (!target) return;
            ensureAudioContext();
            const next = { ...getRoomFilter(target.slug), am: modeKey };
            setRoomFilter(target.slug, next, true, { fromUserGesture: true, audioOnly: true });
        });
        audioSeg.append(btn);
        audioModeBtns[modeKey] = btn;
    }
    audioModeRow.append(audioSeg);

    const audioCompBtn = document.createElement('button');
    audioCompBtn.id = 'fpv-audio-comp-btn';
    audioCompBtn.className = 'fpv-audio-comp-btn';
    audioCompBtn.type = 'button';
    audioCompBtn.title = t('filter.audio.compTitle');
    const audioCompLabel = document.createElement('span');
    audioCompLabel.textContent = t('filter.audio.compLabel');
    const audioCompStateEl = document.createElement('span');
    audioCompStateEl.className = 'fpv-audio-comp-state';
    audioCompStateEl.textContent = t('filter.audio.off');
    audioCompBtn.append(audioCompLabel, audioCompStateEl);
    audioCompBtn.addEventListener('click', () => {
        const target = getFilterTarget();
        if (!target) return;
        ensureAudioContext();
        const current = getRoomFilter(target.slug);
        setRoomFilter(target.slug, { ...current, comp: !current.comp }, true, { fromUserGesture: true, audioOnly: true });
    });

    audioSection.append(audioVolRow, audioModeRow, audioCompBtn);
    filterPanel.append(audioSection);

    filterReset.addEventListener('click', () => {
        const target = getFilterTarget();
        if (!target) return;
        setRoomFilter(target.slug, defaultFilter(), true, { fromUserGesture: true, clearSessionAudio: true });
    });

    // =========================================================================
    // Dedicated ChaturGrid Settings Modal (Language, Auto-Replace Timers, Backup)
    // =========================================================================
    let onLocaleOrTimersChanged = () => {};

    const settingsBtn = document.createElement('button');
    settingsBtn.id = 'fpv-settings-btn';
    settingsBtn.className = 'fpv-hud-btn';
    settingsBtn.type = 'button';
    settingsBtn.title = t('hud.settingsTitle');
    settingsBtn.append(createGearIcon());

    const settingsBackdrop = document.createElement('div');
    settingsBackdrop.id = 'fpv-settings-backdrop';
    settingsBackdrop.hidden = true;

    const settingsModal = document.createElement('div');
    settingsModal.id = 'fpv-settings-modal';
    settingsModal.setAttribute('role', 'dialog');
    settingsModal.setAttribute('aria-modal', 'true');

    const settingsHdr = document.createElement('div');
    settingsHdr.className = 'fpv-settings-hdr';
    const settingsTitleWrap = document.createElement('div');
    settingsTitleWrap.className = 'fpv-settings-title';
    const settingsTitleText = document.createElement('span');
    settingsTitleText.textContent = t('settings.title');
    settingsTitleWrap.append(createGearIcon(), settingsTitleText);
    const settingsCloseBtn = document.createElement('button');
    settingsCloseBtn.id = 'fpv-settings-close';
    settingsCloseBtn.className = 'fpv-settings-close';
    settingsCloseBtn.type = 'button';
    settingsCloseBtn.textContent = '✕';
    settingsCloseBtn.title = t('settings.closeTitle');
    settingsHdr.append(settingsTitleWrap, settingsCloseBtn);

    const settingsBody = document.createElement('div');
    settingsBody.className = 'fpv-settings-body';

    // Section 1: General (Language)
    const secGeneral = document.createElement('section');
    secGeneral.className = 'fpv-settings-sec';
    const secGeneralHdr = document.createElement('div');
    secGeneralHdr.className = 'fpv-settings-sec-hdr';
    const secGeneralTitle = document.createElement('span');
    secGeneralTitle.textContent = t('settings.secGeneral');
    secGeneralHdr.append(secGeneralTitle);

    const langLabel = document.createElement('div');
    langLabel.className = 'fpv-settings-label';
    langLabel.textContent = t('settings.language');

    const langSeg = document.createElement('div');
    langSeg.className = 'fpv-settings-seg';
    const langBtns = {};
    for (const code of SUPPORTED_LOCALES) {
        const btn = document.createElement('button');
        btn.className = 'fpv-audio-seg-btn';
        btn.type = 'button';
        btn.dataset.locale = code;
        btn.addEventListener('click', () => {
            if (uiLocalePref === code) return;
            uiLocalePref = code;
            GM_setValue(LOCALE_KEY, code);
            onLocaleOrTimersChanged({ localeChanged: true });
        });
        langSeg.append(btn);
        langBtns[code] = btn;
    }
    const saveAudioRow = document.createElement('div');
    saveAudioRow.className = 'fpv-settings-row';
    const saveAudioWrap = document.createElement('div');
    saveAudioWrap.className = 'fpv-settings-label-wrap';
    const saveAudioLbl = document.createElement('span');
    saveAudioLbl.className = 'fpv-settings-label';
    const saveAudioHint = document.createElement('span');
    saveAudioHint.className = 'fpv-settings-hint';
    saveAudioWrap.append(saveAudioLbl, saveAudioHint);
    const saveAudioBtn = document.createElement('button');
    saveAudioBtn.id = 'fpv-settings-save-audio';
    saveAudioBtn.className = 'fpv-audio-comp-btn';
    saveAudioBtn.type = 'button';
    saveAudioBtn.style.width = 'auto';
    saveAudioBtn.style.minWidth = '64px';
    saveAudioBtn.style.justifyContent = 'center';
    const saveAudioStateEl = document.createElement('span');
    saveAudioStateEl.className = 'fpv-audio-comp-state';
    saveAudioBtn.append(saveAudioStateEl);
    saveAudioBtn.addEventListener('click', () => {
        saveRoomAudioSettings = !saveRoomAudioSettings;
        GM_setValue(SAVE_ROOM_AUDIO_KEY, saveRoomAudioSettings);
        syncSettingsUi();
    });
    saveAudioRow.append(saveAudioWrap, saveAudioBtn);

    secGeneral.append(secGeneralHdr, langLabel, langSeg, saveAudioRow);

    // Section 2: Multi-View & Auto-Replace
    const secAr = document.createElement('section');
    secAr.className = 'fpv-settings-sec';
    const secArHdr = document.createElement('div');
    secArHdr.className = 'fpv-settings-sec-hdr';
    const secArTitle = document.createElement('span');
    secArTitle.textContent = t('settings.secAutoReplace');
    const arResetBtn = document.createElement('button');
    arResetBtn.id = 'fpv-settings-ar-reset';
    arResetBtn.className = 'fpv-settings-link-btn';
    arResetBtn.type = 'button';
    arResetBtn.textContent = t('settings.arResetTimers');
    arResetBtn.addEventListener('click', () => {
        arOfflineSec = DEFAULT_AR_OFFLINE_SEC;
        arPrivateSec = DEFAULT_AR_PRIVATE_SEC;
        GM_setValue(MV_AR_OFFLINE_SEC_KEY, arOfflineSec);
        GM_setValue(MV_AR_PRIVATE_SEC_KEY, arPrivateSec);
        onLocaleOrTimersChanged({ timersChanged: true });
    });
    secArHdr.append(secArTitle, arResetBtn);

    const makeTimerRow = (id, labelKey, hintKey, min, max, onCommit) => {
        const row = document.createElement('div');
        row.className = 'fpv-settings-row';
        const lWrap = document.createElement('div');
        lWrap.className = 'fpv-settings-label-wrap';
        const lbl = document.createElement('label');
        lbl.className = 'fpv-settings-label';
        lbl.htmlFor = id;
        lbl.textContent = t(labelKey);
        const hint = document.createElement('span');
        hint.className = 'fpv-settings-hint';
        hint.textContent = t(hintKey);
        lWrap.append(lbl, hint);

        const nWrap = document.createElement('div');
        nWrap.className = 'fpv-settings-num-wrap';
        const input = document.createElement('input');
        input.id = id;
        input.className = 'fpv-settings-num';
        input.type = 'number';
        input.min = String(min);
        input.max = String(max);
        input.step = '5';
        const unit = document.createElement('span');
        unit.className = 'fpv-settings-unit';
        unit.textContent = t('settings.unitSec');
        input.addEventListener('change', () => onCommit(input.value));
        nWrap.append(input, unit);
        row.append(lWrap, nWrap);
        return { row, lbl, hint, input, unit };
    };

    const arOfflineRow = makeTimerRow(
        'fpv-settings-ar-offline',
        'settings.arOfflineLabel',
        'settings.arOfflineHint',
        MIN_AR_OFFLINE_SEC,
        MAX_AR_OFFLINE_SEC,
        (rawVal) => {
            arOfflineSec = clampArOfflineSec(rawVal);
            GM_setValue(MV_AR_OFFLINE_SEC_KEY, arOfflineSec);
            onLocaleOrTimersChanged({ timersChanged: true });
        }
    );
    const arPrivateRow = makeTimerRow(
        'fpv-settings-ar-private',
        'settings.arPrivateLabel',
        'settings.arPrivateHint',
        MIN_AR_PRIVATE_SEC,
        MAX_AR_PRIVATE_SEC,
        (rawVal) => {
            arPrivateSec = clampArPrivateSec(rawVal);
            GM_setValue(MV_AR_PRIVATE_SEC_KEY, arPrivateSec);
            onLocaleOrTimersChanged({ timersChanged: true });
        }
    );

    const arExclHdr = document.createElement('div');
    arExclHdr.className = 'fpv-settings-row';
    const arExclLabel = document.createElement('span');
    arExclLabel.className = 'fpv-settings-label';
    const arClearExclBtn = document.createElement('button');
    arClearExclBtn.id = 'fpv-settings-clear-excl';
    arClearExclBtn.className = 'fpv-settings-link-btn';
    arClearExclBtn.type = 'button';
    arClearExclBtn.textContent = t('settings.arClearExcluded');
    arClearExclBtn.addEventListener('click', () => {
        if (!mvState.autoReplaceExcluded.size) return;
        mvState.autoReplaceExcluded = new Set();
        GM_setValue(MV_AUTO_REPLACE_EXCLUDE_KEY, []);
        syncDrawerControlStates();
        if (mvState.open && mvState.drawerOpen) renderMvDrawerList();
        syncSettingsUi();
        showToast(t('toast.arExcludedCleared'));
    });
    arExclHdr.append(arExclLabel, arClearExclBtn);

    const arExclChips = document.createElement('div');
    arExclChips.className = 'fpv-settings-chips';

    secAr.append(secArHdr, arOfflineRow.row, arPrivateRow.row, arExclHdr, arExclChips);

    // Section 3: Data & Backup
    const secBackup = document.createElement('section');
    secBackup.className = 'fpv-settings-sec';
    const secBackupHdr = document.createElement('div');
    secBackupHdr.className = 'fpv-settings-sec-hdr';
    const secBackupTitle = document.createElement('span');
    secBackupTitle.textContent = t('settings.secBackup');
    secBackupHdr.append(secBackupTitle);

    const backupMetaEl = document.createElement('span');
    backupMetaEl.id = 'fpv-backup-meta';
    backupMetaEl.className = 'fpv-settings-hint';

    const backupBtns = document.createElement('div');
    backupBtns.className = 'fpv-settings-backup-btns';

    const exportBtn = document.createElement('button');
    exportBtn.id = 'fpv-backup-export';
    exportBtn.className = 'fpv-backup-btn';
    exportBtn.type = 'button';
    exportBtn.textContent = t('backup.export');
    exportBtn.title = t('backup.exportTitle');

    const importBtn = document.createElement('button');
    importBtn.id = 'fpv-backup-import';
    importBtn.className = 'fpv-backup-btn';
    importBtn.type = 'button';
    importBtn.textContent = t('backup.import');
    importBtn.title = t('backup.importTitle');

    const importFileInput = document.createElement('input');
    importFileInput.id = 'fpv-backup-file';
    importFileInput.type = 'file';
    importFileInput.accept = '.json,application/json';
    importFileInput.hidden = true;

    backupBtns.append(exportBtn, importBtn);
    secBackup.append(secBackupHdr, backupMetaEl, backupBtns, importFileInput);

    settingsBody.append(secGeneral, secAr, secBackup);
    settingsModal.append(settingsHdr, settingsBody);
    settingsBackdrop.append(settingsModal);

    function syncSettingsUi() {
        const detected = detectBrowserLocale().toUpperCase();
        settingsTitleText.textContent = t('settings.title');
        settingsCloseBtn.title = t('settings.closeTitle');
        secGeneralTitle.textContent = t('settings.secGeneral');
        langLabel.textContent = t('settings.language');
        saveAudioLbl.textContent = t('settings.saveAudioLabel');
        saveAudioHint.textContent = t('settings.saveAudioHint');
        saveAudioBtn.toggleAttribute('data-on', saveRoomAudioSettings);
        saveAudioStateEl.textContent = saveRoomAudioSettings ? t('filter.audio.on') : t('filter.audio.off');
        langBtns.auto.textContent = t('settings.langAuto', { lang: detected });
        langBtns.en.textContent = t('settings.langEn');
        langBtns.de.textContent = t('settings.langDe');
        for (const code of SUPPORTED_LOCALES) {
            langBtns[code].toggleAttribute('data-active', uiLocalePref === code);
        }

        secArTitle.textContent = t('settings.secAutoReplace');
        arResetBtn.textContent = t('settings.arResetTimers');
        arResetBtn.hidden = arOfflineSec === DEFAULT_AR_OFFLINE_SEC && arPrivateSec === DEFAULT_AR_PRIVATE_SEC;
        arOfflineRow.lbl.textContent = t('settings.arOfflineLabel');
        arOfflineRow.hint.textContent = t('settings.arOfflineHint');
        arOfflineRow.input.value = String(arOfflineSec);
        arOfflineRow.unit.textContent = t('settings.unitSec');
        arPrivateRow.lbl.textContent = t('settings.arPrivateLabel');
        arPrivateRow.hint.textContent = t('settings.arPrivateHint');
        arPrivateRow.input.value = String(arPrivateSec);
        arPrivateRow.unit.textContent = t('settings.unitSec');

        const excluded = [...mvState.autoReplaceExcluded].sort();
        arExclLabel.textContent = t('settings.arExcludedLabel', { count: excluded.length });
        arClearExclBtn.textContent = t('settings.arClearExcluded');
        arClearExclBtn.hidden = excluded.length === 0;
        arExclChips.textContent = '';
        if (excluded.length === 0) {
            const empty = document.createElement('span');
            empty.className = 'fpv-settings-hint';
            empty.textContent = t('settings.arExcludedEmpty');
            arExclChips.append(empty);
        } else {
            for (const slug of excluded) {
                const chip = document.createElement('button');
                chip.className = 'fpv-settings-chip';
                chip.type = 'button';
                chip.textContent = `${slug} ✕`;
                chip.title = t('settings.arRemoveChipTitle', { slug });
                chip.addEventListener('click', () => {
                    toggleAutoReplaceExcluded(slug, slug);
                    syncSettingsUi();
                });
                arExclChips.append(chip);
            }
        }

        secBackupTitle.textContent = t('settings.secBackup');
        exportBtn.textContent = t('backup.export');
        exportBtn.title = t('backup.exportTitle');
        importBtn.textContent = t('backup.import');
        importBtn.title = t('backup.importTitle');
        const presetCount = Object.keys(roomFiltersCache).length;
        const uidCount = Object.keys(roomUidMapCache).length;
        backupMetaEl.textContent = t('settings.backupSummary', { filters: presetCount, uids: uidCount });
    }

    function openSettingsModal() {
        if (!document.body) return;
        if (!style?.isConnected) style = GM_addStyle(CSS);
        if (!settingsBackdrop.isConnected) document.body.append(settingsBackdrop);
        filterPanel.hidden = true;
        settingsBackdrop.hidden = false;
        syncSettingsUi();
        syncFilterUi();
    }

    function closeSettingsModal() {
        if (settingsBackdrop.hidden) return;
        settingsBackdrop.hidden = true;
        syncFilterUi();
    }

    settingsBtn.addEventListener('click', () => {
        if (settingsBackdrop.hidden) openSettingsModal();
        else closeSettingsModal();
    });
    listSettingsBtn.addEventListener('click', () => openSettingsModal());
    settingsCloseBtn.addEventListener('click', () => closeSettingsModal());
    settingsBackdrop.addEventListener('click', (event) => {
        if (event.target === settingsBackdrop) closeSettingsModal();
    });

    if (typeof GM_registerMenuCommand === 'function') {
        try {
            GM_registerMenuCommand(t('menu.settings'), () => openSettingsModal());
        } catch {}
    }

    function parseAutoReplaceExcluded(raw) {
        const set = new Set();
        if (Array.isArray(raw)) {
            for (const item of raw) {
                const slug = String(item || '').trim().toLowerCase();
                if (isValidRoomSlug(slug)) set.add(slug);
            }
        }
        return set;
    }

    function buildSettingsBackupObject() {
        return {
            app: 'ChaturGrid',
            schemaVersion: 1,
            exportedAt: new Date().toISOString(),
            uiLocale: uiLocalePref,
            saveRoomAudioSettings,
            cardWidth,
            hiddenRoomBadges: [...hiddenRoomBadges].sort(),
            hiddenRoomGenders: [...hiddenRoomGenders].sort(),
            excludedRoomKeywords: [...excludedRoomKeywords],
            filterMinViewers,
            filterMaxViewers,
            filterHideFollowed,
            filterHideInMv,
            listSortMode,
            mvOnlyPublic: mvState.onlyPublic,
            mvAutoReplace: mvState.autoReplace,
            mvAutoReplaceOfflineSec: arOfflineSec,
            mvAutoReplacePrivateSec: arPrivateSec,
            mvHudAutoHide,
            mvAutoReplaceExcluded: [...mvState.autoReplaceExcluded].sort(),
            roomVideoFilters: toPlainObject(roomFiltersCache),
            roomUidBySlug: toPlainObject(roomUidMapCache),
        };
    }

    function applySettingsBackupObject(parsed) {
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return { ok: false, reason: 'invalid' };
        }
        if (parsed.app !== undefined && parsed.app !== 'ChaturGrid' && parsed.app !== 'ChaturbateFullPageVideo') {
            return { ok: false, reason: 'invalid' };
        }
        if (parsed.schemaVersion !== undefined && (typeof parsed.schemaVersion !== 'number' || parsed.schemaVersion !== 1)) {
            return { ok: false, reason: 'invalid' };
        }

        // Stage all merged changes in memory before writing to storage (atomic-style commit).
        const nextUidMap = loadStoredObject(ROOM_UID_MAP_KEY);
        const nextFilters = loadStoredObject(VIDEO_FILTERS_KEY);
        let importedUids = 0;
        let importedFilters = 0;
        let uidChanged = false;
        let filterChanged = false;

        if (parsed.roomUidBySlug && typeof parsed.roomUidBySlug === 'object' && !Array.isArray(parsed.roomUidBySlug)) {
            const entries = Object.entries(parsed.roomUidBySlug).slice(0, MAX_BACKUP_ENTRIES);
            for (const [rawSlug, rawUid] of entries) {
                const slug = String(rawSlug || '').trim().toLowerCase();
                const uid = String(rawUid || '').trim().toUpperCase();
                if (isValidRoomSlug(slug) && /^[A-Z0-9_-]{3,32}$/.test(uid)) {
                    nextUidMap[slug] = uid;
                    importedUids += 1;
                    uidChanged = true;
                }
            }
        }

        if (parsed.roomVideoFilters && typeof parsed.roomVideoFilters === 'object' && !Array.isArray(parsed.roomVideoFilters)) {
            const entries = Object.entries(parsed.roomVideoFilters).slice(0, MAX_BACKUP_ENTRIES);
            for (const [rawKey, rawVal] of entries) {
                if (!rawVal || typeof rawVal !== 'object' || Array.isArray(rawVal)) continue;
                const key = String(rawKey || '').trim();
                const isUidKey = /^uid:[A-Z0-9_-]{3,32}$/i.test(key);
                const normalizedKey = isUidKey
                    ? `uid:${key.slice(4).toUpperCase()}`
                    : (isValidRoomSlug(key) ? key.toLowerCase() : null);
                if (!normalizedKey) continue;
                const clean = sanitizeFilterObj(rawVal);
                if (isDefaultFilter(clean)) continue;
                const targetKey = !isUidKey && Object.hasOwn(nextUidMap, normalizedKey)
                    ? `uid:${nextUidMap[normalizedKey]}`
                    : normalizedKey;
                nextFilters[targetKey] = compactFilterForStorage(clean);
                importedFilters += 1;
                filterChanged = true;
            }
        }

        if (uidChanged) {
            trimUidMapPreserveFiltered(nextUidMap, nextFilters);
            roomUidMapCache = nextUidMap;
            GM_setValue(ROOM_UID_MAP_KEY, toPlainObject(roomUidMapCache));
        }
        if (filterChanged) {
            roomFiltersCache = nextFilters;
            GM_setValue(VIDEO_FILTERS_KEY, toPlainObject(roomFiltersCache));
        }

        if (typeof parsed.uiLocale === 'string') {
            uiLocalePref = normalizeLocalePref(parsed.uiLocale);
            GM_setValue(LOCALE_KEY, uiLocalePref);
        }
        if (typeof parsed.saveRoomAudioSettings === 'boolean') {
            saveRoomAudioSettings = parsed.saveRoomAudioSettings;
            GM_setValue(SAVE_ROOM_AUDIO_KEY, saveRoomAudioSettings);
        }
        if (typeof parsed.cardWidth === 'number' && Number.isFinite(parsed.cardWidth)) {
            applyCardWidth(parsed.cardWidth, true);
        }
        if (Array.isArray(parsed.hiddenRoomBadges)) {
            hiddenRoomBadges = parseHiddenBadges(parsed.hiddenRoomBadges.slice(0, 32));
            GM_setValue(HIDDEN_BADGES_KEY, [...hiddenRoomBadges].sort());
        }
        if (Array.isArray(parsed.hiddenRoomGenders)) {
            hiddenRoomGenders = parseHiddenGenders(parsed.hiddenRoomGenders.slice(0, 16));
            GM_setValue(HIDDEN_GENDERS_KEY, [...hiddenRoomGenders].sort());
        }
        if (Array.isArray(parsed.excludedRoomKeywords)) {
            excludedRoomKeywords = parseExcludedKeywords(parsed.excludedRoomKeywords.slice(0, MAX_EXCLUDED_KEYWORDS));
            GM_setValue(EXCLUDED_KEYWORDS_KEY, excludedRoomKeywords);
        }
        if (parsed.filterMinViewers === null || (typeof parsed.filterMinViewers === 'number' && Number.isFinite(parsed.filterMinViewers))) {
            filterMinViewers = parseOptionalViewerBound(parsed.filterMinViewers);
            GM_setValue(MIN_VIEWERS_KEY, filterMinViewers);
        }
        if (parsed.filterMaxViewers === null || (typeof parsed.filterMaxViewers === 'number' && Number.isFinite(parsed.filterMaxViewers))) {
            filterMaxViewers = parseOptionalViewerBound(parsed.filterMaxViewers);
            GM_setValue(MAX_VIEWERS_KEY, filterMaxViewers);
        }
        if (typeof parsed.filterHideFollowed === 'boolean') {
            filterHideFollowed = parsed.filterHideFollowed;
            GM_setValue(HIDE_FOLLOWED_KEY, filterHideFollowed);
        }
        if (typeof parsed.filterHideInMv === 'boolean') {
            filterHideInMv = parsed.filterHideInMv;
            GM_setValue(HIDE_IN_MV_KEY, filterHideInMv);
        }
        if (typeof parsed.listSortMode === 'string') {
            listSortMode = normalizeListSort(parsed.listSortMode);
            GM_setValue(LIST_SORT_KEY, listSortMode);
        }
        applyListCardFilters();
        if (typeof parsed.mvHudAutoHide === 'boolean') {
            mvHudAutoHide = parsed.mvHudAutoHide;
            GM_setValue(MV_HUD_AUTOHIDE_KEY, mvHudAutoHide);
            syncHudButtons();
        }
        if (typeof parsed.mvOnlyPublic === 'boolean') {
            mvState.onlyPublic = parsed.mvOnlyPublic;
            GM_setValue(MV_ONLY_PUBLIC_KEY, mvState.onlyPublic);
        }
        if (typeof parsed.mvAutoReplace === 'boolean') {
            mvState.autoReplace = parsed.mvAutoReplace;
            GM_setValue(MV_AUTO_REPLACE_KEY, mvState.autoReplace);
        }
        if (typeof parsed.mvAutoReplaceOfflineSec === 'number' && Number.isFinite(parsed.mvAutoReplaceOfflineSec)) {
            arOfflineSec = clampArOfflineSec(parsed.mvAutoReplaceOfflineSec);
            GM_setValue(MV_AR_OFFLINE_SEC_KEY, arOfflineSec);
        }
        if (typeof parsed.mvAutoReplacePrivateSec === 'number' && Number.isFinite(parsed.mvAutoReplacePrivateSec)) {
            arPrivateSec = clampArPrivateSec(parsed.mvAutoReplacePrivateSec);
            GM_setValue(MV_AR_PRIVATE_SEC_KEY, arPrivateSec);
        }
        if (Array.isArray(parsed.mvAutoReplaceExcluded)) {
            mvState.autoReplaceExcluded = parseAutoReplaceExcluded(parsed.mvAutoReplaceExcluded.slice(0, MAX_BACKUP_ENTRIES));
            GM_setValue(MV_AUTO_REPLACE_EXCLUDE_KEY, [...mvState.autoReplaceExcluded].sort());
        }

        onLocaleOrTimersChanged({ localeChanged: true, timersChanged: true });
        refreshAllVideoFilters();
        if (mvState.open && mvState.drawerOpen) scheduleMvDrawerRender();
        return { ok: true, importedFilters, importedUids };
    }

    exportBtn.addEventListener('click', () => {
        const backup = buildSettingsBackupObject();
        const json = JSON.stringify(backup, null, 2);
        const dateStamp = new Date().toISOString().slice(0, 10);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `chaturgrid-backup-${dateStamp}.json`;
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        const fCount = Object.keys(backup.roomVideoFilters).length;
        const uCount = Object.keys(backup.roomUidBySlug).length;
        showToast(t('backup.exportedToast', { filters: fCount, uids: uCount }));
    });

    importBtn.addEventListener('click', () => {
        importFileInput.value = '';
        importFileInput.click();
    });

    importFileInput.addEventListener('change', async () => {
        const file = importFileInput.files?.[0];
        if (!file) return;
        if (file.size > MAX_BACKUP_BYTES) {
            showToast(t('backup.invalidToast'));
            return;
        }
        let parsed;
        try {
            const text = await file.text();
            parsed = JSON.parse(text);
        } catch {
            showToast(t('backup.readErrorToast'));
            return;
        }
        const res = applySettingsBackupObject(parsed);
        if (!res.ok) {
            showToast(t('backup.invalidToast'));
            return;
        }
        showToast(t('backup.importedToast', { filters: res.importedFilters, uids: res.importedUids }));
    });

    // Live Stream Quality Statistics (shared for Multi-View hover pills & single-room hotkey 'I')
    const fpsTrackerByVideo = new WeakMap();
    let singleRoomStatsOpen = false;
    const statsOsd = document.createElement('div');
    statsOsd.id = 'fpv-stats-osd';
    statsOsd.hidden = true;

    function getBufferedAheadSec(video) {
        try {
            const ct = video.currentTime;
            for (let i = 0; i < video.buffered.length; i += 1) {
                const start = video.buffered.start(i);
                const end = video.buffered.end(i);
                if (ct >= start - 0.5 && ct <= end + 0.5) {
                    return Math.max(0, end - ct);
                }
            }
        } catch {}
        return null;
    }

    function collectVideoStats(video, hls = null) {
        if (!video || !video.videoWidth || !video.videoHeight) return null;
        const now = performance.now();
        const w = video.videoWidth;
        const h = video.videoHeight;
        const shortSide = Math.min(w, h);
        const q = video.getVideoPlaybackQuality?.();
        const totalFrames = Number.isFinite(q?.totalVideoFrames) ? q.totalVideoFrames : null;
        const droppedFrames = Number.isFinite(q?.droppedVideoFrames) ? q.droppedVideoFrames : null;

        let fps = null;
        const hlsLevel = hls && hls.currentLevel >= 0 ? hls.levels?.[hls.currentLevel] : null;
        if (Number.isFinite(hlsLevel?.frameRate) && hlsLevel.frameRate > 0) {
            fps = Math.round(hlsLevel.frameRate);
        } else if (totalFrames !== null) {
            const prev = fpsTrackerByVideo.get(video);
            if (prev && totalFrames >= prev.frames && now - prev.ts >= 400) {
                const measured = ((totalFrames - prev.frames) * 1000) / (now - prev.ts);
                fps = Math.round(measured);
                fpsTrackerByVideo.set(video, { frames: totalFrames, ts: now, fps });
            } else if (prev) {
                fps = prev.fps;
            } else {
                fpsTrackerByVideo.set(video, { frames: totalFrames, ts: now, fps: null });
            }
        }

        const bitrateMbps = Number.isFinite(hlsLevel?.bitrate) && hlsLevel.bitrate > 0
            ? (hlsLevel.bitrate / 1e6).toFixed(1)
            : null;
        const bufferSec = getBufferedAheadSec(video);
        const dropPct = totalFrames && totalFrames > 0 && droppedFrames !== null
            ? ((droppedFrames / totalFrames) * 100).toFixed(1)
            : null;

        const resFps = `${shortSide}p${fps && fps > 0 ? fps : ''}`;
        const compactParts = [resFps];
        if (droppedFrames !== null) compactParts.push(t('stats.drops', { count: droppedFrames }));

        const detailParts = [`${w}×${h}${fps ? ` @ ${fps} fps` : ''}`];
        if (bitrateMbps) detailParts.push(t('stats.bitrate', { mbps: bitrateMbps }));
        if (bufferSec !== null) detailParts.push(t('stats.buffer', { sec: bufferSec.toFixed(1) }));
        if (droppedFrames !== null) {
            detailParts.push(t('stats.dropsDetail', {
                dropped: droppedFrames,
                total: totalFrames ? ` / ${totalFrames} (${dropPct}%)` : '',
            }));
        }

        return {
            shortSide,
            w,
            h,
            fps,
            bitrateMbps,
            bufferSec,
            droppedFrames,
            totalFrames,
            dropPct,
            compactText: compactParts.join(' · '),
            detailText: detailParts.join(' · '),
            warn: Boolean(droppedFrames && totalFrames && (droppedFrames / totalFrames) > 0.03),
        };
    }

    function updateSingleRoomStatsOsd() {
        if (!singleRoomStatsOpen || !room || mvState.open || !document.body) {
            statsOsd.hidden = true;
            return;
        }
        if (!style?.isConnected) style = GM_addStyle(CSS);
        if (!statsOsd.isConnected) document.body.append(statsOsd);
        statsOsd.hidden = false;
        const vid = live?.video || document.querySelector('#chat-player video, video#chat-player');
        const stats = collectVideoStats(vid, null);
        const name = roomDisplayName || room;
        if (!stats) {
            statsOsd.textContent = `${name}\n${t('stats.noStream')}`;
            return;
        }
        const line1 = `${name} · ${stats.w}×${stats.h}${stats.fps ? ` @ ${stats.fps} fps` : ''}`;
        const line2Parts = [];
        if (stats.bufferSec !== null) line2Parts.push(t('stats.buffer', { sec: stats.bufferSec.toFixed(1) }));
        if (stats.droppedFrames !== null) {
            line2Parts.push(t('stats.dropsDetail', {
                dropped: stats.droppedFrames,
                total: stats.dropPct !== null ? ` (${stats.dropPct}%)` : '',
            }));
        }
        statsOsd.textContent = `${line1}\n${line2Parts.join(' · ') || t('stats.active')}`;
    }

    function syncFilterUi() {
        const target = getFilterTarget();
        const current = target ? getRoomFilter(target.slug) : { b: 100, c: 100, s: 100, am: 'stereo', comp: false };
        const active = Boolean(target && !isDefaultFilter(current));
        setAttr(filterBtn, 'data-active', active);
        if (filterBtn.hidden !== !target) filterBtn.hidden = !target;
        if (!target && !filterPanel.hidden) {
            filterPanel.hidden = true;
        }
        if (target && !filterPanel.hidden) {
            ensureRoomUid(target.slug);
            const uid = getKnownRoomUid(target.slug);
            setText(filterTitle, t('filter.title', { label: target.label }));
            setAttr(filterTitle, 'title', uid
                ? t('filter.uidResolved', { uid })
                : t('filter.uidPending'));
            setText(filterReset, t('filter.reset'));
            for (const key of ['b', 'c', 's', 'z']) {
                const ctrl = filterControlsMap[key];
                setText(ctrl.lbl, t(ctrl.labelKey));
                setAttr(ctrl.lbl, 'title', t('filter.dblClickReset'));
                setAttr(ctrl.val, 'title', t('filter.dblClickReset'));
                const strVal = String(current[key]);
                if (ctrl.input.value !== strVal) ctrl.input.value = strVal;
                setText(ctrl.val, `${current[key]}%`);
            }
            setText(fillBtn, t('filter.transform.fill'));
            setAttr(fillBtn, 'title', t('filter.transform.fillTitle'));
            setAttr(fillBtn, 'data-active', current.fit === 'cover');
            setText(flipBtn, t('filter.transform.flip'));
            setAttr(flipBtn, 'title', t('filter.transform.flipTitle'));
            setAttr(flipBtn, 'data-active', current.flip);
            setText(rotateBtn, current.rot
                ? t('filter.transform.rotateDeg', { deg: current.rot })
                : t('filter.transform.rotate'));
            setAttr(rotateBtn, 'title', t('filter.transform.rotateTitle'));
            setAttr(rotateBtn, 'data-active', current.rot !== 0);
            for (const modeKey of AUDIO_MODES) {
                setText(audioModeBtns[modeKey], t(`filter.audio.${modeKey}`));
                setAttr(audioModeBtns[modeKey], 'title', t(`filter.audio.${modeKey}Title`));
                setAttr(audioModeBtns[modeKey], 'data-active', current.am === modeKey);
            }
            setText(audioVolLbl, t('filter.audio.volume'));
            setAttr(audioVolLbl, 'title', t('filter.audio.volumeTitle'));
            const volStr = String(current.vol);
            if (audioVolInput.value !== volStr) audioVolInput.value = volStr;
            setText(audioVolVal, `${current.vol}%`);
            setAttr(audioVolVal, 'title', t('filter.dblClickReset'));
            setText(audioCompLabel, t('filter.audio.compLabel'));
            setAttr(audioCompBtn, 'title', t('filter.audio.compTitle'));
            setAttr(audioCompBtn, 'data-on', current.comp);
            setText(audioCompStateEl, current.comp ? t('filter.audio.on') : t('filter.audio.off'));
        }
        if (!settingsBackdrop.hidden) syncSettingsUi();
        setAttr(hud, 'data-open', !filterPanel.hidden || !settingsBackdrop.hidden);
        if (typeof syncHudAutoHideState === 'function') syncHudAutoHideState();
    }

    function refreshAllVideoFilters(opts = {}) {
        const targetSlug = opts.targetSlug || null;
        if (!mvState.open && room && (!targetSlug || targetSlug === room)) {
            if (opts.audioOnly) {
                if (live?.video) applyAudioFilter(live.video, room, opts);
            } else if (shown) {
                enforceLayout(opts);
            } else if (live?.video) {
                applyVideoFilter(live.video, room, opts);
            }
        }
        applyMultiViewFilters(opts);
        syncFilterUi();
        if (!mvState.open && typeof syncRoomVolumeUi === 'function') syncRoomVolumeUi();
    }

    // One wheel turn fires many events. Each one changes the volume at once, but saving waits for a
    // short pause because every save writes the whole preset table.
    const WHEEL_SAVE_DELAY_MS = 400;
    const wheelSaveTimers = new Map(); // slug -> timer

    function setRoomFilter(roomName, rawFilter, persist = false, opts = {}) {
        const slug = roomName?.toLowerCase();
        if (!isValidRoomSlug(slug)) return;
        if (persist && wheelSaveTimers.has(slug)) {
            clearTimeout(wheelSaveTimers.get(slug));
            wheelSaveTimers.delete(slug);
        }
        if (persist || !opts.audioOnly || saveRoomAudioSettings) ensureRoomUid(slug);
        const storeKey = filterStorageKey(slug);
        if (!storeKey) return;
        const clean = sanitizeFilterObj(rawFilter);

        let filterToStore = clean;
        if (opts.clearSessionAudio) {
            sessionAudioOverrides.delete(slug);
        } else if (!saveRoomAudioSettings) {
            sessionAudioOverrides.set(slug, { vol: clean.vol, am: clean.am, comp: clean.comp });
            // Keep persisted audio fields untouched when "Save audio settings per room" is disabled.
            const uid = getKnownRoomUid(slug);
            const uidKey = uid ? `uid:${uid}` : null;
            const storedRaw = (uidKey && Object.hasOwn(roomFiltersCache, uidKey) ? roomFiltersCache[uidKey] : null)
                || (Object.hasOwn(roomFiltersCache, slug) ? roomFiltersCache[slug] : null);
            const storedClean = storedRaw ? sanitizeFilterObj(storedRaw) : defaultFilter();
            filterToStore = {
                ...clean,
                vol: storedClean.vol,
                am: storedClean.am,
                comp: storedClean.comp,
            };
        } else {
            sessionAudioOverrides.delete(slug);
        }

        if (persist && (!opts.audioOnly || saveRoomAudioSettings || opts.clearSessionAudio)) {
            const latest = loadStoredObject(VIDEO_FILTERS_KEY);
            if (isDefaultFilter(filterToStore)) {
                delete latest[storeKey];
                delete latest[slug];
            } else {
                latest[storeKey] = compactFilterForStorage(filterToStore);
                if (storeKey !== slug) delete latest[slug];
            }
            roomFiltersCache = latest;
            GM_setValue(VIDEO_FILTERS_KEY, toPlainObject(roomFiltersCache));
        } else if (!opts.audioOnly || saveRoomAudioSettings || opts.clearSessionAudio) {
            if (isDefaultFilter(filterToStore)) {
                delete roomFiltersCache[storeKey];
                delete roomFiltersCache[slug];
            } else {
                roomFiltersCache[storeKey] = compactFilterForStorage(filterToStore);
                if (storeKey !== slug) delete roomFiltersCache[slug];
            }
        }
        refreshAllVideoFilters({ ...opts, targetSlug: slug });
    }

    function setRoomVolume(roomName, volPct, persist = false, opts = {}) {
        const slug = roomName?.toLowerCase();
        if (!isValidRoomSlug(slug)) return 100;
        const clamped = Math.min(200, Math.max(0, Math.round(Number(volPct))));
        if (!Number.isFinite(clamped)) return 100;
        const current = getRoomFilter(slug);
        setRoomFilter(slug, { ...current, vol: clamped }, persist, {
            fromUserGesture: true,
            audioOnly: true,
            ...opts,
        });
        return clamped;
    }

    function setRoomVolumeByWheel(roomName, volPct) {
        const slug = roomName?.toLowerCase();
        if (!isValidRoomSlug(slug)) return;
        setRoomVolume(slug, volPct, false);
        if (!saveRoomAudioSettings) return;
        clearTimeout(wheelSaveTimers.get(slug));
        wheelSaveTimers.set(slug, setTimeout(() => saveWheelVolume(slug), WHEEL_SAVE_DELAY_MS));
    }

    function saveWheelVolume(slug) {
        clearTimeout(wheelSaveTimers.get(slug));
        if (wheelSaveTimers.delete(slug)) setRoomVolume(slug, getRoomFilter(slug).vol, true);
    }

    if (typeof GM_addValueChangeListener === 'function') {
        GM_addValueChangeListener(SAVE_ROOM_AUDIO_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            saveRoomAudioSettings = newVal !== false;
            if (!settingsBackdrop.hidden) syncSettingsUi();
        });
        GM_addValueChangeListener(VIDEO_FILTERS_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            roomFiltersCache = createNullObj(newVal);
            refreshAllVideoFilters();
        });
        GM_addValueChangeListener(ROOM_UID_MAP_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            roomUidMapCache = createNullObj(newVal);
            refreshAllVideoFilters();
        });
    }

    filterBtn.addEventListener('click', () => {
        if (!getFilterTarget()) return;
        filterPanel.hidden = !filterPanel.hidden;
        syncFilterUi();
    });

    const roomFollowBtn = document.createElement('button');
    roomFollowBtn.id = 'fpv-room-follow-btn';
    roomFollowBtn.className = 'fpv-hud-btn';
    roomFollowBtn.type = 'button';
    roomFollowBtn.title = t('tile.followLoadingTitle');
    {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M12 20.4l-1.35-1.23C5.6 14.6 2.5 11.78 2.5 8.35 2.5 5.56 4.7 3.5 7.45 3.5c1.62 0 3.18.76 4.2 1.96l.35.42.35-.42C13.37 4.26 14.93 3.5 16.55 3.5 19.3 3.5 21.5 5.56 21.5 8.35c0 3.43-3.1 6.25-8.15 10.82L12 20.4z');
        svg.append(path);
        roomFollowBtn.append(svg);
    }
    roomFollowBtn.hidden = true;

    const roomIdentityEl = document.createElement('div');
    roomIdentityEl.id = 'fpv-room-identity';
    roomIdentityEl.hidden = true;
    const roomNameEl = document.createElement('span');
    roomNameEl.id = 'fpv-room-name';
    roomIdentityEl.append(roomNameEl, roomFollowBtn);

    const roomSubjectEl = document.createElement('div');
    roomSubjectEl.id = 'fpv-room-subject';
    roomSubjectEl.hidden = true;
    const roomSubjectTextEl = document.createElement('span');
    roomSubjectTextEl.id = 'fpv-room-subject-text';
    const roomSubjectTipEl = document.createElement('span');
    roomSubjectTipEl.id = 'fpv-room-subject-tip';
    roomSubjectEl.append(roomSubjectTextEl, roomSubjectTipEl);

    const roomVolWrap = document.createElement('div');
    roomVolWrap.id = 'fpv-room-vol-wrap';
    roomVolWrap.hidden = true;

    const roomMuteBtn = document.createElement('button');
    roomMuteBtn.id = 'fpv-room-mute-btn';
    roomMuteBtn.type = 'button';
    roomMuteBtn.textContent = '🔊';
    roomMuteBtn.title = t('hud.roomMuteTitle');

    const roomVolSlider = document.createElement('input');
    roomVolSlider.id = 'fpv-room-vol-slider';
    roomVolSlider.type = 'range';
    roomVolSlider.min = '0';
    roomVolSlider.max = '200';
    roomVolSlider.step = '5';
    roomVolSlider.value = '100';

    const roomVolVal = document.createElement('span');
    roomVolVal.id = 'fpv-room-vol-val';
    roomVolVal.textContent = '100%';
    roomVolVal.title = t('filter.dblClickReset');

    roomVolWrap.append(roomMuteBtn, roomVolSlider, roomVolVal);

    const sendMvBtn = document.createElement('button');
    sendMvBtn.id = 'fpv-send-mv-btn';
    sendMvBtn.className = 'fpv-hud-btn';
    sendMvBtn.type = 'button';

    const openMvBtn = document.createElement('button');
    openMvBtn.id = 'fpv-open-mv-btn';
    openMvBtn.className = 'fpv-hud-btn';
    openMvBtn.type = 'button';
    openMvBtn.title = t('hud.openMvTitle');
    openMvBtn.append(createSvgIcon([
        'M2 2.5h5v4.5H2z', 'M9 2.5h5v4.5H9z',
        'M2 9h5v4.5H2z', 'M9 9h5v4.5H9z',
    ]));

    const mvHudHideBtn = document.createElement('button');
    mvHudHideBtn.id = 'fpv-mv-hud-hide-btn';
    mvHudHideBtn.className = 'fpv-hud-btn';
    mvHudHideBtn.type = 'button';
    const hudHideIcon = createSvgIcon(['M4 10l4-4 4 4']);
    const hudPinIcon = createSvgIcon(['M4 6l4 4 4-4']);
    hudPinIcon.style.display = 'none';
    mvHudHideBtn.append(hudHideIcon, hudPinIcon);

    const hudRevealEl = document.createElement('div');
    hudRevealEl.id = 'fpv-hud-reveal';
    hudRevealEl.hidden = true;
    hudRevealEl.title = t('hud.revealTitle');

    const mvLayoutBtn = document.createElement('button');
    mvLayoutBtn.id = 'fpv-mv-layout-btn';
    mvLayoutBtn.className = 'fpv-hud-btn';
    mvLayoutBtn.type = 'button';

    const mvDrawerBtn = document.createElement('button');
    mvDrawerBtn.id = 'fpv-mv-drawer-btn';
    mvDrawerBtn.className = 'fpv-hud-btn';
    mvDrawerBtn.type = 'button';

    const mvCloseBtn = document.createElement('button');
    mvCloseBtn.id = 'fpv-mv-close-btn';
    mvCloseBtn.className = 'fpv-hud-btn';
    mvCloseBtn.type = 'button';
    mvCloseBtn.title = t('hud.closeMvTitle');
    mvCloseBtn.textContent = t('hud.closeMv');

    const toggle = document.createElement('button');
    toggle.id = 'full-page-video-toggle';
    toggle.className = 'fpv-hud-btn';
    toggle.type = 'button';
    toggle.title = t('hud.fullPageToggle');
    const toggleExpandIcon = createSvgIcon([
        'M2.5 6V2.5H6',
        'M10 2.5h3.5V6',
        'M13.5 10v3.5H10',
        'M6 13.5H2.5V10',
    ]);
    const toggleCollapseIcon = createSvgIcon([
        'M6 2.5V6H2.5',
        'M10 2.5V6h3.5',
        'M13.5 10H10v3.5',
        'M2.5 10H6v3.5',
    ]);
    toggleCollapseIcon.style.display = 'none';
    toggle.append(toggleExpandIcon, toggleCollapseIcon);
    toggle.hidden = true;
    toggle.addEventListener('click', () => {
        if (mvState.open) {
            closeMultiView();
            return;
        }
        enabled = !enabled;
        update();
    });

    hud.append(roomVolWrap, sendMvBtn, openMvBtn, mvHudHideBtn, mvLayoutBtn, mvDrawerBtn, filterBtn, settingsBtn, mvCloseBtn, toggle);

    // =========================================================================
    // Multi-View (up to 10 cams: 3+4+3 / 1+9 / Solo) & Cross-Tab Room Sending
    // =========================================================================
    const TAB_ID = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const mvChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('fpv_multiview_bus') : null;
    const seenBusIds = new Set();
    const remoteOpenTabs = new Map(); // tabId -> { slug, label, icon, ts }

    let pausedForMultiView = false;
    let pausedUnderlying = null;
    let mvOriginRoom = null;
    let mvReturnUrl = null;
    let lastClosedOriginRoom = null;
    let lastClosedReturnUrl = null;
    let pendingMvHistoryPush = false;
    let suppressMvUrlSync = false;
    let isUpdatingMvUrl = false;
    let mvUrlBootChecked = false;
    let mvStandaloneShell = false;
    let hoveredCardThumb = null;
    let lastAnnouncedSignature = '';
    let followedFetchController = null;
    let followedFetchPromise = null;
    let statusProbeController = null;
    let lastDrawerRefreshAt = -Infinity;
    let lastFollowedFetchAt = -Infinity;
    let followedRoomsCache = [];
    const recentlyReplacedOut = new Map(); // slug -> timestamp
    let toastTimer = null;
    let mvHudAutoHide = Boolean(GM_getValue(MV_HUD_AUTOHIDE_KEY, false));
    let hudPeekOpen = false;
    let hudPeekTimer = 0;

    const mvState = {
        open: false,
        layout: 'grid', // 'grid' (2x2 / 3x2 / 3x3 / 3+4+3) | 'focus' (1+N) | 'solo' (single full-page tile)
        drawerOpen: false,
        drawerBeforeSolo: null,
        onlyPublic: Boolean(GM_getValue(MV_ONLY_PUBLIC_KEY, false)),
        autoReplace: Boolean(GM_getValue(MV_AUTO_REPLACE_KEY, false)),
        autoReplaceExcluded: parseAutoReplaceExcluded(GM_getValue(MV_AUTO_REPLACE_EXCLUDE_KEY, [])),
        searchQuery: '',
        activeSlug: null,
        focusedSlug: null,
        audioSlug: null,
        tiles: [],
    };
    let soloIdleTimer = null;
    let soloIdleActive = false;
    let soloMouseListenerAttached = false;
    let lastSoloMouseBumpAt = -Infinity;
    let hoveredMvTile = null;
    let syncMultiViewTileAudioUi = () => {};

    isMultiViewOpen = () => mvState.open;
    getActiveMultiViewRoom = () => {
        if (!mvState.open || !mvState.tiles.length) return null;
        const tile = mvState.tiles.find((t) => t.slug === mvState.activeSlug) || mvState.tiles[0];
        return tile ? { slug: tile.slug, label: tile.label } : null;
    };
    applyMultiViewFilters = (opts = {}) => {
        if (!mvState.open || !mvState.tiles.length) return;
        const targetSlug = opts.targetSlug || null;
        if (targetSlug && !opts.clearSessionAudio) {
            const tile = mvState.tiles.find((t) => t.slug === targetSlug);
            if (!tile) return;
            const tileOpts = opts.fromUserGesture && (tile.slug === mvState.activeSlug || tile.slug === mvState.audioSlug)
                ? { fromUserGesture: true }
                : {};
            if (opts.audioOnly) {
                applyAudioFilter(tile.video, tile.slug, tileOpts);
                syncMultiViewTileAudioUi(tile);
            } else {
                applyVideoFilter(tile.video, tile.slug, tileOpts);
                scheduleMultiViewLevelCapsDebounced();
            }
            return;
        }
        for (const tile of mvState.tiles) {
            const tileOpts = opts.fromUserGesture && (tile.slug === mvState.activeSlug || tile.slug === mvState.audioSlug)
                ? { fromUserGesture: true }
                : {};
            applyVideoFilter(tile.video, tile.slug, tileOpts);
        }
        scheduleMultiViewLevelCapsDebounced();
        syncMultiViewTilesUi();
        syncSharedAudioContextIdle();
    };

    listMvBtn.append(
        createSvgIcon(['M2 2.5h5v4.5H2z', 'M9 2.5h5v4.5H9z', 'M2 9h5v4.5H2z', 'M9 9h5v4.5H9z']),
        document.createTextNode(t('list.mvLabel'))
    );

    const toastEl = document.createElement('div');
    toastEl.id = 'fpv-toast';
    toastEl.hidden = true;

    function showToast(text, durationMs = 2200) {
        if (!document.body) return;
        if (!style?.isConnected) style = GM_addStyle(CSS);
        if (!toastEl.isConnected) document.body.append(toastEl);
        toastEl.textContent = text;
        toastEl.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.hidden = true;
        }, durationMs);
    }

    function stripMvParamsFromUrl(href) {
        try {
            const url = new URL(href, location.origin);
            url.searchParams.delete('mv');
            url.searchParams.delete('mvf');
            url.searchParams.delete('mvl');
            url.searchParams.delete('mvd');
            url.searchParams.delete('mvp');
            return url.pathname + url.search + url.hash;
        } catch {
            return '/followed-cams/';
        }
    }

    function parseMultiViewFromUrl() {
        const params = new URLSearchParams(location.search);
        let rawMv = params.has('mv') ? params.get('mv') : null;
        let rawFocus = params.get('mvf') || '';
        let rawLayout = params.get('mvl') || '';
        let rawDrawer = params.has('mvd') ? params.get('mvd') : null;
        let rawPinned = params.get('mvp') || '';

        if (rawMv === null && location.hash.length > 1) {
            const hashParams = new URLSearchParams(location.hash.slice(1));
            if (hashParams.has('mv')) {
                rawMv = hashParams.get('mv');
                rawFocus = hashParams.get('mvf') || rawFocus;
                rawLayout = hashParams.get('mvl') || rawLayout;
                if (rawDrawer === null && hashParams.has('mvd')) rawDrawer = hashParams.get('mvd');
                rawPinned = hashParams.get('mvp') || rawPinned;
            }
        }
        if (rawMv === null) return null;

        const rooms = [];
        const seen = new Set();
        const trimmed = rawMv.trim();
        if (trimmed && trimmed !== '1') {
            for (const token of trimmed.split(/[,;|+\s]+/)) {
                const parsed = parseRoomInput(token);
                if (parsed && !seen.has(parsed.slug) && rooms.length < MAX_MV_TILES) {
                    seen.add(parsed.slug);
                    rooms.push(parsed);
                }
            }
        }
        const pinnedSlugs = new Set();
        if (rawPinned.trim()) {
            for (const token of rawPinned.split(/[,;|+\s]+/)) {
                const parsed = parseRoomInput(token);
                if (parsed && seen.has(parsed.slug)) pinnedSlugs.add(parsed.slug);
            }
        }
        const focusParsed = parseRoomInput(rawFocus);
        const focusedSlug = focusParsed && seen.has(focusParsed.slug) ? focusParsed.slug : null;
        const rawLayoutLower = rawLayout.trim().toLowerCase();
        let layout = 'grid';
        if (rooms.length >= 2) {
            if (rawLayoutLower === 'solo') layout = 'solo';
            else if (focusedSlug || rawLayoutLower === 'focus') layout = 'focus';
        }
        let drawerOpen = null;
        if (rawDrawer !== null) {
            const d = rawDrawer.trim().toLowerCase();
            drawerOpen = d === '1' || d === 'true' || d === 'open';
        }
        return { rooms, layout, focusedSlug, drawerOpen, pinnedSlugs: [...pinnedSlugs] };
    }

    function buildMultiViewUrl() {
        const params = new URLSearchParams();
        if (mvState.tiles.length) {
            const safeSlugs = mvState.tiles.map((t) => t.slug).filter(isValidRoomSlug);
            params.set('mv', safeSlugs.join(','));
            const focusTile = (mvState.layout === 'focus' || mvState.layout === 'solo') && mvState.tiles.length >= 2
                ? mvState.tiles.find((t) => t.slug === mvState.focusedSlug && isValidRoomSlug(t.slug))
                : null;
            if (focusTile) params.set('mvf', focusTile.slug);
            if (mvState.layout === 'solo' && mvState.tiles.length >= 2) params.set('mvl', 'solo');
            const pinnedSlugs = mvState.tiles.filter((t) => t.pinned && isValidRoomSlug(t.slug)).map((t) => t.slug);
            if (pinnedSlugs.length) params.set('mvp', pinnedSlugs.join(','));
        } else {
            params.set('mv', '');
        }
        params.set('mvd', mvState.drawerOpen ? '1' : '0');
        // Keep comma separators readable (encodeURIComponent leaves slugs untouched since \w+ is URL-safe).
        const qs = params.toString().replace(/%2C/g, ',').replace(/^mv=&/, 'mv&');
        return `/followed-cams/?${qs}`;
    }

    function syncMultiViewUrl() {
        if (!mvState.open || suppressMvUrlSync) return;
        const desired = buildMultiViewUrl();
        const current = location.pathname + location.search;
        const shouldPush = pendingMvHistoryPush;
        pendingMvHistoryPush = false;
        const prevState = (history.state && typeof history.state === 'object') ? history.state : {};
        const stateObj = { ...prevState, fpvMv: true, returnUrl: mvReturnUrl, originRoom: mvOriginRoom };
        if (current === desired && !shouldPush && history.state?.returnUrl === mvReturnUrl) return;
        isUpdatingMvUrl = true;
        try {
            if (shouldPush) {
                history.pushState(stateObj, '', desired);
            } else {
                history.replaceState(stateObj, '', desired);
            }
        } catch {} finally {
            isUpdatingMvUrl = false;
        }
    }

    function tryBootMultiViewFromUrl() {
        if (mvUrlBootChecked || !document.body) return;
        mvUrlBootChecked = true;
        const spec = parseMultiViewFromUrl();
        if (!spec) return;
        openMultiView(spec.rooms, {
            fromUrl: true,
            layout: spec.layout,
            focusedSlug: spec.focusedSlug,
            drawerOpen: spec.drawerOpen,
            pinnedSlugs: spec.pinnedSlugs,
            returnUrl: typeof history.state?.returnUrl === 'string' ? history.state.returnUrl : null,
            originRoom: typeof history.state?.originRoom === 'string' ? history.state.originRoom : null,
        });
    }

    function parseRoomInput(raw) {
        if (!raw) return null;
        const trimmed = String(raw).trim();
        if (!trimmed) return null;
        if (isValidRoomSlug(trimmed)) {
            return { slug: trimmed.toLowerCase(), label: trimmed };
        }
        try {
            // Without a scheme a pasted address would be read as a path of the current page.
            const hasBareHost = /^(?:[\w-]+\.)*chaturbate\.com\//i.test(trimmed);
            const url = new URL(hasBareHost ? `https://${trimmed}` : trimmed, location.origin);
            const host = url.hostname.toLowerCase();
            if ((url.protocol !== 'https:' && url.protocol !== 'http:')
                || (host !== 'chaturbate.com' && !host.endsWith('.chaturbate.com'))) {
                return null;
            }
            const match = ROOM_PATH.exec(url.pathname)?.[1];
            if (match && isValidRoomSlug(match)) {
                return { slug: match.toLowerCase(), label: match };
            }
        } catch {}
        return null;
    }

    const HAS_GM_VALUE_LISTENER = typeof GM_addValueChangeListener === 'function';
    let cachedQueueRaw = GM_getValue(MV_QUEUE_KEY, []);
    let cachedHostRaw = GM_getValue(MV_HOST_KEY, null);

    function loadPendingQueue() {
        const raw = HAS_GM_VALUE_LISTENER ? cachedQueueRaw : GM_getValue(MV_QUEUE_KEY, []);
        if (!Array.isArray(raw)) return [];
        const out = [];
        const seen = new Set();
        for (const item of raw) {
            const slug = typeof item?.slug === 'string' ? item.slug.toLowerCase() : '';
            if (!isValidRoomSlug(slug) || seen.has(slug)) continue;
            seen.add(slug);
            out.push({ slug, label: String(item.label || slug) });
            if (out.length >= MAX_MV_TILES) break;
        }
        return out;
    }

    function savePendingQueue(list) {
        const clean = list.slice(0, MAX_MV_TILES);
        cachedQueueRaw = clean;
        GM_setValue(MV_QUEUE_KEY, clean);
        emitBus('queue-updated', { queue: clean });
        syncCardBadgesAndBars();
    }

    function getRemoteHost() {
        const host = HAS_GM_VALUE_LISTENER ? cachedHostRaw : GM_getValue(MV_HOST_KEY, null);
        if (!host || typeof host !== 'object' || !host.tabId || host.tabId === TAB_ID) return null;
        if (Date.now() - Number(host.ts || 0) > MV_HOST_TTL_MS) return null;
        return host;
    }

    let lastHostPublishAt = -Infinity;
    let lastPublishedHostRoomsSig = null;

    function publishHostState({ heartbeat = false } = {}) {
        if (!mvState.open) return;
        const now = performance.now();
        const roomsSig = mvState.tiles.map((t) => `${t.slug}:${t.label}`).join(',');
        if (heartbeat) {
            if (now - lastHostPublishAt < 10000) return;
        } else if (roomsSig === lastPublishedHostRoomsSig && now - lastHostPublishAt < 10000) {
            return;
        }
        lastHostPublishAt = now;
        lastPublishedHostRoomsSig = roomsSig;
        const payload = {
            tabId: TAB_ID,
            ts: Date.now(),
            rooms: mvState.tiles.map((t) => ({ slug: t.slug, label: t.label })),
        };
        cachedHostRaw = payload;
        GM_setValue(MV_HOST_KEY, payload);
    }

    function clearHostStateIfOwned() {
        lastPublishedHostRoomsSig = null;
        lastHostPublishAt = -Infinity;
        const host = GM_getValue(MV_HOST_KEY, null);
        if (host?.tabId === TAB_ID) {
            cachedHostRaw = null;
            GM_setValue(MV_HOST_KEY, null);
            emitBus('host-closed', { tabId: TAB_ID });
        }
    }

    function emitBus(type, payload = {}) {
        const msg = {
            ...payload,
            type,
            sender: TAB_ID,
            id: `${TAB_ID}:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`,
        };
        seenBusIds.add(msg.id);
        if (seenBusIds.size > 80) {
            const first = seenBusIds.values().next().value;
            seenBusIds.delete(first);
        }
        try { mvChannel?.postMessage(msg); } catch {}
        try { GM_setValue(MV_BUS_KEY, msg); } catch {}
    }

    function announceThisRoomTab(force = false) {
        if (!room) {
            if (lastAnnouncedSignature) {
                lastAnnouncedSignature = '';
                emitBus('tab-leave', {});
            }
            return;
        }
        const label = roomDisplayName || room;
        const icon = getRoomStatusIcon();
        const sig = `${room}|${label}|${icon}`;
        if (!force && sig === lastAnnouncedSignature) return;
        lastAnnouncedSignature = sig;
        emitBus('tab-status', { slug: room, label, icon });
    }

    function loadLastMvSession() {
        const raw = GM_getValue(MV_LAST_SESSION_KEY, null);
        if (!raw || typeof raw !== 'object' || !Array.isArray(raw.rooms)) return null;
        const rooms = [];
        const seen = new Set();
        for (const item of raw.rooms) {
            const slug = String(item?.slug || '').toLowerCase();
            if (!isValidRoomSlug(slug) || seen.has(slug)) continue;
            seen.add(slug);
            rooms.push({ slug, label: String(item?.label || slug) });
            if (rooms.length >= MAX_MV_TILES) break;
        }
        if (!rooms.length) return null;
        const layout = raw.layout === 'solo' || raw.layout === 'focus' ? raw.layout : 'grid';
        const focusedSlug = typeof raw.focusedSlug === 'string' && seen.has(raw.focusedSlug.toLowerCase())
            ? raw.focusedSlug.toLowerCase()
            : null;
        const pinnedSlugs = Array.isArray(raw.pinnedSlugs)
            ? raw.pinnedSlugs.map((s) => String(s || '').toLowerCase()).filter((s) => seen.has(s))
            : [];
        return {
            rooms,
            layout: rooms.length >= 2 ? layout : 'grid',
            focusedSlug,
            drawerOpen: typeof raw.drawerOpen === 'boolean' ? raw.drawerOpen : null,
            pinnedSlugs,
        };
    }

    function saveLastMvSession() {
        if (!mvState.tiles.length) return;
        GM_setValue(MV_LAST_SESSION_KEY, {
            rooms: mvState.tiles.map((t) => ({ slug: t.slug, label: t.label || t.slug })),
            layout: mvState.layout,
            focusedSlug: mvState.focusedSlug,
            drawerOpen: mvState.drawerOpen,
            pinnedSlugs: mvState.tiles.filter((t) => t.pinned).map((t) => t.slug),
            savedAt: Date.now(),
        });
    }

    function handleTabPageHide() {
        for (const slug of [...wheelSaveTimers.keys()]) saveWheelVolume(slug);
        if (mvState.open && mvState.tiles.length > 0) saveLastMvSession();
        clearHostStateIfOwned();
        if (room || lastAnnouncedSignature) {
            emitBus('tab-leave', {});
        }
    }

    broadcastLiveRoomStatus = (slug, status) => {
        if (!mvChannel) return;
        try {
            mvChannel.postMessage({
                type: 'room-live-status',
                sender: TAB_ID,
                id: `${TAB_ID}:ls:${Date.now()}:${Math.random().toString(36).slice(2, 6)}`,
                slug,
                status,
            });
        } catch {}
    };

    broadcastFollowState = (slug, following) => {
        if (!mvChannel) return;
        try {
            mvChannel.postMessage({
                type: 'follow-state',
                sender: TAB_ID,
                id: `${TAB_ID}:fl:${Date.now()}:${Math.random().toString(36).slice(2, 6)}`,
                slug,
                following: Boolean(following),
            });
        } catch {}
    };

    function handleBusMessage(msg) {
        if (!msg || typeof msg !== 'object' || !msg.id || msg.sender === TAB_ID) return;
        if (seenBusIds.has(msg.id)) return;
        seenBusIds.add(msg.id);
        if (seenBusIds.size > 160) {
            const oldestId = seenBusIds.values().next().value;
            seenBusIds.delete(oldestId);
        }

        if (msg.type === 'room-live-status' && isValidRoomSlug(msg.slug) && typeof msg.status === 'string') {
            recordLiveRoomStatus(msg.slug, msg.status, { broadcast: false });
            return;
        }
        if (msg.type === 'follow-state' && isValidRoomSlug(msg.slug) && typeof msg.following === 'boolean') {
            setKnownFollowState(msg.slug, msg.following, { broadcast: false });
            return;
        }
        if (msg.type === 'discover-tabs') {
            if (room) announceThisRoomTab(true);
            return;
        }
        if (msg.type === 'tab-status' && isValidRoomSlug(msg.slug)) {
            remoteOpenTabs.set(msg.sender, {
                slug: msg.slug.toLowerCase(),
                label: msg.label || msg.slug,
                icon: msg.icon || '🟢',
                ts: Date.now(),
            });
            const mappedStatus = iconToStatusString(msg.icon);
            if (mappedStatus) recordLiveRoomStatus(msg.slug, mappedStatus, { broadcast: false });
            if (mvState.open && mvState.drawerOpen) scheduleMvDrawerRender();
            return;
        }
        if (msg.type === 'tab-leave') {
            if (remoteOpenTabs.delete(msg.sender) && mvState.open && mvState.drawerOpen) {
                scheduleMvDrawerRender();
            }
            return;
        }
        if (msg.type === 'host-heartbeat' || msg.type === 'host-closed' || msg.type === 'queue-updated') {
            syncCardBadgesAndBars();
            syncHudButtons();
            return;
        }
        if (msg.type === 'add-room' && mvState.open && (!msg.targetTabId || msg.targetTabId === TAB_ID)) {
            const parsed = parseRoomInput(msg.label || msg.slug);
            if (!parsed) return;
            if (mvState.tiles.some((t) => t.slug === parsed.slug)) {
                emitBus('add-ack', { toTabId: msg.sender, status: 'exists', label: parsed.label, count: mvState.tiles.length });
                return;
            }
            if (mvState.tiles.length >= MAX_MV_TILES) {
                const victim = findReplaceableUnavailableTile();
                if (!victim) {
                    emitBus('add-ack', { toTabId: msg.sender, status: 'full', label: parsed.label, count: mvState.tiles.length });
                    return;
                }
                const oldLabel = victim.label;
                recentlyReplacedOut.set(victim.slug, Date.now());
                if (replaceMultiViewTile(victim.slug, parsed.slug, parsed.label)) {
                    showToast(t('toast.replaced', { old: oldLabel, next: parsed.label }));
                    emitBus('add-ack', {
                        toTabId: msg.sender,
                        status: 'replaced',
                        label: parsed.label,
                        oldLabel,
                        count: mvState.tiles.length,
                    });
                } else {
                    emitBus('add-ack', { toTabId: msg.sender, status: 'full', label: parsed.label, count: mvState.tiles.length });
                }
                return;
            }
            addMultiViewTile(parsed.slug, parsed.label);
            emitBus('add-ack', { toTabId: msg.sender, status: 'added', label: parsed.label, count: mvState.tiles.length });
            return;
        }
        if (msg.type === 'remove-room' && mvState.open && (!msg.targetTabId || msg.targetTabId === TAB_ID)) {
            const slug = String(msg.slug || '').toLowerCase();
            if (mvState.tiles.some((t) => t.slug === slug)) {
                removeMultiViewTile(slug);
                emitBus('add-ack', { toTabId: msg.sender, status: 'removed', label: msg.label || slug, count: mvState.tiles.length });
            }
            return;
        }
        if (msg.type === 'add-ack' && msg.toTabId === TAB_ID) {
            if (msg.status === 'added') showToast(t('toast.sentToMv', { label: msg.label, count: msg.count, max: MAX_MV_TILES }));
            else if (msg.status === 'replaced') showToast(t('toast.sentReplacedInMv', { old: msg.oldLabel, next: msg.label }));
            else if (msg.status === 'removed') showToast(t('toast.removedFromMv', { count: msg.count, max: MAX_MV_TILES }));
            else if (msg.status === 'exists') showToast(t('toast.alreadyInMv', { label: msg.label }));
            else if (msg.status === 'full') showToast(t('toast.mvFull', { max: MAX_MV_TILES }));
            syncCardBadgesAndBars();
            syncHudButtons();
        }
    }

    mvChannel?.addEventListener('message', (event) => handleBusMessage(event.data));
    if (typeof GM_addValueChangeListener === 'function') {
        GM_addValueChangeListener(MV_BUS_KEY, (_name, _oldVal, newVal, remote) => {
            if (remote && newVal) handleBusMessage(newVal);
        });
        GM_addValueChangeListener(MV_HOST_KEY, (_name, oldVal, newVal, remote) => {
            cachedHostRaw = newVal;
            if (!remote) return;
            const oldRooms = Array.isArray(oldVal?.rooms) ? oldVal.rooms.map((r) => r.slug).join(',') : '';
            const newRooms = Array.isArray(newVal?.rooms) ? newVal.rooms.map((r) => r.slug).join(',') : '';
            if (oldVal?.tabId === newVal?.tabId && oldRooms === newRooms) return;
            syncCardBadgesAndBars({ force: true });
            syncHudButtons();
        });
        GM_addValueChangeListener(MV_QUEUE_KEY, (_name, _oldVal, newVal, remote) => {
            cachedQueueRaw = newVal;
            if (remote) {
                syncCardBadgesAndBars({ force: true });
                syncHudButtons();
            }
        });
        GM_addValueChangeListener(MV_ONLY_PUBLIC_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            mvState.onlyPublic = Boolean(newVal);
            syncDrawerControlStates();
            if (mvState.open && mvState.drawerOpen) scheduleMvDrawerRender();
        });
        GM_addValueChangeListener(MV_AUTO_REPLACE_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            mvState.autoReplace = Boolean(newVal);
            if (!mvState.autoReplace) {
                for (const tile of mvState.tiles) abortTileAutoReplace(tile);
            }
            syncDrawerControlStates();
        });
        GM_addValueChangeListener(MV_AUTO_REPLACE_EXCLUDE_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            mvState.autoReplaceExcluded = parseAutoReplaceExcluded(newVal);
            syncDrawerControlStates();
            if (!settingsBackdrop.hidden) syncSettingsUi();
            if (mvState.open && mvState.drawerOpen) scheduleMvDrawerRender();
        });
        GM_addValueChangeListener(LOCALE_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            uiLocalePref = normalizeLocalePref(newVal);
            onLocaleOrTimersChanged({ localeChanged: true });
        });
        GM_addValueChangeListener(MV_AR_OFFLINE_SEC_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            arOfflineSec = clampArOfflineSec(newVal);
            onLocaleOrTimersChanged({ timersChanged: true });
        });
        GM_addValueChangeListener(MV_AR_PRIVATE_SEC_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            arPrivateSec = clampArPrivateSec(newVal);
            onLocaleOrTimersChanged({ timersChanged: true });
        });
        GM_addValueChangeListener(HIDDEN_BADGES_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            hiddenRoomBadges = parseHiddenBadges(newVal);
            applyListCardFilters();
        });
        GM_addValueChangeListener(HIDDEN_GENDERS_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            hiddenRoomGenders = parseHiddenGenders(newVal);
            applyListCardFilters();
        });
        GM_addValueChangeListener(EXCLUDED_KEYWORDS_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            excludedRoomKeywords = parseExcludedKeywords(newVal);
            applyListCardFilters();
        });
        GM_addValueChangeListener(MIN_VIEWERS_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            filterMinViewers = parseOptionalViewerBound(newVal);
            applyListCardFilters();
        });
        GM_addValueChangeListener(MAX_VIEWERS_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            filterMaxViewers = parseOptionalViewerBound(newVal);
            applyListCardFilters();
        });
        GM_addValueChangeListener(HIDE_FOLLOWED_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            filterHideFollowed = Boolean(newVal);
            applyListCardFilters();
        });
        GM_addValueChangeListener(HIDE_IN_MV_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            filterHideInMv = Boolean(newVal);
            applyListCardFilters();
        });
        GM_addValueChangeListener(LIST_SORT_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            listSortMode = normalizeListSort(newVal);
            applyListCardFilters();
        });
        GM_addValueChangeListener(MV_HUD_AUTOHIDE_KEY, (_name, _oldVal, newVal, remote) => {
            if (!remote) return;
            mvHudAutoHide = Boolean(newVal);
            syncHudButtons();
        });
    }

    function isAutoReplaceExcluded(slug) {
        const clean = slug?.toLowerCase();
        return Boolean(clean && mvState.autoReplaceExcluded.has(clean));
    }

    function toggleAutoReplaceExcluded(slug, label) {
        const clean = slug?.toLowerCase();
        if (!isValidRoomSlug(clean)) return;
        const latest = parseAutoReplaceExcluded(GM_getValue(MV_AUTO_REPLACE_EXCLUDE_KEY, []));
        const excludedNow = !mvState.autoReplaceExcluded.has(clean);
        if (excludedNow) latest.add(clean);
        else latest.delete(clean);
        mvState.autoReplaceExcluded = latest;
        GM_setValue(MV_AUTO_REPLACE_EXCLUDE_KEY, [...latest].sort());
        syncDrawerControlStates();
        if (mvState.open && mvState.drawerOpen) renderMvDrawerList();
        showToast(excludedNow
            ? t('toast.arExcluded', { label: label || clean })
            : t('toast.arIncluded', { label: label || clean }));
    }

    function sendOrQueueRoom(slug, label, { allowToggleOff = true } = {}) {
        const cleanSlug = slug?.toLowerCase();
        if (!isValidRoomSlug(cleanSlug)) return;
        const cleanLabel = label || cleanSlug;

        if (mvState.open) {
            if (mvState.tiles.some((t) => t.slug === cleanSlug)) {
                if (allowToggleOff) removeMultiViewTile(cleanSlug);
            } else {
                addMultiViewTile(cleanSlug, cleanLabel);
            }
            return;
        }

        const remoteHost = getRemoteHost();
        if (remoteHost) {
            const inRemote = Array.isArray(remoteHost.rooms) && remoteHost.rooms.some((r) => r.slug === cleanSlug);
            if (inRemote && allowToggleOff) {
                emitBus('remove-room', { targetTabId: remoteHost.tabId, slug: cleanSlug, label: cleanLabel });
            } else {
                emitBus('add-room', { targetTabId: remoteHost.tabId, slug: cleanSlug, label: cleanLabel });
            }
            return;
        }

        const queue = loadPendingQueue();
        const existingIdx = queue.findIndex((item) => item.slug === cleanSlug);
        if (existingIdx !== -1) {
            if (allowToggleOff) {
                queue.splice(existingIdx, 1);
                savePendingQueue(queue);
                showToast(t('toast.removedFromQueue', { label: cleanLabel }));
            } else {
                showToast(t('toast.alreadyQueued', { label: cleanLabel, count: queue.length, max: MAX_MV_TILES }));
            }
            return;
        }
        if (queue.length >= MAX_MV_TILES) {
            showToast(t('toast.queueFull', { max: MAX_MV_TILES }));
            return;
        }
        queue.push({ slug: cleanSlug, label: cleanLabel });
        savePendingQueue(queue);
    }

    // Floating hover button on RoomCards (works on every page without mutating React's DOM)
    const cardMvFloatBtn = document.createElement('button');
    cardMvFloatBtn.id = 'fpv-card-mv-float';
    cardMvFloatBtn.type = 'button';
    cardMvFloatBtn.hidden = true;
    cardMvFloatBtn.addEventListener('mousedown', (event) => {
        event.preventDefault();
        event.stopPropagation();
    });
    cardMvFloatBtn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        const slug = hoveredCardThumb?.dataset.room?.toLowerCase();
        const rawLabel = hoveredCardThumb?.dataset.room;
        if (!slug) return;
        sendOrQueueRoom(slug, rawLabel, { allowToggleOff: true });
        if (hoveredCardThumb) positionCardMvButton(hoveredCardThumb);
    });

    function getRoomSelectionStatus(slug, cachedHost = undefined, cachedQueue = undefined) {
        const clean = slug?.toLowerCase();
        if (!clean) return { active: false, badge: null, remote: false };
        const host = cachedHost !== undefined ? cachedHost : getRemoteHost();
        if (host && Array.isArray(host.rooms)) {
            const idx = host.rooms.findIndex((r) => r.slug === clean);
            return {
                active: idx !== -1,
                badge: idx !== -1 ? t('card.badgeLive', { index: idx + 1 }) : null,
                remote: true,
            };
        }
        const queue = cachedQueue !== undefined ? cachedQueue : loadPendingQueue();
        const idx = queue.findIndex((r) => r.slug === clean);
        return {
            active: idx !== -1,
            badge: idx !== -1 ? t('card.badgeQueued', { index: idx + 1 }) : null,
            remote: false,
        };
    }

    const floatBtnWidthByLabel = new Map();
    let cachedCardMvBtnWidth = 88;
    let hoveredCardStarEl = null;

    function positionCardMvButton(thumb, { geometryOnly = false } = {}) {
        if (!thumb || !thumb.isConnected || isMultiViewOpen() || location.pathname.includes('/offline')) {
            hideCardMvButton();
            return;
        }
        const slug = thumb.dataset.room;
        if (!isValidRoomSlug(slug)) return;
        const rect = thumb.getBoundingClientRect();
        if (rect.width < 80 || rect.height < 50 || rect.bottom < 0 || rect.top > window.innerHeight) {
            hideCardMvButton();
            return;
        }
        const thumbChanged = hoveredCardThumb !== thumb;
        if (thumbChanged || !hoveredCardStarEl?.isConnected) {
            const card = thumb.closest('.RoomCard');
            hoveredCardStarEl = card?.querySelector('[data-testid="follow-star"], .RoomCard__followStar') || null;
        }
        let rightEdge = rect.right - 6;
        if (hoveredCardStarEl) {
            const sr = hoveredCardStarEl.getBoundingClientRect();
            if (sr.width > 0 && sr.height > 0 && sr.top < rect.top + 48 && sr.right > rect.right - 60) {
                rightEdge = Math.min(rightEdge, sr.left - 8);
            }
        }
        hoveredCardThumb = thumb;

        if (!geometryOnly || thumbChanged || cardMvFloatBtn.hidden) {
            if (!style?.isConnected) style = GM_addStyle(CSS);
            if (!cardMvFloatBtn.isConnected && document.body) document.body.append(cardMvFloatBtn);

            const state = getRoomSelectionStatus(slug);
            setAttr(cardMvFloatBtn, 'data-active', state.active);
            const nextLabel = state.remote
                ? (state.active ? t('card.inRemote') : t('card.sendRemote'))
                : (state.active ? t('card.selected') : t('card.select'));
            const nextTitle = state.remote
                ? (state.active ? t('card.removeRemoteTitle') : t('card.sendRemoteTitle'))
                : (state.active ? t('card.removeQueueTitle') : t('card.addQueueTitle'));
            setText(cardMvFloatBtn, nextLabel);
            setAttr(cardMvFloatBtn, 'title', nextTitle);
            if (cardMvFloatBtn.hidden) cardMvFloatBtn.hidden = false;
            let measured = floatBtnWidthByLabel.get(nextLabel);
            if (!measured) {
                measured = cardMvFloatBtn.offsetWidth || 88;
                if (measured > 0) floatBtnWidthByLabel.set(nextLabel, measured);
            }
            cachedCardMvBtnWidth = measured || 88;
        }
        cardMvFloatBtn.style.top = `${Math.max(4, Math.round(rect.top + 6))}px`;
        cardMvFloatBtn.style.left = `${Math.max(4, Math.round(rightEdge - cachedCardMvBtnWidth))}px`;
    }

    function hideCardMvButton() {
        hoveredCardThumb = null;
        hoveredCardStarEl = null;
        cardMvFloatBtn.hidden = true;
    }

    // Bottom-right pending queue bar when collecting cams before launching Multi-View
    const queueBar = document.createElement('div');
    queueBar.id = 'fpv-mv-queue-bar';
    queueBar.hidden = true;
    const queueBarText = document.createElement('span');
    queueBarText.id = 'fpv-mv-queue-text';
    const queueOpenBtn = document.createElement('button');
    queueOpenBtn.className = 'fpv-mv-qbtn';
    queueOpenBtn.type = 'button';
    queueOpenBtn.dataset.primary = '';
    queueOpenBtn.textContent = t('queue.openHere');
    queueOpenBtn.addEventListener('click', () => {
        const queued = loadPendingQueue();
        savePendingQueue([]);
        openMultiView(queued);
    });
    const queueClearBtn = document.createElement('button');
    queueClearBtn.className = 'fpv-mv-qbtn';
    queueClearBtn.type = 'button';
    queueClearBtn.title = t('queue.clearTitle');
    queueClearBtn.textContent = '✕';
    queueClearBtn.addEventListener('click', () => savePendingQueue([]));
    queueBar.append(queueBarText, queueOpenBtn, queueClearBtn);

    let lastBadgeDomSig = '';

    function syncCardBadgesAndBars({ force = false } = {}) {
        if (mvState.open) {
            queueBar.hidden = true;
            return;
        }
        const host = getRemoteHost();
        const queue = host ? [] : loadPendingQueue();
        const nextBadgeSig = host
            ? `h:${(host.rooms || []).map((r) => r.slug).join(',')}`
            : `q:${queue.map((r) => r.slug).join(',')}`;
        const badgesChanged = nextBadgeSig !== mvCardBadgeSig;
        mvCardBadgeSig = nextBadgeSig;

        const grid = observedRoomGrid?.isConnected
            ? observedRoomGrid
            : document.querySelector('#roomlist_root .RoomCardGrid');
        const gridCount = grid ? grid.childElementCount : 0;
        const firstRoom = grid?.firstElementChild?.querySelector?.('.RoomCardThumbnail[data-room]')?.dataset.room || '';
        const lastRoom = gridCount > 1
            ? (grid?.lastElementChild?.querySelector?.('.RoomCardThumbnail[data-room]')?.dataset.room || '')
            : firstRoom;
        const domSig = `${location.href}|${gridCount}|${roomGridMutationSeq}|${firstRoom}|${lastRoom}`;
        if (force || badgesChanged || domSig !== lastBadgeDomSig) {
            lastBadgeDomSig = domSig;
            const thumbs = document.querySelectorAll(ALL_THUMBNAILS);
            for (const thumb of thumbs) {
                const slug = thumb.dataset.room?.toLowerCase();
                const info = getRoomSelectionStatus(slug, host, queue);
                setAttr(thumb, 'data-fpv-mv-badge', info.badge || null);
            }
            if (hoveredCardThumb) positionCardMvButton(hoveredCardThumb);
        }

        const listCount = host ? (host.rooms?.length || 0) : queue.length;
        const desiredListText = listCount > 0
            ? t('list.mvLabelCount', { count: listCount })
            : t('list.mvLabel');
        if (listMvBtn.lastChild && listMvBtn.lastChild.textContent !== desiredListText) {
            listMvBtn.lastChild.textContent = desiredListText;
        }

        if (!mvState.open && !host && queue.length > 0 && document.body) {
            if (!style?.isConnected) style = GM_addStyle(CSS);
            if (!queueBar.isConnected) document.body.append(queueBar);
            setText(queueBarText, t('queue.barText', {
                count: queue.length,
                max: MAX_MV_TILES,
                list: queue.map((q) => q.label).join(', '),
            }));
            queueBar.hidden = false;
        } else {
            queueBar.hidden = true;
        }
        if (badgesChanged && filterHideInMv && document.documentElement?.hasAttribute('data-fpv-list')) {
            syncListFilterUis({ force: true });
        }
    }

    // Full-page Multi-View DOM
    const mvRoot = document.createElement('div');
    mvRoot.id = 'fpv-multiview';
    mvRoot.hidden = true;

    const mvStage = document.createElement('div');
    mvStage.id = 'fpv-mv-stage';
    mvStage.dataset.layout = 'grid';
    mvStage.dataset.count = '0';

    const mvDrawer = document.createElement('aside');
    mvDrawer.id = 'fpv-mv-drawer';
    mvDrawer.hidden = true;

    const mvDrawerTop = document.createElement('div');
    mvDrawerTop.className = 'fpv-mv-drawer-top';

    const mvDrawerTitleRow = document.createElement('div');
    mvDrawerTitleRow.className = 'fpv-mv-drawer-title';
    const mvDrawerTitleText = document.createElement('span');
    mvDrawerTitleText.textContent = t('drawer.titleInitial');
    const mvDrawerRefreshBtn = document.createElement('button');
    mvDrawerRefreshBtn.className = 'fpv-mv-qbtn';
    mvDrawerRefreshBtn.type = 'button';
    mvDrawerRefreshBtn.title = t('drawer.refreshTitle');
    mvDrawerRefreshBtn.textContent = '↻';
    mvDrawerRefreshBtn.addEventListener('click', () => refreshMvSources());
    mvDrawerTitleRow.append(mvDrawerTitleText, mvDrawerRefreshBtn);

    const mvAddForm = document.createElement('form');
    mvAddForm.className = 'fpv-mv-add-form';
    const mvAddInput = document.createElement('input');
    mvAddInput.className = 'fpv-mv-add-input';
    mvAddInput.type = 'text';
    mvAddInput.placeholder = t('drawer.addPlaceholder');
    const mvAddSubmit = document.createElement('button');
    mvAddSubmit.className = 'fpv-mv-qbtn';
    mvAddSubmit.type = 'submit';
    mvAddSubmit.dataset.primary = '';
    mvAddSubmit.textContent = '+';
    mvAddForm.append(mvAddInput, mvAddSubmit);
    mvAddForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const parsed = parseRoomInput(mvAddInput.value);
        if (!parsed) {
            showToast(t('toast.invalidRoom'));
            return;
        }
        mvAddInput.value = '';
        addMultiViewTile(parsed.slug, parsed.label);
    });

    const mvFilterRow = document.createElement('div');
    mvFilterRow.className = 'fpv-mv-filter-row';
    const mvSearchInput = document.createElement('input');
    mvSearchInput.id = 'fpv-mv-search';
    mvSearchInput.className = 'fpv-mv-add-input';
    mvSearchInput.type = 'text';
    mvSearchInput.placeholder = t('drawer.filterPlaceholder');
    const mvSearchClearBtn = document.createElement('button');
    mvSearchClearBtn.className = 'fpv-mv-qbtn';
    mvSearchClearBtn.type = 'button';
    mvSearchClearBtn.title = t('drawer.clearSearchTitle');
    mvSearchClearBtn.textContent = '✕';
    mvSearchClearBtn.hidden = true;
    mvSearchInput.addEventListener('input', () => {
        mvState.searchQuery = mvSearchInput.value.trim().toLowerCase();
        mvSearchClearBtn.hidden = !mvState.searchQuery;
        renderMvDrawerList();
    });
    mvSearchClearBtn.addEventListener('click', () => {
        mvSearchInput.value = '';
        mvState.searchQuery = '';
        mvSearchClearBtn.hidden = true;
        renderMvDrawerList();
        mvSearchInput.focus();
    });
    mvFilterRow.append(mvSearchInput, mvSearchClearBtn);

    const mvToggleRow = document.createElement('div');
    mvToggleRow.className = 'fpv-mv-toggle-row';
    const mvOnlyPublicBtn = document.createElement('button');
    mvOnlyPublicBtn.id = 'fpv-mv-only-public';
    mvOnlyPublicBtn.className = 'fpv-mv-pill-toggle';
    mvOnlyPublicBtn.type = 'button';
    mvOnlyPublicBtn.textContent = t('drawer.onlyPublic');
    mvOnlyPublicBtn.title = t('drawer.onlyPublicTitle');
    mvOnlyPublicBtn.addEventListener('click', () => {
        mvState.onlyPublic = !mvState.onlyPublic;
        GM_setValue(MV_ONLY_PUBLIC_KEY, mvState.onlyPublic);
        syncDrawerControlStates();
        renderMvDrawerList();
    });

    const mvAutoReplaceBtn = document.createElement('button');
    mvAutoReplaceBtn.id = 'fpv-mv-auto-replace';
    mvAutoReplaceBtn.className = 'fpv-mv-pill-toggle';
    mvAutoReplaceBtn.type = 'button';
    mvAutoReplaceBtn.textContent = t('drawer.autoReplace');
    mvAutoReplaceBtn.title = t('drawer.autoReplaceTitle');
    mvAutoReplaceBtn.addEventListener('click', () => {
        mvState.autoReplace = !mvState.autoReplace;
        GM_setValue(MV_AUTO_REPLACE_KEY, mvState.autoReplace);
        syncDrawerControlStates();
        if (!mvState.autoReplace) {
            for (const tile of mvState.tiles) {
                abortTileAutoReplace(tile);
                tile.arNoCandidate = false;
            }
        }
        for (const tile of mvState.tiles) refreshTileStatusDisplay(tile);
        showToast(mvState.autoReplace
            ? t('toast.arEnabled', { off: arOfflineSec, priv: arPrivateSec })
            : t('toast.arDisabled'));
    });
    mvToggleRow.append(mvOnlyPublicBtn, mvAutoReplaceBtn);

    function syncDrawerControlStates() {
        mvOnlyPublicBtn.textContent = t('drawer.onlyPublic');
        mvOnlyPublicBtn.title = t('drawer.onlyPublicTitle');
        mvOnlyPublicBtn.toggleAttribute('data-on', mvState.onlyPublic);
        mvAutoReplaceBtn.textContent = t('drawer.autoReplace');
        mvAutoReplaceBtn.toggleAttribute('data-on', mvState.autoReplace);
        const exclCount = mvState.autoReplaceExcluded.size;
        mvAutoReplaceBtn.title = exclCount > 0
            ? t('drawer.autoReplaceTitleExcluded', { count: exclCount, off: arOfflineSec, priv: arPrivateSec })
            : t('drawer.autoReplaceTitle', { off: arOfflineSec, priv: arPrivateSec });
    }
    syncDrawerControlStates();

    mvDrawerTop.append(mvDrawerTitleRow, mvAddForm, mvFilterRow, mvToggleRow);
    const mvDrawerList = document.createElement('div');
    mvDrawerList.className = 'fpv-mv-drawer-list';
    mvDrawer.append(mvDrawerTop, mvDrawerList);
    mvRoot.append(mvStage, mvDrawer);

    // Drag & Drop: internal tile drag swaps positions without pausing <video>;
    // drawer item drag replaces any target tile (even at 10/10) or adds on stage;
    // external Chaturbate link drop adds or replaces a tile.
    const DND_NONCE = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    const inFlightAutoReplaceCandidates = new Set();
    let draggedTileSlug = null;
    let draggedDrawerRoom = null;

    function abortTileAutoReplace(tile) {
        if (!tile) return;
        if (tile.autoReplaceController) {
            tile.autoReplaceController.abort();
            tile.autoReplaceController = null;
        }
        tile.autoReplacing = false;
    }

    function swapMultiViewTiles(slugA, slugB) {
        if (!slugA || !slugB || slugA === slugB) return;
        const idxA = mvState.tiles.findIndex((t) => t.slug === slugA);
        const idxB = mvState.tiles.findIndex((t) => t.slug === slugB);
        if (idxA === -1 || idxB === -1) return;
        const tmp = mvState.tiles[idxA];
        mvState.tiles[idxA] = mvState.tiles[idxB];
        mvState.tiles[idxB] = tmp;
        if (mvState.layout === 'focus') {
            if (mvState.focusedSlug === slugA) mvState.focusedSlug = slugB;
            else if (mvState.focusedSlug === slugB) mvState.focusedSlug = slugA;
        }
        syncMultiViewStage();
    }

    function extractDroppedRoom(dataTransfer) {
        if (!dataTransfer) return null;
        const candidates = [
            dataTransfer.getData('text/uri-list'),
            dataTransfer.getData('text/plain'),
        ];
        for (const raw of candidates) {
            if (!raw) continue;
            for (const line of raw.split(/\r?\n/)) {
                if (!line || line.startsWith('#')) continue;
                const parsed = parseRoomInput(line);
                if (parsed) return parsed;
            }
        }
        return null;
    }

    let lastDragOverTileEl = undefined;

    function clearTileDropHighlights() {
        lastDragOverTileEl = undefined;
        for (const t of mvState.tiles) t.el.removeAttribute('data-drop');
    }

    mvRoot.addEventListener('dragover', (event) => {
        if (!mvState.open) return;
        event.preventDefault();
        const overTile = event.target.closest('.fpv-mv-tile');
        let highlightTile = null;
        if (draggedTileSlug) {
            event.dataTransfer.dropEffect = overTile ? 'move' : 'none';
            highlightTile = overTile && overTile.dataset.room !== draggedTileSlug ? overTile : null;
        } else if (draggedDrawerRoom) {
            const overStage = Boolean(event.target.closest('#fpv-mv-stage'));
            if (overTile) {
                const same = overTile.dataset.room === draggedDrawerRoom.slug;
                event.dataTransfer.dropEffect = same ? 'none' : 'move';
                highlightTile = same ? null : overTile;
            } else {
                event.dataTransfer.dropEffect = overStage ? 'copy' : 'none';
            }
        } else {
            event.dataTransfer.dropEffect = 'copy';
            highlightTile = overTile;
        }
        if (highlightTile !== lastDragOverTileEl) {
            lastDragOverTileEl = highlightTile;
            for (const t of mvState.tiles) {
                setAttr(t.el, 'data-drop', t.el === highlightTile);
            }
        }
    });
    mvRoot.addEventListener('dragleave', (event) => {
        if (!mvRoot.contains(event.relatedTarget)) {
            clearTileDropHighlights();
        }
    });
    mvRoot.addEventListener('drop', (event) => {
        if (!mvState.open) return;
        event.preventDefault();
        const overTileEl = event.target.closest('.fpv-mv-tile');
        const overStage = Boolean(event.target.closest('#fpv-mv-stage'));
        lastDragOverTileEl = undefined;
        for (const t of mvState.tiles) {
            t.el.removeAttribute('data-drop');
            t.el.removeAttribute('data-dragging');
        }
        if (draggedDrawerRoom?.row) draggedDrawerRoom.row.removeAttribute('data-dragging');
        const internalSlug = draggedTileSlug || '';
        draggedTileSlug = null;
        if (internalSlug && isValidRoomSlug(internalSlug)) {
            const targetSlug = overTileEl?.dataset.room;
            if (targetSlug && targetSlug !== internalSlug) {
                swapMultiViewTiles(internalSlug, targetSlug);
            }
            return;
        }
        let drawerDrop = draggedDrawerRoom;
        draggedDrawerRoom = null;
        if (!drawerDrop) {
            const rawDrawer = event.dataTransfer?.getData('application/x-fpv-mv-drawer');
            if (rawDrawer) {
                try {
                    const obj = JSON.parse(rawDrawer);
                    if (obj && obj.nonce === DND_NONCE) {
                        const validated = parseRoomInput(obj.slug);
                        if (validated) {
                            const safeLabel = isValidRoomSlug(obj.label) ? String(obj.label).trim() : validated.label;
                            drawerDrop = { slug: validated.slug, label: safeLabel };
                        }
                    }
                } catch {}
                if (!drawerDrop) return;
            }
        }
        if (drawerDrop && isValidRoomSlug(drawerDrop.slug)) {
            if (overTileEl) {
                const targetSlug = overTileEl.dataset.room;
                if (!targetSlug || targetSlug === drawerDrop.slug) return;
                if (mvState.tiles.some((t) => t.slug === drawerDrop.slug)) {
                    swapMultiViewTiles(drawerDrop.slug, targetSlug);
                } else {
                    const oldTile = mvState.tiles.find((t) => t.slug === targetSlug);
                    const oldLabel = oldTile?.label || targetSlug;
                    if (replaceMultiViewTile(targetSlug, drawerDrop.slug, drawerDrop.label)) {
                        showToast(t('toast.replaced', { old: oldLabel, next: drawerDrop.label }));
                    }
                }
                return;
            }
            if (overStage) {
                addMultiViewTile(drawerDrop.slug, drawerDrop.label);
            }
            return;
        }
        const parsed = extractDroppedRoom(event.dataTransfer);
        if (!parsed) {
            showToast(t('toast.invalidDrop'));
            return;
        }
        if (overTileEl && !mvState.tiles.some((t) => t.slug === parsed.slug)) {
            const idx = mvState.tiles.findIndex((t) => t.el === overTileEl);
            if (idx !== -1 && mvState.tiles.length >= MAX_MV_TILES) {
                replaceMultiViewTile(mvState.tiles[idx].slug, parsed.slug, parsed.label);
                return;
            }
        }
        addMultiViewTile(parsed.slug, parsed.label);
    });

    function refreshTileStatusDisplay(tile, now = performance.now()) {
        if (tile.state === 'live') {
            tile.statusEl.hidden = true;
            return;
        }
        tile.statusEl.hidden = false;
        tile.statusEl.textContent = '';
        const mainLine = document.createElement('div');
        mainLine.textContent = tile.baseStatusMessage || '';
        tile.statusEl.append(mainLine);
        if (mvState.autoReplace && tile.unavailableSince !== null) {
            const subLine = document.createElement('div');
            subLine.className = 'fpv-mv-status-sub';
            if (tile.pinned) {
                subLine.textContent = t('tile.arPinned');
            } else {
                const limitMs = tile.unavailableReason === 'offline'
                    ? getAutoReplaceOfflineMs()
                    : getAutoReplacePrivateMs();
                const remSec = Math.max(0, Math.ceil((limitMs - (now - tile.unavailableSince)) / 1000));
                subLine.textContent = tile.autoReplacing
                    ? t('tile.arSearching')
                    : (tile.arNoCandidate
                        ? t('tile.arNoCandidate', { sec: remSec })
                        : t('tile.arCountdown', { sec: remSec }));
            }
            tile.statusEl.append(subLine);
        }
    }

    function setTileStatus(tile, state, message = '') {
        tile.state = state;
        tile.baseStatusMessage = message;
        if (state === 'live' || state === 'connecting') {
            abortTileAutoReplace(tile);
            tile.unavailableSince = null;
            tile.unavailableReason = null;
            tile.arNoCandidate = false;
            if (state === 'live') {
                tile.reconnectAttempts = 0;
                tile.reconnectAfter = 0;
                tile.mediaRecoveryAttempts = 0;
            }
        } else if (state === 'private' || state === 'offline' || state === 'locked') {
            if (tile.unavailableReason !== state) {
                tile.unavailableSince = performance.now();
                tile.unavailableReason = state;
                tile.arNoCandidate = false;
            }
        }
        if (state !== 'connecting' && state !== 'live') tile.streamPrepared = false;
        refreshTileStatusDisplay(tile);
        updateTitle();
    }

    function syncVideoAspectRatio(video) {
        if (!video) return;
        if (video.videoWidth > 0 && video.videoHeight > 0) {
            const ar = String(video.videoWidth / video.videoHeight);
            if (video.style.getPropertyValue('--fpv-ar') !== ar) {
                video.style.setProperty('--fpv-ar', ar);
            }
            if (!video.hasAttribute('data-fpv-ar')) video.setAttribute('data-fpv-ar', '');
        } else {
            video.style.removeProperty('--fpv-ar');
            video.removeAttribute('data-fpv-ar');
        }
    }

    function getMvHlsBufferLimits(tileCount = mvState.tiles.length) {
        const manyTiles = tileCount >= 5;
        return {
            maxBufferLength: manyTiles ? 6 : 10,
            maxMaxBufferLength: manyTiles ? 12 : 20,
            maxBufferSize: manyTiles ? 15 * 1000 * 1000 : 30 * 1000 * 1000,
        };
    }

    const LEVEL_CAP_RESIZE_DELAY_MS = 250;
    let levelCapRaf = 0;
    let levelCapResizeTimer = 0;

    // Lowest level that covers the shown picture. A portrait stream in a wide tile is only as tall
    // as the tile, so it needs less than the longer side of the tile; cover or zoom scale it up.
    function computeTileMaxLevel(levels, mediaW, mediaH, { cover = false, rotated = false, zoom = 1 } = {}) {
        if (!Array.isArray(levels) || !levels.length) return -1;
        let maxLevel = levels.length - 1;
        const maxDim = Math.max(mediaW, mediaH);
        const [boxW, boxH] = rotated ? [mediaH, mediaW] : [mediaW, mediaH];
        for (let i = 0; i < levels.length; i += 1) {
            const l = levels[i];
            const next = levels[i + 1];
            let needed = maxDim * zoom;
            if (l.width > 0 && l.height > 0) {
                const shownW = cover
                    ? Math.max(boxW, boxH * l.width / l.height)
                    : Math.min(boxW, boxH * l.width / l.height);
                needed = Math.max(shownW, shownW * l.height / l.width) * zoom;
            }
            if (Math.max(l.width, l.height) >= needed
                && (!next || l.width !== next.width || l.height !== next.height)) {
                maxLevel = i;
                break;
            }
        }
        return maxLevel;
    }

    function updateTileLevelCap(tile, dpr = Math.max(1, window.devicePixelRatio || 1)) {
        const hls = tile?.hls;
        if (!hls || !Array.isArray(hls.levels) || !hls.levels.length || tile.soloSuspended) return;
        const w = tile.el.clientWidth * dpr;
        const h = tile.el.clientHeight * dpr;
        if (w <= 0 || h <= 0) return;
        const { fit, rot, z } = getRoomFilter(tile.slug);
        const nextCap = computeTileMaxLevel(hls.levels, w, h, {
            cover: fit === 'cover',
            rotated: rot === 90 || rot === 270,
            zoom: z / 100,
        });
        const prevCap = hls.autoLevelCapping;
        if (nextCap !== prevCap) {
            hls.autoLevelCapping = nextCap;
            if (hls.autoLevelEnabled && prevCap >= 0 && nextCap > prevCap) {
                try { hls.streamController?.nextLevelSwitch?.(); } catch {}
            }
        }
    }

    function scheduleMultiViewLevelCaps() {
        if (levelCapResizeTimer) {
            clearTimeout(levelCapResizeTimer);
            levelCapResizeTimer = 0;
        }
        if (!mvState.open || levelCapRaf) return;
        levelCapRaf = requestAnimationFrame(() => {
            levelCapRaf = 0;
            if (!mvState.open) return;
            const dpr = Math.max(1, window.devicePixelRatio || 1);
            for (const tile of mvState.tiles) {
                updateTileLevelCap(tile, dpr);
            }
        });
    }

    function scheduleMultiViewLevelCapsDebounced() {
        if (!mvState.open) return;
        clearTimeout(levelCapResizeTimer);
        levelCapResizeTimer = setTimeout(() => {
            levelCapResizeTimer = 0;
            scheduleMultiViewLevelCaps();
        }, LEVEL_CAP_RESIZE_DELAY_MS);
    }

    function syncMultiViewHlsBufferCaps() {
        const limits = getMvHlsBufferLimits(mvState.tiles.length);
        for (const tile of mvState.tiles) {
            const cfg = tile.hls?.config;
            if (!cfg) continue;
            cfg.maxBufferLength = limits.maxBufferLength;
            cfg.maxMaxBufferLength = limits.maxMaxBufferLength;
            cfg.maxBufferSize = limits.maxBufferSize;
        }
    }

    function shouldSuspendTileInSolo(tile) {
        return Boolean(
            mvState.open
            && mvState.layout === 'solo'
            && mvState.tiles.length >= 2
            && tile.slug !== mvState.focusedSlug
            && tile.slug !== mvState.audioSlug
        );
    }

    // Tiles pause in Solo, and browsers pause muted videos in hidden tabs. hls.js does not catch up
    // by itself, so skip what was missed instead of staying behind.
    function skipTileToLive(tile) {
        const syncPos = tile.hls?.liveSyncPosition;
        if (Number.isFinite(syncPos) && syncPos > 0 && Math.abs(tile.video.currentTime - syncPos) > MV_MAX_LIVE_LAG_SEC) {
            try { tile.video.currentTime = syncPos; } catch {}
        }
    }

    // The live position is only reliable after the next playlist refresh.
    function skipTileToLiveOnUpdate(tile) {
        const hls = tile.hls;
        hls?.once(Hls.Events.LEVEL_UPDATED, () => {
            if (tile.hls === hls && !tile.soloSuspended) skipTileToLive(tile);
        });
    }

    function syncSoloTileStreamState(tile) {
        if (!tile) return;
        if (shouldSuspendTileInSolo(tile)) {
            if (!tile.soloSuspended && (tile.state === 'live' || tile.streamPrepared)) {
                tile.soloSuspended = true;
                tile.soloSuspendedAt = performance.now();
                clearTimeout(tile.soloResumeVerifyTimer);
                tile.soloResumeVerifyTimer = null;
                try { tile.hls?.stopLoad(); } catch {}
                try { if (!tile.video.paused) tile.video.pause(); } catch {}
            }
            return;
        }
        if (!tile.soloSuspended) return;
        const suspendedMs = performance.now() - (tile.soloSuspendedAt || 0);
        const prevTime = tile.lastTime;
        tile.soloSuspended = false;
        tile.soloSuspendedAt = 0;
        clearTimeout(tile.soloResumeVerifyTimer);
        tile.soloResumeVerifyTimer = null;
        tile.lastProgress = performance.now();
        if (tile.hls) {
            const hlsRef = tile.hls;
            try {
                scheduleMultiViewLevelCaps();
                skipTileToLiveOnUpdate(tile);
                hlsRef.config.autoStartLoad = true;
                hlsRef.startLoad(-1, true);
            } catch {}
        }
        if ((tile.state === 'live' || tile.streamPrepared) && tile.video.paused) {
            tile.video.play().catch(() => {});
        }
        if (suspendedMs > 15000) {
            tile.soloResumeVerifyTimer = setTimeout(() => {
                tile.soloResumeVerifyTimer = null;
                if (!mvState.open || tile.soloSuspended || !mvState.tiles.includes(tile)) return;
                if ((tile.state === 'live' || tile.streamPrepared) && tile.lastTime === prevTime) {
                    checkTileRemoteStatus(tile);
                }
            }, 2500);
        }
    }

    function syncSoloBackgroundStreams() {
        for (const tile of mvState.tiles) {
            syncSoloTileStreamState(tile);
        }
    }

    function destroyTileStream(tile) {
        tile.streamPrepared = false;
        tile.soloSuspended = false;
        tile.soloSuspendedAt = 0;
        clearTimeout(tile.soloResumeVerifyTimer);
        tile.soloResumeVerifyTimer = null;
        tile.controller?.abort();
        tile.controller = null;
        tile.hls?.destroy();
        tile.hls = null;
        pendingAudioVideos.delete(tile.video);
        tile.video.pause();
        tile.video.removeAttribute('src');
        tile.video.load();
        syncVideoAspectRatio(tile.video);
    }

    // True while a broken stream waits for its next attempt, not for rooms that are away or private.
    function isWaitingForReconnect(tile) {
        return tile.state === 'retry' && tile.reconnectAttempts > 0;
    }

    function applyNonPublicTileStatus(tile, data) {
        tile.reconnectAttempts = 0;
        tile.reconnectAfter = 0;
        const status = String(data?.room_status || '').toLowerCase();
        if (status === 'private') {
            setTileStatus(tile, 'private', t('tile.private', { label: tile.label }));
        } else if (status === 'hidden') {
            setTileStatus(tile, 'private', t('tile.hidden', { label: tile.label }));
        } else if (status === 'group') {
            setTileStatus(tile, 'private', t('tile.group', { label: tile.label }));
        } else if (status === 'offline') {
            setTileStatus(tile, 'offline', t('tile.offline', { label: tile.label }));
        } else if (status === 'password protected' || status === 'password') {
            setTileStatus(tile, 'locked', t('tile.password', { label: tile.label }));
        } else if (status === 'away') {
            setTileStatus(tile, 'retry', t('tile.away', { label: tile.label }));
        } else {
            setTileStatus(tile, 'retry', t('tile.waiting', { label: tile.label, status: status || t('tile.noSource') }));
        }
    }

    function scheduleTileBackoffRetry(tile, message = null) {
        tile.reconnectAttempts = (tile.reconnectAttempts || 0) + 1;
        const delay = MV_RECONNECT_BACKOFF_MS[Math.min(tile.reconnectAttempts - 1, MV_RECONNECT_BACKOFF_MS.length - 1)];
        tile.reconnectAfter = performance.now() + delay;
        destroyTileStream(tile);
        setTileStatus(tile, 'retry', message || t('tile.retrying', { label: tile.label }));
    }

    // The status request itself failed (offline, rate limit). Skip the short delays so that many
    // tiles do not make it worse.
    function scheduleTileStatusRetry(tile) {
        tile.reconnectAttempts = Math.max(tile.reconnectAttempts || 0, 2);
        scheduleTileBackoffRetry(tile);
    }

    async function connectTileStream(tile, { resetBackoff = false } = {}) {
        abortTileAutoReplace(tile);
        destroyTileStream(tile);
        if (resetBackoff) {
            tile.reconnectAttempts = 0;
            tile.reconnectAfter = 0;
        }
        tile.mediaRecoveryAttempts = 0;
        const controller = new AbortController();
        tile.controller = controller;
        const { signal } = controller;
        const now = performance.now();
        tile.connectStartedAt = now;
        tile.lastPollAt = now;
        setTileStatus(tile, 'connecting', t('tile.connecting', { label: tile.label }));

        try {
            const data = await fetchRoomStreamInfo(tile.slug, signal);
            if (signal.aborted || !mvState.open || !mvState.tiles.includes(tile)) return;
            if (!isStreamableRoomInfo(data)) {
                applyNonPublicTileStatus(tile, data);
                return;
            }

            applyVideoFilter(tile.video, tile.slug);
            tile.video.muted = mvState.audioSlug !== tile.slug;
            applyAudioFilter(tile.video, tile.slug);

            if (typeof Hls !== 'undefined' && Hls.isSupported()) {
                const limits = getMvHlsBufferLimits(mvState.tiles.length);
                const hls = new Hls({
                    startLevel: -1,
                    capLevelToPlayerSize: false,
                    lowLatencyMode: false,
                    maxBufferLength: limits.maxBufferLength,
                    maxMaxBufferLength: limits.maxMaxBufferLength,
                    maxBufferSize: limits.maxBufferSize,
                    backBufferLength: 0,
                    enableDateRangeMetadataCues: false,
                    enableEmsgMetadataCues: false,
                    enableID3MetadataCues: false,
                    subtitleStreamController: undefined,
                    subtitleTrackController: undefined,
                    timelineController: undefined,
                    emeController: undefined,
                    cmcdController: undefined,
                    contentSteeringController: undefined,
                    interstitialsController: undefined,
                });
                tile.hls = hls;
                hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    if (signal.aborted || tile.hls !== hls) return;
                    tile.streamPrepared = true;
                    updateTileLevelCap(tile);
                    syncSoloTileStreamState(tile);
                    // hls.js starts loading right after this event, which would undo stopLoad().
                    hls.config.autoStartLoad = !tile.soloSuspended;
                    updateTitle();
                });
                hls.on(Hls.Events.LEVELS_UPDATED, () => {
                    if (signal.aborted || tile.hls !== hls) return;
                    updateTileLevelCap(tile);
                });
                hls.on(Hls.Events.ERROR, (_, err) => {
                    if (!err.fatal || signal.aborted || tile.hls !== hls) return;
                    if (err.type === Hls.ErrorTypes.MEDIA_ERROR && tile.mediaRecoveryAttempts < MV_MAX_MEDIA_RECOVERIES) {
                        tile.mediaRecoveryAttempts += 1;
                        hls.recoverMediaError();
                        // Attaching the video again leaves it paused.
                        if (!tile.soloSuspended) tile.video.play().catch(() => {});
                        return;
                    }
                    scheduleTileBackoffRetry(tile);
                    checkTileRemoteStatus(tile);
                });
                hls.attachMedia(tile.video);
                hls.loadSource(data.url);
            } else if (tile.video.canPlayType('application/vnd.apple.mpegurl')) {
                tile.video.src = data.url;
                tile.streamPrepared = true;
                updateTitle();
            } else {
                setTileStatus(tile, 'error', t('tile.noHls'));
                return;
            }

            if (!shouldSuspendTileInSolo(tile) && !tile.soloSuspended) {
                await tile.video.play().catch(() => {
                    // Autoplay policy fallback if browser blocks unmuted start
                    if (!tile.video.muted) {
                        tile.video.muted = true;
                        if (mvState.audioSlug === tile.slug) mvState.audioSlug = null;
                        syncMultiViewTilesUi();
                        return tile.video.play().catch(() => {});
                    }
                });
            }
        } catch {
            if (!signal.aborted && mvState.open && mvState.tiles.includes(tile)) {
                scheduleTileStatusRetry(tile);
            }
        }
    }

    async function checkTileRemoteStatus(tile) {
        if (!mvState.open || !mvState.tiles.includes(tile) || tile.statusPollInFlight) return;
        tile.statusPollInFlight = true;
        tile.lastPollAt = performance.now();
        try {
            const data = await fetchRoomStreamInfo(tile.slug);
            if (!mvState.open || !mvState.tiles.includes(tile)) return;
            if (isStreamableRoomInfo(data)) {
                if (performance.now() < (tile.reconnectAfter || 0)) {
                    if (tile.state === 'connecting' || tile.state === 'live') {
                        destroyTileStream(tile);
                        setTileStatus(tile, 'retry', t('tile.retrying', { label: tile.label }));
                    }
                    return;
                }
                connectTileStream(tile);
            } else {
                destroyTileStream(tile);
                applyNonPublicTileStatus(tile, data);
            }
        } catch {
            if (mvState.open && mvState.tiles.includes(tile)
                && (tile.state === 'connecting' || isWaitingForReconnect(tile))) {
                scheduleTileStatusRetry(tile);
            }
        } finally {
            tile.statusPollInFlight = false;
        }
    }

    async function verifyBackgroundTileStatus(tile) {
        if (!mvState.open || !mvState.tiles.includes(tile) || tile.statusPollInFlight) return;
        tile.statusPollInFlight = true;
        tile.lastPollAt = performance.now();
        try {
            const data = await fetchRoomStreamInfo(tile.slug);
            if (!mvState.open || !mvState.tiles.includes(tile)) return;
            if (!isStreamableRoomInfo(data)) {
                destroyTileStream(tile);
                applyNonPublicTileStatus(tile, data);
            }
        } catch {} finally {
            tile.statusPollInFlight = false;
        }
    }

    function setMultiViewAudio(slug, toggleIfSame = false) {
        const prevAudioSlug = mvState.audioSlug;
        if (toggleIfSame && mvState.audioSlug === slug) {
            mvState.audioSlug = null;
        } else {
            mvState.audioSlug = slug;
        }
        syncSoloBackgroundStreams();
        for (const tile of mvState.tiles) {
            const unmuted = tile.slug === mvState.audioSlug;
            const changed = tile.video.muted !== !unmuted || tile.slug === prevAudioSlug || unmuted;
            if (!changed) continue;
            if (tile.video.muted !== !unmuted) tile.video.muted = !unmuted;
            applyAudioFilter(tile.video, tile.slug, { fromUserGesture: unmuted });
            if (unmuted) {
                if (tile.video.paused && tile.state === 'live') {
                    tile.video.play().catch(() => {});
                }
            }
        }
        syncMultiViewTilesUi();
        syncSharedAudioContextIdle();
    }

    function clearSoloUiIdle() {
        if (soloIdleTimer !== null) {
            clearTimeout(soloIdleTimer);
            soloIdleTimer = null;
        }
        if (soloIdleActive) {
            soloIdleActive = false;
            mvRoot.removeAttribute('data-solo-idle');
            hud.removeAttribute('data-solo-idle');
        }
    }

    function onSoloMouseMove() {
        bumpSoloUiActivity(true);
    }

    function syncSoloMouseListener() {
        const want = Boolean(mvState.open && mvState.layout === 'solo' && mvState.tiles.length >= 2);
        if (want === soloMouseListenerAttached) return;
        soloMouseListenerAttached = want;
        if (want) {
            mvRoot.addEventListener('mousemove', onSoloMouseMove, { passive: true });
        } else {
            mvRoot.removeEventListener('mousemove', onSoloMouseMove);
        }
    }

    function bumpSoloUiActivity(fromMouseMove = false) {
        if (!mvState.open || mvState.layout !== 'solo') {
            clearSoloUiIdle();
            return;
        }
        const now = performance.now();
        if (fromMouseMove && !soloIdleActive && soloIdleTimer !== null && now - lastSoloMouseBumpAt < 250) {
            return;
        }
        lastSoloMouseBumpAt = now;
        if (soloIdleTimer !== null) {
            clearTimeout(soloIdleTimer);
            soloIdleTimer = null;
        }
        const wasIdle = soloIdleActive;
        if (soloIdleActive) {
            soloIdleActive = false;
            mvRoot.removeAttribute('data-solo-idle');
            hud.removeAttribute('data-solo-idle');
        }
        if (wasIdle || !fromMouseMove) {
            const soloTile = mvState.tiles.find((t) => t.slug === mvState.focusedSlug);
            if (soloTile) {
                updateTileSubjectUi(soloTile);
                refreshRoomSubject(soloTile.slug);
            }
        }
        soloIdleTimer = setTimeout(() => {
            soloIdleTimer = null;
            if (!mvState.open || mvState.layout !== 'solo') return;
            if (!filterPanel.hidden || mvState.drawerOpen) return;
            soloIdleActive = true;
            mvRoot.setAttribute('data-solo-idle', '');
            hud.setAttribute('data-solo-idle', '');
        }, 2200);
    }

    function wakeVisibleTiles() {
        syncSoloBackgroundStreams();
        const now = performance.now();
        for (const tile of mvState.tiles) {
            if (tile.soloSuspended || (mvState.layout === 'solo' && tile.slug !== mvState.focusedSlug)) continue;
            tile.lastProgress = now;
            if ((tile.state === 'live' || tile.streamPrepared) && tile.video.paused) {
                tile.video.play().catch(() => {});
            }
        }
    }

    function enterMultiViewSolo(slug) {
        if (mvState.tiles.length < 2) return;
        const target = mvState.tiles.find((t) => t.slug === slug) || mvState.tiles[0];
        if (!target) return;
        if (mvState.layout !== 'solo') {
            mvState.drawerBeforeSolo = mvState.drawerOpen;
            if (mvState.drawerOpen) {
                mvState.drawerOpen = false;
                statusProbeController?.abort();
            }
        }
        mvState.layout = 'solo';
        mvState.focusedSlug = target.slug;
        mvState.activeSlug = target.slug;
        wakeVisibleTiles();
        syncMultiViewStage();
        syncFilterUi();
        bumpSoloUiActivity();
    }

    function exitMultiViewSolo(targetLayout = 'grid') {
        if (mvState.layout !== 'solo') return;
        mvState.layout = targetLayout === 'focus' && mvState.tiles.length >= 2 ? 'focus' : 'grid';
        const restoreDrawer = mvState.drawerBeforeSolo;
        mvState.drawerBeforeSolo = null;
        if (restoreDrawer === true && !mvState.drawerOpen) {
            mvState.drawerOpen = true;
            refreshMvSources();
        }
        clearSoloUiIdle();
        wakeVisibleTiles();
        syncMultiViewStage();
        syncFilterUi();
    }

    function toggleTileSolo(slug) {
        if (mvState.tiles.length < 2) return;
        if (mvState.layout === 'solo' && mvState.focusedSlug === slug) {
            exitMultiViewSolo('grid');
        } else {
            enterMultiViewSolo(slug);
        }
    }

    function stepMultiViewSolo(delta) {
        if (!mvState.open || mvState.layout !== 'solo' || mvState.tiles.length < 2) return;
        const idx = mvState.tiles.findIndex((t) => t.slug === mvState.focusedSlug);
        const nextIdx = (idx === -1 ? 0 : (idx + delta + mvState.tiles.length) % mvState.tiles.length);
        const nextTile = mvState.tiles[nextIdx];
        if (!nextTile) return;
        mvState.focusedSlug = nextTile.slug;
        mvState.activeSlug = nextTile.slug;
        wakeVisibleTiles();
        syncMultiViewStage();
        syncFilterUi();
        bumpSoloUiActivity();
    }

    function toggleTileFocus(slug) {
        if (mvState.tiles.length < 2) return;
        mvState.activeSlug = slug;
        if (mvState.layout === 'solo') {
            mvState.focusedSlug = slug;
            exitMultiViewSolo('focus');
            return;
        }
        if (mvState.layout === 'grid') {
            mvState.layout = 'focus';
            mvState.focusedSlug = slug;
        } else if (mvState.focusedSlug !== slug) {
            mvState.focusedSlug = slug;
        } else {
            mvState.layout = 'grid';
        }
        syncMultiViewStage();
        syncFilterUi();
    }

    function flashTileVolume(tile, volPct = null) {
        const shownVol = typeof volPct === 'number' && Number.isFinite(volPct)
            ? volPct
            : getRoomFilter(tile.slug).vol;
        tile.volPill.textContent = `${Math.round(shownVol)}%`;
        tile.volPill.hidden = false;
        clearTimeout(tile.volTimer);
        tile.volTimer = setTimeout(() => {
            tile.volPill.hidden = true;
        }, 1200);
    }

    function buildTileElement(slug, label) {
        const el = document.createElement('div');
        el.className = 'fpv-mv-tile';
        el.dataset.room = slug;

        const video = document.createElement('video');
        video.className = 'fpv-mv-video';
        video.playsInline = true;
        video.muted = true;

        const statusEl = document.createElement('div');
        statusEl.className = 'fpv-mv-status';

        const bar = document.createElement('div');
        bar.className = 'fpv-mv-bar';

        const titleWrap = document.createElement('div');
        titleWrap.className = 'fpv-mv-title-wrap';
        titleWrap.draggable = true;
        const gripEl = document.createElement('span');
        gripEl.className = 'fpv-mv-grip';
        gripEl.textContent = '⋮⋮';
        gripEl.title = t('tile.gripTitle');
        const soloNav = document.createElement('div');
        soloNav.className = 'fpv-mv-solo-nav';
        soloNav.hidden = true;
        const prevBtn = document.createElement('button');
        prevBtn.className = 'fpv-mv-tbtn';
        prevBtn.type = 'button';
        prevBtn.textContent = '‹';
        prevBtn.title = t('tile.prevTitle');
        const soloPosEl = document.createElement('span');
        soloPosEl.className = 'fpv-mv-solo-pos';
        const nextBtn = document.createElement('button');
        nextBtn.className = 'fpv-mv-tbtn';
        nextBtn.type = 'button';
        nextBtn.textContent = '›';
        nextBtn.title = t('tile.nextTitle');
        soloNav.append(prevBtn, soloPosEl, nextBtn);
        const cleanSlug = String(slug || '').trim().toLowerCase();
        const safeLabel = isValidRoomSlug(label) ? String(label).trim() : cleanSlug;
        const linkEl = document.createElement('a');
        linkEl.className = 'fpv-mv-room-link';
        linkEl.href = `/${encodeURIComponent(cleanSlug)}/`;
        linkEl.target = '_blank';
        linkEl.rel = 'noopener';
        linkEl.draggable = false;
        linkEl.textContent = safeLabel;
        linkEl.title = t('tile.openRoomTitle');
        const statsPill = document.createElement('span');
        statsPill.className = 'fpv-mv-stats';
        statsPill.hidden = true;
        const statsLabel = document.createElement('span');
        const statsTip = document.createElement('span');
        statsTip.className = 'fpv-mv-stats-tip';
        statsPill.append(statsLabel, statsTip);
        const subjectPill = document.createElement('div');
        subjectPill.className = 'fpv-mv-subject';
        subjectPill.hidden = true;
        const subjectText = document.createElement('span');
        subjectText.className = 'fpv-mv-subject-text';
        const subjectTip = document.createElement('span');
        subjectTip.className = 'fpv-mv-subject-tip';
        subjectPill.append(subjectText, subjectTip);
        const volPill = document.createElement('span');
        volPill.className = 'fpv-mv-vol-pill';
        volPill.hidden = true;

        const actions = document.createElement('div');
        actions.className = 'fpv-mv-actions';
        actions.draggable = false;
        actions.addEventListener('mousedown', (event) => {
            if (!event.target.closest('input')) event.preventDefault();
        });

        const followBtn = document.createElement('button');
        followBtn.className = 'fpv-mv-tbtn fpv-mv-follow-btn';
        followBtn.type = 'button';
        followBtn.draggable = false;
        followBtn.title = t('tile.followLoadingTitle');
        followBtn.addEventListener('mousedown', (event) => event.preventDefault());
        const followSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        followSvg.setAttribute('viewBox', '0 0 24 24');
        followSvg.setAttribute('aria-hidden', 'true');
        const followPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        followPath.setAttribute('d', 'M12 20.4l-1.35-1.23C5.6 14.6 2.5 11.78 2.5 8.35 2.5 5.56 4.7 3.5 7.45 3.5c1.62 0 3.18.76 4.2 1.96l.35.42.35-.42C13.37 4.26 14.93 3.5 16.55 3.5 19.3 3.5 21.5 5.56 21.5 8.35c0 3.43-3.1 6.25-8.15 10.82L12 20.4z');
        followSvg.append(followPath);
        followBtn.append(followSvg);

        const identityEl = document.createElement('div');
        identityEl.className = 'fpv-mv-identity';
        identityEl.append(gripEl, linkEl, followBtn);
        titleWrap.append(soloNav, identityEl, volPill);

        const muteBtn = document.createElement('button');
        muteBtn.className = 'fpv-mv-tbtn';
        muteBtn.type = 'button';
        muteBtn.title = t('tile.muteTitle');

        const volSlider = document.createElement('input');
        volSlider.className = 'fpv-mv-vol-slider';
        volSlider.type = 'range';
        volSlider.min = '0';
        volSlider.max = '200';
        volSlider.step = '5';
        volSlider.draggable = false;
        const initTileVol = getRoomFilter(cleanSlug).vol;
        volSlider.value = String(initTileVol);
        volSlider.title = t('tile.volumeTitle', { vol: initTileVol });

        const pinBtn = document.createElement('button');
        pinBtn.className = 'fpv-mv-tbtn';
        pinBtn.type = 'button';
        pinBtn.textContent = '📌';
        pinBtn.title = t('tile.pinTitle');

        const focusBtn = document.createElement('button');
        focusBtn.className = 'fpv-mv-tbtn';
        focusBtn.type = 'button';
        focusBtn.textContent = '⤢';
        focusBtn.title = t('tile.focusTitle');

        const soloBtn = document.createElement('button');
        soloBtn.className = 'fpv-mv-tbtn';
        soloBtn.type = 'button';
        soloBtn.textContent = '⛶';
        soloBtn.title = t('tile.soloEnterTitle');

        const reloadBtn = document.createElement('button');
        reloadBtn.className = 'fpv-mv-tbtn';
        reloadBtn.type = 'button';
        reloadBtn.textContent = '↻';
        reloadBtn.title = t('tile.reloadTitle');

        const closeBtn = document.createElement('button');
        closeBtn.className = 'fpv-mv-tbtn';
        closeBtn.type = 'button';
        closeBtn.textContent = '✕';
        closeBtn.title = t('tile.closeTitle');

        actions.append(muteBtn, volSlider, pinBtn, focusBtn, soloBtn, reloadBtn, closeBtn);
        bar.append(titleWrap, actions);
        el.append(video, statusEl, bar, statsPill, subjectPill);

        const tile = {
            slug: cleanSlug,
            label: safeLabel,
            el,
            bar,
            titleWrap,
            video,
            statusEl,
            gripEl,
            linkEl,
            prevBtn,
            nextBtn,
            soloNav,
            soloPosEl,
            followBtn,
            muteBtn,
            volSlider,
            pinBtn,
            focusBtn,
            soloBtn,
            reloadBtn,
            closeBtn,
            statsPill,
            statsLabel,
            statsTip,
            subjectPill,
            subjectText,
            subjectTip,
            volPill,
            volTimer: null,
            hls: null,
            controller: null,
            autoReplaceController: null,
            pinned: false,
            state: 'connecting',
            baseStatusMessage: '',
            unavailableSince: null,
            unavailableReason: null,
            autoReplacing: false,
            arNoCandidate: false,
            streamPrepared: false,
            soloSuspended: false,
            soloSuspendedAt: 0,
            soloResumeVerifyTimer: null,
            renderedLocale: '',
            statusPollInFlight: false,
            connectStartedAt: performance.now(),
            reconnectAttempts: 0,
            reconnectAfter: 0,
            mediaRecoveryAttempts: 0,
            lastTime: -1,
            lastProgress: performance.now(),
            lastPollAt: -Infinity,
        };

        video.addEventListener('loadedmetadata', () => {
            syncVideoAspectRatio(video);
            if (!video.paused && video.videoWidth > 0 && tile.state === 'connecting' && !tile.soloSuspended) {
                tile.lastProgress = performance.now();
                setTileStatus(tile, 'live');
            }
        });
        video.addEventListener('resize', () => syncVideoAspectRatio(video));
        video.addEventListener('playing', () => {
            syncVideoAspectRatio(video);
            tile.lastProgress = performance.now();
            setTileStatus(tile, 'live');
            syncSoloTileStreamState(tile);
        });

        prevBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            stepMultiViewSolo(-1);
        });
        nextBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            stepMultiViewSolo(1);
        });
        followBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            toggleFollowMultiViewTile(tile);
        });
        muteBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            mvState.activeSlug = tile.slug;
            const willUnmute = mvState.audioSlug !== tile.slug;
            if (willUnmute && getRoomFilter(tile.slug).vol === 0) {
                setRoomVolume(tile.slug, 50, false);
            }
            setMultiViewAudio(tile.slug, true);
            syncFilterUi();
        });
        volSlider.addEventListener('click', (event) => event.stopPropagation());
        volSlider.addEventListener('dblclick', (event) => {
            event.stopPropagation();
            const v = setRoomVolume(tile.slug, 100, true);
            flashTileVolume(tile, v);
        });
        volSlider.addEventListener('input', () => {
            const v = Number(volSlider.value);
            if (v > 100) ensureAudioContext();
            if (v > 0 && mvState.audioSlug !== tile.slug) {
                mvState.activeSlug = tile.slug;
                setMultiViewAudio(tile.slug, false);
            }
            setRoomVolume(tile.slug, v, false);
            flashTileVolume(tile, v);
        });
        volSlider.addEventListener('change', () => {
            setRoomVolume(tile.slug, Number(volSlider.value), true);
        });
        pinBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            tile.pinned = !tile.pinned;
            if (tile.pinned) {
                abortTileAutoReplace(tile);
                tile.arNoCandidate = false;
            } else if (tile.unavailableSince !== null) {
                tile.unavailableSince = performance.now();
                tile.arNoCandidate = false;
            }
            syncMultiViewTilesUi();
            refreshTileStatusDisplay(tile);
            syncMultiViewUrl();
            showToast(tile.pinned
                ? t('toast.pinned', { label: tile.label })
                : t('toast.unpinned', { label: tile.label }));
        });
        focusBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            toggleTileFocus(tile.slug);
        });
        soloBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            toggleTileSolo(tile.slug);
        });
        reloadBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            connectTileStream(tile, { resetBackoff: true });
        });
        closeBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            removeMultiViewTile(tile.slug);
        });
        linkEl.addEventListener('click', (event) => event.stopPropagation());

        titleWrap.addEventListener('dragstart', (event) => {
            if (mvState.layout === 'solo' || event.target.closest('button')) {
                event.preventDefault();
                return;
            }
            draggedTileSlug = tile.slug;
            event.dataTransfer.effectAllowed = 'move';
            try {
                event.dataTransfer.setData('application/x-fpv-mv-tile', tile.slug);
                event.dataTransfer.setData('text/plain', tile.slug);
            } catch {}
            tile.el.setAttribute('data-dragging', '');
        });
        titleWrap.addEventListener('dragend', () => {
            draggedTileSlug = null;
            clearTileDropHighlights();
            for (const t of mvState.tiles) {
                t.el.removeAttribute('data-dragging');
            }
        });

        subjectPill.addEventListener('mouseenter', () => {
            const fits = subjectText.scrollHeight <= subjectText.clientHeight + 1
                && subjectText.scrollWidth <= subjectText.clientWidth + 1;
            setAttr(subjectPill, 'data-full', fits);
        });
        el.addEventListener('pointerenter', () => {
            hoveredMvTile = tile;
            updateTileStatsUi(tile);
            updateTileSubjectUi(tile);
            refreshRoomSubject(tile.slug);
        });
        el.addEventListener('pointerleave', () => {
            if (hoveredMvTile === tile) hoveredMvTile = null;
        });
        el.addEventListener('click', (event) => {
            if (event.target.closest('.fpv-mv-actions, .fpv-mv-follow-btn, .fpv-mv-room-link, .fpv-mv-solo-nav, .fpv-mv-stats, .fpv-mv-subject')) return;
            mvState.activeSlug = tile.slug;
            syncMultiViewTilesUi();
            syncFilterUi();
        });
        el.addEventListener('dblclick', (event) => {
            if (event.target.closest('.fpv-mv-actions, .fpv-mv-follow-btn, .fpv-mv-room-link, .fpv-mv-solo-nav, .fpv-mv-stats, .fpv-mv-subject')) return;
            if (mvState.layout === 'solo') {
                exitMultiViewSolo('grid');
            } else {
                toggleTileFocus(tile.slug);
            }
        });
        el.addEventListener('wheel', (event) => {
            if (mvState.audioSlug !== tile.slug) return;
            event.preventDefault();
            const delta = event.deltaY < 0 ? 5 : -5;
            const curVol = getRoomFilter(tile.slug).vol;
            const nextVol = Math.min(200, Math.max(0, curVol + delta));
            if (nextVol > 100) ensureAudioContext();
            setRoomVolumeByWheel(tile.slug, nextVol);
            flashTileVolume(tile, nextVol);
        }, { passive: false });

        updateTileSubjectUi(tile);
        return tile;
    }

    syncMultiViewTileAudioUi = (tile) => {
        if (!tile) return;
        const isAudio = tile.slug === mvState.audioSlug;
        setAttr(tile.el, 'data-unmuted', isAudio);
        const tileVol = getRoomFilter(tile.slug).vol;
        const audioOn = isAudio && tileVol > 0;
        setText(tile.muteBtn, audioOn ? '🔊' : '🔇');
        setAttr(tile.muteBtn, 'data-on', audioOn);
        const volStr = String(tileVol);
        if (document.activeElement !== tile.volSlider && tile.volSlider.value !== volStr) {
            tile.volSlider.value = volStr;
        }
        setAttr(tile.volSlider, 'data-boost', tileVol > 100);
        setAttr(tile.volSlider, 'title', t('tile.volumeTitle', { vol: tileVol }));
    };

    function syncMultiViewTilesUi() {
        const count = mvState.tiles.length;
        const isSoloLayout = mvState.layout === 'solo' && count >= 2;
        const locale = activeLocale();
        for (let i = 0; i < count; i += 1) {
            const tile = mvState.tiles[i];
            const localeChanged = tile.renderedLocale !== locale;
            if (localeChanged) {
                tile.renderedLocale = locale;
                setAttr(tile.gripEl, 'title', t('tile.gripTitle'));
                setAttr(tile.linkEl, 'title', t('tile.openRoomTitle'));
                setAttr(tile.prevBtn, 'title', t('tile.prevTitle'));
                setAttr(tile.nextBtn, 'title', t('tile.nextTitle'));
                setAttr(tile.muteBtn, 'title', t('tile.muteTitle'));
                setAttr(tile.focusBtn, 'title', t('tile.focusTitle'));
                setAttr(tile.reloadBtn, 'title', t('tile.reloadTitle'));
                setAttr(tile.closeBtn, 'title', t('tile.closeTitle'));
            }
            const isAudio = tile.slug === mvState.audioSlug;
            const isActive = tile.slug === mvState.activeSlug;
            const isFocused = mvState.layout === 'focus' && tile.slug === mvState.focusedSlug && count >= 2;
            const isSolo = isSoloLayout && tile.slug === mvState.focusedSlug;
            const isCenterRow = mvState.layout === 'grid' && count === 3 && i === 2;
            const isGridNarrow = mvState.layout === 'grid' && count === 10 && i >= 3 && i <= 6;
            const ordStr = String(i);
            if (tile.el.style.order !== ordStr) tile.el.style.order = ordStr;
            const wantDraggable = !isSoloLayout;
            if (tile.titleWrap.draggable !== wantDraggable) tile.titleWrap.draggable = wantDraggable;
            setAttr(tile.el, 'data-active', isActive);
            setAttr(tile.el, 'data-focused', isFocused);
            setAttr(tile.el, 'data-solo', isSolo);
            setAttr(tile.el, 'data-pinned', tile.pinned);
            setAttr(tile.el, 'data-mv-center-row', isCenterRow);
            setAttr(tile.el, 'data-mv-grid-narrow', isGridNarrow);
            const followState = knownFollowStates.get(tile.slug);
            const isFollowing = followState === true;
            const isFollowBusy = followBusySlugs.has(tile.slug);
            setAttr(tile.followBtn, 'data-following', isFollowing);
            setAttr(tile.followBtn, 'data-follow-unknown', followState === undefined);
            setAttr(tile.followBtn, 'data-busy', isFollowBusy);
            setAttr(tile.followBtn, 'aria-pressed', String(isFollowing));
            setAttr(tile.followBtn, 'title', followState === undefined
                ? t('tile.followLoadingTitle')
                : (isFollowing
                    ? t('tile.unfollowTitle', { label: tile.label })
                    : t('tile.followTitle', { label: tile.label })));
            syncMultiViewTileAudioUi(tile);
            setAttr(tile.pinBtn, 'data-pinned', tile.pinned);
            setAttr(tile.pinBtn, 'title', tile.pinned ? t('tile.unpinTitle') : t('tile.pinTitle'));
            setAttr(tile.focusBtn, 'data-on', isFocused);
            if (tile.focusBtn.hidden !== (count < 2)) tile.focusBtn.hidden = count < 2;
            setAttr(tile.soloBtn, 'data-on', isSolo);
            setAttr(tile.soloBtn, 'title', isSolo
                ? t('tile.soloExitTitle')
                : t('tile.soloEnterTitle'));
            if (tile.soloBtn.hidden !== (count < 2)) tile.soloBtn.hidden = count < 2;
            if (tile.soloNav.hidden !== !isSolo) tile.soloNav.hidden = !isSolo;
            if (isSolo) setText(tile.soloPosEl, `${i + 1}/${count}`);
        }
    }

    const FOCUS_TARGET_AR = 16 / 9;
    const FOCUS_STAGE_GAP = 3;
    const FOCUS_MAIN_WEIGHT = 0.08;
    let lastFocusLayoutKey = null;
    let focusLayoutRaf = 0;

    function focusVideoArea(w, h) {
        if (w <= 0 || h <= 0) return 0;
        return (w / h > FOCUS_TARGET_AR)
            ? (h * FOCUS_TARGET_AR) * h
            : w * (w / FOCUS_TARGET_AR);
    }

    function buildFocusBottomFullGrid(r, b, mW, mH, W, H, gap = FOCUS_STAGE_GAP) {
        const bTileW = (W - gap * (b - 1)) / b;
        let snappedMW = mW;
        let matchedK = -1;
        for (let k = 1; k < b; k += 1) {
            const cut = k * bTileW + (k - 1) * gap;
            if (Math.abs(snappedMW - cut) <= 10) {
                snappedMW = cut;
                matchedK = k;
                break;
            }
        }
        const rW = W - gap - snappedMW;
        const bH = H - gap - mH;
        const rH = (mH - gap * (r - 1)) / r;
        if (rW < 40 || bH < 40 || rH < 40) return null;

        let colTracks = [];
        let mainColEnd = 1;
        let rightColStart = 1;
        const botColRanges = [];

        if (matchedK !== -1) {
            colTracks = Array(b).fill(bTileW);
            mainColEnd = matchedK + 1;
            rightColStart = matchedK + 1;
            for (let i = 0; i < b; i += 1) botColRanges.push([i + 1, i + 2]);
        } else {
            let splitJ = -1;
            for (let j = 0; j < b; j += 1) {
                const start = j * (bTileW + gap);
                const end = start + bTileW;
                if (snappedMW > start && snappedMW < end) {
                    splitJ = j;
                    break;
                }
            }
            if (splitJ === -1) return null;
            const start = splitJ * (bTileW + gap);
            const end = start + bTileW;
            const leftSub = snappedMW - start;
            const rightSub = end - (snappedMW + gap);
            if (leftSub < 4 || rightSub < 4) return null;
            let colIdx = 1;
            for (let j = 0; j < b; j += 1) {
                if (j === splitJ) {
                    colTracks.push(leftSub, rightSub);
                    botColRanges.push([colIdx, colIdx + 2]);
                    mainColEnd = colIdx + 1;
                    rightColStart = colIdx + 1;
                    colIdx += 2;
                } else {
                    colTracks.push(bTileW);
                    botColRanges.push([colIdx, colIdx + 1]);
                    colIdx += 1;
                }
            }
        }

        const rowTracks = [...Array(r).fill(rH), bH];
        const placements = [{ col: [1, mainColEnd], row: [1, r + 1] }];
        for (let i = 0; i < r; i += 1) {
            placements.push({ col: [rightColStart, colTracks.length + 1], row: [i + 1, i + 2] });
        }
        for (let i = 0; i < b; i += 1) {
            placements.push({ col: botColRanges[i], row: [r + 1, r + 2] });
        }

        const mainA = focusVideoArea(snappedMW, mH);
        const rA = focusVideoArea(rW, rH);
        const bA = focusVideoArea(bTileW, bH);
        const tot = W * H;
        const vid = (mainA + r * rA + b * bA) / tot * 100;
        const main = mainA / tot * 100;
        const sideRatio = Math.max(rA, bA) / Math.max(1, Math.min(rA, bA));
        if (sideRatio > 1.75) return null;
        return { colTracks, rowTracks, placements, vid, main };
    }

    function computeFocusGridLayout(count, W, H, gap = FOCUS_STAGE_GAP) {
        if (count < 2 || W < 320 || H < 220) return null;
        const nSide = count - 1;
        const tot = W * H;
        const candidates = [];

        // 1. Single right sidebar column (1+1 .. 1+4)
        if (nSide <= 4) {
            const minSideFrac = nSide === 1 ? 0.24 : nSide === 2 ? 0.22 : nSide === 3 ? 0.20 : 0.17;
            const minRW = Math.max(170, W * minSideFrac);
            const maxRW = W * (nSide <= 3 ? 0.28 : 0.30);
            if (W - gap - minRW >= W * 0.50 && minRW <= maxRW) {
                let best = null;
                for (let rw = Math.round(minRW); rw <= Math.round(maxRW); rw += 4) {
                    const mW = W - gap - rw;
                    const rH = (H - gap * (nSide - 1)) / nSide;
                    if (rH < 40) continue;
                    const mainA = focusVideoArea(mW, H);
                    const sideA = focusVideoArea(rw, rH);
                    const vid = (mainA + nSide * sideA) / tot * 100;
                    const main = mainA / tot * 100;
                    const score = vid + main * FOCUS_MAIN_WEIGHT;
                    if (!best || score > best.score) {
                        const placements = [{ col: [1, 2], row: [1, nSide + 1] }];
                        for (let i = 0; i < nSide; i += 1) {
                            placements.push({ col: [2, 3], row: [i + 1, i + 2] });
                        }
                        best = {
                            colTracks: [mW, rw],
                            rowTracks: Array(nSide).fill(rH),
                            placements,
                            score,
                        };
                    }
                }
                if (best) candidates.push(best);
            }
        }

        // 2. Two-column right sidebar (1+5 .. 1+9, activates automatically on wide/ultrawide stages)
        if (nSide >= 5) {
            const sideRows = Math.ceil(nSide / 2);
            const minRW = Math.max(480, W * 0.24);
            const maxRW = W * 0.44;
            if (W - gap - minRW >= W * 0.50 && minRW <= maxRW) {
                let best = null;
                for (let rw = Math.round(minRW); rw <= Math.round(maxRW); rw += 6) {
                    const mW = W - gap - rw;
                    const scW = (rw - gap) / 2;
                    const srH = (H - gap * (sideRows - 1)) / sideRows;
                    if (srH < 40) continue;
                    const mainA = focusVideoArea(mW, H);
                    const hasOddLast = nSide % 2 === 1;
                    const pairCount = Math.floor(nSide / 2) * 2;
                    const vid = (mainA + pairCount * focusVideoArea(scW, srH) + (hasOddLast ? focusVideoArea(rw, srH) : 0)) / tot * 100;
                    const main = mainA / tot * 100;
                    const score = vid + main * FOCUS_MAIN_WEIGHT;
                    if (!best || score > best.score) {
                        const placements = [{ col: [1, 2], row: [1, sideRows + 1] }];
                        for (let i = 0; i < nSide; i += 1) {
                            const rr = Math.floor(i / 2);
                            if (hasOddLast && i === nSide - 1) {
                                placements.push({ col: [2, 4], row: [rr + 1, rr + 2] });
                            } else {
                                const cc = (i % 2) + 2;
                                placements.push({ col: [cc, cc + 1], row: [rr + 1, rr + 2] });
                            }
                        }
                        best = {
                            colTracks: [mW, scW, scW],
                            rowTracks: Array(sideRows).fill(srH),
                            placements,
                            score,
                        };
                    }
                }
                if (best) candidates.push(best);
            }
        }

        // 3. L-Layout wrapping right + bottom (1+4 .. 1+9, eliminates black bars on 16:9 / 16:10)
        const lPairs = {
            5: [[2, 2]],
            6: [[2, 3]],
            7: [[3, 3], [2, 4]],
            8: [[3, 4]],
            9: [[4, 4], [3, 5]],
            10: [[4, 5], [3, 6]],
        };
        for (const [r, b] of (lPairs[count] || [])) {
            const minRW = Math.max(150, W * 0.14);
            const maxRW = W * 0.42;
            const minBH = Math.max(100, H * 0.14);
            const maxBH = H * 0.42;
            if (W - gap - minRW < W * 0.45 || H - gap - minBH < H * 0.45) continue;
            let best = null;
            for (let mH = Math.round(H - gap - maxBH); mH <= Math.round(H - gap - minBH); mH += 4) {
                const mwCands = new Set([Math.round(mH * FOCUS_TARGET_AR)]);
                for (let pct = 56; pct <= 86; pct += 2) mwCands.add(Math.round(W * pct / 100));
                for (const rawMW of mwCands) {
                    const mW = Math.min(W - gap - minRW, Math.max(W - gap - maxRW, rawMW));
                    const res = buildFocusBottomFullGrid(r, b, mW, mH, W, H, gap);
                    if (!res) continue;
                    const score = res.vid + res.main * FOCUS_MAIN_WEIGHT + (r >= b - 1 ? 0.35 : 0);
                    if (!best || score > best.score) best = { ...res, score };
                }
            }
            if (best) candidates.push(best);
        }

        // 4. Top-Main + Bottom-Grid (for narrow / half-screen / portrait viewports)
        if (W / H < 1.35) {
            const bCols = nSide <= 2 ? nSide : (nSide <= 4 ? 2 : (nSide <= 6 || nSide === 9 ? 3 : 4));
            const bRows = Math.ceil(nSide / bCols);
            const minMH = H * 0.35;
            const maxMH = H * 0.68;
            let best = null;
            for (let mH = Math.round(minMH); mH <= Math.round(maxMH); mH += 4) {
                const cw = (W - gap * (bCols - 1)) / bCols;
                const rh = (H - gap - mH - gap * (bRows - 1)) / bRows;
                if (rh < 80) continue;
                const lastRowCount = nSide % bCols || bCols;
                const spanLast = lastRowCount === 1;
                const mainA = focusVideoArea(W, mH);
                const fullCells = nSide - (spanLast ? 1 : 0);
                const vid = (mainA + fullCells * focusVideoArea(cw, rh) + (spanLast ? focusVideoArea(W, rh) : 0)) / tot * 100;
                const main = mainA / tot * 100;
                const score = vid + main * FOCUS_MAIN_WEIGHT;
                if (!best || score > best.score) {
                    const placements = [{ col: [1, bCols + 1], row: [1, 2] }];
                    for (let i = 0; i < nSide; i += 1) {
                        const rr = Math.floor(i / bCols) + 2;
                        if (spanLast && i === nSide - 1) {
                            placements.push({ col: [1, bCols + 1], row: [rr, rr + 1] });
                        } else {
                            const cc = (i % bCols) + 1;
                            placements.push({ col: [cc, cc + 1], row: [rr, rr + 1] });
                        }
                    }
                    best = {
                        colTracks: Array(bCols).fill(cw),
                        rowTracks: [mH, ...Array(bRows).fill(rh)],
                        placements,
                        score,
                    };
                }
            }
            if (best) candidates.push(best);
        }

        if (candidates.length === 0) return null;
        candidates.sort((a, b) => b.score - a.score);
        return candidates[0];
    }

    function clearFocusStageLayout() {
        if (lastFocusLayoutKey === null && !mvStage.style.gridTemplateColumns && !mvStage.style.gridTemplateRows) {
            return;
        }
        mvStage.style.gridTemplateColumns = '';
        mvStage.style.gridTemplateRows = '';
        for (const tile of mvState.tiles) {
            if (tile.el.style.gridColumn) tile.el.style.gridColumn = '';
            if (tile.el.style.gridRow) tile.el.style.gridRow = '';
        }
        lastFocusLayoutKey = null;
    }

    function applyFocusStageLayout(force = false) {
        const count = mvState.tiles.length;
        if (!mvState.open || mvState.layout !== 'focus' || count < 2) {
            clearFocusStageLayout();
            return;
        }
        const W = Math.round(mvStage.clientWidth || window.innerWidth);
        const H = Math.round(mvStage.clientHeight || window.innerHeight);
        const focusedSlug = mvState.focusedSlug || mvState.tiles[0]?.slug || '';
        const orderKey = mvState.tiles.map((tile) => tile.slug).join(',');
        const key = `${count}|${W}x${H}|${focusedSlug}|${orderKey}`;
        if (!force && key === lastFocusLayoutKey) return;

        const layout = computeFocusGridLayout(count, W, H);
        if (!layout) {
            clearFocusStageLayout();
            lastFocusLayoutKey = key;
            return;
        }

        mvStage.style.gridTemplateColumns = layout.colTracks.map((v) => `${v.toFixed(3)}fr`).join(' ');
        mvStage.style.gridTemplateRows = layout.rowTracks.map((v) => `${v.toFixed(3)}fr`).join(' ');

        let focusedTile = mvState.tiles.find((tile) => tile.slug === focusedSlug) || mvState.tiles[0];
        let sideIdx = 1;
        for (const tile of mvState.tiles) {
            const p = tile === focusedTile
                ? layout.placements[0]
                : layout.placements[sideIdx++];
            if (p) {
                tile.el.style.gridColumn = `${p.col[0]} / ${p.col[1]}`;
                tile.el.style.gridRow = `${p.row[0]} / ${p.row[1]}`;
            } else {
                tile.el.style.gridColumn = '';
                tile.el.style.gridRow = '';
            }
        }
        lastFocusLayoutKey = key;
    }

    function scheduleFocusStageLayout() {
        if (focusLayoutRaf) return;
        focusLayoutRaf = requestAnimationFrame(() => {
            focusLayoutRaf = 0;
            applyFocusStageLayout();
        });
    }

    const mvStageResizeObserver = typeof ResizeObserver === 'function'
        ? new ResizeObserver(() => {
            if (!mvState.open) return;
            if (mvState.layout === 'focus' && mvState.tiles.length >= 2) {
                scheduleFocusStageLayout();
            }
            // Wait until dragging ends, a higher cap drops and reloads the buffer each time.
            scheduleMultiViewLevelCapsDebounced();
        })
        : null;

    function syncMultiViewStage() {
        const count = mvState.tiles.length;
        if (count < 2 && mvState.layout !== 'grid') {
            if (mvState.layout === 'solo') {
                const restoreDrawer = mvState.drawerBeforeSolo;
                mvState.drawerBeforeSolo = null;
                if (restoreDrawer === true) mvState.drawerOpen = true;
                clearSoloUiIdle();
            }
            mvState.layout = 'grid';
        }
        if (mvState.focusedSlug && !mvState.tiles.some((t) => t.slug === mvState.focusedSlug)) {
            mvState.focusedSlug = mvState.tiles[0]?.slug || null;
        }
        if (mvState.activeSlug && !mvState.tiles.some((t) => t.slug === mvState.activeSlug)) {
            mvState.activeSlug = mvState.tiles[0]?.slug || null;
        }
        if (mvState.audioSlug && !mvState.tiles.some((t) => t.slug === mvState.audioSlug)) {
            mvState.audioSlug = null;
        }
        mvRoot.dataset.layout = mvState.layout;
        mvRoot.toggleAttribute('data-drawer-open', mvState.drawerOpen);
        mvStage.dataset.layout = mvState.layout;
        mvStage.dataset.count = String(count);

        let emptyEl = mvStage.querySelector('.fpv-mv-empty');
        if (count === 0) {
            if (!emptyEl) {
                emptyEl = document.createElement('div');
                emptyEl.className = 'fpv-mv-empty';
                const h3 = document.createElement('h3');
                h3.textContent = t('stage.emptyTitle', { max: MAX_MV_TILES });
                const p = document.createElement('p');
                p.textContent = t('stage.emptyBody');
                const actionsWrap = document.createElement('div');
                actionsWrap.className = 'fpv-mv-empty-actions';
                emptyEl.append(h3, p, actionsWrap);
                mvStage.append(emptyEl);
            } else {
                const h3 = emptyEl.querySelector('h3');
                const p = emptyEl.querySelector('p');
                if (h3) h3.textContent = t('stage.emptyTitle', { max: MAX_MV_TILES });
                if (p) p.textContent = t('stage.emptyBody');
            }
            const actionsWrap = emptyEl.querySelector('.fpv-mv-empty-actions');
            if (actionsWrap) {
                actionsWrap.textContent = '';
                const lastSession = loadLastMvSession();
                if (lastSession) {
                    const restoreBtn = document.createElement('button');
                    restoreBtn.className = 'fpv-mv-qbtn';
                    restoreBtn.type = 'button';
                    restoreBtn.dataset.primary = '';
                    restoreBtn.textContent = t('stage.restoreLast', { count: lastSession.rooms.length });
                    restoreBtn.addEventListener('click', () => {
                        openMultiView(lastSession.rooms, {
                            fromUrl: true,
                            layout: lastSession.layout,
                            focusedSlug: lastSession.focusedSlug,
                            drawerOpen: lastSession.drawerOpen,
                            pinnedSlugs: lastSession.pinnedSlugs,
                        });
                    });
                    actionsWrap.append(restoreBtn);
                }
                const top4Btn = document.createElement('button');
                top4Btn.className = 'fpv-mv-qbtn';
                top4Btn.type = 'button';
                if (!lastSession) top4Btn.dataset.primary = '';
                top4Btn.textContent = t('stage.loadTop4');
                top4Btn.addEventListener('click', () => fillTopFollowedCams(4));
                actionsWrap.append(top4Btn);
            }
        } else if (emptyEl) {
            emptyEl.remove();
        }

        mvDrawer.hidden = !mvState.drawerOpen;
        mvDrawerTitleText.textContent = t('drawer.title', { count, max: MAX_MV_TILES });
        syncSoloMouseListener();
        syncMultiViewHlsBufferCaps();
        syncSoloBackgroundStreams();
        syncMultiViewTilesUi();
        applyFocusStageLayout();
        scheduleMultiViewLevelCaps();
        syncHudButtons();
        if (mvState.drawerOpen) renderMvDrawerList();
        publishHostState();
        syncMultiViewUrl();
        updateTitle();
    }

    function findReplaceableUnavailableTile() {
        const now = performance.now();
        let best = null;
        let bestTier = Infinity;
        let bestRemaining = Infinity;
        for (const tile of mvState.tiles) {
            if (tile.pinned || tile.state === 'live' || tile.state === 'connecting' || tile.streamPrepared) continue;
            if (tile.state !== 'offline' && tile.state !== 'private' && tile.state !== 'locked' && tile.state !== 'error') {
                continue;
            }
            const limitMs = tile.unavailableReason === 'offline'
                ? getAutoReplaceOfflineMs()
                : getAutoReplacePrivateMs();
            const elapsed = tile.unavailableSince !== null ? (now - tile.unavailableSince) : 0;
            const remaining = limitMs - elapsed;
            const isPastCountdown = Boolean(tile.arNoCandidate || (mvState.autoReplace && tile.unavailableSince !== null && remaining <= 0));
            const isOfflineLike = tile.state === 'offline' || tile.state === 'error';
            const tier = isPastCountdown
                ? (isOfflineLike ? 0 : 1)
                : (isOfflineLike ? 2 : 3);
            if (tier < bestTier || (tier === bestTier && remaining < bestRemaining)) {
                best = tile;
                bestTier = tier;
                bestRemaining = remaining;
            }
        }
        return best;
    }

    function addMultiViewTile(slug, label, { deferSync = false } = {}) {
        const cleanSlug = String(slug || '').trim().toLowerCase();
        if (!isValidRoomSlug(cleanSlug)) return false;
        const safeLabel = isValidRoomSlug(label) ? String(label).trim() : cleanSlug;
        const existing = mvState.tiles.find((t) => t.slug === cleanSlug);
        if (existing) {
            mvState.activeSlug = existing.slug;
            if (!deferSync) {
                syncMultiViewTilesUi();
                syncFilterUi();
            }
            return false;
        }
        if (mvState.tiles.length >= MAX_MV_TILES) {
            if (!deferSync) {
                const victim = findReplaceableUnavailableTile();
                if (victim) {
                    const oldLabel = victim.label;
                    recentlyReplacedOut.set(victim.slug, Date.now());
                    if (replaceMultiViewTile(victim.slug, cleanSlug, safeLabel)) {
                        showToast(t('toast.replaced', { old: oldLabel, next: safeLabel }));
                        return true;
                    }
                }
                showToast(t('toast.maxStreams', { max: MAX_MV_TILES }));
            }
            return false;
        }
        const tile = buildTileElement(cleanSlug, safeLabel);
        mvState.tiles.push(tile);
        if (!mvState.activeSlug) mvState.activeSlug = tile.slug;
        if (!mvState.focusedSlug) mvState.focusedSlug = tile.slug;
        mvStage.append(tile.el);
        if (!deferSync) {
            syncMultiViewStage();
            syncFilterUi();
        }
        connectTileStream(tile);
        scheduleFollowStateCheck([cleanSlug]);
        return true;
    }

    function replaceMultiViewTile(oldSlug, newSlug, newLabel) {
        const cleanNew = String(newSlug || '').trim().toLowerCase();
        if (!isValidRoomSlug(cleanNew)) return false;
        const idx = mvState.tiles.findIndex((t) => t.slug === oldSlug);
        if (idx === -1) return addMultiViewTile(cleanNew, newLabel);
        // Central uniqueness guard: never create duplicate tiles with the same slug.
        const dupIdx = mvState.tiles.findIndex((t) => t.slug === cleanNew);
        if (dupIdx !== -1 && dupIdx !== idx) return false;

        const oldTile = mvState.tiles[idx];
        if (hoveredMvTile === oldTile) hoveredMvTile = null;
        const hadAudio = mvState.audioSlug === oldTile.slug;
        const hadFocus = mvState.focusedSlug === oldTile.slug;
        abortTileAutoReplace(oldTile);
        destroyTileStream(oldTile);
        disposeAudioGraph(oldTile.video);
        clearTimeout(oldTile.volTimer);

        const safeLabel = isValidRoomSlug(newLabel) ? String(newLabel).trim() : cleanNew;
        const newTile = buildTileElement(cleanNew, safeLabel);
        mvState.tiles[idx] = newTile;
        oldTile.el.replaceWith(newTile.el);
        mvState.activeSlug = newTile.slug;
        if (hadAudio) mvState.audioSlug = newTile.slug;
        if (hadFocus) mvState.focusedSlug = newTile.slug;
        syncMultiViewStage();
        syncFilterUi();
        connectTileStream(newTile);
        scheduleFollowStateCheck([cleanNew]);
        return true;
    }

    function removeMultiViewTile(slug) {
        const idx = mvState.tiles.findIndex((t) => t.slug === slug);
        if (idx === -1) return;
        const wasSoloed = mvState.layout === 'solo' && mvState.focusedSlug === slug;
        const [removed] = mvState.tiles.splice(idx, 1);
        if (hoveredMvTile === removed) hoveredMvTile = null;
        abortTileAutoReplace(removed);
        destroyTileStream(removed);
        disposeAudioGraph(removed.video);
        clearTimeout(removed.volTimer);
        removed.el.remove();
        if (wasSoloed) {
            mvState.layout = 'grid';
            const restoreDrawer = mvState.drawerBeforeSolo;
            mvState.drawerBeforeSolo = null;
            if (restoreDrawer === true && mvState.tiles.length > 0) {
                mvState.drawerOpen = true;
                refreshMvSources();
            }
            clearSoloUiIdle();
            wakeVisibleTiles();
        }
        if (mvState.tiles.length === 0) {
            mvState.drawerOpen = true;
            refreshMvSources();
        }
        syncMultiViewStage();
        syncFilterUi();
    }

    function describeRoomStatus(rawStatus, hasPassword = false) {
        const s = String(rawStatus || '').trim().toLowerCase();
        if (isPlayableRoomStatus(s)) {
            if (s === 'public') return { icon: '🟢', text: t('status.public'), rank: 0, streamable: true };
            if (s === 'hidden_watching') return { icon: '🟢', text: t('status.hiddenWatching'), rank: 0, streamable: true };
            if (s === 'private_watching') return { icon: '🟢', text: t('status.privateWatching'), rank: 0, streamable: true };
            if (s === 'group_watching') return { icon: '🟢', text: t('status.groupWatching'), rank: 0, streamable: true };
            if (s === 'password_watching' || s === 'password protected_watching') {
                return { icon: '🟢', text: t('status.passwordWatching'), rank: 0, streamable: true };
            }
            return { icon: '🟢', text: t('status.watching'), rank: 0, streamable: true };
        }
        if (hasPassword || s === 'password protected' || s === 'password') {
            return { icon: '🔒', text: t('status.password'), rank: 2, streamable: false };
        }
        switch (s) {
            case 'away':
                return { icon: '🟡', text: t('status.away'), rank: 1, streamable: false };
            case 'private':
                return { icon: '🔒', text: t('status.private'), rank: 2, streamable: false };
            case 'hidden':
                return { icon: '🔒', text: t('status.hidden'), rank: 2, streamable: false };
            case 'group':
                return { icon: '🔒', text: t('status.group'), rank: 2, streamable: false };
            case 'offline':
                return { icon: '🔴', text: t('status.offline'), rank: 3, streamable: false };
            default:
                return { icon: '🟡', text: t('status.connecting'), rank: 1, streamable: false };
        }
    }

    function iconToStatusString(icon) {
        if (icon === '🟢' || icon === '⏸️') return 'public';
        if (icon === '🔒') return 'private';
        if (icon === '🔴') return 'offline';
        return '';
    }

    function resolveEffectiveRoomStatus(slug, fallbackShow = '', hasPassword = false) {
        const clean = slug?.toLowerCase();
        const cached = clean ? liveRoomStatuses.get(clean) : null;
        const cachedPlayable = isPlayableRoomStatus(cached?.status);
        const cacheTtl = cachedPlayable ? 45000 : 90000;
        const cachedFresh = Boolean(cached && Date.now() - cached.ts < cacheTtl);
        const activeTile = clean ? mvState.tiles.find((t) => t.slug === clean) : null;
        if (activeTile) {
            if (activeTile.state === 'live') {
                return describeRoomStatus(cachedFresh && cachedPlayable ? cached.status : 'public', false);
            }
            if (activeTile.state === 'private') return describeRoomStatus('private', false);
            if (activeTile.state === 'offline') return describeRoomStatus('offline', false);
            if (activeTile.state === 'locked') return describeRoomStatus('password protected', true);
        }
        if (cachedFresh) {
            return describeRoomStatus(cached.status, hasPassword && !cachedPlayable);
        }
        if (clean && clean === room) {
            const localStatus = iconToStatusString(getRoomStatusIcon());
            if (localStatus) return describeRoomStatus(localStatus, false);
        }
        if (clean) {
            for (const info of remoteOpenTabs.values()) {
                if (info.slug === clean) {
                    const tabStatus = iconToStatusString(info.icon);
                    if (tabStatus) return describeRoomStatus(tabStatus, false);
                }
            }
        }
        return describeRoomStatus(fallbackShow || 'public', hasPassword);
    }

    function sortFollowedRoomsInPlace() {
        followedRoomsCache.sort((a, b) => {
            const sa = resolveEffectiveRoomStatus(a.username, a.current_show || a.label, a.has_password);
            const sb = resolveEffectiveRoomStatus(b.username, b.current_show || b.label, b.has_password);
            return (sa.rank - sb.rank) || ((a._origIdx ?? 0) - (b._origIdx ?? 0));
        });
    }

    let drawerRenderRaf = 0;

    function scheduleMvDrawerRender() {
        if (!mvState.open || !mvState.drawerOpen || drawerRenderRaf) return;
        drawerRenderRaf = requestAnimationFrame(() => {
            drawerRenderRaf = 0;
            if (mvState.open && mvState.drawerOpen) renderMvDrawerList();
        });
    }

    onLiveRoomStatusChanged = () => {
        if (mvState.open && mvState.drawerOpen) {
            sortFollowedRoomsInPlace();
            scheduleMvDrawerRender();
        }
        if (document.documentElement?.hasAttribute('data-fpv-list')) {
            scheduleListFilterSync();
        }
    };

    onFollowStatesChanged = (changedSlug, following) => {
        if (!following && changedSlug) {
            const beforeLen = followedRoomsCache.length;
            followedRoomsCache = followedRoomsCache.filter((r) => String(r?.username || '').toLowerCase() !== changedSlug);
            if (followedRoomsCache.length !== beforeLen && mvState.open && mvState.drawerOpen) {
                scheduleMvDrawerRender();
            }
        }
        if (mvState.open) {
            syncMultiViewTilesUi();
        }
        if (!mvState.open && room) {
            syncHudButtons();
        }
        if (document.documentElement?.hasAttribute('data-fpv-list')) {
            scheduleListFilterSync();
        }
    };

    let followCheckTimer = 0;
    const pendingFollowCheckSlugs = new Set();

    async function fetchFollowStatesBatch(slugs) {
        const list = [...new Set(
            (Array.isArray(slugs) ? slugs : [])
                .map((s) => String(s || '').trim().toLowerCase())
                .filter(isValidRoomSlug)
        )].slice(0, 50);
        if (!list.length) return false;
        try {
            const resp = await fetchWithTimeout(
                `/api/ts/follow/followed_usernames/?usernames=${encodeURIComponent(list.join(','))}`,
                {
                    headers: { 'X-Requested-With': 'XMLHttpRequest' },
                    credentials: 'same-origin',
                    cache: 'no-store',
                },
                FETCH_TIMEOUT_MS
            );
            if (resp.status === 401 || resp.status === 403) {
                followLoggedOut = true;
                return false;
            }
            if (!resp.ok) return false;
            const data = await resp.json();
            if (!Array.isArray(data?.followed_usernames)) return false;
            followLoggedOut = false;
            const followedSet = new Set(data.followed_usernames.map((u) => String(u || '').trim().toLowerCase()));
            for (const s of list) {
                setKnownFollowState(s, followedSet.has(s), { broadcast: false });
            }
            if (mvState.open) syncMultiViewTilesUi();
            if (!mvState.open && room) syncHudButtons();
            return true;
        } catch {
            return false;
        }
    }

    function scheduleFollowStateCheck(slugs, { force = false } = {}) {
        let added = false;
        for (const raw of (Array.isArray(slugs) ? slugs : [])) {
            const clean = String(raw || '').trim().toLowerCase();
            if (!isValidRoomSlug(clean)) continue;
            if (!force && knownFollowStates.has(clean)) continue;
            pendingFollowCheckSlugs.add(clean);
            added = true;
        }
        if (!added || followCheckTimer) return;
        followCheckTimer = setTimeout(() => {
            followCheckTimer = 0;
            const batch = [...pendingFollowCheckSlugs];
            pendingFollowCheckSlugs.clear();
            if (batch.length) fetchFollowStatesBatch(batch);
        }, 120);
    }

    async function toggleFollowRoom(rawSlug, rawLabel, { tile = null } = {}) {
        const slug = String(rawSlug || '').trim().toLowerCase();
        const label = String(rawLabel || slug).trim() || slug;
        if (!isValidRoomSlug(slug) || followBusySlugs.has(slug)) return;
        followBusySlugs.add(slug);
        if (mvState.open) syncMultiViewTilesUi();
        if (!mvState.open && room) syncHudButtons();
        try {
            if (!knownFollowStates.has(slug)) {
                const ok = await fetchFollowStatesBatch([slug]);
                if (!ok && !knownFollowStates.has(slug)) {
                    const chk = await fetchWithTimeout(`/follow/is_following/${encodeURIComponent(slug)}/`, {
                        headers: { 'X-Requested-With': 'XMLHttpRequest' },
                        credentials: 'same-origin',
                        redirect: 'manual',
                        cache: 'no-store',
                    }, FETCH_TIMEOUT_MS).catch(() => null);
                    if (chk?.type === 'opaqueredirect' || chk?.status === 401) {
                        followLoggedOut = true;
                        showToast(t('toast.followLoginRequired'));
                        return;
                    }
                    if (chk?.ok) {
                        const j = await chk.json().catch(() => null);
                        if (typeof j?.following === 'boolean') {
                            setKnownFollowState(slug, j.following, { broadcast: false });
                        }
                    }
                }
                if (!knownFollowStates.has(slug) && followLoggedOut) {
                    showToast(t('toast.followLoginRequired'));
                    return;
                }
            }
            const csrf = getCsrfToken();
            if (!csrf) {
                showToast(t('toast.followLoginRequired'));
                return;
            }
            const targetFollow = knownFollowStates.get(slug) !== true;
            const endpoint = `/follow/${targetFollow ? 'follow' : 'unfollow'}/${encodeURIComponent(slug)}/`;
            const body = new URLSearchParams({
                location: 'FollowButton',
                csrfmiddlewaretoken: csrf,
            });
            const resp = await fetchWithTimeout(endpoint, {
                method: 'POST',
                credentials: 'same-origin',
                redirect: 'manual',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRFToken': csrf,
                },
                body,
            }, FETCH_TIMEOUT_MS);
            if (resp.type === 'opaqueredirect' || resp.status === 401) {
                followLoggedOut = true;
                showToast(t('toast.followLoginRequired'));
                return;
            }
            if (!resp.ok) {
                throw new Error(`HTTP ${resp.status}`);
            }
            const data = await resp.json().catch(() => null);
            if (!data || typeof data.following !== 'boolean' || data.error) {
                throw new Error(data?.error || 'unexpected response');
            }
            const nextFollowing = data.following;
            followLoggedOut = false;
            setKnownFollowState(slug, nextFollowing, { broadcast: true });
            if (nextFollowing) {
                if (!followedRoomsCache.some((r) => String(r?.username || '').toLowerCase() === slug)
                    && tile?.state !== 'offline') {
                    followedRoomsCache.push({
                        username: label,
                        current_show: tile?.state === 'private' ? 'private' : 'public',
                        num_users: 0,
                        _origIdx: followedRoomsCache.length,
                    });
                    sortFollowedRoomsInPlace();
                    if (mvState.open && mvState.drawerOpen) scheduleMvDrawerRender();
                }
                fetchFollowedOnlineRooms(false).catch(() => {});
            }
            showToast(nextFollowing
                ? t('toast.followed', { label })
                : t('toast.unfollowed', { label }));
        } catch (err) {
            showToast(t('toast.followError', { reason: err?.message || 'error' }));
        } finally {
            followBusySlugs.delete(slug);
            if (mvState.open) syncMultiViewTilesUi();
            if (!mvState.open && room) syncHudButtons();
        }
    }

    function toggleFollowMultiViewTile(tile) {
        if (!tile) return;
        return toggleFollowRoom(tile.slug, tile.label, { tile });
    }

    async function probeDrawerRoomStatuses() {
        statusProbeController?.abort();
        if (!mvState.open || !mvState.drawerOpen) return;
        const controller = new AbortController();
        statusProbeController = controller;
        const { signal } = controller;

        const activeTileSlugs = new Set(mvState.tiles.map((t) => t.slug));
        const slugsToProbe = [];
        const seen = new Set();
        const maybeQueue = (slug) => {
            const clean = slug?.toLowerCase();
            if (!clean || seen.has(clean) || activeTileSlugs.has(clean)) return;
            seen.add(clean);
            const cached = liveRoomStatuses.get(clean);
            if (cached && Date.now() - cached.ts < 45000) return;
            slugsToProbe.push(clean);
        };
        if (room) maybeQueue(room);
        for (const info of remoteOpenTabs.values()) maybeQueue(info.slug);
        for (const item of followedRoomsCache.slice(0, 40)) maybeQueue(item.username);

        const BATCH_SIZE = 5;
        let anyChanged = false;
        for (let i = 0; i < slugsToProbe.length; i += BATCH_SIZE) {
            if (signal.aborted || !mvState.open || !mvState.drawerOpen) return;
            const beforeVer = liveRoomStatusVersion;
            const batch = slugsToProbe.slice(i, i + BATCH_SIZE);
            await Promise.all(batch.map((slug) => fetchRoomStreamInfo(slug, signal, FETCH_TIMEOUT_MS, { notifyUi: false }).catch(() => {})));
            if (liveRoomStatusVersion !== beforeVer && !signal.aborted && mvState.open && mvState.drawerOpen) {
                anyChanged = true;
                sortFollowedRoomsInPlace();
                scheduleMvDrawerRender();
            }
        }
        if (anyChanged && document.documentElement?.hasAttribute('data-fpv-list')) {
            scheduleListFilterSync();
        }
    }

    async function fetchFollowedOnlineRooms(triggerProbe = true) {
        if (followedFetchPromise) {
            const ok = await followedFetchPromise;
            if (triggerProbe && mvState.open && mvState.drawerOpen) {
                probeDrawerRoomStatuses();
            }
            return ok;
        }
        const controller = new AbortController();
        followedFetchController = controller;
        let run;
        run = (async () => {
            try {
                const resp = await fetchWithTimeout(`/api/ts/roomlist/room-list/?follow=true&limit=90&offset=0&_=${Date.now()}`, {
                    headers: { 'X-Requested-With': 'XMLHttpRequest' },
                    cache: 'no-store',
                    signal: controller.signal,
                }, FETCH_TIMEOUT_MS);
                if (!resp.ok) {
                    if (triggerProbe && !controller.signal.aborted && mvState.open && mvState.drawerOpen) {
                        probeDrawerRoomStatuses();
                    }
                    return false;
                }
                const data = await resp.json();
                if (controller.signal.aborted || !Array.isArray(data?.rooms)) return false;
                lastFollowedFetchAt = performance.now();
                followedRoomsCache = data.rooms.map((r, idx) => ({ ...r, _origIdx: idx }));
                const fetchedTs = Date.now();
                let anySubjectChanged = false;
                for (const r of followedRoomsCache) {
                    if (r?.username) {
                        setKnownFollowState(r.username, true, { broadcast: false });
                        if (typeof r.room_subject === 'string' && recordRoomSubject(r.username, r.room_subject, { ts: fetchedTs, notify: false })) {
                            anySubjectChanged = true;
                        }
                    }
                }
                if (anySubjectChanged) syncAllVisibleSubjects();
                sortFollowedRoomsInPlace();
                if (mvState.open && mvState.drawerOpen) {
                    scheduleMvDrawerRender();
                    if (triggerProbe) probeDrawerRoomStatuses();
                }
                return true;
            } catch {
                if (triggerProbe && !controller.signal.aborted && mvState.open && mvState.drawerOpen) {
                    probeDrawerRoomStatuses();
                }
                return false;
            } finally {
                if (followedFetchPromise === run) followedFetchPromise = null;
                if (followedFetchController === controller) followedFetchController = null;
            }
        })();
        followedFetchPromise = run;
        return run;
    }

    const AR_PROBE_BATCH_SIZE = 4;
    const AR_MAX_CANDIDATES = 40;

    async function autoReplaceTileWithFollowed(tile) {
        if (!mvState.open || !mvState.autoReplace || tile.autoReplacing || tile.pinned) return;
        if (tile.state === 'live' || tile.state === 'connecting' || tile.streamPrepared) return;

        const arController = new AbortController();
        const arSignal = arController.signal;
        tile.autoReplaceController = arController;
        tile.autoReplacing = true;
        tile.arNoCandidate = false;
        refreshTileStatusDisplay(tile);

        const isStillEligible = () => !arSignal.aborted
            && mvState.open
            && mvState.autoReplace
            && !tile.pinned
            && mvState.tiles.includes(tile)
            && tile.state !== 'live'
            && tile.state !== 'connecting'
            && !tile.streamPrepared;

        let replaced = false;
        const beforeStatusVer = liveRoomStatusVersion;
        try {
            // Freshly re-check the target tile before replacing it: if it recovered to public, reconnect it instead.
            try {
                const targetInfo = await fetchRoomStreamInfo(tile.slug, arSignal);
                if (!isStillEligible()) return;
                if (isStreamableRoomInfo(targetInfo)) {
                    replaced = true; // prevent post-try unavailableSince rewrite
                    connectTileStream(tile, { resetBackoff: true });
                    return;
                }
            } catch {
                if (!isStillEligible()) return;
            }

            const now = performance.now();
            if (followedRoomsCache.length === 0 || now - lastFollowedFetchAt > 30000) {
                await fetchFollowedOnlineRooms(false);
            }
            if (!isStillEligible()) return;

            const cutoff = Date.now() - 180000;
            for (const [slug, ts] of recentlyReplacedOut) {
                if (ts < cutoff) recentlyReplacedOut.delete(slug);
            }

            const primaryCandidates = [];
            const fallbackCandidates = [];
            for (const r of followedRoomsCache) {
                const slug = String(r.username || '').toLowerCase();
                if (!isValidRoomSlug(slug) || slug === tile.slug || isAutoReplaceExcluded(slug)) continue;
                if (mvState.tiles.some((t) => t.slug === slug) || inFlightAutoReplaceCandidates.has(slug)) continue;
                if (!resolveEffectiveRoomStatus(slug, r.current_show || r.label, r.has_password).streamable) continue;
                if (recentlyReplacedOut.has(slug)) fallbackCandidates.push(r);
                else primaryCandidates.push(r);
            }

            const orderedCandidates = [...primaryCandidates, ...fallbackCandidates].slice(0, AR_MAX_CANDIDATES);

            for (let i = 0; i < orderedCandidates.length; i += AR_PROBE_BATCH_SIZE) {
                if (!isStillEligible()) return;
                const batch = [];
                for (const cand of orderedCandidates.slice(i, i + AR_PROBE_BATCH_SIZE)) {
                    const candSlug = String(cand.username).toLowerCase();
                    if (mvState.tiles.some((t) => t.slug === candSlug) || inFlightAutoReplaceCandidates.has(candSlug)) continue;
                    inFlightAutoReplaceCandidates.add(candSlug);
                    batch.push({ cand, candSlug });
                }
                if (batch.length === 0) continue;
                try {
                    const results = await Promise.all(batch.map(async ({ cand, candSlug }) => {
                        try {
                            const info = await fetchRoomStreamInfo(candSlug, arSignal, FETCH_TIMEOUT_MS, { notifyUi: false });
                            return { cand, candSlug, info };
                        } catch {
                            return { cand, candSlug, info: null };
                        }
                    }));
                    if (!isStillEligible()) return;
                    for (const { cand, candSlug, info } of results) {
                        if (!isStreamableRoomInfo(info)) continue;
                        if (mvState.tiles.some((t) => t.slug === candSlug)) continue;
                        const oldLabel = tile.label;
                        recentlyReplacedOut.set(tile.slug, Date.now());
                        if (replaceMultiViewTile(tile.slug, candSlug, cand.username)) {
                            replaced = true;
                            showToast(t('toast.autoReplaced', { old: oldLabel, next: cand.username }));
                            return;
                        }
                    }
                } finally {
                    for (const { candSlug } of batch) {
                        inFlightAutoReplaceCandidates.delete(candSlug);
                    }
                }
            }

            // No free public followed cam right now: wait 20s before retrying
            if (isStillEligible()) {
                const limitMs = tile.unavailableReason === 'offline'
                    ? getAutoReplaceOfflineMs()
                    : getAutoReplacePrivateMs();
                tile.arNoCandidate = true;
                tile.unavailableSince = performance.now() - limitMs + 20000;
            }
        } catch {} finally {
            if (tile.autoReplaceController === arController) {
                tile.autoReplaceController = null;
            }
            tile.autoReplacing = false;
            if (liveRoomStatusVersion !== beforeStatusVer && mvState.open && mvState.drawerOpen) {
                sortFollowedRoomsInPlace();
                scheduleMvDrawerRender();
            }
            if (!replaced && mvState.open && mvState.tiles.includes(tile)) {
                refreshTileStatusDisplay(tile);
            }
        }
    }

    function refreshMvSources() {
        lastDrawerRefreshAt = performance.now();
        for (const [tabId, info] of remoteOpenTabs) {
            if (Date.now() - info.ts > 180000) remoteOpenTabs.delete(tabId);
        }
        emitBus('discover-tabs', {});
        fetchFollowedOnlineRooms(true);
        scheduleMvDrawerRender();
    }

    async function fillTopFollowedCams(targetMax = null) {
        if (followedRoomsCache.length === 0) {
            await fetchFollowedOnlineRooms(false);
        }
        if (!mvState.open) return;
        const cap = Math.min(MAX_MV_TILES, targetMax ?? (mvState.tiles.length < 4 ? 4 : MAX_MV_TILES));
        const candidates = followedRoomsCache.filter((r) => {
            const slug = String(r.username || '').toLowerCase();
            if (!isValidRoomSlug(slug) || mvState.tiles.some((t) => t.slug === slug) || isAutoReplaceExcluded(slug)) return false;
            return resolveEffectiveRoomStatus(slug, r.current_show || r.label, r.has_password).streamable;
        });
        let added = false;
        for (const item of candidates) {
            if (mvState.tiles.length >= cap) break;
            if (addMultiViewTile(item.username.toLowerCase(), item.username, { deferSync: true })) {
                added = true;
            }
        }
        if (added) {
            syncMultiViewStage();
            syncFilterUi();
        }
    }

    // Persistent DOM structure for flicker-free in-place drawer list reconciliation
    const openTabsSection = document.createElement('div');
    openTabsSection.hidden = true;
    const openTabsHdr = document.createElement('div');
    openTabsHdr.className = 'fpv-mv-sec-hdr';
    const openTabsTitleEl = document.createElement('span');
    const openTabsAddAllBtn = document.createElement('button');
    openTabsAddAllBtn.className = 'fpv-mv-qbtn';
    openTabsAddAllBtn.type = 'button';
    openTabsAddAllBtn.textContent = t('drawer.addAllOpenTabs');
    openTabsAddAllBtn.hidden = true;
    let currentUnaddedOpenTabs = [];
    openTabsAddAllBtn.addEventListener('click', () => {
        let added = false;
        for (const tab of currentUnaddedOpenTabs) {
            if (mvState.tiles.length >= MAX_MV_TILES) break;
            if (addMultiViewTile(tab.slug, tab.label, { deferSync: true })) {
                added = true;
            }
        }
        if (added) {
            syncMultiViewStage();
            syncFilterUi();
        }
    });
    openTabsHdr.append(openTabsTitleEl, openTabsAddAllBtn);
    const openTabsRowsEl = document.createElement('div');
    openTabsSection.append(openTabsHdr, openTabsRowsEl);

    const followedSection = document.createElement('div');
    const followedHdr = document.createElement('div');
    followedHdr.className = 'fpv-mv-sec-hdr';
    followedHdr.style.marginTop = '10px';
    const followedTitleEl = document.createElement('span');
    const followedTopBtn = document.createElement('button');
    followedTopBtn.className = 'fpv-mv-qbtn';
    followedTopBtn.type = 'button';
    followedTopBtn.textContent = t('drawer.fillTop4');
    followedTopBtn.hidden = true;
    followedTopBtn.addEventListener('click', () => fillTopFollowedCams());
    followedHdr.append(followedTitleEl, followedTopBtn);
    const followedEmptyNote = document.createElement('div');
    followedEmptyNote.className = 'fpv-mv-sub';
    followedEmptyNote.style.padding = '6px 4px';
    followedEmptyNote.textContent = t('drawer.emptyFollowed');
    followedEmptyNote.hidden = true;
    const followedRowsEl = document.createElement('div');
    followedSection.append(followedHdr, followedEmptyNote, followedRowsEl);

    mvDrawerList.append(openTabsSection, followedSection);

    const openTabRowMap = new Map();
    const followedRowMap = new Map();

    function preloadDrawerRowImage(rec, imgUrl) {
        if (!rec || !imgUrl) return;
        rec.pendingImgUrl = null;
        rec.targetImg = imgUrl;
        const preload = new Image();
        preload.referrerPolicy = 'no-referrer';
        preload.onload = () => {
            if (rec.targetImg === imgUrl) rec.img.src = imgUrl;
        };
        preload.src = imgUrl;
    }

    let drawerScrollRaf = 0;

    function flushVisibleDrawerThumbnails() {
        if (!mvState.open || !mvState.drawerOpen) return;
        const listH = mvDrawerList.clientHeight;
        if (listH <= 0) return;
        const viewTop = mvDrawerList.scrollTop - 200;
        const viewBot = mvDrawerList.scrollTop + listH + 200;
        for (const map of [openTabRowMap, followedRowMap]) {
            for (const rec of map.values()) {
                if (!rec.pendingImgUrl || !rec.row.isConnected) continue;
                const top = rec.row.offsetTop;
                if (top + 56 >= viewTop && top <= viewBot) {
                    preloadDrawerRowImage(rec, rec.pendingImgUrl);
                }
            }
        }
    }

    mvDrawerList.addEventListener('scroll', () => {
        if (!mvState.open || !mvState.drawerOpen || drawerScrollRaf) return;
        drawerScrollRaf = requestAnimationFrame(() => {
            drawerScrollRaf = 0;
            flushVisibleDrawerThumbnails();
        });
    }, { passive: true });

    function syncDrawerRows(container, rowMap, items) {
        const nextSlugs = new Set(items.map((item) => item.slug));
        for (const [slug, rec] of rowMap) {
            if (!nextSlugs.has(slug)) {
                rec.row.remove();
                rowMap.delete(slug);
            }
        }

        const listH = mvDrawerList.clientHeight;
        const viewTop = mvDrawerList.scrollTop - 200;
        const viewBot = mvDrawerList.scrollTop + listH + 200;

        // Read every position before the first write. Reading after each changed row would
        // force one layout per row.
        const newImageTops = new Map();
        for (const item of items) {
            const rec = rowMap.get(item.slug);
            if (rec && item.imgUrl && rec.targetImg !== item.imgUrl) newImageTops.set(item.slug, rec.row.offsetTop);
        }

        for (const item of items) {
            let rec = rowMap.get(item.slug);
            const badgeText = item.selected ? t('drawer.rowActive') : '+';
            const showArToggle = Boolean(item.showAutoReplaceToggle);
            const excluded = showArToggle && isAutoReplaceExcluded(item.slug);
            const arBtnText = excluded ? '🚫' : '↻';
            const arBtnTitle = excluded
                ? t('drawer.arIncludeTitle')
                : t('drawer.arExcludeTitle');
            if (!rec) {
                const row = document.createElement('div');
                row.className = 'fpv-mv-item';
                row.draggable = true;
                row.title = t('drawer.rowTitle');
                row.toggleAttribute('data-selected', item.selected);

                const img = document.createElement('img');
                img.className = 'fpv-mv-thumb';
                img.draggable = false;
                img.loading = 'lazy';
                img.decoding = 'async';
                img.referrerPolicy = 'no-referrer';
                img.src = item.imgUrl;

                const meta = document.createElement('div');
                meta.className = 'fpv-mv-meta';
                const nameEl = document.createElement('div');
                nameEl.className = 'fpv-mv-name';
                nameEl.textContent = item.label;
                const subEl = document.createElement('div');
                subEl.className = 'fpv-mv-sub';
                subEl.textContent = item.subText;
                meta.append(nameEl, subEl);

                const arBtn = document.createElement('button');
                arBtn.className = 'fpv-mv-ar-btn';
                arBtn.type = 'button';
                arBtn.hidden = !showArToggle;
                arBtn.textContent = arBtnText;
                arBtn.title = arBtnTitle;
                arBtn.toggleAttribute('data-excluded', excluded);
                arBtn.setAttribute('aria-pressed', String(excluded));

                const badgeEl = document.createElement('span');
                badgeEl.className = 'fpv-mv-badge';
                badgeEl.textContent = badgeText;

                row.append(img, meta, arBtn, badgeEl);
                rec = {
                    slug: item.slug,
                    label: item.label,
                    targetImg: item.imgUrl,
                    pendingImgUrl: null,
                    row,
                    img,
                    nameEl,
                    subEl,
                    arBtn,
                    badgeEl,
                };
                arBtn.addEventListener('click', (event) => {
                    event.stopPropagation();
                    toggleAutoReplaceExcluded(rec.slug, rec.label);
                });
                row.addEventListener('dragstart', (event) => {
                    if (event.target.closest('button')) {
                        event.preventDefault();
                        return;
                    }
                    draggedDrawerRoom = { slug: rec.slug, label: rec.label, row };
                    event.dataTransfer.effectAllowed = 'copyMove';
                    try {
                        event.dataTransfer.setData('application/x-fpv-mv-drawer', JSON.stringify({
                            nonce: DND_NONCE,
                            slug: rec.slug,
                            label: rec.label,
                        }));
                        event.dataTransfer.setData('text/plain', `${location.origin}/${encodeURIComponent(rec.slug)}/`);
                    } catch {}
                    row.setAttribute('data-dragging', '');
                });
                row.addEventListener('dragend', () => {
                    draggedDrawerRoom = null;
                    row.removeAttribute('data-dragging');
                    clearTileDropHighlights();
                });
                row.addEventListener('click', () => {
                    if (mvState.tiles.some((t) => t.slug === rec.slug)) removeMultiViewTile(rec.slug);
                    else addMultiViewTile(rec.slug, rec.label);
                });
                rowMap.set(item.slug, rec);
            } else {
                rec.label = item.label;
                if (rec.row.hasAttribute('data-selected') !== item.selected) {
                    rec.row.toggleAttribute('data-selected', item.selected);
                }
                if (rec.nameEl.textContent !== item.label) {
                    rec.nameEl.textContent = item.label;
                }
                if (rec.subEl.textContent !== item.subText) {
                    rec.subEl.textContent = item.subText;
                }
                if (rec.arBtn.hidden !== !showArToggle) {
                    rec.arBtn.hidden = !showArToggle;
                }
                if (showArToggle) {
                    if (rec.arBtn.textContent !== arBtnText) rec.arBtn.textContent = arBtnText;
                    if (rec.arBtn.title !== arBtnTitle) rec.arBtn.title = arBtnTitle;
                    if (rec.arBtn.hasAttribute('data-excluded') !== excluded) {
                        rec.arBtn.toggleAttribute('data-excluded', excluded);
                        rec.arBtn.setAttribute('aria-pressed', String(excluded));
                    }
                }
                if (rec.badgeEl.textContent !== badgeText) {
                    rec.badgeEl.textContent = badgeText;
                }
                const top = newImageTops.get(item.slug);
                if (top !== undefined) {
                    if (listH <= 0 || (top + 56 >= viewTop && top <= viewBot)) {
                        preloadDrawerRowImage(rec, item.imgUrl);
                    } else {
                        rec.pendingImgUrl = item.imgUrl;
                    }
                }
            }
        }

        let cursor = container.firstElementChild;
        for (const item of items) {
            const rec = rowMap.get(item.slug);
            if (!rec) continue;
            if (rec.row === cursor) {
                cursor = cursor.nextElementSibling;
            } else {
                container.insertBefore(rec.row, cursor);
            }
        }
    }

    function matchesDrawerQuery(query, name, tags = [], subject = '') {
        if (!query) return true;
        const clean = query.startsWith('#') ? query.slice(1) : query;
        if (!clean) return true;
        if (String(name || '').toLowerCase().includes(clean)) return true;
        if (Array.isArray(tags) && tags.some((t) => String(t).toLowerCase().includes(clean))) return true;
        if (subject && String(subject).toLowerCase().includes(clean)) return true;
        return false;
    }

    function renderMvDrawerList() {
        if (drawerRenderRaf) {
            cancelAnimationFrame(drawerRenderRaf);
            drawerRenderRaf = 0;
        }
        const activeSlugs = new Set(mvState.tiles.map((t) => t.slug));
        const query = mvState.searchQuery;

        // Section 1: Open Browser Tabs
        const uniqueOpenTabs = [];
        const seenTabSlugs = new Set();
        if (room) {
            seenTabSlugs.add(room);
            uniqueOpenTabs.push({ slug: room, label: roomDisplayName || room, icon: getRoomStatusIcon(), isSelf: true });
        }
        for (const info of remoteOpenTabs.values()) {
            if (!seenTabSlugs.has(info.slug)) {
                seenTabSlugs.add(info.slug);
                uniqueOpenTabs.push({ ...info, isSelf: false });
            }
        }
        const filteredOpenTabs = uniqueOpenTabs.filter((tabInfo) => {
            const statusInfo = resolveEffectiveRoomStatus(tabInfo.slug, iconToStatusString(tabInfo.icon), false);
            if (mvState.onlyPublic && !statusInfo.streamable && !activeSlugs.has(tabInfo.slug)) return false;
            return matchesDrawerQuery(query, tabInfo.label);
        });

        openTabsSection.hidden = filteredOpenTabs.length === 0;
        followedHdr.style.marginTop = filteredOpenTabs.length > 0 ? '10px' : '2px';
        if (filteredOpenTabs.length > 0) {
            const desiredOpenTitle = filteredOpenTabs.length !== uniqueOpenTabs.length
                ? t('drawer.openTabsFiltered', { shown: filteredOpenTabs.length, total: uniqueOpenTabs.length })
                : t('drawer.openTabsTitle', { count: uniqueOpenTabs.length });
            if (openTabsTitleEl.textContent !== desiredOpenTitle) openTabsTitleEl.textContent = desiredOpenTitle;
            currentUnaddedOpenTabs = filteredOpenTabs.filter((tab) => !activeSlugs.has(tab.slug));
            openTabsAddAllBtn.hidden = !(currentUnaddedOpenTabs.length > 0 && mvState.tiles.length < MAX_MV_TILES);

            const openItems = filteredOpenTabs.map((tabInfo) => {
                const statusInfo = resolveEffectiveRoomStatus(tabInfo.slug, iconToStatusString(tabInfo.icon), false);
                return {
                    slug: tabInfo.slug,
                    label: tabInfo.label,
                    selected: activeSlugs.has(tabInfo.slug),
                    imgUrl: `https://thumb.live.mmcdn.com/riw/${tabInfo.slug}.jpg`,
                    subText: `${statusInfo.icon} ${statusInfo.text} · ${tabInfo.isSelf ? t('drawer.thisTab') : t('drawer.openTab')}`,
                };
            });
            syncDrawerRows(openTabsRowsEl, openTabRowMap, openItems);
        }

        // Section 2: Online Followed Cams
        const followedItems = [];
        const seenFollowed = new Set();
        for (const item of followedRoomsCache) {
            const slug = String(item.username || '').toLowerCase();
            if (!slug || seenFollowed.has(slug)) continue;
            seenFollowed.add(slug);
            const statusInfo = resolveEffectiveRoomStatus(slug, item.current_show || item.label, item.has_password);
            const selected = activeSlugs.has(slug);
            if (mvState.onlyPublic && !statusInfo.streamable && !selected) continue;
            if (!matchesDrawerQuery(query, item.username, item.tags, item.room_subject)) continue;
            followedItems.push({
                slug,
                label: item.username,
                selected,
                showAutoReplaceToggle: true,
                imgUrl: item.img || `https://thumb.live.mmcdn.com/riw/${slug}.jpg`,
                subText: `${statusInfo.icon} ${statusInfo.text} · ${t('drawer.viewers', { count: Number(item.num_users || 0).toLocaleString() })}`,
            });
        }

        const totalFollowed = followedRoomsCache.length;
        const desiredFollowedTitle = (mvState.onlyPublic || query) && totalFollowed > 0
            ? t('drawer.followedFiltered', { shown: followedItems.length, total: totalFollowed })
            : t('drawer.followedTitle', { count: totalFollowed });
        if (followedTitleEl.textContent !== desiredFollowedTitle) followedTitleEl.textContent = desiredFollowedTitle;

        const fillTarget = mvState.tiles.length < 4 ? 4 : MAX_MV_TILES;
        const desiredTopText = t('drawer.fillTo', { target: fillTarget });
        if (followedTopBtn.textContent !== desiredTopText) followedTopBtn.textContent = desiredTopText;
        followedTopBtn.hidden = !(totalFollowed > 0 && mvState.tiles.length < MAX_MV_TILES);

        if (totalFollowed === 0) {
            followedEmptyNote.textContent = t('drawer.emptyFollowed');
            followedEmptyNote.hidden = false;
        } else if (followedItems.length === 0) {
            followedEmptyNote.textContent = t('drawer.emptyFiltered');
            followedEmptyNote.hidden = false;
        } else {
            followedEmptyNote.hidden = true;
        }
        syncDrawerRows(followedRowsEl, followedRowMap, followedItems);
    }

    function pauseUnderlyingSingleRoom() {
        pausedForMultiView = true;
        const vid = live?.video || (room ? document.querySelector('#chat-player video, video#chat-player') : null);
        if (vid) {
            pausedUnderlying = {
                video: vid,
                wasPaused: vid.paused,
                muted: vid.muted,
                volume: vid.volume,
            };
            vid.muted = true;
            vid.pause();
            syncSharedAudioContextIdle();
        }
    }

    function resumeUnderlyingSingleRoom() {
        pausedForMultiView = false;
        if (pausedUnderlying?.video?.isConnected) {
            const { video, wasPaused, muted, volume } = pausedUnderlying;
            video.muted = muted;
            video.volume = volume;
            if (!wasPaused && room && !hasBlockingRoomStatus()) {
                video.play().catch(() => {});
            }
            if (live?.video === video) {
                live.lastProgress = performance.now();
                live.stoppedSince = null;
            }
        }
        pausedUnderlying = null;
    }

    function openMultiView(seedRooms = null, options = {}) {
        if (!document.body) return;
        const {
            fromUrl = false,
            layout = null,
            focusedSlug = null,
            drawerOpen = null,
            pinnedSlugs = null,
            returnUrl = null,
            originRoom = null,
        } = options;
        stopPreview();
        hideCardMvButton();
        closeTagContextMenu();
        if (!style?.isConnected) style = GM_addStyle(CSS);
        if (!mvRoot.isConnected) document.body.append(mvRoot);

        const wasOpen = mvState.open;
        if (!wasOpen) {
            const addrRoom = roomFromAddress();
            mvOriginRoom = originRoom || addrRoom || null;
            const stripped = stripMvParamsFromUrl(location.href);
            mvReturnUrl = (typeof returnUrl === 'string' && returnUrl.startsWith('/'))
                ? returnUrl
                : (fromUrl && addrRoom ? '/followed-cams/' : stripped);
            pendingMvHistoryPush = !fromUrl;
            pauseUnderlyingSingleRoom();
        }
        mvState.open = true;
        mvRoot.hidden = false;
        mvStageResizeObserver?.observe(mvStage);
        setAttr(document.documentElement, 'data-fpv-mv-open', true);

        const seeds = [];
        if (Array.isArray(seedRooms)) {
            seeds.push(...seedRooms);
        } else {
            const queued = loadPendingQueue();
            if (queued.length > 0) {
                seeds.push(...queued);
                savePendingQueue([]);
            }
            if (room && !seeds.some((s) => s.slug === room)) {
                seeds.unshift({ slug: room, label: roomDisplayName || room });
            }
        }

        suppressMvUrlSync = true;
        try {
            const pinnedSet = new Set(Array.isArray(pinnedSlugs) ? pinnedSlugs.map((s) => String(s || '').toLowerCase()) : []);
            for (const item of seeds) {
                if (mvState.tiles.length >= MAX_MV_TILES) break;
                addMultiViewTile(item.slug, item.label, { deferSync: true });
            }
            if (pinnedSet.size > 0) {
                for (const tile of mvState.tiles) {
                    if (pinnedSet.has(tile.slug)) tile.pinned = true;
                }
            }
        } finally {
            suppressMvUrlSync = false;
        }

        if ((layout === 'focus' || layout === 'solo') && mvState.tiles.length >= 2) {
            mvState.layout = layout;
            const targetSlug = (focusedSlug && mvState.tiles.some((t) => t.slug === focusedSlug))
                ? focusedSlug
                : mvState.tiles[0]?.slug || null;
            if (targetSlug) {
                mvState.focusedSlug = targetSlug;
                mvState.activeSlug = targetSlug;
            }
        }

        mvState.drawerBeforeSolo = null;
        mvState.drawerOpen = typeof drawerOpen === 'boolean'
            ? drawerOpen
            : (mvState.layout === 'solo' ? false : mvState.tiles.length < 2);
        if (mvState.drawerOpen) refreshMvSources();
        else if (mvState.tiles.length === 0) fetchFollowedOnlineRooms();
        if (mvState.tiles.length > 0) {
            scheduleFollowStateCheck(mvState.tiles.map((t) => t.slug), { force: true });
        }
        syncMultiViewStage();
        if (mvState.layout === 'solo') bumpSoloUiActivity();
        syncCardBadgesAndBars();
        syncHudPlacement();
    }

    function closeMultiView(options = {}) {
        if (!mvState.open) return;
        const { fromPopState = false, willReopen = false } = options;
        const closedCount = mvState.tiles.length;
        if (closedCount > 0) saveLastMvSession();

        pendingMvHistoryPush = false;
        hoveredMvTile = null;
        clearSoloUiIdle();
        if (focusLayoutRaf) {
            cancelAnimationFrame(focusLayoutRaf);
            focusLayoutRaf = 0;
        }
        if (levelCapResizeTimer) {
            clearTimeout(levelCapResizeTimer);
            levelCapResizeTimer = 0;
        }
        if (levelCapRaf) {
            cancelAnimationFrame(levelCapRaf);
            levelCapRaf = 0;
        }
        if (drawerScrollRaf) {
            cancelAnimationFrame(drawerScrollRaf);
            drawerScrollRaf = 0;
        }
        mvStageResizeObserver?.disconnect();
        clearFocusStageLayout();
        for (const tile of mvState.tiles) {
            abortTileAutoReplace(tile);
            destroyTileStream(tile);
            disposeAudioGraph(tile.video);
            clearTimeout(tile.volTimer);
            tile.el.remove();
        }
        mvState.tiles = [];
        mvState.open = false;
        mvState.layout = 'grid';
        mvState.drawerOpen = false;
        mvState.drawerBeforeSolo = null;
        mvState.activeSlug = null;
        mvState.focusedSlug = null;
        mvState.audioSlug = null;
        syncSoloMouseListener();
        mvRoot.hidden = true;
        setAttr(document.documentElement, 'data-fpv-mv-open', false);
        mvRoot.removeAttribute('data-layout');
        mvRoot.removeAttribute('data-drawer-open');
        hud.removeAttribute('data-mv-solo');
        followedFetchController?.abort();
        followedFetchController = null;
        followedFetchPromise = null;
        statusProbeController?.abort();
        clearHostStateIfOwned();

        if (mvStandaloneShell && !willReopen) {
            const restoreTarget = mvReturnUrl || '/followed-cams/';
            mvOriginRoom = null;
            mvReturnUrl = null;
            if (!fromPopState) {
                location.assign(restoreTarget);
            } else {
                location.reload();
            }
            return;
        }

        if (!fromPopState) {
            const restoreTarget = mvReturnUrl || '/followed-cams/';
            lastClosedReturnUrl = mvReturnUrl;
            lastClosedOriginRoom = mvOriginRoom;
            if (location.pathname + location.search + location.hash !== restoreTarget) {
                isUpdatingMvUrl = true;
                try {
                    if (closedCount > 0) {
                        const prevState = (history.state && typeof history.state === 'object') ? history.state : {};
                        history.replaceState(
                            { ...prevState, fpvMv: true, returnUrl: mvReturnUrl, originRoom: mvOriginRoom },
                            '',
                            location.pathname + location.search + location.hash
                        );
                        history.pushState({ fpvMvClosed: true }, '', restoreTarget);
                    } else {
                        history.replaceState(null, '', restoreTarget);
                    }
                } catch {} finally {
                    isUpdatingMvUrl = false;
                }
            }
            if (closedCount > 0) {
                showToast(
                    closedCount === 1
                        ? t('toast.mvClosedUndoSingle')
                        : t('toast.mvClosedUndo', { count: closedCount }),
                    3600
                );
            }
        }
        mvOriginRoom = null;
        mvReturnUrl = null;

        resumeUnderlyingSingleRoom();
        window.dispatchEvent(new Event('resize'));
        syncCardBadgesAndBars();
        update();
        updateList();
        syncHudPlacement();
    }

    const ROOM_UI_IDLE_MS = 2200;
    let roomIdleTimer = null;
    let roomIdleActive = false;
    let roomMouseListenerAttached = false;
    let lastRoomMouseBumpAt = 0;

    function clearRoomUiIdle() {
        if (roomIdleTimer !== null) {
            clearTimeout(roomIdleTimer);
            roomIdleTimer = null;
        }
        if (roomIdleActive) {
            roomIdleActive = false;
            document.documentElement?.removeAttribute('data-fpv-room-idle');
        }
    }

    function setRoomUiIdleNow() {
        if (roomIdleTimer !== null) {
            clearTimeout(roomIdleTimer);
            roomIdleTimer = null;
        }
        if (!shown || mvState.open) return;
        if (!filterPanel.hidden || !settingsBackdrop.hidden) return;
        if (hud.matches(':hover') || roomIdentityEl.matches(':hover') || roomSubjectEl.matches(':hover')) return;
        if (!roomIdleActive) {
            roomIdleActive = true;
            document.documentElement?.setAttribute('data-fpv-room-idle', '');
        }
    }

    function bumpRoomUiActivity(fromMouseMove = false, delayMs = ROOM_UI_IDLE_MS) {
        if (!shown || mvState.open) {
            clearRoomUiIdle();
            return;
        }
        const now = performance.now();
        if (fromMouseMove && !roomIdleActive && roomIdleTimer !== null && now - lastRoomMouseBumpAt < 250) {
            return;
        }
        lastRoomMouseBumpAt = now;
        if (roomIdleTimer !== null) {
            clearTimeout(roomIdleTimer);
            roomIdleTimer = null;
        }
        const wasIdle = roomIdleActive;
        if (roomIdleActive) {
            roomIdleActive = false;
            document.documentElement?.removeAttribute('data-fpv-room-idle');
        }
        if (room && (wasIdle || !fromMouseMove)) {
            refreshRoomSubject(room);
        }
        if (!filterPanel.hidden || !settingsBackdrop.hidden) return;
        roomIdleTimer = setTimeout(() => {
            roomIdleTimer = null;
            setRoomUiIdleNow();
        }, delayMs);
    }

    function onRoomMouseMove() {
        bumpRoomUiActivity(true);
    }

    function onRoomMouseLeave() {
        if (!shown || mvState.open) return;
        if (!filterPanel.hidden || !settingsBackdrop.hidden) return;
        if (roomIdleTimer !== null) {
            clearTimeout(roomIdleTimer);
            roomIdleTimer = null;
        }
        roomIdleTimer = setTimeout(() => {
            roomIdleTimer = null;
            setRoomUiIdleNow();
        }, 250);
    }

    function syncRoomUiMouseListener() {
        const want = Boolean(shown && !mvState.open);
        if (want === roomMouseListenerAttached) return;
        roomMouseListenerAttached = want;
        if (want) {
            document.addEventListener('mousemove', onRoomMouseMove, { passive: true });
            document.documentElement?.addEventListener('mouseleave', onRoomMouseLeave, { passive: true });
            bumpRoomUiActivity(false);
        } else {
            document.removeEventListener('mousemove', onRoomMouseMove);
            document.documentElement?.removeEventListener('mouseleave', onRoomMouseLeave);
            clearRoomUiIdle();
        }
    }

    function syncHudAutoHideState() {
        const effectiveHidden = Boolean(
            mvState.open
            && mvHudAutoHide
            && !mvState.drawerOpen
            && mvState.tiles.length > 0
        );
        const panelOpen = !filterPanel.hidden || !settingsBackdrop.hidden;
        if (!effectiveHidden) {
            clearTimeout(hudPeekTimer);
            hudPeekTimer = 0;
            hudPeekOpen = false;
        }
        const peeking = effectiveHidden && (hudPeekOpen || panelOpen);
        setAttr(mvRoot, 'data-hud-hidden', effectiveHidden);
        setAttr(hud, 'data-hud-hidden', effectiveHidden);
        setAttr(hud, 'data-hud-peek', peeking);
        if (hudRevealEl.hidden !== !effectiveHidden) hudRevealEl.hidden = !effectiveHidden;
        setAttr(hudRevealEl, 'title', t('hud.revealTitle'));
        setAttr(hudRevealEl, 'data-hud-peek', peeking);
        if (effectiveHidden && !hudRevealEl.isConnected && document.body) {
            document.body.append(hudRevealEl);
        } else if (!effectiveHidden && hudRevealEl.isConnected) {
            hudRevealEl.remove();
        }
        if (shown && !mvState.open) {
            if (panelOpen) clearRoomUiIdle();
            else if (!roomIdleActive && roomIdleTimer === null) bumpRoomUiActivity(false);
        }
    }

    function openHudPeek() {
        if (!mvState.open || !mvHudAutoHide) return;
        clearTimeout(hudPeekTimer);
        hudPeekTimer = 0;
        if (!hudPeekOpen) {
            hudPeekOpen = true;
            syncHudAutoHideState();
        }
    }

    function scheduleHudPeekClose() {
        clearTimeout(hudPeekTimer);
        hudPeekTimer = setTimeout(() => {
            hudPeekTimer = 0;
            if (!filterPanel.hidden || !settingsBackdrop.hidden || mvState.drawerOpen) return;
            if (hud.matches(':hover') || hudRevealEl.matches(':hover')) return;
            hudPeekOpen = false;
            syncHudAutoHideState();
        }, 320);
    }

    function toggleMvHudAutoHide() {
        if (!mvState.open || mvState.tiles.length === 0) return;
        mvHudAutoHide = !mvHudAutoHide;
        GM_setValue(MV_HUD_AUTOHIDE_KEY, mvHudAutoHide);
        clearTimeout(hudPeekTimer);
        hudPeekTimer = 0;
        hudPeekOpen = false;
        syncHudButtons();
        showToast(mvHudAutoHide ? t('toast.hudHidden') : t('toast.hudPinned'));
    }

    mvHudHideBtn.addEventListener('click', () => toggleMvHudAutoHide());
    hudRevealEl.addEventListener('mouseenter', openHudPeek);
    hudRevealEl.addEventListener('click', openHudPeek);
    hudRevealEl.addEventListener('mouseleave', scheduleHudPeekClose);
    hud.addEventListener('mouseenter', () => {
        openHudPeek();
        bumpRoomUiActivity(false);
    });
    hud.addEventListener('mouseleave', () => {
        scheduleHudPeekClose();
        if (shown && !mvState.open) bumpRoomUiActivity(false, 1200);
    });
    roomIdentityEl.addEventListener('mouseenter', () => bumpRoomUiActivity(false));
    roomIdentityEl.addEventListener('mouseleave', () => {
        if (shown && !mvState.open) bumpRoomUiActivity(false, 1200);
    });
    roomSubjectEl.addEventListener('mouseenter', () => {
        const fits = roomSubjectTextEl.scrollHeight <= roomSubjectTextEl.clientHeight + 1
            && roomSubjectTextEl.scrollWidth <= roomSubjectTextEl.clientWidth + 1;
        setAttr(roomSubjectEl, 'data-full', fits);
        bumpRoomUiActivity(false);
        if (room) refreshRoomSubject(room);
    });
    roomSubjectEl.addEventListener('mouseleave', () => {
        if (shown && !mvState.open) bumpRoomUiActivity(false, 1200);
    });

    function updateTileSubjectUi(tile) {
        if (!tile) return;
        const text = getCachedRoomSubject(tile.slug);
        if (!text) {
            if (!tile.subjectPill.hidden) tile.subjectPill.hidden = true;
            return;
        }
        setText(tile.subjectText, text);
        setText(tile.subjectTip, text);
        if (tile.subjectPill.hidden) tile.subjectPill.hidden = false;
    }

    function syncRoomSubjectUi() {
        const showSingleFull = Boolean(!mvState.open && room && shown);
        if (!showSingleFull) {
            if (!roomSubjectEl.hidden) roomSubjectEl.hidden = true;
            return;
        }
        const text = getCachedRoomSubject(room);
        if (!text) {
            if (!roomSubjectEl.hidden) roomSubjectEl.hidden = true;
            refreshRoomSubject(room);
            return;
        }
        setText(roomSubjectTextEl, text);
        setText(roomSubjectTipEl, text);
        if (roomSubjectEl.hidden) roomSubjectEl.hidden = false;
    }

    function syncAllVisibleSubjects() {
        if (mvState.open) {
            for (const tile of mvState.tiles) updateTileSubjectUi(tile);
        } else {
            syncRoomSubjectUi();
        }
    }

    onRoomSubjectUpdated = (slug) => {
        if (mvState.open) {
            for (const tile of mvState.tiles) {
                if (tile.slug === slug) updateTileSubjectUi(tile);
            }
        } else if (room === slug) {
            syncRoomSubjectUi();
        }
    };

    function syncRoomVolumeUi() {
        const showRoomControls = Boolean(shown && live?.video && room && !mvState.open);
        roomVolWrap.hidden = !showRoomControls;
        if (!showRoomControls) return;
        const vol = getRoomFilter(room).vol;
        const isMuted = Boolean(live.video.muted) || vol === 0;
        roomMuteBtn.textContent = isMuted ? '🔇' : '🔊';
        roomMuteBtn.title = t('hud.roomMuteTitle');
        if (document.activeElement !== roomVolSlider && roomVolSlider.value !== String(vol)) {
            roomVolSlider.value = String(vol);
        }
        roomVolSlider.toggleAttribute('data-boost', vol > 100);
        roomVolSlider.title = t('hud.roomVolumeTitle', { vol });
        roomVolVal.textContent = `${vol}%`;
        roomVolVal.toggleAttribute('data-boost', vol > 100);
        roomVolVal.title = t('filter.dblClickReset');
    }

    function syncHudButtons() {
        const mvOpen = mvState.open;
        setAttr(hud, 'data-mv-open', mvOpen);
        const remoteHost = mvOpen ? null : getRemoteHost();
        const queue = mvOpen ? [] : loadPendingQueue();

        // Single-room fullscreen Follow & Volume controls
        const showSingleFull = Boolean(!mvOpen && room && shown);
        if (roomIdentityEl.hidden !== !showSingleFull) roomIdentityEl.hidden = !showSingleFull;
        if (roomFollowBtn.hidden !== !showSingleFull) roomFollowBtn.hidden = !showSingleFull;
        if (showSingleFull) {
            if (!knownFollowStates.has(room)) scheduleFollowStateCheck([room]);
            const followState = knownFollowStates.get(room);
            const isFollowing = followState === true;
            const isBusy = followBusySlugs.has(room);
            const label = roomDisplayName || room;
            setText(roomNameEl, label);
            setAttr(roomFollowBtn, 'data-following', isFollowing);
            setAttr(roomFollowBtn, 'data-follow-unknown', followState === undefined);
            setAttr(roomFollowBtn, 'data-busy', isBusy);
            setAttr(roomFollowBtn, 'aria-pressed', String(isFollowing));
            setAttr(roomFollowBtn, 'title', followState === undefined
                ? t('tile.followLoadingTitle')
                : (isFollowing
                    ? t('tile.unfollowTitle', { label })
                    : t('tile.followTitle', { label })));
        }
        syncRoomVolumeUi();
        syncRoomSubjectUi();

        // Single-room buttons (visible in a room when Multi-View is NOT open here)
        const hideSingleBtns = mvOpen || !room;
        if (sendMvBtn.hidden !== hideSingleBtns) sendMvBtn.hidden = hideSingleBtns;
        if (openMvBtn.hidden !== hideSingleBtns) openMvBtn.hidden = hideSingleBtns;
        if (!hideSingleBtns) {
            if (remoteHost) {
                const alreadyInRemote = Array.isArray(remoteHost.rooms) && remoteHost.rooms.some((r) => r.slug === room);
                setText(sendMvBtn, alreadyInRemote ? t('hud.inMv') : t('hud.sendToMv'));
                setAttr(sendMvBtn, 'title', alreadyInRemote
                    ? t('hud.removeFromRemoteTitle')
                    : t('hud.sendToRemoteTitle'));
                setAttr(sendMvBtn, 'data-active', alreadyInRemote);
            } else {
                const inQueue = queue.some((q) => q.slug === room);
                setText(sendMvBtn, inQueue ? t('hud.inQueue', { count: queue.length }) : t('hud.addToQueue'));
                setAttr(sendMvBtn, 'title', t('hud.queueTitle'));
                setAttr(sendMvBtn, 'data-active', inQueue);
            }
            setAttr(openMvBtn, 'title', queue.length > 0
                ? t('hud.openMvQueuedTitle', { count: queue.length })
                : t('hud.openMvTitle'));
        }

        // Multi-View mode buttons
        const tileCount = mvState.tiles.length;
        const isSolo = mvOpen && mvState.layout === 'solo' && tileCount >= 2;
        setAttr(hud, 'data-mv-solo', isSolo);
        const hideHudHideBtn = !mvOpen || tileCount === 0;
        if (mvHudHideBtn.hidden !== hideHudHideBtn) mvHudHideBtn.hidden = hideHudHideBtn;
        const wantHideIcon = mvHudAutoHide ? 'none' : '';
        const wantPinIcon = mvHudAutoHide ? '' : 'none';
        if (hudHideIcon.style.display !== wantHideIcon) hudHideIcon.style.display = wantHideIcon;
        if (hudPinIcon.style.display !== wantPinIcon) hudPinIcon.style.display = wantPinIcon;
        setAttr(mvHudHideBtn, 'data-active', mvHudAutoHide);
        setAttr(mvHudHideBtn, 'title', mvHudAutoHide ? t('hud.pinBarTitle') : t('hud.hideBarTitle'));
        syncHudAutoHideState();
        const hideLayoutBtn = !mvOpen || tileCount < 2;
        if (mvLayoutBtn.hidden !== hideLayoutBtn) mvLayoutBtn.hidden = hideLayoutBtn;
        const gridLabel = tileCount >= 10
            ? '3+4+3 Grid'
            : (tileCount >= 7 ? '3×3 Grid' : (tileCount >= 5 ? '3×2 Grid' : '2×2 Grid'));
        if (isSolo) {
            setText(mvLayoutBtn, t('hud.layoutBackToGrid', { grid: gridLabel }));
            setAttr(mvLayoutBtn, 'title', t('hud.layoutBackToGridTitle', { grid: gridLabel }));
        } else {
            setText(mvLayoutBtn, mvState.layout === 'focus'
                ? t('hud.layoutFocus', { others: tileCount - 1 })
                : t('hud.layoutGrid', { grid: gridLabel }));
            setAttr(mvLayoutBtn, 'title', t('hud.layoutSwitchTitle', { grid: gridLabel, others: Math.max(1, tileCount - 1) }));
        }
        setAttr(mvLayoutBtn, 'data-active', mvState.layout === 'focus' || isSolo);

        if (mvDrawerBtn.hidden !== !mvOpen) mvDrawerBtn.hidden = !mvOpen;
        setText(mvDrawerBtn, t('hud.drawerBtn', { count: mvState.tiles.length, max: MAX_MV_TILES }));
        setAttr(mvDrawerBtn, 'title', t('hud.drawerBtnTitle'));
        setAttr(mvDrawerBtn, 'data-active', mvState.drawerOpen);

        if (mvCloseBtn.hidden !== !mvOpen) mvCloseBtn.hidden = !mvOpen;
        setText(mvCloseBtn, t('hud.closeMv'));
        setAttr(mvCloseBtn, 'title', t('hud.closeMvTitle'));
        setAttr(filterBtn, 'title', t('filter.btnTitle'));
        setAttr(settingsBtn, 'title', t('hud.settingsTitle'));
        const hideToggle = !live || mvOpen;
        if (toggle.hidden !== hideToggle) toggle.hidden = hideToggle;
        const isFullPageActive = Boolean(live && enabled && !mvOpen);
        const wantExp = isFullPageActive ? 'none' : '';
        const wantCol = isFullPageActive ? '' : 'none';
        if (toggleExpandIcon.style.display !== wantExp) toggleExpandIcon.style.display = wantExp;
        if (toggleCollapseIcon.style.display !== wantCol) toggleCollapseIcon.style.display = wantCol;
        setAttr(toggle, 'data-active', isFullPageActive);
        setAttr(toggle, 'title', isFullPageActive
            ? t('hud.fullPageExitTitle')
            : t('hud.fullPageEnterTitle'));
    }

    roomFollowBtn.addEventListener('click', () => {
        if (!room || mvState.open) return;
        toggleFollowRoom(room, roomDisplayName || room);
    });
    roomMuteBtn.addEventListener('click', () => {
        if (!live?.video || !room || mvState.open) return;
        const curVol = getRoomFilter(room).vol;
        const willUnmute = live.video.muted || curVol === 0;
        if (willUnmute) {
            if (curVol === 0) setRoomVolume(room, 50, false);
            live.video.muted = false;
            applyAudioFilter(live.video, room, { fromUserGesture: true });
        } else {
            live.video.muted = true;
            syncSharedAudioContextIdle();
        }
        syncRoomVolumeUi();
    });
    roomVolSlider.addEventListener('input', () => {
        if (!room || mvState.open) return;
        const v = Number(roomVolSlider.value);
        if (v > 100) ensureAudioContext();
        if (v > 0 && live?.video?.muted) live.video.muted = false;
        setRoomVolume(room, v, false);
    });
    roomVolSlider.addEventListener('change', () => {
        if (!room || mvState.open) return;
        setRoomVolume(room, Number(roomVolSlider.value), true);
    });
    const resetRoomVol = () => {
        if (!room || mvState.open) return;
        setRoomVolume(room, 100, true);
    };
    roomVolSlider.addEventListener('dblclick', resetRoomVol);
    roomVolVal.addEventListener('dblclick', resetRoomVol);
    roomVolWrap.addEventListener('wheel', (event) => {
        if (!room || mvState.open) return;
        event.preventDefault();
        const delta = event.deltaY < 0 ? 5 : -5;
        const nextVol = Math.min(200, Math.max(0, getRoomFilter(room).vol + delta));
        if (nextVol > 100) ensureAudioContext();
        if (nextVol > 0 && live?.video?.muted) live.video.muted = false;
        setRoomVolumeByWheel(room, nextVol);
    }, { passive: false });

    sendMvBtn.addEventListener('click', () => {
        if (!room) return;
        sendOrQueueRoom(room, roomDisplayName || room, { allowToggleOff: true });
        syncHudButtons();
    });
    openMvBtn.addEventListener('click', () => openMultiView());
    listMvBtn.addEventListener('click', () => openMultiView());
    mvLayoutBtn.addEventListener('click', () => {
        if (mvState.tiles.length < 2) return;
        if (mvState.layout === 'solo') {
            exitMultiViewSolo('grid');
            return;
        }
        mvState.layout = mvState.layout === 'grid' ? 'focus' : 'grid';
        if (mvState.layout === 'focus' && !mvState.focusedSlug) {
            mvState.focusedSlug = mvState.activeSlug || mvState.tiles[0]?.slug || null;
        }
        syncMultiViewStage();
    });
    mvDrawerBtn.addEventListener('click', () => {
        mvState.drawerOpen = !mvState.drawerOpen;
        if (mvState.drawerOpen) refreshMvSources();
        else statusProbeController?.abort();
        syncMultiViewStage();
        if (mvState.layout === 'solo') bumpSoloUiActivity();
    });
    mvCloseBtn.addEventListener('click', () => closeMultiView());
    mvRoot.addEventListener('pointerdown', () => bumpSoloUiActivity(false), { passive: true });
    hud.addEventListener('mouseenter', () => bumpSoloUiActivity(false));

    function updateTileStatsUi(tile) {
        if (!tile || tile.state !== 'live') return;
        const stats = collectVideoStats(tile.video, tile.hls);
        if (!stats) return;
        setText(tile.statsLabel, stats.compactText);
        setText(tile.statsTip, stats.detailText);
        setAttr(tile.statsPill, 'data-warn', stats.warn);
        if (tile.statsPill.hidden) tile.statsPill.hidden = false;
    }

    // Periodic Multi-View stream health, stall recovery & private-show auto-reconnect
    function checkMultiViewHealth() {
        if (!mvState.open) {
            announceThisRoomTab(false);
            return;
        }
        publishHostState({ heartbeat: true });
        const now = performance.now();
        if (mvState.drawerOpen && !document.hidden && now - lastDrawerRefreshAt >= 20000) {
            refreshMvSources();
        }
        const soloVisible = mvState.layout === 'solo' && !mvRoot.hasAttribute('data-solo-idle');
        for (const tile of [...mvState.tiles]) {
            // The tile that provides the sound keeps playing behind Solo and needs the same checks.
            const hiddenBySolo = tile.soloSuspended
                || (mvState.layout === 'solo' && tile.slug !== mvState.focusedSlug && tile.slug !== mvState.audioSlug);
            if (!document.hidden && !hiddenBySolo && !tile.video.paused) {
                const curTime = tile.video.currentTime;
                if (curTime !== tile.lastTime) {
                    tile.lastTime = curTime;
                    tile.lastProgress = now;
                    if (tile.state !== 'live' && tile.video.videoWidth > 0) {
                        setTileStatus(tile, 'live');
                    }
                }
            }
            if (!document.hidden && !hiddenBySolo
                && (hoveredMvTile === tile || (soloVisible && tile.slug === mvState.focusedSlug))) {
                refreshRoomSubject(tile.slug);
            }
            if (tile.state === 'live') {
                if (!document.hidden && !hiddenBySolo) {
                    if (hoveredMvTile === tile || (soloVisible && tile.slug === mvState.focusedSlug)) {
                        updateTileStatsUi(tile);
                    }
                    if (now - tile.lastProgress > MV_STALL_MS && now - tile.lastPollAt > 5000) {
                        checkTileRemoteStatus(tile);
                    }
                } else if (document.hidden && now - tile.lastPollAt >= 20000) {
                    verifyBackgroundTileStatus(tile);
                }
            } else if (tile.state === 'connecting') {
                if (!tile.statsPill.hidden) tile.statsPill.hidden = true;
                if (document.hidden && tile.streamPrepared && now - tile.lastPollAt >= 20000) {
                    verifyBackgroundTileStatus(tile);
                } else if (!document.hidden && !hiddenBySolo
                    && now - tile.connectStartedAt >= MV_CONNECT_TIMEOUT_MS
                    && now - tile.lastPollAt >= 5000) {
                    checkTileRemoteStatus(tile);
                }
            } else {
                if (!tile.statsPill.hidden) tile.statsPill.hidden = true;
                const pollInterval = (tile.state === 'private' || tile.state === 'retry')
                    ? PRIVATE_POLL_MS
                    : MV_UNAVAILABLE_POLL_MS;
                const backoffReady = now >= (tile.reconnectAfter || 0);
                // A broken stream follows its own backoff, everything else the regular interval.
                if (backoffReady && (isWaitingForReconnect(tile) || now - tile.lastPollAt >= pollInterval)) {
                    checkTileRemoteStatus(tile);
                }
            }
            if (mvState.autoReplace
                && tile.unavailableSince !== null
                && !tile.autoReplacing
                && tile.state !== 'live'
                && tile.state !== 'connecting'
                && !tile.streamPrepared) {
                if (tile.pinned) {
                    refreshTileStatusDisplay(tile, now);
                } else {
                    const limitMs = tile.unavailableReason === 'offline'
                        ? getAutoReplaceOfflineMs()
                        : getAutoReplacePrivateMs();
                    if (now - tile.unavailableSince >= limitMs) {
                        autoReplaceTileWithFollowed(tile);
                    } else {
                        refreshTileStatusDisplay(tile, now);
                    }
                }
            }
        }
    }

    onLocaleOrTimersChanged = ({ localeChanged = false, timersChanged = false } = {}) => {
        if (localeChanged) {
            sizeControl.title = t('list.cardWidthTitle');
            sizeSlider.setAttribute('aria-label', t('list.cardWidthAria'));
            listMvBtn.title = t('list.openMvTitle');
            listSettingsBtn.title = t('list.settingsTitle');
            queueOpenBtn.textContent = t('queue.openHere');
            queueClearBtn.title = t('queue.clearTitle');
            mvDrawerRefreshBtn.title = t('drawer.refreshTitle');
            mvAddInput.placeholder = t('drawer.addPlaceholder');
            mvSearchInput.placeholder = t('drawer.filterPlaceholder');
            mvSearchClearBtn.title = t('drawer.clearSearchTitle');
            if (mvState.open) {
                syncMultiViewStage();
            } else {
                syncHudButtons();
            }
            syncCardBadgesAndBars();
            syncBadgeFilterUi();
            updateTitle();
            updateSingleRoomStatsOsd();
        }
        if (localeChanged || timersChanged) {
            syncDrawerControlStates();
            for (const tile of mvState.tiles) refreshTileStatusDisplay(tile);
            syncFilterUi();
            if (!settingsBackdrop.hidden) syncSettingsUi();
            if (mvState.open && mvState.drawerOpen) renderMvDrawerList();
        }
    };

    let lastMessage = '';
    function log(...parts) {
        if (!DEBUG) return;
        const message = parts.join(' ');
        if (message === lastMessage) return;
        lastMessage = message;
        console.log(`[ChaturGrid] ${Math.round(performance.now())} ms: ${message}`);
    }

    function roomFromAddress() {
        const name = ROOM_PATH.exec(location.pathname)?.[1].toLowerCase();
        return name && isValidRoomSlug(name) ? name : null;
    }

    function effectiveRoom() {
        return mvState.open ? mvOriginRoom : roomFromAddress();
    }

    const STATUS_NOTIFIER = '.roomStatusNotifier, [data-testid="video-overlay-text"]';
    const BLOCKING_STATUS_CHILD = [
        '.roomStatusNotifier__header[data-testid]',
        '[data-testid="more-rooms-link"]',
        '[data-testid="spy-on-this-private-show"]',
        '[data-testid="join-fan-club-link"]',
        '.roomStatusNotifier__moreRoomsLink',
        '.roomStatusNotifier__joinShowLink',
        '.roomStatusNotifier__spyDisabledText',
        '.roomStatusNotifier__fanClubJoinLink',
    ].join(', ');
    const OFFLINE_NOTICE = '[data-testid="offline-room-notice"], [data-testid="offline-content-container"], .offlineRoomNotice';
    const PRIVATE_STATUS_CHILD = [
        '.roomStatusNotifier__header[data-testid="private-show-in-progress"]',
        '.roomStatusNotifier__header[data-testid="cam-is-hidden"]',
        '[data-testid="spy-on-this-private-show"]',
        '[data-testid="join-fan-club-link"]',
        '.roomStatusNotifier__joinShowLink',
        '.roomStatusNotifier__spyDisabledText',
        '.roomStatusNotifier__fanClubJoinLink',
    ].join(', ');
    const PASSWORD_PROMPT = '[data-testid="room-password-submit-btn"], [data-testid="room-password-input"]';
    const QUALITY_ITEM = '.vjs-menu-button:not(.vjs-descriptions-button):not(.vjs-subs-caps-button):not(.vjs-chapters-button):not(.vjs-audio-button) .vjs-menu-item';
    const QUALITY_LABEL = /^(\d+)p(\d+)?$/i;
    const BITRATE_LABEL = /^(\d+(?:\.\d+)?)kbps$/i;
    const STATUS_PREFIX_RE = /^(?:(?:(?:🟢|🔒|🟡|⏸️|🔴)\d*)+|⊞)\s+/u;

    let roomDisplayName = null;
    let initialDossierRoom = undefined;
    let initialDossierStatus = null;
    let lastSiteTitle = '';
    let wakingUntil = -Infinity;
    let waitingAfterPrivate = false;
    let polledRoomStatus = null;
    let publicSince = null;
    let nudgedAfterPrivate = false;
    let lastPrivatePollAt = -Infinity;
    let privatePollController = null;
    const clickedQualityItems = new WeakSet();

    function resetPrivateWatch() {
        waitingAfterPrivate = false;
        polledRoomStatus = null;
        publicSince = null;
        nudgedAfterPrivate = false;
        lastPrivatePollAt = -Infinity;
        privatePollController?.abort();
        privatePollController = null;
    }

    // Also false for elements that are no longer part of the page.
    function isVisible(element) {
        return element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    }

    function anyVisible(root, selector) {
        for (const el of root.querySelectorAll(selector)) {
            if (isVisible(el)) return true;
        }
        return false;
    }

    function isHiddenBySite(video) {
        return Boolean(video.closest('.vjs-hidden, [hidden]'));
    }

    // True when Chaturbate's status overlay displays a non-streaming room state
    // (Offline, Private Show, Away, Hidden, Password Protected), but false during
    // showConnectingStatus() which clears header[data-testid] and hides action links.
    function hasBlockingRoomStatus() {
        const notifier = document.querySelector(STATUS_NOTIFIER);
        if (!notifier || !isVisible(notifier)) return false;
        if (notifier.querySelector('.roomStatusNotifier__header[data-testid]')) return true;
        return anyVisible(notifier, BLOCKING_STATUS_CHILD);
    }

    function parseQualityScore(label) {
        const res = QUALITY_LABEL.exec(label);
        if (res) return Number(res[1]) * 1000 + Number(res[2] || 30);
        const br = BITRATE_LABEL.exec(label);
        if (br) return Number(br[1]);
        return -1;
    }

    let lastSelectedQualityRef = null;

    function enforceHighestQuality() {
        if (!room) return;
        const prevBest = lastSelectedQualityRef?.deref?.();
        if (prevBest && prevBest.isConnected && prevBest.classList.contains('vjs-selected')) return;
        const player = document.querySelector('#chat-player');
        if (!player) return;
        let bestItem = null;
        let bestScore = -1;
        for (const item of player.querySelectorAll(QUALITY_ITEM)) {
            const label = (item.querySelector('.vjs-menu-item-text') || item).textContent.trim();
            const score = parseQualityScore(label);
            if (score > bestScore) {
                bestScore = score;
                bestItem = item;
            }
        }
        if (bestItem) {
            if (typeof WeakRef === 'function') lastSelectedQualityRef = new WeakRef(bestItem);
            if (!bestItem.classList.contains('vjs-selected') && !clickedQualityItems.has(bestItem)) {
                clickedQualityItems.add(bestItem);
                log('selecting highest quality:', (bestItem.querySelector('.vjs-menu-item-text') || bestItem).textContent.trim());
                bestItem.click();
            }
        }
    }

    function hasPreparedStream() {
        if (!document.hidden && performance.now() >= wakingUntil) return false;
        const video = document.querySelector('#chat-player video, video#chat-player');
        if (!video || !isVisible(video) || isHiddenBySite(video) || video.ended || video.error) return false;
        return Boolean((video.currentSrc || video.srcObject) && !CLIP_URL.test(video.currentSrc));
    }

    function readInitialDossierStatus() {
        if (!room) return null;
        if (initialDossierRoom === undefined) {
            for (const script of document.scripts) {
                const text = script.textContent;
                if (!text || !text.includes('initialRoomDossier')) continue;
                const raw = /initialRoomDossier\s*=\s*"((?:\\.|[^"\\])*)"/.exec(text)?.[1];
                initialDossierRoom = room;
                if (raw) {
                    try {
                        const dossier = JSON.parse(JSON.parse(`"${raw}"`));
                        const dSlug = dossier?.broadcaster_username?.toLowerCase();
                        const dUid = String(dossier?.broadcaster_uid || dossier?.room_uid || '').trim().toUpperCase();
                        if (dSlug && dUid) registerRoomUid(dSlug, dUid);
                        if (dSlug === room) {
                            initialDossierStatus = String(dossier.room_status || '').toLowerCase();
                        }
                    } catch {}
                }
                break;
            }
        }
        return initialDossierRoom === room ? initialDossierStatus : null;
    }

    function isOfflineDomState() {
        const notifier = document.querySelector(STATUS_NOTIFIER);
        const notifierShown = Boolean(notifier && isVisible(notifier));
        return Boolean((notifierShown && notifier.querySelector('.roomStatusNotifier__header[data-testid="room-offline"]'))
            || anyVisible(document, OFFLINE_NOTICE));
    }

    function isPrivateOrHiddenDomState() {
        if (anyVisible(document, PASSWORD_PROMPT)) return false;
        const notifier = document.querySelector(STATUS_NOTIFIER);
        if (notifier && isVisible(notifier)) {
            if (notifier.querySelector('.roomStatusNotifier__header[data-testid="private-show-in-progress"], .roomStatusNotifier__header[data-testid="cam-is-hidden"]')
                || anyVisible(notifier, PRIVATE_STATUS_CHILD)) {
                return true;
            }
            return false;
        }
        if (!notifier && !document.querySelector('#chat-player')) {
            const status = readInitialDossierStatus();
            return status === 'private' || status === 'hidden';
        }
        return false;
    }

    function isUserTyping() {
        const el = document.activeElement;
        if (!el) return false;
        if (el.matches('input, textarea')) return el.value.trim().length > 0;
        if (el.isContentEditable) return el.textContent.trim().length > 0;
        return false;
    }

    function canAutoReloadRoom(targetRoom) {
        try {
            const key = `fpv-reconnect:${targetRoom}`;
            const prev = Number(sessionStorage.getItem(key) || 0);
            if (Date.now() - prev < RECONNECT_COOLDOWN_MS) return false;
            sessionStorage.setItem(key, String(Date.now()));
            return true;
        } catch {
            return true;
        }
    }

    function checkPrivateReconnect() {
        if (!room || live) {
            if (live) resetPrivateWatch();
            return;
        }
        if (isOfflineDomState()) {
            resetPrivateWatch();
            return;
        }
        if (isPrivateOrHiddenDomState()) {
            waitingAfterPrivate = true;
        }
        if (!waitingAfterPrivate) return;

        const now = performance.now();
        if (isPlayableRoomStatus(polledRoomStatus) && publicSince !== null) {
            if (document.hidden && hasPreparedStream() && !hasBlockingRoomStatus()) {
                log('background stream already prepared after private show');
                resetPrivateWatch();
                updateTitle();
                return;
            }
            if (now - publicSince >= PRIVATE_RECONNECT_GRACE_MS) {
                const video = document.querySelector('#chat-player video, video#chat-player');
                if (!nudgedAfterPrivate && video && !hasBlockingRoomStatus() && !isHiddenBySite(video)
                    && (video.currentSrc || video.srcObject)) {
                    nudgedAfterPrivate = true;
                    log('nudging video.play() after private show');
                    video.play().catch(() => {});
                    setTimeout(checkPrivateReconnect, 2500);
                    return;
                }
                if (isUserTyping()) {
                    log('deferring private-show auto-reconnect while user is typing');
                    return;
                }
                if (canAutoReloadRoom(room)) {
                    log('auto-reloading stuck room after private show:', room);
                    resetPrivateWatch();
                    location.reload();
                }
                return;
            }
        }

        if (privatePollController || now - lastPrivatePollAt < PRIVATE_POLL_MS) return;
        lastPrivatePollAt = now;
        const targetRoom = room;
        const controller = new AbortController();
        privatePollController = controller;
        fetchRoomStreamInfo(targetRoom, controller.signal, FETCH_TIMEOUT_MS)
            .then((data) => {
                if (controller.signal.aborted || room !== targetRoom || live) return;
                const status = String(data?.room_status || '').toLowerCase();
                polledRoomStatus = status || null;
                if (status === 'offline') {
                    waitingAfterPrivate = false;
                    publicSince = null;
                    updateTitle();
                    return;
                }
                if (isStreamableRoomInfo(data)) {
                    if (publicSince === null) {
                        publicSince = performance.now();
                        log('private show ended (room is public), waiting for player or auto-reconnect');
                        updateTitle();
                        setTimeout(checkPrivateReconnect, PRIVATE_RECONNECT_GRACE_MS + 50);
                    }
                } else {
                    publicSince = null;
                    nudgedAfterPrivate = false;
                }
            })
            .catch(() => {})
            .finally(() => {
                if (privatePollController === controller) privatePollController = null;
            });
    }

    function getRoomStatusIcon() {
        if (live && !hasBlockingRoomStatus()) {
            return live.pausedByUser ? '⏸️' : '🟢';
        }
        if (polledRoomStatus === 'offline') return '🔴';
        if (isPlayableRoomStatus(polledRoomStatus) && publicSince !== null) return '🟡';
        const notifier = document.querySelector(STATUS_NOTIFIER);
        const notifierShown = Boolean(notifier && isVisible(notifier));
        if ((notifierShown && notifier.querySelector('.roomStatusNotifier__header[data-testid="room-offline"]'))
            || anyVisible(document, OFFLINE_NOTICE)) {
            return '🔴';
        }
        if (anyVisible(document, PASSWORD_PROMPT)) return '🔒';
        if (notifierShown) {
            if (notifier.querySelector('.roomStatusNotifier__header[data-testid="private-show-in-progress"], .roomStatusNotifier__header[data-testid="cam-is-hidden"]')
                || anyVisible(notifier, PRIVATE_STATUS_CHILD)) {
                return '🔒';
            }
            const headerText = notifier.querySelector('.roomStatusNotifier__header')?.textContent || '';
            if (/password|passwort/i.test(headerText)) return '🔒';
            return '🟡';
        }
        // In background tabs Chromium defers muted video playback until the tab is focused,
        // so timeupdate does not fire yet even though Chaturbate has loaded the live stream.
        if (hasPreparedStream()) return '🟢';
        // Before Chaturbate's lazy SPAPage bundle finishes mounting #chat-player in a
        // low-priority background tab, read the server-rendered initialRoomDossier status.
        if (!notifier && !document.querySelector('#chat-player')) {
            const status = readInitialDossierStatus();
            if (status === 'offline') return '🔴';
            if (status === 'private' || status === 'hidden' || status === 'password protected') return '🔒';
            if (isPlayableRoomStatus(status)) return '🟢';
        }
        return '🟡';
    }

    function extractRoomName(text) {
        if (!text || !room) return null;
        for (const match of text.matchAll(/\w+/g)) {
            if (match[0].toLowerCase() === room) return match[0];
        }
        return null;
    }

    function captureSiteTitle() {
        const titleEl = observedTitleEl?.isConnected ? observedTitleEl : document.querySelector('head > title');
        if (titleEl) {
            const raw = titleEl.textContent;
            if (raw && !STATUS_PREFIX_RE.test(raw)) {
                if (!room) {
                    lastSiteTitle = raw;
                } else {
                    roomDisplayName = extractRoomName(raw) || roomDisplayName;
                }
            }
        }
        if (room && !roomDisplayName) {
            const metaTitle = document.querySelector('meta[property="og:title"], meta[name="twitter:title"]')?.content;
            roomDisplayName = extractRoomName(metaTitle) || roomDisplayName;
        }
        if (!roomIdentityEl.hidden && room) {
            setText(roomNameEl, roomDisplayName || room);
        }
    }

    function getTileStatusIcon(tile) {
        if (tile.state === 'live' || ((document.hidden || tile.soloSuspended) && tile.streamPrepared && tile.state === 'connecting')) return '🟢';
        if (tile.state === 'private' || tile.state === 'locked') return '🔒';
        if (tile.state === 'offline' || tile.state === 'error') return '🔴';
        return '🟡';
    }

    function getMultiViewTabTitle() {
        const mvName = t('title.mv');
        const count = mvState.tiles.length;
        if (!count) return `⊞ ${mvName}`;
        const icons = mvState.tiles.map(getTileStatusIcon);
        if (count <= 4) return `${icons.join('')} ${mvName}`;
        const totals = new Map();
        for (const ic of icons) totals.set(ic, (totals.get(ic) || 0) + 1);
        const summary = ['🟢', '🟡', '🔒', '🔴']
            .filter((ic) => totals.has(ic))
            .map((ic) => `${ic}${totals.get(ic)}`)
            .join('');
        return `${summary} ${mvName}`;
    }

    function updateTitle() {
        // Wait until the HTML parser has created <head><title> so we do not prepend a
        // synthetic <title> ahead of the server's <title> at document-start.
        if (!document.querySelector('head > title') && document.readyState === 'loading') return;
        captureSiteTitle();
        if (mvState.open) {
            const mvTitle = getMultiViewTabTitle();
            if (document.title !== mvTitle) document.title = mvTitle;
            return;
        }
        if (!room) {
            if (STATUS_PREFIX_RE.test(document.title) && lastSiteTitle) {
                document.title = lastSiteTitle;
            }
            return;
        }
        const desired = `${getRoomStatusIcon()} ${roomDisplayName || room}`;
        if (document.title !== desired) {
            document.title = desired;
        }
    }

    function getDecodedFrames(video) {
        const total = video.getVideoPlaybackQuality?.().totalVideoFrames;
        return Number.isFinite(total) ? total : null;
    }

    function resetVideoProgress(video) {
        progressByVideo.delete(video);
    }

    function recordVideoProgress(video, now) {
        const time = video.currentTime;
        const frames = getDecodedFrames(video);
        const prev = progressByVideo.get(video);
        if (!prev || time < prev.time || (frames !== null && prev.frames !== null && frames < prev.frames)) {
            progressByVideo.set(video, { time, frames, since: now });
            return { advanced: false, continuousMs: 0 };
        }
        const timeAdvanced = time > prev.time;
        // In visible tabs require actual decoded video frames to advance so a frozen
        // picture cannot stay alive on spurious timeupdate events. In hidden tabs
        // Chromium suspends video frame decoding while playback continues.
        const framesAdvanced = frames !== null && prev.frames !== null ? frames > prev.frames : timeAdvanced;
        const advanced = document.hidden ? timeAdvanced : (timeAdvanced && framesAdvanced);
        if (!advanced) return { advanced: false, continuousMs: 0 };
        const since = now - (prev.lastAdvance ?? prev.since) > STALLED_MS * 2 ? now : prev.since;
        progressByVideo.set(video, { time, frames, since, lastAdvance: now });
        return { advanced: true, continuousMs: now - since };
    }

    function isRoomVideo(video) {
        return isVisible(video)
            && !isHiddenBySite(video)
            && !video.closest('a, .RoomCard, #roomlist_root')
            && (video.closest('#chat-player') || video.offsetWidth >= MIN_VIDEO_WIDTH)
            && !CLIP_URL.test(video.currentSrc);
    }

    function isGone(state, now = performance.now()) {
        if (pausedForMultiView || mvState.open) return false;
        const { video, lastProgress, pausedByUser } = state;
        if (video.ended || !isVisible(video) || hasBlockingRoomStatus()) return 'status';
        if (isHiddenBySite(video)) {
            state.hiddenSince ??= now;
            if (now - state.hiddenSince > HIDDEN_PLAYER_LIMIT_MS) return 'hidden';
        } else {
            state.hiddenSince = null;
        }
        if (video.readyState === HTMLMediaElement.HAVE_NOTHING || (!video.currentSrc && !video.srcObject) || (video.paused && !pausedByUser)) {
            state.stoppedSince ??= now;
            if (now - state.stoppedSince > BLACK_LIMIT_MS) return 'stopped';
        } else {
            state.stoppedSince = null;
        }
        // Browsers slow down hidden tabs, a standstill means nothing there.
        if (pausedByUser || document.hidden) return false;
        const hasPicture = video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA;
        return now - lastProgress > (hasPicture ? FROZEN_LIMIT_MS : BLACK_LIMIT_MS) ? 'stalled' : false;
    }

    // Brings the state in line with address and stream. Safe to call at any time.
    function update() {
        const current = effectiveRoom();
        if (current !== room) {
            log('room', room, '->', current);
            previous = live?.video ?? null;
            room = current;
            roomDisplayName = null;
            initialDossierRoom = undefined;
            initialDossierStatus = null;
            enabled = true;
            live = null;
            stalledInRoom = false;
            lastInput = -Infinity;
            resetPrivateWatch();
        }
        if (previous && (!room || !previous.isConnected)) previous = null;
        if (hasBlockingRoomStatus()) stalledInRoom = false;
        if (live) {
            const reason = isGone(live);
            if (reason) {
                log('stream gone:', reason);
                stalledInRoom = reason === 'stalled';
                live = null;
            }
        }
        checkPrivateReconnect();
        render();
        syncObservers();
        updateTitle();
    }

    // Explicit longhand inline !important styles beat any #id !important or
    // inline site/Video.js sizing (e.g. padding-top / height: auto on portrait
    // streams) while saving/restoring original inline styles losslessly.
    const SHARED_STYLE = {
        display: 'block',
        top: '0px',
        right: '0px',
        bottom: '0px',
        left: '0px',
        width: '100%',
        height: '100%',
        'min-width': '0px',
        'min-height': '0px',
        'max-width': 'none',
        'max-height': 'none',
        'aspect-ratio': 'auto',
        'margin-top': '0px',
        'margin-right': '0px',
        'margin-bottom': '0px',
        'margin-left': '0px',
        'padding-top': '0px',
        'padding-right': '0px',
        'padding-bottom': '0px',
        'padding-left': '0px',
        'border-top-width': '0px',
        'border-right-width': '0px',
        'border-bottom-width': '0px',
        'border-left-width': '0px',
        'box-sizing': 'border-box',
        transform: 'none',
        translate: 'none',
        scale: 'none',
        rotate: 'none',
        'clip-path': 'none',
    };
    const CONTAINER_STYLE = {
        ...SHARED_STYLE,
        position: 'fixed',
        overflow: 'hidden',
        'z-index': '999',
        'background-color': 'rgb(0, 0, 0)',
    };
    const VIDEO_STYLE = {
        ...SHARED_STYLE,
        position: 'absolute',
        'margin-top': 'auto',
        'margin-right': 'auto',
        'margin-bottom': 'auto',
        'margin-left': 'auto',
        'object-fit': 'contain',
        'object-position': 'center',
        'background-color': 'transparent',
        'z-index': '2147483647',
    };

    function saveStyle(el, props) {
        const saved = {};
        for (const prop of Object.keys(props)) {
            saved[prop] = [el.style.getPropertyValue(prop), el.style.getPropertyPriority(prop)];
        }
        return saved;
    }

    function applyStyle(el, props) {
        for (const [prop, val] of Object.entries(props)) {
            if (el.style.getPropertyValue(prop) !== val || el.style.getPropertyPriority(prop) !== 'important') {
                el.style.setProperty(prop, val, 'important');
            }
        }
    }

    function restoreStyle(el, saved) {
        for (const [prop, [val, prio]] of Object.entries(saved)) {
            if (val) el.style.setProperty(prop, val, prio);
            else el.style.removeProperty(prop);
        }
    }

    const VIDEO_SAVE_PROPS = { ...VIDEO_STYLE, top: '', left: '', right: '', bottom: '', filter: '' };

    function enforceLayout(opts = {}) {
        if (!shown) return;
        const filter = getRoomFilter(room);
        const isFs = document.fullscreenElement === shown.video;
        if (isFs) {
            shown.layoutKey = '';
            applyVideoFilter(shown.video, room, { ...opts, applyTransform: true, centerTranslate: false });
            return;
        }
        const vw = shown.video.videoWidth;
        const vh = shown.video.videoHeight;
        const nextLayoutKey = `${room}|${vw}x${vh}|${filter.b},${filter.c},${filter.s},${filter.z},${filter.fit},${filter.flip ? 1 : 0},${filter.rot}`;
        const stylesIntact = shown.container.style.position === 'fixed' && shown.video.style.position === 'absolute';
        if (shown.layoutKey !== nextLayoutKey || !stylesIntact) {
            shown.layoutKey = nextLayoutKey;
            const hasDims = vw > 0 && vh > 0;
            const ar = hasDims ? vw / vh : 0;
            const isRot90 = filter.rot === 90 || filter.rot === 270;
            const isCover = filter.fit === 'cover';
            applyStyle(shown.container, CONTAINER_STYLE);

            let layoutStyles;
            if (isRot90 && hasDims) {
                const fn = isCover ? 'max' : 'min';
                layoutStyles = {
                    ...VIDEO_STYLE,
                    top: '50%',
                    left: '50%',
                    right: 'auto',
                    bottom: 'auto',
                    'margin-top': '0',
                    'margin-right': '0',
                    'margin-bottom': '0',
                    'margin-left': '0',
                    width: `${fn}(100vh, calc(100vw * ${ar}))`,
                    height: `${fn}(100vw, calc(100vh / ${ar}))`,
                    'object-fit': 'contain',
                    transform: formatTransformCss(filter, true),
                };
            } else if (isCover) {
                layoutStyles = {
                    ...VIDEO_STYLE,
                    top: '0',
                    left: '0',
                    right: '0',
                    bottom: '0',
                    width: '100vw',
                    height: '100vh',
                    'object-fit': 'cover',
                    transform: formatTransformCss(filter, false),
                };
            } else {
                layoutStyles = {
                    ...VIDEO_STYLE,
                    top: '0',
                    left: '0',
                    right: '0',
                    bottom: '0',
                    ...(hasDims ? {
                        width: `min(100vw, calc(100vh * ${ar}))`,
                        height: `min(100vh, calc(100vw / ${ar}))`,
                    } : {}),
                    'object-fit': 'contain',
                    transform: formatTransformCss(filter, false),
                };
            }
            applyStyle(shown.video, layoutStyles);
            applyVideoFilter(shown.video, room, { ...opts, applyTransform: false });
        } else if (opts.fromUserGesture || opts.audioOnly || shown.audioKey !== `${room}|${filter.am}|${filter.comp ? 1 : 0}|${filter.vol}`) {
            applyAudioFilter(shown.video, room, opts);
        }
        shown.audioKey = `${room}|${filter.am}|${filter.comp ? 1 : 0}|${filter.vol}`;
    }

    let observedContainer = null;
    let observedNotifier = null;
    let observedTitleEl = null;

    const statusObserver = new MutationObserver(() => {
        update();
        if (live && isHiddenBySite(live.video)) {
            setTimeout(update, HIDDEN_PLAYER_LIMIT_MS + 50);
        }
    });

    const titleObserver = new MutationObserver(() => {
        updateTitle();
    });

    function syncObservers() {
        const nextContainer = shown?.container ?? (room ? document.querySelector('#chat-player') : null);
        const nextNotifier = room ? document.querySelector(STATUS_NOTIFIER) : null;
        if (nextContainer !== observedContainer || nextNotifier !== observedNotifier) {
            statusObserver.disconnect();
            observedContainer = nextContainer;
            observedNotifier = nextNotifier;
            if (observedContainer) {
                statusObserver.observe(observedContainer, {
                    attributes: true,
                    subtree: true,
                    attributeFilter: ['class', 'hidden', 'src'],
                });
            }
            if (observedNotifier) {
                statusObserver.observe(observedNotifier, {
                    attributes: true,
                    subtree: true,
                    attributeFilter: ['style', 'class', 'data-testid'],
                });
            }
        }
        const nextTitleEl = document.querySelector('head > title');
        if (nextTitleEl !== observedTitleEl) {
            titleObserver.disconnect();
            observedTitleEl = nextTitleEl;
            if (observedTitleEl) {
                titleObserver.observe(observedTitleEl, { childList: true, characterData: true, subtree: true });
            }
        }
    }

    function onSingleRoomWheel(event) {
        if (!shown || !live?.video || !room || mvState.open) return;
        if (hud.contains(event.target) || roomIdentityEl.contains(event.target) || roomSubjectEl.contains(event.target)
            || filterPanel.contains(event.target) || settingsBackdrop.contains(event.target)) return;
        if (!isOnVideo(event, live.video)) return;
        event.preventDefault();
        const delta = event.deltaY < 0 ? 5 : -5;
        const nextVol = Math.min(200, Math.max(0, getRoomFilter(room).vol + delta));
        if (nextVol > 100) ensureAudioContext();
        if (nextVol > 0 && live.video.muted) live.video.muted = false;
        setRoomVolumeByWheel(room, nextVol);
        bumpRoomUiActivity(false);
    }

    function render() {
        const video = live && enabled ? live.video : null;
        if (shown && (shown.video !== video || shown.container !== video.parentElement)) {
            const oldVideo = shown.video;
            const oldContainer = shown.container;
            oldContainer.removeEventListener('wheel', onSingleRoomWheel);
            oldContainer.removeAttribute(ATTRIBUTE);
            for (const el of shown.ancestors || []) el.removeAttribute('data-fpv-ancestor');
            restoreStyle(oldContainer, shown.containerStyle);
            restoreStyle(oldVideo, shown.videoStyle);
            oldVideo.controls = shown.controls;
            if (!oldVideo.isConnected) disposeAudioGraph(oldVideo);
            shown = null;
            syncObservers();
            if (!live && document.fullscreenElement
                && (document.fullscreenElement === oldVideo || oldContainer.contains(document.fullscreenElement))) {
                document.exitFullscreen?.().catch(() => {});
            }
            window.dispatchEvent(new Event('resize'));
        }
        if (video && !shown && video.parentElement) {
            if (!style?.isConnected) style = GM_addStyle(CSS);
            const container = video.parentElement;
            const ancestors = [];
            for (let el = container.parentElement; el && el !== document.documentElement; el = el.parentElement) {
                if (el !== document.body) {
                    el.setAttribute('data-fpv-ancestor', '');
                    ancestors.push(el);
                }
            }
            shown = {
                video,
                container,
                ancestors,
                controls: video.controls,
                containerStyle: saveStyle(container, CONTAINER_STYLE),
                videoStyle: saveStyle(video, VIDEO_SAVE_PROPS),
            };
            container.setAttribute(ATTRIBUTE, '');
            container.addEventListener('wheel', onSingleRoomWheel, { passive: false });
            video.controls = false;
            syncObservers();
        }
        if (shown) enforceLayout();
        setAttr(document.documentElement, 'data-fpv-room-active', Boolean(shown));
        syncRoomUiMouseListener();
        syncHudPlacement();
    }

    function syncHudPlacement() {
        syncHudButtons();
        syncRoomUiMouseListener();
        const showHud = Boolean(live || isMultiViewOpen() || room);
        toggle.hidden = !live || isMultiViewOpen();
            if (!showHud || !document.body) {
            filterPanel.hidden = true;
            hud.remove();
            roomIdentityEl.remove();
            roomSubjectEl.remove();
            hudRevealEl.remove();
            filterPanel.remove();
            return;
        }
        if (!style?.isConnected) style = GM_addStyle(CSS);
        if (!hud.isConnected) document.body.append(hud);
        if (!roomIdentityEl.isConnected) document.body.append(roomIdentityEl);
        if (!roomSubjectEl.isConnected) document.body.append(roomSubjectEl);
        if (!filterPanel.isConnected) document.body.append(filterPanel);
        syncFilterUi();
    }

    function onProgress({ target: video }) {
        // The event also fires when a player is reset; only advancing frames count.
        if (mvState.open || video.classList.contains('fpv-preview') || video.classList.contains('fpv-mv-video')) return;
        if (live?.video === video && room && room === effectiveRoom()) {
            if (!video.paused && !video.ended && !video.seeking
                && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth > 0) {
                const now = performance.now();
                if (recordVideoProgress(video, now).advanced) {
                    live.lastProgress = now;
                    live.hiddenSince = null;
                    live.stoppedSince = null;
                    stalledInRoom = false;
                }
                return;
            }
        }
        update();
        if (video.paused || video.ended || video.seeking
            || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !video.videoWidth) return;
        const now = performance.now();
        const { advanced, continuousMs } = recordVideoProgress(video, now);
        if (!advanced) return;
        if (live?.video === video) {
            live.lastProgress = now;
            live.hiddenSince = null;
            live.stoppedSince = null;
            stalledInRoom = false;
            return;
        }
        if (!room || hasBlockingRoomStatus()) return;
        if (!isRoomVideo(video)) {
            log('video ignored, width', video.offsetWidth, 'visible', isVisible(video),
                'in link', !!video.closest('a'), 'clip', CLIP_URL.test(video.currentSrc));
            return;
        }
        if (stalledInRoom && continuousMs < RECOVERY_MS) return;
        if (live && !canTakeOver(now)) return;
        log(live ? 'other video takes over' : 'stream found');
        stalledInRoom = false;
        live = { video, lastProgress: now, pausedByUser: false, hiddenSince: null, stoppedSince: null };
        if (video !== previous) previous = null;
        render();
        enforceHighestQuality();
        updateTitle();
    }

    // The site may replace its player while a room is loading. The new one must
    // not have to wait until the old one has timed out.
    function canTakeOver(now) {
        if (live.video === previous) return true;
        if (live.pausedByUser) return false;
        return live.video.paused || live.video.ended || now - live.lastProgress > STALLED_MS;
    }

    // Media events do not bubble, but they can be captured on the document. That
    // covers every player, no matter when the site creates it.
    document.addEventListener('timeupdate', onProgress, true);
    document.addEventListener('fullscreenchange', enforceLayout);
    for (const type of ['loadedmetadata', 'canplay', 'resize']) {
        document.addEventListener(type, ({ target }) => {
            if (mvState.open || !room) return;
            if (shown && target === shown.video) enforceLayout();
            if (type !== 'resize' && target?.tagName === 'VIDEO') enforceHighestQuality();
        }, true);
    }

    document.addEventListener('pause', ({ target }) => {
        // Without a click on the video or a key press, the site stopped it. Any other
        // click does not count, above all not the one on the link to this room.
        if (mvState.open || target !== live?.video || pausedForMultiView) return;
        const now = performance.now();
        live.pausedByUser = now - lastInput < USER_INPUT_MS
            && now - live.lastProgress <= STALLED_MS * 2
            && !isHiddenBySite(target)
            && !hasBlockingRoomStatus();
        log('paused by', live.pausedByUser ? 'user' : 'site');
        update();
        if (live && !live.pausedByUser) setTimeout(update, BLACK_LIMIT_MS + 50);
    }, true);

    function isOnVideo({ clientX, clientY }, video) {
        const { left, right, top, bottom } = video.getBoundingClientRect();
        return clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;
    }

    document.addEventListener('volumechange', ({ target }) => {
        if (pendingAudioVideos.size > 0 && target?.tagName === 'VIDEO' && !target.muted && pendingAudioVideos.has(target)) {
            applyAudioFilter(target, pendingAudioVideos.get(target), { fromUserGesture: true });
        }
        if (!mvState.open && shown && live?.video && target === live.video) {
            syncRoomVolumeUi();
        }
    }, true);

    for (const type of ['pointerdown', 'pointerup', 'keydown', 'keyup']) {
        document.addEventListener(type, (event) => {
            if (type === 'pointerup' || type === 'keyup') {
                if (!live || mvState.open || hud.contains(event.target) || roomIdentityEl.contains(event.target)
                    || roomSubjectEl.contains(event.target) || filterPanel.contains(event.target)
                    || settingsBackdrop.contains(event.target)) return;
                if (type === 'keyup') {
                    const el = event.target instanceof Element ? event.target : null;
                    if (el && (el.isContentEditable || el.closest('input, textarea, select'))) return;
                    if (!['Space', 'KeyK', 'MediaPlayPause', 'Enter'].includes(event.code)) return;
                } else if (!isOnVideo(event, live.video)) return;
                lastInput = performance.now();
                return;
            }
            if (type === 'pointerdown' && shown && !mvState.open) {
                bumpRoomUiActivity(false);
            }
            if ((sharedAudioCtx?.state === 'suspended' && hasActiveWebAudioVideo()) || pendingAudioVideos.size > 0) {
                ensureAudioContext();
                flushPendingAudioVideos();
            }
            if (type === 'pointerdown' && !tagCtxMenu.hidden && !tagCtxMenu.contains(event.target)) {
                closeTagContextMenu();
            }
            if (type === 'pointerdown' && !filterPanel.hidden
                && !filterPanel.contains(event.target) && !filterBtn.contains(event.target)) {
                filterPanel.hidden = true;
                syncFilterUi();
            }
            if (type === 'keydown' && event.key === 'Escape') {
                if (!tagCtxMenu.hidden) {
                    closeTagContextMenu();
                    return;
                }
                if (!settingsBackdrop.hidden) {
                    closeSettingsModal();
                    return;
                }
                if (!filterPanel.hidden) {
                    filterPanel.hidden = true;
                    syncFilterUi();
                    return;
                }
                if (singleRoomStatsOpen && !mvState.open) {
                    singleRoomStatsOpen = false;
                    updateSingleRoomStatsOsd();
                    return;
                }
                if (mvState.open && mvState.drawerOpen) {
                    mvState.drawerOpen = false;
                    syncMultiViewStage();
                    if (mvState.layout === 'solo') bumpSoloUiActivity();
                    return;
                }
                if (mvState.open && mvState.layout === 'solo') {
                    exitMultiViewSolo('grid');
                    return;
                }
            }
            const targetEl = event.target instanceof Element ? event.target : null;
            const isEditableTarget = Boolean(targetEl && (targetEl.isContentEditable || targetEl.closest('input, textarea, select')));
            if (type === 'keydown' && !event.repeat && !event.ctrlKey && !event.altKey && !event.metaKey
                && mvState.open && mvState.layout === 'solo'
                && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
                && !isEditableTarget) {
                event.preventDefault();
                stepMultiViewSolo(event.key === 'ArrowRight' ? 1 : -1);
                return;
            }
            if (type === 'keydown' && !event.repeat && !event.ctrlKey && !event.altKey && !event.metaKey
                && event.code === 'KeyH' && mvState.open && mvState.tiles.length > 0
                && !isEditableTarget) {
                event.preventDefault();
                toggleMvHudAutoHide();
                return;
            }
            if (type === 'keydown' && !event.repeat && !event.ctrlKey && !event.altKey && !event.metaKey
                && event.code === 'KeyI' && room && !mvState.open
                && !isEditableTarget) {
                singleRoomStatsOpen = !singleRoomStatsOpen;
                updateSingleRoomStatsOsd();
                return;
            }
            if (!live || mvState.open || hud.contains(event.target) || roomIdentityEl.contains(event.target)
                || roomSubjectEl.contains(event.target) || filterPanel.contains(event.target)
                || settingsBackdrop.contains(event.target)) return;
            if (type === 'keydown') {
                if (isEditableTarget) return;
                if (!['Space', 'KeyK', 'MediaPlayPause', 'Enter'].includes(event.code)) return;
            } else if (!isOnVideo(event, live.video)) return;
            lastInput = performance.now();
        }, true);
    }

    document.addEventListener('play', ({ target }) => {
        if (mvState.open || target !== live?.video) return;
        const wasPausedByUser = live.pausedByUser;
        live.pausedByUser = false;
        live.stoppedSince = null;
        if (wasPausedByUser) live.lastProgress = performance.now();
        updateTitle();
    }, true);

    document.addEventListener('loadstart', ({ target }) => {
        if (mvState.open) return;
        if (target?.tagName === 'VIDEO') resetVideoProgress(target);
    }, true);

    document.addEventListener('emptied', ({ target }) => {
        if (mvState.open) return;
        if (target?.tagName === 'VIDEO') resetVideoProgress(target);
        if (target === previous) previous = null;    // reused for the new room
        if (target === live?.video) {
            live.pausedByUser = false;
            update();
            if (live) setTimeout(update, BLACK_LIMIT_MS + 50);
        }
    }, true);

    for (const type of ['ended', 'error']) {
        document.addEventListener(type, ({ target }) => {
            if (mvState.open || target !== live?.video) return;
            update();
            if (live) setTimeout(update, BLACK_LIMIT_MS + 50);
        }, true);
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stopPreview();
            updateTitle();
            return;
        }
        const now = performance.now();
        wakingUntil = now + TAB_WAKE_GRACE_MS;
        if (mvState.open) {
            for (const tile of mvState.tiles) {
                if (tile.soloSuspended) continue;
                tile.lastProgress = now;
                skipTileToLive(tile);
                skipTileToLiveOnUpdate(tile);
                if ((tile.state === 'live' || tile.streamPrepared) && tile.video.paused) {
                    tile.video.play().catch(() => {});
                }
            }
            updateTitle();
            return;
        }
        if (document.documentElement?.hasAttribute('data-fpv-list')) {
            updateList();
        }
        update();
        if (live) {
            live.lastProgress = Math.min(
                now,
                Math.max(live.lastProgress, now - FROZEN_LIMIT_MS + TAB_WAKE_GRACE_MS)
            );
            setTimeout(update, TAB_WAKE_GRACE_MS + 50);
        } else if (room && !hasBlockingRoomStatus()) {
            const bgVideo = document.querySelector('#chat-player video, video#chat-player');
            if (bgVideo && !isHiddenBySite(bgVideo) && (bgVideo.currentSrc || bgVideo.srcObject) && bgVideo.paused) {
                bgVideo.play().catch(() => {});
            }
            setTimeout(update, TAB_WAKE_GRACE_MS + 50);
        }
    });

    // Reacts at once to page changes; the interval covers browsers without this
    // API and streams that stop without any event.
    function checkPage() {
        if (isUpdatingMvUrl) return;
        tryBootMultiViewFromUrl();
        if (mvState.open) {
            checkMultiViewHealth();
            return;
        }
        if (document.hidden && !room && document.documentElement?.hasAttribute('data-fpv-list')) {
            return;
        }
        updateList();
        update();
        enforceHighestQuality();
        updateSingleRoomStatsOsd();
        checkMultiViewHealth();
    }
    window.addEventListener('popstate', (event) => {
        if (isUpdatingMvUrl) return;
        const spec = parseMultiViewFromUrl();
        const stateReturnUrl = typeof event.state?.returnUrl === 'string'
            ? event.state.returnUrl
            : lastClosedReturnUrl;
        const stateOriginRoom = typeof event.state?.originRoom === 'string'
            ? event.state.originRoom
            : lastClosedOriginRoom;
        if (mvState.open && !spec) {
            closeMultiView({ fromPopState: true });
            return;
        }
        if (mvState.open && spec) {
            const curKey = mvState.tiles.map((t) => t.slug).join(',');
            const nextKey = spec.rooms.map((r) => r.slug).join(',');
            const curPins = mvState.tiles.filter((t) => t.pinned).map((t) => t.slug).join(',');
            const nextPins = (spec.pinnedSlugs || []).join(',');
            if (curKey !== nextKey || mvState.layout !== spec.layout || mvState.focusedSlug !== spec.focusedSlug
                || curPins !== nextPins) {
                closeMultiView({ fromPopState: true, willReopen: true });
                openMultiView(spec.rooms, {
                    fromUrl: true,
                    layout: spec.layout,
                    focusedSlug: spec.focusedSlug,
                    drawerOpen: spec.drawerOpen,
                    pinnedSlugs: spec.pinnedSlugs,
                    returnUrl: stateReturnUrl,
                    originRoom: stateOriginRoom,
                });
                return;
            }
        }
        if (!mvState.open && spec && document.body) {
            openMultiView(spec.rooms, {
                fromUrl: true,
                layout: spec.layout,
                focusedSlug: spec.focusedSlug,
                drawerOpen: spec.drawerOpen,
                pinnedSlugs: spec.pinnedSlugs,
                returnUrl: stateReturnUrl,
                originRoom: stateOriginRoom,
            });
            return;
        }
        checkPage();
    });
    let navDebounceTimer = 0;
    window.navigation?.addEventListener('currententrychange', () => {
        if (isUpdatingMvUrl) return;
        clearTimeout(navDebounceTimer);
        navDebounceTimer = setTimeout(() => {
            navDebounceTimer = 0;
            if (!isUpdatingMvUrl) checkPage();
        }, 150);
    });

    // Standalone Multi-View Shell: on direct ?mv=... URL loads (bookmarks / reloads),
    // abort loading Chaturbate's hidden SPA once real Chaturbate HTML (not Cloudflare) is confirmed.
    let standaloneBootObserver = null;

    function tryActivateStandaloneMvShell() {
        if (mvStandaloneShell || mvUrlBootChecked) {
            standaloneBootObserver?.disconnect();
            standaloneBootObserver = null;
            return true;
        }
        if (!document.body) return false;
        const titleText = document.querySelector('head > title')?.textContent || '';
        if (!titleText || /just a moment|attention required|cloudflare|checking your browser/i.test(titleText)) {
            return false;
        }
        if (document.querySelector('#challenge-running, #challenge-form, #cf-wrapper, script[src*="/cdn-cgi/challenge-platform/"]')) {
            standaloneBootObserver?.disconnect();
            standaloneBootObserver = null;
            return true;
        }
        const isChaturbateHtml = /chaturbate/i.test(titleText)
            || Boolean(document.querySelector('link[href*="mmcdn.com"], script[src*="mmcdn.com"]'));
        if (!isChaturbateHtml) return false;

        standaloneBootObserver?.disconnect();
        standaloneBootObserver = null;
        mvStandaloneShell = true;
        try { window.stop(); } catch {}
        try {
            document.body.textContent = '';
            for (const s of document.querySelectorAll('head > script')) s.remove();
            document.documentElement.style.backgroundColor = '#05070a';
            document.body.style.margin = '0';
            document.body.style.backgroundColor = '#05070a';
        } catch {}
        tryBootMultiViewFromUrl();
        return true;
    }

    const canUseStandaloneMvShell = Boolean(
        parseMultiViewFromUrl()
        && document.readyState === 'loading'
        && /(?:^|;\s*)agreeterms=1(?:;|$)/.test(document.cookie)
        && /(?:^|;\s*)csrftoken=[^;]+/.test(document.cookie)
    );
    if (canUseStandaloneMvShell && !tryActivateStandaloneMvShell() && document.documentElement) {
        standaloneBootObserver = new MutationObserver(() => {
            tryActivateStandaloneMvShell();
        });
        standaloneBootObserver.observe(document.documentElement, { childList: true, subtree: true });
    }

    document.addEventListener('DOMContentLoaded', () => {
        standaloneBootObserver?.disconnect();
        standaloneBootObserver = null;
        checkPage();
    }, { once: true });
    window.addEventListener('load', checkPage, { once: true });
    checkPage();
    setInterval(checkPage, CHECK_INTERVAL_MS);
})();
