import { useEffect, useLayoutEffect, useRef, useState, type JSX, type ReactNode } from 'react';
import {
  Copy,
  Ellipsis,
  Lock,
  LockOpen,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
} from '@caustic-ui/icons';
import {
  Button,
  Caption,
  ColorTrackSlider,
  FileUpload,
  IconButton,
  Input,
  List,
  ListDescription,
  ListDescriptionRow,
  ListRow,
  Menu,
  MenuGroup,
  MenuItem,
  NumberField,
  SectionHeader,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectOption,
  Sheet,
  SidePanel,
  Slider,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
} from '@caustic-ui/react';
import {
  CORNER_DEFAULT,
  DEFAULT_FAMILY,
  DEFAULT_FONT,
  DEFAULT_HUES,
  DEFAULT_MODES,
  DEFAULT_THEME,
  DENSITY_LABELS,
  FILE_WEIGHTS,
  FONT_FILE_TYPES,
  FONT_LIBRARY,
  HEADING_WEIGHTS,
  HUE_NAMES,
  RANGE,
  cleanFamily,
  cleanUrl,
  colourVars,
  cornerFactor,
  densitySizes,
  densitySpace,
  familyFromFile,
  fileWeightOf,
  filesOf,
  fontLabel,
  fontStack,
  guessFile,
  headingWeightOf,
  isDefaultTheme,
  otherMode,
  sameFont,
  sameHues,
  withMode,
  type FileWeight,
  type FontChoice,
  type FontFile,
  type FontRole,
  type HeadingWeight,
  type HueName,
  type LockId,
  type Mode,
  type ThemeState,
} from '@caustic-ui/tokens/theme-input';
import { cssVars } from './tokens.ts';
import { useFontsVersion } from './theme-controls.tsx';
import { fontFileState, fontLoadState, keepFontFiles, releaseFontFile } from './theme-fonts.ts';
import { HUE_ROLE, TINT_START } from './theme-model.ts';
import { getTheme, updateTheme } from './theme-store.ts';

/*
 * The control panel of the theme tool: an inspector of four tabs. Everything
 * in it is a Caustic component laid out with token utilities, inside the
 * tool's data-theme="dark" root with neutral inputs, so the panel is never
 * tinted by the theme being made. The only parts that show the theme are the
 * small samples, which are marked as such by sitting in their own tinted box.
 *
 * One section pattern runs through every tab: a SectionHeader (title, an
 * optional one-line hint, trailing actions), then rows. A row is a label, a
 * slider and a number field wide enough for its longest value and unit.
 * Sections are parted by one hairline with equal room above and below.
 *
 * Background, text and depth belong to one appearance. The panel edits the
 * appearance chosen in the top bar and names it beside those section titles.
 */

type PanelTab = 'colour' | 'type' | 'shape' | 'density';

const MODE_LABEL: Readonly<Record<Mode, string>> = { light: 'Light', dark: 'Dark' };

const WEIGHT_LABEL: Readonly<Record<HeadingWeight, string>> = {
  0: 'Default',
  400: 'Regular',
  500: 'Medium',
  600: 'Semibold',
};

/** Lightness of what a tint colours, per appearance: the colour a strength thumb shows. */
const TINT_LIGHTNESS = {
  paper: { light: 0.94, dark: 0.25 },
  ink: { light: 0.45, dark: 0.76 },
} as const;

/** The one lightness and chroma every hue and strength track is painted at, so no track ever looks switched off. */
const TRACK = { lightness: 0.72, chroma: 0.14 } as const;

const SPECTRUM = `linear-gradient(90deg, ${Array.from(
  { length: 13 },
  (_, index) => `oklch(${TRACK.lightness} ${TRACK.chroma} ${index * 30})`,
).join(', ')})`;

function spectrumColour(hue: number): string {
  return `oklch(${TRACK.lightness} ${TRACK.chroma} ${hue})`;
}

/** From neutral to the full tint of a hue, at the display lightness. */
function strengthTrack(hue: number): string {
  return `linear-gradient(90deg, oklch(${TRACK.lightness} 0 ${hue}), ${spectrumColour(hue)})`;
}

/** Change the shared theme from its present value. A tag makes a drag of one control one undo step. */
function patch(change: (state: ThemeState) => ThemeState, tag?: string): void {
  updateTheme(change(getTheme()), tag);
}

