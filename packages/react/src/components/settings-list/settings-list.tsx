'use client';
import { createContext, useContext, useId, type ComponentProps, type ReactNode } from 'react';
import { CircleCheck, Info, TriangleAlert } from '../../icons/index.ts';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Gap } from '../../lib/common-props.ts';
import {
  settingsListDescriptionVariants,
  settingsListEndVariants,
  settingsListHeaderVariants,
  settingsListSectionVariants,
  settingsListSurfaceVariants,
  settingsListTitleRowVariants,
  settingsListTitleVariants,
  settingsNoteActionVariants,
  settingsNoteIconVariants,
  settingsNoteTextVariants,
  settingsNoteUnderVariants,
  settingsNoteVariants,
  settingsRowBadgesVariants,
  settingsRowControlVariants,
  settingsRowDescriptionVariants,
  settingsRowEndVariants,
  settingsRowInfoVariants,
  settingsRowLabelGroupVariants,
  settingsRowLabelTextVariants,
  settingsRowLabelVariants,
  settingsRowLeadVariants,
  settingsRowLineVariants,
  settingsRowMainVariants,
  settingsRowNotesVariants,
  settingsRowVariants,
  type SettingsListVariant,
  type SettingsNoteStatus,
  type SettingsSize,
} from './settings-list.variants.ts';
import { useStackedAction } from '../../hooks/use-stacked-action.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';
import {
  SurfaceScopeContext,
  useAlignedRows,
  useContainerVariant,
} from '../../lib/surface-scope.ts';

export type {
  SettingsListVariant,
  SettingsNoteStatus,
  SettingsSize,
} from './settings-list.variants.ts';

/** A node that renders something: not null, undefined or false. */
const present = (node: ReactNode): boolean => node !== undefined && node !== null && node !== false;

/** The list size, read by its rows. A row with its own size prop overrides it. */
const SettingsSizeContext = createContext<SettingsSize | undefined>(undefined);

/** Whether the rows line up with the surface around the list, read by its rows. */
const AlignedContext = createContext<boolean>(false);

export interface SettingsListProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** Section title (title-sm, text). It names the section. */
  title?: ReactNode;
  /** Heading level of the title. */
  headingLevel?: 2 | 3 | 4;
  /** One line under the title (body, tertiary). */
  description?: ReactNode;
  /** Right end of the title row: a ghost Button sm or a link. In a list too narrow for both it goes under the description. */
  end?: ReactNode;
  /** aria-label of the section when there is no title. */
  label?: string;
  /** Surface emphasis: surface (default, borderless matte card), ghost (bare rows) or bare (draws only the header; the children render untouched, with no face, inset or divider, for a table or a card grid that draws its own surface). */
  variant?: SettingsListVariant;
  /** Corner radius of the surface; md by default. */
  radius?: BlockRadius;
  /** Space between the rows; auto keeps them flush, divided by hairlines. */
  gap?: Gap;
  /** Size of the rows; a row with its own size prop overrides it. */
  size?: SettingsSize;
  /** SettingsRow, SettingsNote or any node (a list, an empty state). */
  children?: ReactNode;
}

/**
 * A settings section: a header (title, description, end action) over a surface that holds the rows and notes.
 * The surface draws the face and edge of its variant.
 */
