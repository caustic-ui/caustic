---
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

`grammar.json` is version 2.1.0 and names values instead of writing pixels: theme tokens (`field-md`, `text-body`, `radius-md`), space roles (`gap-sections`, `p-card`) and invariants (`{ value, unit, reason }`) for the few values no theme may change. A theme or density can now change every value without making the grammar wrong.

Breaking for readers of the removed pixel fields: `BL2.modes[].gapPx`, `innerPadPx` and `outerBezelPx`, `BL3.symmetricBandRule.gapPx` and `paddingTopPx`, `GL1.baseRadiiPx`, `SZ1.families[].heightsPx` and `compactDeltaPx`, `SZ2.hitTargetFloorPx` and `iconScalePx`, `SL4.canonicalLadderPx` and `surfacePaddingsPx`, `TL1.minFloorPx`, `responsiveBreakpointPx` and the `sizePx` / `lineHeightPx` / `compactBelow720Px` fields of `uiScale` and `codeScale`, `TL4.ligatureSuppression.fromSizePx`, and `pagePolicies.pageWidths[].px` and `shellDimensions[].px`. Read the named token or role instead and resolve its size from `@caustic-ui/tokens` (`SPACE_ROLE_SCALE` and `THEME_TOKEN_DEFAULT` in `@caustic-ui/catalog`).

SL3 now states the naming rule for space roles and the surface ratios, splits the surface parts into `header-body` and `body-footer`, and adds rows for the new relationships. The badge and chip heights are control tokens and follow density like the controls beside them.