function titleCase(text: string): string {
  return text.slice(0, 1).toUpperCase() + text.slice(1);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// ── Parts ────────────────────────────────────────────────────────────────────

function LockToggle({
  id,
  what,
  state,
}: {
  id: LockId;
  what: string;
  state: ThemeState;
}): JSX.Element {
  const locked = state.locks[id];
  return (
    <Tooltip content={locked ? 'Locked: Randomize keeps this' : 'Lock: Randomize will keep this'}>
      <IconButton
        label={locked ? `Unlock ${what}` : `Lock ${what}`}
        size="xs"
        pressed={locked}
        onPressedChange={(next) =>
          patch((now) => ({ ...now, locks: { ...now.locks, [id]: next } }))
        }
      >
        {locked ? <Lock /> : <LockOpen />}
      </IconButton>
    </Tooltip>
  );
}

function ResetButton({
  label,
  dirty,
  onReset,
}: {
  label: string;
  dirty: boolean;
  onReset: () => void;
}): JSX.Element {
  return (
    <Tooltip content="Reset">
      <IconButton label={label} size="xs" disabled={!dirty} onClick={onReset}>
        <RotateCcw />
      </IconButton>
    </Tooltip>
  );
}

/**
 * One section of a tab: header, then rows. Sections are told apart by space alone: 12px between the
 * rows of a section, 48px between two sections (24px of padding on each side of the boundary).
 */
function Section({
  title,
  scope,
  hint,
  actions,
  children,
}: {
  title: string;
  /** The appearance the section's values belong to. Left out when both appearances share them. */
  scope?: Mode;
  hint?: string;
  actions?: ReactNode;
  children: ReactNode;
}): JSX.Element {
  return (
    <section
      aria-label={scope ? `${title}, ${scope}` : title}
      className="flex flex-col gap-12 py-24 first:pt-16"
    >
      <SectionHeader
        size="sm"
        headingLevel={3}
        title={title}
        count={scope ? MODE_LABEL[scope] : undefined}
        description={hint}
        action={actions ? <div className="flex items-center gap-4">{actions}</div> : undefined}
      />
      {children}
    </section>
  );
}

/**
 * One value as a row: label, slider, number field. The columns have fixed
 * widths, so rows line up and nothing moves while a value changes. The field
 * is 80px: room for the longest value with its unit ("359°", "100%", "0.05").
 */
function ParamRow({
  label,
  name,
  value,
  min,
  max,
  step = 1,
  scale = 1,
  unit,
  track,
  trailing,
  onChange,
}: {
  label: string;
  /** The accessible name of the slider and the field. */
  name: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** The field shows value / scale. */
  scale?: number;
  unit?: string;
  /** A painted track, for a colour value. */
  track?: { readonly gradient: string; readonly thumb: string };
  trailing?: ReactNode;
  onChange: (value: number) => void;
}): JSX.Element {
  return (
    <div className="flex items-center gap-8">
      <span className="w-56 flex-none truncate text-caption text-text-secondary">{label}</span>
      <div className="flex min-w-0 flex-1 items-center">
        {track ? (
          <ColorTrackSlider
            aria-label={name}
            size="sm"
            min={min}
            max={max}
            step={step}
            unit={unit}
            fieldScale={scale}
            value={value}
            gradient={track.gradient}
            thumbColor={track.thumb}
            onValueChange={onChange}
          />
        ) : (
          <Slider
            aria-label={name}
            size="sm"
            min={min}
            max={max}
            step={step}
            value={value}
            onValueChange={onChange}
          />
        )}
      </div>
      <div className="w-80 flex-none">
        <NumberField
          aria-label={name}
          size="sm"
          min={min / scale}
          max={max / scale}
          step={step / scale}
          suffix={unit}
          value={value / scale}
          onValueChange={(next) => onChange(clamp(Math.round(next * scale), min, max))}
        />
      </div>
      {trailing}
    </div>
  );
}

// ── Colour ───────────────────────────────────────────────────────────────────

const TINT_COPY = {
  paper: {
    title: 'Background',
    hint: 'Tints the page and every surface on it.',
    lock: 'background tint',
  },
  ink: {
    title: 'Text and emphasis',
    hint: 'Tints text, icons and solid buttons.',
    lock: 'text tint',
  },
} as const;

/** A small surface in the edited appearance with the current tints: what the two tint sections change. */
function TintSample({ state }: { state: ThemeState }): JSX.Element {
  const mode = state.focus;
  return (
    <div
      aria-hidden="true"
      inert
      data-theme={mode}
      style={cssVars(colourVars(state, mode))}
      className="flex items-center justify-between gap-12 rounded-md bg-bg p-12 shadow-edge"
    >
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-body font-medium text-text">Quarterly report</span>
        <span className="truncate text-caption text-text-secondary">Edited two hours ago</span>
      </div>
      <Button size="xs">Open</Button>
    </div>
  );
}

function TintSection({
  what,
  state,
  extraActions,
}: {
  what: 'paper' | 'ink';
  state: ThemeState;
  extraActions?: ReactNode;
}): JSX.Element {
  const mode = state.focus;
  const inputs = state[mode];
  const hue = what === 'paper' ? inputs.paperHue : inputs.inkHue;
  const amount = what === 'paper' ? inputs.paperChroma : inputs.inkChroma;
  const range = what === 'paper' ? RANGE.paperChroma : RANGE.inkChroma;
  const copy = TINT_COPY[what];
  const percent = Math.round((amount / range.max) * 100);
  const result = `oklch(${TINT_LIGHTNESS[what][mode]} ${amount / 1000} ${hue})`;

  const set = (nextHue: number, nextAmount: number, tag?: string): void =>
    patch(
      (now) =>
        withMode(
          now,
          now.focus,
          what === 'paper'
            ? { paperHue: nextHue, paperChroma: nextAmount }
            : { inkHue: nextHue, inkChroma: nextAmount },
        ),
      tag,
    );

  return (
    <Section
      title={copy.title}
      scope={mode}
      hint={copy.hint}
      actions={
        <>
          <Button variant="ghost" size="xs" disabled={amount === 0} onClick={() => set(0, 0)}>
            Neutral
          </Button>
          <LockToggle id={what} what={copy.lock} state={state} />
          {extraActions}
        </>
      }
    >
      <TintSample state={state} />
      <ParamRow
        label="Hue"
        name={`${copy.title} hue, ${mode}`}
        value={hue}
        min={0}
        max={359}
        unit="°"
        track={{ gradient: SPECTRUM, thumb: spectrumColour(hue) }}
        // Moving the hue of a neutral tint gives it a little strength, so the move shows.
        onChange={(next) =>
          set(next, amount === 0 ? TINT_START[what] : amount, `${what}-hue-${mode}`)
        }
      />
      <ParamRow
        label="Strength"
        name={`${copy.title} strength, ${mode}`}
        value={percent}
        min={0}
        max={100}
        unit="%"
        track={{ gradient: strengthTrack(hue), thumb: result }}
        onChange={(next) =>
          set(hue, Math.round((next * range.max) / 100), `${what}-strength-${mode}`)
        }
      />
    </Section>
  );
}

function hueLabel(name: HueName): string {
  return HUE_ROLE[name] === 'Category' ? titleCase(name) : HUE_ROLE[name];
}

function HueRow({ name, value }: { name: HueName; value: number }): JSX.Element {
  const label = hueLabel(name);
  const full = HUE_ROLE[name] === 'Category' ? `${label} category hue` : `${label} hue (${name})`;
  return (
    <ParamRow
      label={label}
      name={full}
      value={value}
      min={0}
      max={359}
      unit="°"
      track={{ gradient: SPECTRUM, thumb: spectrumColour(value) }}
      onChange={(next) =>
        patch((now) => ({ ...now, hues: { ...now.hues, [name]: next } }), `hue-${name}`)
      }
      trailing={
        <ResetButton
          label={`Reset ${full}`}
          dirty={value !== DEFAULT_HUES[name]}
          onReset={() =>
            patch((now) => ({ ...now, hues: { ...now.hues, [name]: DEFAULT_HUES[name] } }))
          }
        />
      }
    />
  );
}

function sameTints(state: ThemeState): boolean {
  const { light, dark } = state;
  return (
    light.paperHue === dark.paperHue &&
    light.paperChroma === dark.paperChroma &&
    light.inkHue === dark.inkHue &&
    light.inkChroma === dark.inkChroma
  );
}

function ColourTab({ state }: { state: ThemeState }): JSX.Element {
  const mode = state.focus;
  const other = otherMode(mode);
  const copyMenu = (
    <Menu
      align="end"
      size="sm"
      trigger={
        <IconButton label="Color actions" size="xs">
          <Ellipsis />
        </IconButton>
      }
    >
      <MenuGroup>
        <MenuItem
          icon={<Copy />}
          disabled={sameTints(state)}
          onSelect={() =>
            patch((now) => {
              const from = now[now.focus];
              return withMode(now, otherMode(now.focus), {
                paperHue: from.paperHue,
                paperChroma: from.paperChroma,
                inkHue: from.inkHue,
                inkChroma: from.inkChroma,
              });
            })
          }
        >
          Copy to {other}
        </MenuItem>
      </MenuGroup>
    </Menu>
  );
  return (
    <>
      <TintSection what="paper" state={state} extraActions={copyMenu} />
      <TintSection what="ink" state={state} />
      <Section
        title="Status and category hues"
        hint="Shared by light and dark."
        actions={
          <>
            <ResetButton
              label="Reset status and category hues"
              dirty={!sameHues(state.hues, DEFAULT_HUES)}
              onReset={() => patch((now) => ({ ...now, hues: DEFAULT_HUES }))}
            />
            <LockToggle id="hues" what="status and category hues" state={state} />
          </>
        }
      >
        <div className="flex flex-col gap-8">
          {HUE_NAMES.map((name) => (
            <HueRow key={name} name={name} value={state.hues[name]} />
          ))}
        </div>
      </Section>
    </>
  );
}

// ── Fonts ────────────────────────────────────────────────────────────────────

type FontView = 'library' | 'upload' | 'own';

const FONT_VIEWS: readonly { readonly id: FontView; readonly label: string }[] = [
  { id: 'library', label: 'Library' },
  { id: 'upload', label: 'Upload a font file' },
  { id: 'own', label: 'Family name or stylesheet URL' },
] as const;

function fontViewOf(choice: FontChoice): FontView {
  if (choice.source === 'upload') return 'upload';
  return choice.source === 'custom' ? 'own' : 'library';
}

/** The value of the default row in the library list. No family has this name. */
const DEFAULT_ROW = ':default';
/** The list value while the font in use is not in the library: it matches no row, so none is marked. */
const NO_ROW = '';

const FILE_STATE_NOTE = {
  ready: '',
  missing: 'File not loaded. Upload it again.',
  error: 'This file could not be read as a font.',
} as const;

function weightLabel(weight: FileWeight): string {
  return weight === 0 ? 'Variable' : String(weight);
}

function withFont(state: ThemeState, role: FontRole, next: FontChoice): ThemeState {
  return role === 'ui' ? { ...state, uiFont: next } : { ...state, monoFont: next };
}

function fontOf(state: ThemeState, role: FontRole): FontChoice {
  return role === 'ui' ? state.uiFont : state.monoFont;
}

function FontLibrary({
  role,
  choice,
  what,
}: {
  role: FontRole;
  choice: FontChoice;
  what: string;
}): JSX.Element {
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const options = FONT_LIBRARY.filter(
    (option) =>
      (role === 'ui' || option.kind === 'mono') && option.family.toLowerCase().includes(needle),
  );
  const showDefault = DEFAULT_FAMILY[role].toLowerCase().includes(needle);
  const failed = fontLoadState(choice) === 'error';
  const current =
    choice.source === 'library'
      ? choice.family
      : choice.source === 'default'
        ? DEFAULT_ROW
        : NO_ROW;

  return (
    <>
      <Input
        aria-label={`Search ${role === 'ui' ? 'fonts' : 'mono fonts'}`}
        size="sm"
        type="search"
        placeholder="Search fonts"
        prefix={<Search />}
        value={query}
        onValueChange={setQuery}
      />
      {options.length === 0 && !showDefault ? (
        <Caption muted>No font matches. Upload a file or name your own.</Caption>
      ) : (
        <div className="max-h-listbox-max overflow-y-auto rounded-md">
          <List
            aria-label={`${what} library`}
            rowSize="xs"
            selectionMode="single"
            value={current}
            onValueChange={(value) => {
              if (typeof value !== 'string') return;
              patch((now) =>
                withFont(
                  now,
                  role,
                  value === DEFAULT_ROW
                    ? DEFAULT_FONT
                    : { source: 'library', family: value, url: '' },
                ),
              );
            }}
          >
            {showDefault ? (
              <ListRow itemValue={DEFAULT_ROW} title={DEFAULT_FAMILY[role]} value="Default" />
            ) : null}
            {options.map((option) => (
              <ListRow
                key={option.family}
                itemValue={option.family}
                title={option.family}
                value={
                  failed && option.family === current ? 'Could not load' : titleCase(option.kind)
                }
              />
            ))}
          </List>
        </div>
      )}
      {failed ? (
        <Caption role="alert">
          Could not load {choice.family}. The preview shows the fallback font.
        </Caption>
      ) : null}
    </>
  );
}

function FontUpload({
  role,
  choice,
  what,
}: {
  role: FontRole;
  choice: FontChoice;
  what: string;
}): JSX.Element {
  const uploaded = choice.source === 'upload';
  const files = filesOf(choice);
  const [familyDraft, setFamilyDraft] = useState<string | null>(null);
  const [rejected, setRejected] = useState(false);
  const family = familyDraft ?? (uploaded ? choice.family : '');

  const add = (picked: File[]): void => {
    void (async () => {
      const names = await keepFontFiles(picked);
      setRejected(names.length < picked.length);
      const first = names[0];
      if (first === undefined) return;
      const typed = cleanFamily(family);
      patch((now) => {
        const before = fontOf(now, role);
        const kept = before.source === 'upload' ? filesOf(before) : [];
        const added: FontFile[] = names
          .filter((name) => !kept.some((file) => file.name === name))
          .map((name) => {
            const guessed = guessFile(name);
            return { name, weight: guessed.weight, style: guessed.style };
          });
        const name = before.source === 'upload' ? before.family : typed || familyFromFile(first);
        return withFont(now, role, {
          source: 'upload',
          family: name,
          url: '',
          files: [...kept, ...added],
        });
      });
      if (!uploaded && typed === '') setFamilyDraft(null);
    })();
  };

  const setFiles = (
    change: (list: readonly FontFile[]) => readonly FontFile[],
    removedName?: string,
  ): void => {
    patch((now) => {
      const before = fontOf(now, role);
      if (before.source !== 'upload') return now;
      const next = change(filesOf(before));
      return withFont(now, role, next.length === 0 ? DEFAULT_FONT : { ...before, files: next });
    });
    if (removedName !== undefined) {
      const after = getTheme();
      const stillReferenced = [after.uiFont, after.monoFont].some(
        (item) => item.source === 'upload' && filesOf(item).some((f) => f.name === removedName),
      );
      releaseFontFile(removedName, stillReferenced);
    }
  };

  return (
    <>
      <FileUpload
        files={[]}
        accept={FONT_FILE_TYPES.join(',')}
        label="Drop font files or"
        browseLabel="browse"
        hint="woff2, woff, ttf or otf. One file per weight, or one variable file."
        uploadLabel={`Upload ${what} files`}
        onFilesSelected={add}
      />
      {rejected ? (
        <Caption role="alert">Some files were skipped: they are not font files.</Caption>
      ) : null}
      {uploaded ? (
        <>
          <div className="flex items-center gap-8">
            <span
              id={`cx-tt-family-${role}`}
              className="w-56 flex-none text-caption text-text-secondary"
            >
              Family
            </span>
            <div className="min-w-0 flex-1">
              <Input
                aria-labelledby={`cx-tt-family-${role}`}
                size="sm"
                placeholder="Family name"
                value={family}
                onValueChange={(text) => {
                  const name = cleanFamily(text);
                  if (name === '') {
                    setFamilyDraft(text);
                    return;
                  }
                  setFamilyDraft(text === name ? null : text);
                  patch((now) => {
                    const before = fontOf(now, role);
                    return before.source === 'upload'
                      ? withFont(now, role, { ...before, family: name })
                      : now;
                  }, `font-family-${role}`);
                }}
                onBlur={() => setFamilyDraft(null)}
              />
            </div>
          </div>
          <ul aria-label={`${what} files`} className="m-0 flex list-none flex-col p-0">
            {files.map((file) => {
              const note = FILE_STATE_NOTE[fontFileState(file.name)];
              return (
                <li
                  key={file.name}
                  className="flex flex-col gap-8 border-t border-border-subtle py-12"
                >
                  <div className="flex items-center gap-8">
                    <span className="min-w-0 flex-1 truncate text-body text-text">{file.name}</span>
                    <Tooltip content="Remove">
                      <IconButton
                        label={`Remove ${file.name}`}
                        size="xs"
                        onClick={() =>
                          setFiles(
                            (list) => list.filter((item) => item.name !== file.name),
                            file.name,
                          )
                        }
                      >
                        <Trash2 />
                      </IconButton>
                    </Tooltip>
                  </div>
                  <div className="flex items-center gap-8">
                    <span className="w-56 flex-none text-caption text-text-secondary">
                      {file.style === 'italic' ? 'Italic' : 'Weight'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <Select
                        aria-label={`Weight of ${file.name}`}
                        size="sm"
                        value={String(file.weight)}
                        onValueChange={(value) => {
                          const weight = fileWeightOf(value);
                          if (weight === undefined) return;
                          setFiles((list) =>
                            list.map((item) =>
                              item.name === file.name ? { ...item, weight } : item,
                            ),
                          );
                        }}
                      >
                        {FILE_WEIGHTS.map((weight) => (
                          <SelectOption key={weight} value={String(weight)}>
                            {weightLabel(weight)}
                          </SelectOption>
                        ))}
                      </Select>
                    </div>
                  </div>
                  {note === '' ? null : <Caption role="alert">{note}</Caption>}
                </li>
              );
            })}
          </ul>
          <Caption muted>
            The export expects these files in a fonts folder beside the stylesheet.
          </Caption>
        </>
      ) : null}
    </>
  );
}

function FontOwn({
  role,
  choice,
  what,
}: {
  role: FontRole;
  choice: FontChoice;
  what: string;
}): JSX.Element {
  const [family, setFamily] = useState(choice.source === 'custom' ? choice.family : '');
  const [url, setUrl] = useState(choice.source === 'custom' ? choice.url : '');
  const ownFamily = cleanFamily(family);
  const ownUrl = cleanUrl(url);
  const badUrl = url.trim() !== '' && ownUrl === '';
  const own: FontChoice = { source: 'custom', family: ownFamily, url: ownUrl };
  const failed = choice.source === 'custom' && fontLoadState(choice) === 'error';

  return (
    <>
      <Input
        aria-label={`${what} family name`}
        size="sm"
        placeholder="Family name, as your app loads it"
        value={family}
        onValueChange={setFamily}
      />
      <Input
        aria-label={`${what} stylesheet address, optional`}
        size="sm"
        type="url"
        placeholder="Stylesheet address (optional)"
        invalid={badUrl}
        value={url}
        onValueChange={setUrl}
      />
      <div className="flex items-start justify-between gap-12">
        <Caption role={badUrl || failed ? 'alert' : undefined}>
          {badUrl
            ? 'The address must start with https://.'
            : failed
              ? 'Could not load that stylesheet. The preview shows the fallback font.'
              : ownUrl === ''
                ? 'Without an address the export only names the font.'
                : 'The export imports this stylesheet.'}
        </Caption>
        <Button
          variant="soft"
          size="sm"
          disabled={ownFamily === '' || badUrl || sameFont(own, choice)}
          onClick={() => patch((now) => withFont(now, role, own))}
        >
          Apply
        </Button>
      </div>
    </>
  );
}

function FontSection({ role, state }: { role: FontRole; state: ThemeState }): JSX.Element {
  const choice = fontOf(state, role);
  const what = role === 'ui' ? 'UI font' : 'Mono font';
  const [view, setView] = useState<FontView>(fontViewOf(choice));
  // A stylesheet or an uploaded file that loads or fails changes what the rows say.
  useFontsVersion();

  return (
    <Section
      title={what}
      actions={
        <>
          <ResetButton
            label={`Reset ${what}`}
            dirty={!sameFont(choice, DEFAULT_FONT)}
            onReset={() => patch((now) => withFont(now, role, DEFAULT_FONT))}
          />
          <LockToggle id="font" what="fonts" state={state} />
        </>
      }
    >
      <div
        className="flex min-w-0 flex-col gap-4 rounded-md bg-surface-muted p-12 font-[family-name:var(--cx-font-sample)]"
        style={cssVars({
          '--cx-font-sample':
            fontStack(choice, role) ??
            (role === 'ui' ? 'var(--cs-font-ui)' : 'var(--cs-font-mono)'),
        })}
      >
        <span className="truncate text-body font-medium text-text">{fontLabel(choice, role)}</span>
        <span aria-hidden="true" className="truncate text-body text-text-secondary">
          {role === 'ui' ? 'Ship the release 0123456789' : 'const total = 0123456789;'}
        </span>
      </div>

      <Select
        aria-label={`${what} source`}
        size="sm"
        value={view}
        onValueChange={(value) => {
          const next = FONT_VIEWS.find((item) => item.id === value);
          if (next) setView(next.id);
        }}
      >
        {FONT_VIEWS.map((item) => (
          <SelectOption key={item.id} value={item.id}>
            {item.label}
          </SelectOption>
        ))}
      </Select>

      {view === 'library' ? (
        <FontLibrary role={role} choice={choice} what={what} />
      ) : view === 'upload' ? (
        <FontUpload role={role} choice={choice} what={what} />
      ) : (
        <FontOwn
          key={`${choice.source}:${choice.family}:${choice.url}`}
          role={role}
          choice={choice}
          what={what}
        />
      )}
    </Section>
  );
}

function TypeTab({ state }: { state: ThemeState }): JSX.Element {
  return (
    <>
      {/* The key follows the kind of font in use, so an undo or Randomize that changes it shows the matching source. */}
      <FontSection key={`ui-${fontViewOf(state.uiFont)}`} role="ui" state={state} />
      <FontSection key={`mono-${fontViewOf(state.monoFont)}`} role="mono" state={state} />
      <Section
        title="Scale and weight"
        hint="Scales the size and line height of every text step."
        actions={
          <>
            <ResetButton
              label="Reset type scale and heading weight"
              dirty={
                state.scale !== DEFAULT_THEME.scale ||
                state.headingWeight !== DEFAULT_THEME.headingWeight
              }
              onReset={() =>
                patch((now) => ({
                  ...now,
                  scale: DEFAULT_THEME.scale,
                  headingWeight: DEFAULT_THEME.headingWeight,
                }))
              }
            />
            <LockToggle id="scale" what="type scale and heading weight" state={state} />
          </>
        }
      >
        <ParamRow
          label="Scale"
          name="Type scale"
          value={state.scale}
          min={RANGE.scale.min}
          max={RANGE.scale.max}
          step={RANGE.scale.step}
          unit="%"
          onChange={(value) => patch((now) => ({ ...now, scale: value }), 'scale')}
        />
        <div className="flex flex-col gap-8">
          <span id="cx-tt-weight" className="text-caption text-text-secondary">
            Heading weight
          </span>
          <SegmentedControl
            aria-labelledby="cx-tt-weight"
            size="xs"
            value={String(state.headingWeight)}
            onValueChange={(value) => {
              const weight = headingWeightOf(value);
              if (weight !== undefined) patch((now) => ({ ...now, headingWeight: weight }));
            }}
          >
            {HEADING_WEIGHTS.map((weight) => (
              <SegmentedControlItem key={weight} value={String(weight)}>
                {WEIGHT_LABEL[weight]}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>
        <Caption muted>Default keeps the weight each heading has.</Caption>
      </Section>
    </>
  );
}

// ── Shape and depth ──────────────────────────────────────────────────────────

function ShapeTab({ state }: { state: ThemeState }): JSX.Element {
  const mode = state.focus;
  return (
    <>
      <Section
        title="Corner"
        hint="The radius of a medium control. Every other radius keeps its ratio to it."
        actions={
          <>
            <ResetButton
              label="Reset corner"
              dirty={state.corner !== CORNER_DEFAULT}
              onReset={() => patch((now) => ({ ...now, corner: CORNER_DEFAULT }))}
            />
            <LockToggle id="corner" what="corner" state={state} />
          </>
        }
      >
        <div
          aria-hidden="true"
          inert
          className="flex items-end gap-12 rounded-md bg-surface-muted p-12"
          style={cssVars({
            '--radius-md': `calc(var(--cs-radius-md) * ${cornerFactor(state.corner)})`,
            '--radius-lg': `calc(var(--cs-radius-lg) * ${cornerFactor(state.corner)})`,
          })}
        >
          <Button size="sm" className="flex-none">
            Button
          </Button>
          <span className="h-field-md min-w-0 flex-1 rounded-md bg-surface shadow-edge" />
          <span className="h-64 w-80 flex-none rounded-lg bg-surface shadow-edge" />
        </div>
        <ParamRow
          label="Radius"
          name="Corner radius of a medium control"
          value={state.corner}
          min={RANGE.corner.min}
          max={RANGE.corner.max}
          step={RANGE.corner.step}
          unit="px"
          onChange={(value) => patch((now) => ({ ...now, corner: value }), 'corner')}
        />
      </Section>

      <Section
        title="Depth"
        scope={mode}
        hint="0 is flat, 1 is the default, 2 doubles every drop shadow."
        actions={
          <>
            <ResetButton
              label={`Reset depth, ${mode}`}
              dirty={state[mode].depth !== DEFAULT_MODES[mode].depth}
              onReset={() =>
                patch((now) => withMode(now, now.focus, { depth: DEFAULT_MODES[now.focus].depth }))
              }
            />
            <LockToggle id="depth" what="depth" state={state} />
          </>
        }
      >
        <div
          aria-hidden="true"
          data-theme={mode}
          style={cssVars(colourVars(state, mode))}
          className="flex rounded-md bg-bg p-16"
        >
          <span className="min-w-0 flex-1 truncate rounded-md bg-surface-raised p-12 text-caption text-text-secondary shadow-md">
            Raised surface
          </span>
        </div>
        <ParamRow
          label="Shadow"
          name={`Shadow strength, ${mode}`}
          value={state[mode].depth}
          min={RANGE.depth.min}
          max={RANGE.depth.max}
          step={RANGE.depth.step}
          scale={100}
          onChange={(value) =>
            patch((now) => withMode(now, now.focus, { depth: value }), `depth-${mode}`)
          }
        />
      </Section>

      <Section
        title="Field edge"
        scope={mode}
        hint="The line around a field at rest. Light needs none; dark takes one faint line."
        actions={
          <ResetButton
            label={`Reset field edge, ${mode}`}
            dirty={state[mode].fieldEdge !== DEFAULT_MODES[mode].fieldEdge}
            onReset={() =>
              patch((now) =>
                withMode(now, now.focus, { fieldEdge: DEFAULT_MODES[now.focus].fieldEdge }),
              )
            }
          />
        }
      >
        <div
          aria-hidden="true"
          data-theme={mode}
          style={cssVars(colourVars(state, mode))}
          className="flex rounded-md bg-bg p-16"
        >
          <span className="min-w-0 flex-1 truncate rounded-md bg-bg-sunken p-12 text-caption text-text-secondary shadow-[inset_0_0_0_1px_var(--cs-color-field-edge)]">
            Field
          </span>
        </div>
        <ParamRow
          label="Edge"
          name={`Field edge strength, ${mode}`}
          value={state[mode].fieldEdge}
          min={RANGE.fieldEdge.min}
          max={RANGE.fieldEdge.max}
          step={RANGE.fieldEdge.step}
          unit="%"
          onChange={(value) =>
            patch((now) => withMode(now, now.focus, { fieldEdge: value }), `field-edge-${mode}`)
          }
        />
      </Section>
    </>
  );
}

// ── Density ──────────────────────────────────────────────────────────────────

const DENSITY_HEIGHTS: readonly {
  readonly group: 'control' | 'field' | 'row';
  readonly label: string;
}[] = [
  { group: 'control', label: 'Control' },
  { group: 'field', label: 'Field' },
  { group: 'row', label: 'Row' },
] as const;

/** Space variables the panel shows, by their name in the tokens: one inside a surface, the rest between surfaces. */
const DENSITY_SPACES: readonly { readonly name: string; readonly label: string }[] = [
  { name: 'pad-card', label: 'Card padding' },
  { name: 'space-cards', label: 'Between cards' },
  { name: 'space-sections', label: 'Between sections' },
  { name: 'space-page-sections', label: 'Between page sections' },
  { name: 'pad-page', label: 'Page padding' },
] as const;

function DensityTab({ state }: { state: ThemeState }): JSX.Element {
  const sizes = densitySizes(state.density);
  const space = densitySpace(state.density);
  return (
    <Section
      title="Density"
      hint="Below Regular, controls and spacing get smaller together. Above Regular, only the space between surfaces grows."
      actions={
        <>
          <ResetButton
            label="Reset density"
            dirty={state.density !== DEFAULT_THEME.density}
            onReset={() => patch((now) => ({ ...now, density: DEFAULT_THEME.density }))}
          />
          <LockToggle id="density" what="density" state={state} />
        </>
      }
    >
      <Slider
        label="Density"
        size="sm"
        levels={[...DENSITY_LABELS]}
        endLabels={['Compact', 'Comfortable']}
        value={state.density - RANGE.density.min}
        onValueChange={(value) =>
          patch((now) => ({ ...now, density: value + RANGE.density.min }), 'density')
        }
      />
      <ListDescription aria-label="Sizes at this density" size="xs" flush>
        {DENSITY_HEIGHTS.map((sample) => (
          <ListDescriptionRow key={sample.group} term={`${sample.label}, medium`}>
            <span className="tabular-nums">
              {sizes.find((size) => size.group === sample.group && size.step === 'md')?.px ?? 0}px
            </span>
          </ListDescriptionRow>
        ))}
        {DENSITY_SPACES.map((sample) => (
          <ListDescriptionRow key={sample.name} term={sample.label}>
            <span className="tabular-nums">{space[sample.name] ?? 0}px</span>
          </ListDescriptionRow>
        ))}
      </ListDescription>
    </Section>
  );
}

// ── Panel ────────────────────────────────────────────────────────────────────

function panelTabOf(value: string): PanelTab | undefined {
  return value === 'colour' || value === 'type' || value === 'shape' || value === 'density'
    ? value
    : undefined;
}

const PANEL_TABS: readonly { readonly id: PanelTab; readonly label: string }[] = [
  { id: 'colour', label: 'Color' },
  { id: 'type', label: 'Type' },
  { id: 'shape', label: 'Shape' },
  { id: 'density', label: 'Density' },
] as const;

/** Four equal tabs across the panel, so the row fits its narrowest width. */
function PanelTabs(): JSX.Element {
  return (
    <TabsList aria-label="Theme inputs" className="w-full">
      {PANEL_TABS.map((item) => (
        <TabsTrigger key={item.id} value={item.id} className="min-w-0 flex-1 justify-center px-8">
          {item.label}
        </TabsTrigger>
      ))}
    </TabsList>
  );
}

function PanelBody({ state }: { state: ThemeState }): JSX.Element {
  return (
    <>
      <TabsContent value="colour">
        <ColourTab state={state} />
      </TabsContent>
      <TabsContent value="type">
        <TypeTab state={state} />
      </TabsContent>
      <TabsContent value="shape">
        <ShapeTab state={state} />
      </TabsContent>
      <TabsContent value="density">
        <DensityTab state={state} />
      </TabsContent>
    </>
  );
}

function ResetAll({ state }: { state: ThemeState }): JSX.Element {
  return (
    <Button
      variant="ghost"
      size="sm"
      iconStart={<RotateCcw />}
      disabled={isDefaultTheme(state)}
      onClick={() =>
        patch((now) => ({
          ...DEFAULT_THEME,
          appearance: now.appearance,
          focus: now.focus,
          locks: now.locks,
        }))
      }
    >
      Reset all
    </Button>
  );
}

/**
 * How the panel lies over the preview in fullscreen: closed, opened by the
 * pointer at the end edge (it closes again when the pointer leaves), or opened
 * by the Controls button or the keyboard (it stays until it is closed).
 */
export type PanelReveal = 'closed' | 'hover' | 'pinned';

/** The share of the window, from the end edge, where the pointer opens the panel. */
const REVEAL_EDGE = 0.03;
/** The pointer has to rest in the edge this long before the panel opens, so passing by does not open it. */
const REVEAL_OPEN_MS = 350;
/** How long the pointer may be away before a panel it opened closes. */
const REVEAL_CLOSE_MS = 500;
/**
 * What keeps a panel the pointer opened from closing: keyboard focus or a text
 * field in use, and a menu, select or popover opened from the panel (their
 * triggers carry aria-expanded and data-state="open" while they are open).
 */
const REVEAL_HOLD = ':focus-visible, [aria-expanded="true"], [data-state="open"]';

/**
 * Opens the overlay panel while the pointer is in the end edge of the window,
 * below the stage's tab row, and closes it a moment after the pointer has left
 * both the edge and the panel. Touch never opens it.
 */
function useHoverReveal({
  active,
  reveal,
  onReveal,
  wrap,
  body,
}: {
  active: boolean;
  reveal: PanelReveal;
  onReveal: (next: PanelReveal) => void;
  wrap: { readonly current: HTMLDivElement | null };
  body: { readonly current: HTMLDivElement | null };
}): void {
  // After the panel closes, or the mode starts, the pointer has to leave the edge before the edge opens the panel again.
  const waitForExit = useRef(true);
  useEffect(() => {
    if (!active || reveal === 'closed') waitForExit.current = true;
  }, [active, reveal]);

  useEffect(() => {
    if (!active) return undefined;
    let timer: number | undefined;
    let pressed = false;
    let opening: number | undefined;
    const cancelOpen = (): void => {
      if (opening === undefined) return;
      window.clearTimeout(opening);
      opening = undefined;
    };

    const cancel = (): void => {
      if (timer === undefined) return;
      window.clearTimeout(timer);
      timer = undefined;
    };
    const held = (): boolean =>
      pressed || (body.current?.querySelector(REVEAL_HOLD) ?? null) !== null;
    const close = (): void => {
      timer = undefined;
      // Something still needs the panel: look again after the same delay.
      if (held()) timer = window.setTimeout(close, REVEAL_CLOSE_MS);
      else onReveal('closed');
    };
    const away = (): void => {
      if (reveal === 'hover' && timer === undefined)
        timer = window.setTimeout(close, REVEAL_CLOSE_MS);
    };

    const onMove = (event: PointerEvent): void => {
      if (event.pointerType === 'touch') return;
      const box = wrap.current;
      if (!box) return;
      const rect = box.getBoundingClientRect();
      const inEdge =
        event.clientX >= window.innerWidth * (1 - REVEAL_EDGE) && event.clientY >= rect.top;
      if (!inEdge) waitForExit.current = false;
      if (reveal === 'closed') {
        // A pointer that is dragging something does not open the panel.
        if (inEdge && !waitForExit.current && event.buttons === 0) {
          if (opening === undefined) {
            opening = window.setTimeout(() => {
              opening = undefined;
              onReveal('hover');
            }, REVEAL_OPEN_MS);
          }
        } else {
          cancelOpen();
        }
        return;
      }
      const inPanel =
        (event.clientX >= rect.left && event.clientY >= rect.top && event.clientY <= rect.bottom) ||
        (event.target instanceof Node && box.contains(event.target));
      if (inEdge || inPanel) cancel();
      else away();
    };
    // A press that starts in the panel (a slider drag) keeps it open until the button is let go.
    const onDown = (event: PointerEvent): void => {
      if (event.target instanceof Node && wrap.current?.contains(event.target)) pressed = true;
    };
    const onUp = (): void => {
      pressed = false;
    };

    const root = document.documentElement;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    root.addEventListener('pointerleave', away);
    return () => {
      cancel();
      cancelOpen();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      root.removeEventListener('pointerleave', away);
    };
  }, [active, reveal, onReveal, wrap, body]);
}

/**
 * The inspector. Docked, it is a SidePanel at the end edge of the shell; on a
 * narrow window it is the same content in a Sheet that the top bar opens.
 *
 * In fullscreen the docked panel slides off the end edge and comes back as an
 * overlay on the preview: from the Controls button that floats at that edge,
 * from the keyboard, or when the pointer reaches the edge. On a narrow window
 * the Controls button opens the Sheet instead.
 */
export function ThemePanel({
  state,
  drawer,
  open,
  onOpenChange,
  fullscreen,
  reveal,
  onReveal,
  top,
}: {
  state: ThemeState;
  /** Show the panel as a sheet over the preview instead of docked beside it. */
  drawer: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The preview has the whole window: the docked panel becomes an overlay. */
  fullscreen: boolean;
  reveal: PanelReveal;
  onReveal: (next: PanelReveal) => void;
  /** The height of the stage's tab row, which the overlay and its button stay below. */
  top: number;
}): JSX.Element {
  const [tab, setTab] = useState<PanelTab>('colour');
  const onTab = (value: string): void => {
    const next = panelTabOf(value);
    if (next) setTab(next);
  };
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLDivElement | null>(null);
  const overlay = fullscreen && !drawer;
  const shown = reveal !== 'closed';
  useHoverReveal({ active: overlay, reveal, onReveal, wrap: wrapRef, body: bodyRef });

  // Focus follows the panel: into it when the button or the keyboard opens it, back to the button when it closes
  // around the focused control (the closed panel is inert).
  const before = useRef<PanelReveal>(reveal);
  useLayoutEffect(() => {
    const was = before.current;
    before.current = reveal;
    if (!overlay || was === reveal) return;
    const body = bodyRef.current;
    if (!body) return;
    if (reveal === 'pinned') {
      body.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
    } else if (reveal === 'closed' && body.contains(document.activeElement)) {
      handleRef.current?.querySelector('button')?.focus();
    }
  }, [overlay, reveal]);

  const offset = cssVars({ '--cx-tt-panel-top': `${top}px` });

  if (drawer) {
    return (
      <>
        {fullscreen ? (
          <div className="cx-tt-panel-handle" style={offset}>
            <Tooltip content="Controls" shortcut="P" side="left">
              <IconButton
                label="Controls"
                variant="outline"
                size="sm"
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-keyshortcuts="P"
                onClick={() => onOpenChange(true)}
              >
                <SlidersHorizontal />
              </IconButton>
            </Tooltip>
          </div>
        ) : null}
        <Sheet
          open={open}
          onOpenChange={onOpenChange}
          placement="right"
          padding="sm"
          title="Theme controls"
          closeLabel="Close controls"
          footer={<ResetAll state={state} />}
        >
          <Tabs
            aria-label="Theme inputs"
            variant="soft"
            size="sm"
            value={tab}
            onValueChange={onTab}
          >
            <PanelTabs />
            <PanelBody state={state} />
          </Tabs>
        </Sheet>
      </>
    );
  }

  return (
    <div
      ref={wrapRef}
      className="cx-tt-panel"
      data-overlay={overlay ? '' : undefined}
      data-open={overlay && shown ? '' : undefined}
      style={offset}
    >
      {overlay ? (
        <div ref={handleRef} className="cx-tt-panel-handle">
          <Tooltip content="Controls" shortcut="P" side="left">
            <IconButton
              label="Controls"
              variant="outline"
              size="sm"
              aria-expanded={shown}
              aria-keyshortcuts="P"
              onClick={() => onReveal(shown ? 'closed' : 'pinned')}
            >
              <SlidersHorizontal />
            </IconButton>
          </Tooltip>
        </div>
      ) : null}
      <div ref={bodyRef} className="cx-tt-panel-body" inert={overlay && !shown}>
        <Tabs
          aria-label="Theme inputs"
          variant="soft"
          size="sm"
          value={tab}
          onValueChange={onTab}
          className="min-h-0 flex-row"
        >
          <SidePanel
            label="Theme controls"
            placement="end"
            attached
            collapsible={false}
            size="sm"
            width={360}
            shadow={overlay ? 'lg' : 'none'}
            header={<PanelTabs />}
            footer={<ResetAll state={state} />}
          >
            <div className="px-panel">
              <PanelBody state={state} />
            </div>
          </SidePanel>
        </Tabs>
      </div>
    </div>
  );
}