export function SettingsList({
  title,
  headingLevel = 2,
  description,
  end,
  label,
  variant,
  radius,
  gap,
  size,
  className,
  children,
  ...props
}: SettingsListProps): ReactNode {
  const titleId = useId();
  const hasTitle = present(title);
  const hasEnd = present(end);
  const hasDescription = present(description);
  const hasHeader = hasTitle || hasEnd || hasDescription;
  const { rowRef, textRef, actionRef, actionWidth } = useStackedAction(hasTitle && hasEnd);
  const layout = actionWidth === undefined ? 'beside' : 'stacked';
  const Heading = headingLevel === 4 ? 'h4' : headingLevel === 3 ? 'h3' : 'h2';
  const rowSize = size ?? 'md';
  const look = useContainerVariant('SettingsList', variant, emphasisDefault.SettingsList);
  const outer = useContext(SurfaceScopeContext);
  const aligned = useAlignedRows(look);
  return (
    <section
      {...props}
      data-slot="settings-list"
      aria-labelledby={hasTitle ? titleId : undefined}
      aria-label={hasTitle ? undefined : label}
      className={cn(settingsListSectionVariants(), className)}
    >
      {hasHeader ? (
        <div
          ref={rowRef}
          data-slot="settings-list-header"
          data-stacked={layout === 'stacked' || undefined}
          className={settingsListHeaderVariants({ layout })}
        >
          {hasTitle ? (
            <div
              ref={textRef}
              data-slot="settings-list-title-row"
              className={settingsListTitleRowVariants({ layout })}
            >
              <Heading
                id={titleId}
                data-slot="settings-list-title"
                className={settingsListTitleVariants()}
              >
                {title}
              </Heading>
            </div>
          ) : null}
          {hasDescription ? (
            <div
              data-slot="settings-list-description"
              className={settingsListDescriptionVariants()}
            >
              {description}
            </div>
          ) : null}
          {hasEnd ? (
            <div
              ref={actionRef}
              data-slot="settings-list-end"
              className={settingsListEndVariants({ layout })}
            >
              {end}
            </div>
          ) : null}
        </div>
      ) : null}
      <div
        data-slot="settings-list-surface"
        className={cn(
          settingsListSurfaceVariants({
            variant: look,
            radius: look === 'bare' ? undefined : radius,
            gap,
            size: rowSize,
            aligned,
          }),
        )}
      >
        <SurfaceScopeContext value={look === 'surface' ? 'inset' : outer}>
          <AlignedContext.Provider value={aligned}>
            <SettingsSizeContext.Provider value={rowSize}>{children}</SettingsSizeContext.Provider>
          </AlignedContext.Provider>
        </SurfaceScopeContext>
      </div>
    </section>
  );
}

export interface SettingsRowProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The label (body, medium, text). The control is named by it through labelId. */
  label: ReactNode;
  /** Id of the label element. Give it to the control (aria-labelledby), or to the group when group is set. */
  labelId?: string;
  /**
   * Info mark after the label, in an inline-flex box: an info IconButton (xs) in a Tooltip for a short extra hint, or as the
   * anchor of a Popover for help that touch users must be able to read or that holds links.
   */
  info?: ReactNode;
  /** Badges after the label, 6px apart. */
  badges?: ReactNode;
  /** One line under the label (body, tertiary; small at xs). Keep it to what must always show. */
  description?: ReactNode;
  /** The control. inline: on the right of the label; stacked: full width under the label. Omit it for a read-only row (a status line or an explanation): the row keeps its height and hover band and reserves no control column. */
  children?: ReactNode;
  /** Before the control at its end: an undo or a secondary button. */
  lead?: ReactNode;
  /** When the lead shows: always (default), or hover (hidden until the row is hovered or has focus inside; it stays in the tab order and is always shown on touch devices). */
  leadReveal?: 'always' | 'hover';
  /** Below the row: SettingsNote items, 4px apart. */
  notes?: ReactNode;
  /** inline (default): the label block on the left, the control on the right. stacked: the control under the label. */
  layout?: 'inline' | 'stacked';
  /** Row size; unset takes the size of the list (md without one). */
  size?: SettingsSize;
  /** Greys the label and description, and removes the hover band. Also set aria-disabled. */
  disabled?: boolean;
  /** Makes the row a group (role="group") named by labelId. */
  group?: boolean;
}

/**
 * One setting: a label with its description, and the control. The hover and focus-within band covers the whole row.
 */
