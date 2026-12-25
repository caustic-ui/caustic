'use client';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from '../../icons/index.ts';
import type { ComponentProps, ReactNode, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { Tone } from '../../lib/common-props.ts';
import { Button } from '../button/button.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { ToneScopeContext } from '../../lib/tone-scope.ts';
import { useStackedAction } from '../../hooks/use-stacked-action.ts';
import {
  alertActions,
  alertBody,
  alertDismiss,
  alertIcon,
  alertRow,
  alertSoftAction,
  alertVariants,
  type AlertVariant,
} from './alert.variants.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** One tone-matched action button rendered by the alert. */
export interface AlertAction {
  label: ReactNode;
  onClick?: (() => void) | undefined;
  /** Renders the button as a link. */
  href?: string | undefined;
  /** The main call to action (e.g. Upgrade): the tone solid button. Others (e.g. Learn more) are the tone soft button. */
  primary?: boolean | undefined;
}

export interface AlertProps extends ComponentProps<'div'> {
  /** Status; also selects the default icon and the live-region role (danger = alert). */
  tone?: Tone | undefined;
  /**
   * soft (default) = status wash fill with status text, no edge; buttons inside take soft emphasis;
   * outline = matte surface with the status edge, for a boundary on a surface of the same lightness.
   */
  variant?: AlertVariant | undefined;
  /** Height, padding, type and icon: xs 32, sm 36, md 40 (default), lg 48. */
  size?: 'xs' | 'sm' | 'md' | 'lg' | undefined;
  /** Replaces the default tone icon. */
  icon?: ReactNode | undefined;
  /**
   * One or two actions drawn by the alert in its tone, so they sit in the alert's colour: the primary one is the tone
   * solid button, the others the tone soft button. Button xs.
   */
  actions?: AlertAction[] | undefined;
  /**
   * Free action content (any node, e.g. a Button xs), rendered after actions. A Button or IconButton in it without its own
   * tone takes the alert tone (soft unless it sets a variant).
   */
  action?: ReactNode | undefined;
  /** Shows the dismiss button. The alert does not hide itself; remove it in onDismiss. */
  dismissible?: boolean | undefined;
  /** aria-label of the dismiss button; supply it whenever dismissible (no built-in text). */
  dismissLabel?: string | undefined;
  onDismiss?: (() => void) | undefined;
}

const defaultIcon: Record<Tone, ReactNode> = {
  neutral: <Info />,
  info: <Info />,
  success: <CircleCheck />,
  warning: <TriangleAlert />,
  danger: <CircleAlert />,
};

/**
 * Keys for the actions, taken from their content: the label text, href and emphasis. An action whose content repeats an
 * earlier one gets the next occurrence number, so every key is unique and none is an array position.
 */
function actionKeys(actions: AlertAction[] | undefined): { key: string; action: AlertAction }[] {
  if (actions === undefined) return [];
  const seen = new Map<string, number>();
  return actions.map((action) => {
    const content = JSON.stringify([
      typeof action.label === 'string' ? action.label : '',
      action.href ?? '',
      action.primary === true,
    ]);
    const occurrence = seen.get(content) ?? 0;
    seen.set(content, occurrence + 1);
    return { key: `${content}#${occurrence}`, action };
  });
}

/**
 * Notice inside a card, panel or form.
 * Danger announces as an alert, the other tones as status.
 */
export function Alert({
  tone,
  variant,
  size,
  icon,
  actions,
  action,
  dismissible = false,
  dismissLabel,
  onDismiss,
  className,
  children,
  ...props
}: AlertProps): JSX.Element {
  const t: Tone = tone ?? 'info';
  const v = variant ?? emphasisDefault.Alert;
  const hasActions = (actions?.length ?? 0) > 0;
  const hasAction = (action !== null && action !== undefined) || hasActions;
  const { rowRef, textRef, actionRef, actionWidth } = useStackedAction(hasAction);
  const stacked = actionWidth !== undefined;
  return (
    <div
      role={t === 'danger' ? 'alert' : 'status'}
      data-slot="alert"
      data-tone={t}
      data-variant={v}
      data-stacked={stacked || undefined}
      className={cn(
        alertVariants({
          tone: t,
          variant: v,
          size,
          trailing: (hasAction && !stacked) || dismissible,
          dismissible,
        }),
        className,
      )}
      {...props}
    >
      {/* Controls inside (free action, links in the message, dismiss) take the alert tone unless they set their own (lib/tone-scope.ts) */}
      <ToneScopeContext value={{ tone: t, variant: v }}>
        <span
          data-slot="alert-icon"
          aria-hidden="true"
          className={cn(alertIcon({ tone: t, variant: v, size }))}
        >
          {icon ?? defaultIcon[t]}
        </span>
        <div ref={rowRef} data-slot="alert-row" className={alertRow({ stacked })}>
          <div
            ref={textRef}
            data-slot="alert-body"
            className={cn(alertBody, hasAction && !stacked && 'min-w-section-text-min flex-1')}
          >
            {children}
          </div>
          {hasAction && (
            <div ref={actionRef} data-slot="alert-action" className={alertActions({ stacked })}>
              {actionKeys(actions).map(({ key, action: a }) => {
                // Tone-matched: primary = tone solid, the rest tone soft.
                const tv = { tone: t, variant: a.primary ? ('solid' as const) : ('soft' as const) };
                const face = v === 'soft' && !a.primary ? alertSoftAction[t] : undefined;
                return a.href !== null && a.href !== undefined ? (
                  <Button key={key} asChild size="xs" className={face} {...tv}>
                    <a href={a.href} onClick={a.onClick}>
                      {a.label}
                    </a>
                  </Button>
                ) : (
                  <Button key={key} size="xs" className={face} {...tv} onClick={a.onClick}>
                    {a.label}
                  </Button>
                );
              })}
              {action}
            </div>
          )}
        </div>
        {/* label is required by IconButton's type; when the consumer omits dismissLabel it is the empty string, so no name text is drawn (no English fallback). */}
        {dismissible && (
          <span data-slot="alert-dismiss-box" className={alertDismiss({ stacked })}>
            <IconButton
              data-slot="alert-dismiss"
              size="xs"
              label={typeof dismissLabel === 'string' ? dismissLabel : ''}
              onClick={() => onDismiss?.()}
            >
              <X />
            </IconButton>
          </span>
        )}
      </ToneScopeContext>
    </div>
  );
}
