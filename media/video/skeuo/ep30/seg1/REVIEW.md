start: CAMS.launchA (first segment, no previous)
end: CAMS.seamA (static from ~65.4s; = seg2 cam0)

# ep30 seg1 review

- Camera path: launchA (L0–L3) → heistA (L4–L6) → seamA (L7–L8) → wide (L9–L11) → seamA (L12–L14, static end).
- termCards report: 术语卡 3 张：Memecoin@4.62s×3.6s，联合曲线@8.47s×3.6s，闪电贷@26.31s×3.6s
- `npx hyperframes check`: passed, 0 errors (1 warning: composition_file_too_large, same as every segbase segment).
- `layout_lint`: 版面检查通过（每 0.5s 一次，共检查到 68.0s）.
- Snapshots: 2 contact sheets (10/23/29.5/35/40/54/59.5/66.5 s, then 23/29.5/35/66.5 s after fixes).

Notes / deviations
- Subtitle is "早该收回的权限" (7 chars); "一项早该收回的权限" tripped the craft line_unread floor on the 1.54 s title card.
- Event card text split onto two lines (was 45 px too wide for ZONE.event).
- E05 keycard "离职" uses scale 0.9 instead of BRIEF's 0.5 (at 0.5 it was an unreadable speck on the hook post).
- The question card "接缝在哪里？" is a screen-layer card (not world SVG at A_TITLE); at L14 it shrinks to under the pill.
- L14 "镜头微推回坡道" was replaced by re-showing and bumping the "联合曲线" label so the segment ends static on seamA, as BRIEF section 2 requires.
- Wide shot (L10–L11): other halls show one hero each (ammPool, gloveBox, 5 rpc, tellerCounter, desk). At wide scale 0.113 they are small; the zone theme labels and the teal chain highlight carry the shot.
- Weld ring ① is drawn at z 60, centred on the pipe end, not z 40, so it wraps the pipe.
