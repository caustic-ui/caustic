'use client';
import { FileCode, Plus } from '../../icons/index.ts';
import {
  Children,
  createContext,
  Fragment,
  isValidElement,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { useScrollFocus } from '../../hooks/use-scroll-focus.ts';
import { cn } from '../../lib/cn.ts';
import { type BlockRadius, type Size } from '../../lib/common-props.ts';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { Button } from '../button/button.tsx';
import {
  codeDiffActions,
  codeDiffBlank,
  codeDiffBody,
  codeDiffBodyFrame,
  codeDiffContent,
  codeDiffColumn,
  codeDiffColumns,
  codeDiffFilename,
  codeDiffFull,
  codeDiffHeader,
  codeDiffIcon,
  codeDiffLine,
  codeDiffCommentAdd,
  codeDiffComment,
  codeDiffCommentAuthor,
  codeDiffComments,
  codeDiffGroup,
  codeDiffHunk,
  codeDiffHunkActions,
  codeDiffHunkHeader,
  codeDiffHunkTitle,
  codeDiffNumber,
  codeDiffRow,
  codeDiffSide,
  codeDiffSign,
  codeDiffStatAdd,
  codeDiffStatDel,
  codeDiffTable,
  codeDiffToken,
  codeDiffVariants,
} from './code-diff.variants.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';
import { useContainerVariant } from '../../lib/surface-scope.ts';
import { splitRows, type SplitItem, type SplitRow } from './split.ts';
import { useSplitLayout } from './use-split-layout.ts';

export type CodeDiffKind = 'context' | 'add' | 'remove';
export type CodeDiffLayout = 'unified' | 'split';
export type CodeDiffSyntax = 'keyword' | 'string' | 'property' | 'comment';

/** Localizable labels for CodeDiff decision buttons, screen-reader sign prefixes and the split column headings. */
export interface CodeDiffLabels {
  /** Accept button label for file and hunk headers. Default "Accept". */
  accept?: ReactNode;
  /** Reject button label for file and hunk headers. Default "Reject". */
  reject?: ReactNode;
  /** Screen-reader prefix for added lines. Default "added". */
  added?: string;
  /** Screen-reader prefix for removed lines. Default "removed". */
  removed?: string;
  /**
   * Heading of the left column in the split layout, e.g. "Version 3". The heading row shows when `before` or `after` is
   * set. Without a text, only screen readers get a heading, "Before".
   */
  before?: ReactNode;
  /** Heading of the right column in the split layout, e.g. "Version 4". For screen readers "After" when omitted. */
  after?: ReactNode;
}

/** The labels with their defaults. The column headings have none: they show only when the app names them. */
type ButtonAndSignLabels = Required<Omit<CodeDiffLabels, 'before' | 'after'>>;

/** The code sizes: the card has no xl step. */
type CodeSize = Exclude<Size, 'xl'>;

export interface CodeDiffLineProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** add = success wash with a + sign; remove = danger wash with a − sign. */
  kind?: CodeDiffKind;
  /** Line number (old for removed, new for added and context). */
  number: number;
  /**
   * The old line number of an unchanged line. The split layout shows it in the left column, which has no number without it.
   * Removed and added lines do not need it.
   */
  oldNumber?: number | undefined;
  /** Override the screen-reader text announced for the sign column ("added" / "removed"). */
  signLabel?: string | undefined;
  /** Shows the add-comment button over the line number on hover or focus. */
  onComment?: () => void;
  /** aria-label of the add-comment button; required with onComment. */
  commentLabel?: string | undefined;
  /** The code; wrap syntax spans in CodeDiffToken. */
  children?: ReactNode;
}

export type CodeDiffDecision = 'pending' | 'accepted' | 'rejected';

export interface CodeDiffHunkProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** The hunk header text, e.g. "@@ -12,5 +12,6 @@ PricingCard". */
  header: ReactNode;
  /** The review decision of this hunk. Default pending. */
  decision?: CodeDiffDecision;
  /** Reject or Accept of this hunk is pressed. */
  onDecide?: (decision: 'accepted' | 'rejected') => void;
  /** Show Reject and Accept in the hunk header. Default true. */
  actions?: boolean;
  /** Extra controls rendered in the hunk header actions slot before Reject and Accept (or alone when actions={false}). */
  extraActions?: ReactNode;
  /** Override the Reject button label for this hunk. Falls back to CodeDiff labels.reject or "Reject". */
  rejectLabel?: ReactNode;
  /** Override the Accept button label for this hunk. Falls back to CodeDiff labels.accept or "Accept". */
  acceptLabel?: ReactNode;
  /** CodeDiffLine and CodeDiffComment elements. */
  children?: ReactNode;
}

