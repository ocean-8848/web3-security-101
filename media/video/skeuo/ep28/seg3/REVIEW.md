start: CAMS.linesB (= seg2 end; B zone objects placed from layout.mjs, so the first frame isn't empty)
end: CAMS.guardC (static from ~102.8 s; = seg4 cam0)

# ep28 seg3 · 排版机出错 · review

- Cameras: linesB → L0 vyperK → L11 solcC → L16 poisonC → L20 guardK → L23 guardC.
  vyperK and guardK are segment-only variants of vyperC/guardC (L.fit into x 720–1840), so the code cards A, B and C get the left side.
- Subtitle: "源码再对也没用" (from the BRIEF subtitle).
- Term cards report: 术语卡 4 张：存储槽位@7.29s×3.6s，CEI@38.61s×3.6s，via IR@52.77s×3.6s，FFI@81.65s×3.6s
- `hyperframes check`: passed, 0 errors. Warnings:
  - composition_file_too_large
  - line_unread on the segbase title-card subtitle (1.53 s on screen)
  - dead_stretch 57.6–61.3 s and 61.8–64.9 s. The scale tilt, the clock hands and the label bumps there are inside #cam, so the sampler can't see them (known kit issue).
- `layout_lint`: passed (版面检查通过).
- Snapshots: 4 contact sheets viewed.

## Local deviations
- The two byteBlocks moved to screen offsets (220,-120)/(220,-50) in C. At L.C_BYTES they were hidden behind the "已知 Bug 列表" doc.
- B-zone continuity objects use static states (hwWallet "0x…", one cheque on the sign line). They may differ slightly from seg2's final states (field colours, labels).

## Unresolved / notes
- L19 "篡改编译产物" is a red label under the CI laptop. The solc tape cell can't be seen in poisonC.
- The version padlock (C_VLOCK) stands on the ground next to the Bug list. It isn't lifted onto the solc version plate.