export function SettingsRow({
  label,
  labelId,
  info,
  badges,
  description,
  children,
  lead,
  leadReveal = 'always',
  notes,
  layout = 'inline',
  size,
  disabled = false,
  group = false,
  className,
  ...props
}: SettingsRowProps): ReactNode {
  const listSize = useContext(SettingsSizeContext);
  const aligned = useContext(AlignedContext);
  const rowSize: SettingsSize = size ?? listSize ?? 'md';
  const stacked = layout === 'stacked';
  const hasControl = present(children);
  const hasLead = present(lead);
  const control = hasControl ? (
    <div data-slot="settings-list-row-control" className={settingsRowControlVariants({ layout })}>
      {children}
    </div>
  ) : null;
  const leadNode = hasLead ? (
    <div
      data-slot="settings-list-row-lead"
      data-reveal={leadReveal}
      className={settingsRowLeadVariants({ reveal: leadReveal })}
    >
      {lead}
    </div>
  ) : null;
  return (
    <div
      {...props}
      data-slot="settings-list-row"
      data-layout={layout}
      role={group ? 'group' : undefined}
      aria-labelledby={group ? labelId : undefined}
      aria-disabled={disabled ? true : undefined}
      className={cn(
        settingsRowVariants({ size: rowSize, layout, interactive: !disabled, aligned }),
        className,
      )}
    >
      <div
        data-slot="settings-list-row-main"
        className={settingsRowMainVariants({ size: rowSize })}
      >
        <div data-slot="settings-list-row-label" className={settingsRowLabelVariants()}>
          <div className={settingsRowLineVariants()}>
            <span className={settingsRowLabelGroupVariants()}>
              <span
                id={labelId}
                data-slot="settings-list-row-label-text"
                className={settingsRowLabelTextVariants({ disabled })}
              >
                {label}
              </span>
              {present(info) ? (
                <span data-slot="settings-list-row-info" className={settingsRowInfoVariants()}>
                  {info}
                </span>
              ) : null}
            </span>
            {present(badges) ? (
              <span data-slot="settings-list-row-badges" className={settingsRowBadgesVariants()}>
                {badges}
              </span>
            ) : null}
          </div>
          {present(description) ? (
            <div
              data-slot="settings-list-row-description"
              className={settingsRowDescriptionVariants({ size: rowSize, disabled })}
            >
              {description}
            </div>
          ) : null}
        </div>
        {stacked ? (
          leadNode
        ) : hasLead || hasControl ? (
          <div className={settingsRowEndVariants()}>
            {leadNode}
            {control}
          </div>
        ) : null}
      </div>
      {stacked ? control : null}
      {present(notes) ? (
        <div data-slot="settings-list-row-notes" className={settingsRowNotesVariants()}>
          {notes}
        </div>
      ) : null}
    </div>
  );
}

export interface SettingsNoteProps extends Omit<ComponentProps<'div'>, 'children' | 'role'> {
  /** Status of the note: the icon takes its colour; the text stays secondary. warning (default) and danger use the triangle. */
  status?: SettingsNoteStatus;
  /** The note text. */
  children: ReactNode;
  /** Actions under the text, indented to its start (Button xs). */
  actions?: ReactNode;
}

const noteIcon: Record<SettingsNoteStatus, ReactNode> = {
  neutral: <Info />,
  info: <Info />,
  success: <CircleCheck />,
  warning: <TriangleAlert />,
  danger: <TriangleAlert />,
};

/**
 * A status note under a row, for a warning or an error about that row. Its size follows the row's type; it has no size or
 * variant axis, so it does not shift off the row text.
 */
export function SettingsNote({
  status = 'warning',
  children,
  actions,
  className,
  ...props
}: SettingsNoteProps): ReactNode {
  return (
    <div
      {...props}
      role="note"
      data-slot="settings-list-note"
      className={cn(settingsNoteVariants(), className)}
    >
      <div className={settingsNoteTextVariants()}>
        <span
          data-slot="settings-list-note-icon"
          aria-hidden="true"
          className={settingsNoteIconVariants({ status })}
        >
          {noteIcon[status]}
        </span>
        <span className="min-w-0 text-text-secondary">{children}</span>
      </div>
      {present(actions) ? (
        <div className={settingsNoteUnderVariants()}>
          <div data-slot="settings-list-note-actions" className={settingsNoteActionVariants()}>
            {actions}
          </div>
        </div>
      ) : null}
    </div>
  );
}