export interface CodeDiffCommentProps extends ComponentProps<'span'> {
  /** Who wrote the comment. */
  author?: ReactNode;
}

export interface CodeDiffTokenProps extends ComponentProps<'span'> {
  syntax?: CodeDiffSyntax;
}

/**
 * variant is the card emphasis: surface (the default: the fill, no edge), outline (the fill with an inset edge) or ghost (the default inside another surface). size steps the line height and the code type (default md: 20px). radius is the card corner
 * (BlockRadius, default md).
 */
export interface CodeDiffProps extends Omit<ComponentProps<'figure'>, 'children'> {
  /** Accessible name of the figure. */
  'aria-label': string;
  /** File name. */
  filename: ReactNode;
  /** Added line count for "+N". Derived from the lines when omitted. */
  added?: number;
  /** Removed line count for "−N". Derived from the lines when omitted. */
  removed?: number;
  /** Show Reject and Accept. */
  actions?: boolean;
  /** Localizable labels for Accept/Reject buttons, added/removed screen-reader prefixes and the split column headings. */
  labels?: CodeDiffLabels;
  onReject?: (event: MouseEvent<HTMLButtonElement>) => void;
  onAccept?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Card emphasis: surface (default on the page), ghost (default inside another surface) or outline (an edge on a surface of the same lightness). */
  variant?: 'surface' | 'outline' | 'ghost';
  /** Card corner radius (default md). */
  radius?: BlockRadius;
  /** Line height and code type. */
  size?: CodeSize;
  /**
   * unified (default): one column. split: the old text on the left and the new text on the right, with changed lines
   * paired. Under 720px of its own width, and in the server render, a split diff draws one column; it does not change the
   * layout while focus is inside the lines.
   */
  layout?: CodeDiffLayout;
  /**
   * Wrap long lines anywhere instead of scrolling sideways. The line number and sign stay on the first line. Default: true
   * while two columns show, else false.
   */
  wrap?: boolean;
  /** CodeDiffLine elements. */
  children?: ReactNode;
}

const SIGN: Record<CodeDiffKind, string> = { context: ' ', add: '+', remove: '−' };
const DEFAULT_LABELS: ButtonAndSignLabels = {
  accept: 'Accept',
  reject: 'Reject',
  added: 'added',
  removed: 'removed',
};
const SizeCtx = createContext<CodeSize | undefined>(undefined);
const LabelsCtx = createContext<ButtonAndSignLabels>(DEFAULT_LABELS);
/** Where a part is in the split layout: directly in the table, or in a cell that spans it. Undefined in one column. */
const SplitCtx = createContext<'table' | 'cell' | undefined>(undefined);

function countKind(children: ReactNode, kind: CodeDiffKind): number {
  return Children.toArray(children).reduce<number>((n, c) => {
    if (!isValidElement<{ kind?: CodeDiffKind; children?: ReactNode }>(c)) return n;
    if (c.type === Fragment || c.type === CodeDiffHunk)
      return n + countKind(c.props.children, kind);
    return n + (c.props.kind === kind ? 1 : 0);
  }, 0);
}

/** Review of agent-written code: file header with counts and Reject / Accept over the diff lines, in one column or side by side. */
export function CodeDiff({
  filename,
  added,
  removed,
  actions = true,
  labels,
  onReject,
  onAccept,
  variant,
  radius,
  size,
  layout = 'unified',
  wrap,
  className,
  children,
  'aria-label': ariaLabel,
  ...props
}: CodeDiffProps): JSX.Element {
  const { bodyRef: body, split } = useSplitLayout(layout === 'split');
  const { focusRef, tabIndex } = useScrollFocus();
  const attachBody = useMergedRefs(body, focusRef);
  const [overflows, setOverflows] = useState(false);
  // No dependency list: the lines can widen the content without resizing the <pre>, so the overflow is measured after each
  // commit (a change of children always comes with one). The observer covers resizes of the <pre> in between.
  useEffect(() => {
    const el = body.current;
    if (!el) return undefined;
    const measure = () => setOverflows(el.scrollWidth > el.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  });
  // The same element while the children stay, so a change of the overflow state does not render every line again.
  const lines = useMemo(
    () => (split ? <SplitRows>{children}</SplitRows> : children),
    [split, children],
  );
  const add = added ?? countKind(children, 'add');
  const del = removed ?? countKind(children, 'remove');
  const acceptLabel = labels?.accept ?? DEFAULT_LABELS.accept;
  const rejectLabel = labels?.reject ?? DEFAULT_LABELS.reject;
  const addedLabel = labels?.added ?? DEFAULT_LABELS.added;
  const removedLabel = labels?.removed ?? DEFAULT_LABELS.removed;
  const resolvedLabels = useMemo<ButtonAndSignLabels>(
    () => ({
      accept: acceptLabel,
      reject: rejectLabel,
      added: addedLabel,
      removed: removedLabel,
    }),
    [acceptLabel, rejectLabel, addedLabel, removedLabel],
  );
  const look = useContainerVariant('CodeDiff', variant, emphasisDefault.CodeDiff);
  return (
    <figure
      data-slot="code-diff"
      data-layout={split ? 'split' : undefined}
      data-wrap={(wrap ?? split) || undefined}
      aria-label={ariaLabel}
      className={cn(codeDiffVariants({ variant: look, size, radius }), className)}
      {...props}
    >
      <div data-slot="code-diff-header" className={codeDiffHeader()}>
        <span data-slot="code-diff-icon" aria-hidden="true" className={codeDiffIcon()}>
          <FileCode />
        </span>
        <span
          data-slot="code-diff-filename"
          title={typeof filename === 'string' ? filename : undefined}
          className={codeDiffFilename()}
        >
          {filename}
        </span>
        {add > 0 && (
          <span data-slot="code-diff-stat-add" className={codeDiffStatAdd()}>
            +{add}
          </span>
        )}
        {del > 0 && (
          <span data-slot="code-diff-stat-del" className={codeDiffStatDel()}>
            −{del}
          </span>
        )}
        {actions && (
          <span data-slot="code-diff-actions" className={codeDiffActions()}>
            <Button data-slot="code-diff-reject" variant="ghost" size="xs" onClick={onReject}>
              {resolvedLabels.reject}
            </Button>
            {/* The header leaves 1.5px around the button and the frame clips, so the focus band stays on the edge here. */}
            <Button
              data-slot="code-diff-accept"
              size="xs"
              className="focus-visible:-outline-offset-1"
              onClick={onAccept}
            >
              {resolvedLabels.accept}
            </Button>
          </span>
        )}
      </div>
      <div data-slot="code-diff-body-frame" className={codeDiffBodyFrame()}>
        <pre
          ref={attachBody}
          data-slot="code-diff-body"
          className={codeDiffBody()}
          tabIndex={tabIndex}
          {...(overflows ? { role: 'region', 'aria-label': ariaLabel } : {})}
        >
          <LabelsCtx.Provider value={resolvedLabels}>
            <SizeCtx.Provider value={size}>
              {split ? (
                <SplitTable aria-label={ariaLabel} before={labels?.before} after={labels?.after}>
                  {lines}
                </SplitTable>
              ) : (
                lines
              )}
            </SizeCtx.Provider>
          </LabelsCtx.Provider>
        </pre>
      </div>
    </figure>
  );
}

type Side = 'before' | 'after';

interface LineViewProps extends Omit<CodeDiffLineProps, 'number' | 'oldNumber'> {
  number: number | undefined;
  /** The column of the split layout the line is a cell of. */
  side?: Side;
}

function LineView({
  kind = 'context',
  number,
  side,
  signLabel,
  onComment,
  commentLabel,
  className,
  children,
  ...props
}: LineViewProps): JSX.Element {
  const size = useContext(SizeCtx);
  const labels = useContext(LabelsCtx);
  const srSign =
    signLabel ?? (kind === 'add' ? labels.added : kind === 'remove' ? labels.removed : undefined);
  return (
    // A span with display grid: the body is a <pre>, which only takes phrasing content.
    <span
      data-slot="code-diff-line"
      data-kind={kind}
      data-side={side}
      role={side && 'cell'}
      className={cn(
        codeDiffLine({ kind, lineSize: size }),
        side && codeDiffSide({ side }),
        className,
      )}
      {...props}
    >
      <span
        data-slot="code-diff-number"
        aria-hidden="true"
        data-line={number}
        className={codeDiffNumber()}
      />
      <span data-slot="code-diff-sign" className={codeDiffSign({ kind })}>
        <span aria-hidden="true">{SIGN[kind]}</span>
        {srSign !== undefined && srSign !== '' && <span className="sr-only">{srSign}</span>}
      </span>
      <span data-slot="code-diff-content" className={codeDiffContent()}>
        {children}
      </span>
      {onComment !== undefined && (
        <button
          type="button"
          data-slot="code-diff-comment-add"
          aria-label={commentLabel ?? ''}
          className={codeDiffCommentAdd()}
          onClick={() => onComment()}
        >
          <Plus aria-hidden />
        </button>
      )}
    </span>
  );
}

/** One diff line: number, sign and content. */
export function CodeDiffLine({ oldNumber: _oldNumber, ...props }: CodeDiffLineProps): JSX.Element {
  return <LineView {...props} />;
}

/** A child of the diff in the split layout. `line` is set for a CodeDiffLine, which each side draws for itself. */
interface SplitChild {
  key: string;
  node: ReactNode;
  line?: CodeDiffLineProps;
}

/** The children in order with fragments opened. Only the component's own parts are known; the rest is `other`. */
function readChildren(children: ReactNode, path = ''): SplitItem<SplitChild>[] {
  return Children.toArray(children).flatMap((node, index): SplitItem<SplitChild>[] => {
    if (!isValidElement(node)) return [{ kind: 'other', value: { key: `${path}${index}`, node } }];
    const key = `${path}${node.key}`;
    if (isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment)
      return readChildren(node.props.children, `${key}/`);
    if (isValidElement<CodeDiffLineProps>(node) && node.type === CodeDiffLine)
      return [{ kind: node.props.kind ?? 'context', value: { key, node, line: node.props } }];
    return [{ kind: node.type === CodeDiffComment ? 'comment' : 'other', value: { key, node } }];
  });
}

/** The table of the split layout. The headings show when the app names a column, else only screen readers get them. */
function SplitTable({
  before,
  after,
  children,
  ...props
}: Pick<ComponentProps<'span'>, 'aria-label' | 'children'> &
  Pick<CodeDiffLabels, 'before' | 'after'>): JSX.Element {
  const named = hasText(before) || hasText(after);
  return (
    <SplitCtx.Provider value="table">
      <span data-slot="code-diff-table" role="table" className={codeDiffTable()} {...props}>
        <span
          data-slot="code-diff-columns"
          role="row"
          className={named ? codeDiffColumns() : 'sr-only'}
        >
          <span data-slot="code-diff-column" role="columnheader" className={codeDiffColumn()}>
            {hasText(before) ? before : <span className="sr-only">Before</span>}
          </span>
          <span
            data-slot="code-diff-column"
            role="columnheader"
            className={cn(codeDiffColumn(), codeDiffSide({ side: 'after' }))}
          >
            {hasText(after) ? after : <span className="sr-only">After</span>}
          </span>
        </span>
        {children}
      </span>
    </SplitCtx.Provider>
  );
}

const hasText = (label: ReactNode): boolean =>
  label !== undefined && label !== null && label !== false && label !== '';

/** The rows of the split layout: pairs of lines, their comments, and everything else across both columns. */
function SplitRows({ children }: { children: ReactNode }): JSX.Element {
  return <>{splitRows(readChildren(children)).map((row) => splitRow(row))}</>;
}

function splitRow(row: SplitRow<SplitChild>): JSX.Element {
  if (row.type === 'full') return <FullRow key={row.value.key}>{row.value.node}</FullRow>;
  if (row.type === 'comments')
    return (
      <span
        key={(row.before[0] ?? row.after[0])?.key}
        data-slot="code-diff-row"
        role="row"
        className={codeDiffRow()}
      >
        <SideComments side="before" comments={row.before} />
        <SideComments side="after" comments={row.after} />
      </span>
    );
  return (
    <span
      key={(row.before ?? row.after)?.key}
      data-slot="code-diff-row"
      role="row"
      className={codeDiffRow()}
    >
      <SideLine side="before" line={row.before?.line} copy={row.before === row.after} />
      <SideLine side="after" line={row.after?.line} />
    </span>
  );
}

/** One side of a pair. A copy is the left side of an unchanged line: the right one keeps the id, the ref and the comment button. */
function SideLine({
  side,
  line,
  copy = false,
}: {
  side: Side;
  line: CodeDiffLineProps | undefined;
  copy?: boolean;
}): JSX.Element {
  if (!line) return <BlankCell side={side} />;
  const { oldNumber, ...props } = line;
  if (!copy) return <LineView {...props} side={side} />;
  const { id: _id, ref: _ref, onComment: _onComment, ...shared } = props;
  return <LineView {...shared} number={oldNumber} side={side} />;
}

function SideComments({
  side,
  comments,
}: {
  side: Side;
  comments: readonly SplitChild[];
}): JSX.Element {
  if (comments.length === 0) return <BlankCell side={side} />;
  return (
    <span
      data-slot="code-diff-comments"
      role="cell"
      className={cn(codeDiffComments(), codeDiffSide({ side }))}
    >
      {comments.map(({ key, node }) => (
        <Fragment key={key}>{node}</Fragment>
      ))}
    </span>
  );
}

function BlankCell({ side }: { side: Side }): JSX.Element {
  return (
    <span
      data-slot="code-diff-blank"
      role="cell"
      className={cn(codeDiffBlank(), codeDiffSide({ side }))}
    />
  );
}

/** A child across both columns. A hunk directly in the table brings its own rows. */
function FullRow({ children }: { children: ReactNode }): JSX.Element {
  const place = useContext(SplitCtx);
  if (place === 'table' && isValidElement(children) && children.type === CodeDiffHunk)
    return <>{children}</>;
  return (
    <span data-slot="code-diff-row" role="row" className={codeDiffFull()}>
      <span role="cell" aria-colspan={2} className={codeDiffComments()}>
        <SplitCtx.Provider value="cell">{children}</SplitCtx.Provider>
      </span>
    </span>
  );
}

/** One hunk of a diff: a header with the hunk's own Reject / Accept, then its lines (and comments). */
export function CodeDiffHunk({
  header,
  decision = 'pending',
  onDecide,
  actions = true,
  extraActions,
  rejectLabel,
  acceptLabel,
  className,
  children,
  ...props
}: CodeDiffHunkProps): JSX.Element {
  const labels = useContext(LabelsCtx);
  const hasExtra = extraActions !== null && extraActions !== undefined && extraActions !== false;
  const place = useContext(SplitCtx);
  const band = (
    <>
      <span data-slot="code-diff-hunk-title" className={codeDiffHunkTitle()}>
        {header}
      </span>
      {(actions || hasExtra) && (
        <span data-slot="code-diff-hunk-actions" className={codeDiffHunkActions()}>
          {extraActions}
          {actions && (
            <>
              <Button
                data-slot="code-diff-hunk-reject"
                tone={decision === 'rejected' ? 'danger' : 'neutral'}
                variant={decision === 'rejected' ? 'soft' : 'ghost'}
                size="xs"
                aria-pressed={decision === 'rejected'}
                onClick={() => onDecide?.('rejected')}
              >
                {rejectLabel ?? labels.reject}
              </Button>
              <Button
                data-slot="code-diff-hunk-accept"
                tone={decision === 'accepted' ? 'success' : 'neutral'}
                variant={decision === 'accepted' ? 'soft' : 'solid'}
                size="xs"
                aria-pressed={decision === 'accepted'}
                onClick={() => onDecide?.('accepted')}
              >
                {acceptLabel ?? labels.accept}
              </Button>
            </>
          )}
        </span>
      )}
    </>
  );
  if (!place)
    return (
      <span
        data-slot="code-diff-hunk"
        data-decision={decision}
        className={cn(codeDiffHunk(), className)}
        {...props}
      >
        <span data-slot="code-diff-hunk-header" className={codeDiffHunkHeader()}>
          {band}
        </span>
        {children}
      </span>
    );
  const group = (
    <span
      data-slot="code-diff-hunk"
      data-decision={decision}
      role="rowgroup"
      className={cn(codeDiffGroup(), className)}
      {...props}
    >
      <span role="row" className={codeDiffFull()}>
        <span
          data-slot="code-diff-hunk-header"
          role="cell"
          aria-colspan={2}
          className={codeDiffHunkHeader()}
        >
          {band}
        </span>
      </span>
      <SplitCtx.Provider value="cell">
        <SplitRows>{children}</SplitRows>
      </SplitCtx.Provider>
    </span>
  );
  // A hunk inside the app's own component sits in a cell, where rows need a table of their own.
  return place === 'cell' ? <SplitTable>{group}</SplitTable> : group;
}

/** A review comment under a line, in the interface voice. */
export function CodeDiffComment({
  author,
  className,
  children,
  ...props
}: CodeDiffCommentProps): JSX.Element {
  return (
    <span
      data-slot="code-diff-comment"
      role="note"
      className={cn(codeDiffComment(), className)}
      {...props}
    >
      {author !== null && author !== undefined && (
        <b data-slot="code-diff-comment-author" className={codeDiffCommentAuthor()}>
          {author}
        </b>
      )}
      <span className="min-w-0 max-w-measure-body flex-1 text-pretty">{children}</span>
    </span>
  );
}

/** A syntax span inside a line. Syntax colours only; the diff tints never change. */
export function CodeDiffToken({
  syntax = 'keyword',
  className,
  ...props
}: CodeDiffTokenProps): JSX.Element {
  return (
    <span
      data-slot="code-diff-token"
      data-syntax={syntax}
      className={cn(codeDiffToken({ syntax }), className)}
      {...props}
    />
  );
}
