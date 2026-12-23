'use client';
import { ChevronDown, Link2, Plus, Unlink } from '../../icons/index.ts';
import {
  cloneElement,
  createContext,
  Fragment,
  isValidElement,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  useContext,
  useMemo,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { Badge } from '../badge/badge.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { Select, SelectHeading, SelectOption } from '../select/select.tsx';
import type { BlockRadius, Size, Variant } from '../../lib/common-props.ts';
import {
  inspectorBindingsActionVariants,
  inspectorBindingsAddVariants,
  inspectorBindingsContextVariants,
  inspectorBindingsFrameVariants,
  inspectorBindingsGlyphVariants,
  inspectorBindingsNameVariants,
  inspectorBindingsPropertyIconVariants,
  inspectorBindingsPropertyVariants,
  inspectorBindingsRowVariants,
  inspectorBindingsSelectorVariants,
  inspectorBindingsSwatchVariants,
  inspectorBindingsVariants,
  type InspectorBindingsVariantProps,
} from './inspector-bindings.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

/** The stack's common props, read by its rows. */
interface BindingsStyle {
  variant?: Exclude<Variant, 'solid'> | undefined;
  radius?: BlockRadius | undefined;
  size?: Exclude<Size, 'xl'> | undefined;
}
const BindingsContext = createContext<BindingsStyle>({});

interface BindingOption {
  value: string;
  label: ReactNode;
  disabled?: boolean | undefined;
  group?: string | undefined;
}
export interface InspectorBindingsRowProps
  extends Omit<ComponentProps<'div'>, 'property'>, InspectorBindingsVariantProps {
  /** Property label ("Fill"). */
  property: ReactNode;
  /** Glyph of the property. */
  icon?: ReactNode;
  /** Token path or "Mixed tokens". */
  token: ReactNode;
  /** aria-label of the selector ("Fill, color/accent/solid"). Required; no built-in pattern. */
  selectorLabel: string;
  /** Render the single child (e.g. a Select trigger) with the selector styling instead of the built-in button. Then onPick is not used: the child owns opening. */
  selectorAsChild?: boolean | undefined;
  /** With selectorAsChild: the single child (its own children replace the token text). */
  children?: ReactNode;
  /** Disables the selector and Unbind of the row. */
  disabled?: boolean | undefined;
  /** The property is held by another window: selector and Unbind are inert, the row stays readable. */
  readOnly?: boolean | undefined;
  /** Text of the Mixed tokens name and the mixed badge aria-label. Required whenever binding can be mixed; no built-in default. */
  mixedLabel?: string | undefined;
  /** Swatch for color tokens: a CSS color (or var()) string, or an element. */
  swatch?: ReactNode;
  /** One entry per context fact. */
  context?: ReactNode[];
  /** Mixed rows: the "3 / 5" badge text. */
  count?: ReactNode;
  /** aria-label of the Unbind button ("Unbind Fill"). Required; no built-in default. */
  unbindLabel: string;
  /** The selector is a Select over these options (role combobox); onPick is not used. */
  options?: BindingOption[] | undefined;
  /** The chosen option value; omit it (or use binding mixed) for no choice. */
  value?: string | undefined;
  /** Shown while no option is chosen and the row is not mixed. */
  placeholder?: ReactNode;
  /** An option was chosen. */
  onValueChange?: ((value: string) => void) | undefined;
  /** Disables Unbind only. */
  unbindDisabled?: boolean | undefined;
  /** Unbind is activated. */
  onUnbind?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** The selector is activated, to open the token picker. */
  onPick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

export interface InspectorBindingsProps extends ComponentProps<'div'> {
  /** Emphasis of the bound-token selectors: soft (default), ghost or outline. subtle is deprecated and renders like soft. */
  variant?: Exclude<Variant, 'solid'> | undefined;
  /** Corner radius of the cards: every row and the add row. Unset keeps md. */
  radius?: BlockRadius | undefined;
  /** Row height and type step: xs, sm, md (default) and lg. */
  size?: Exclude<Size, 'xl'> | undefined;
  /** Label of the add row ("Bind a property"). Required; no built-in default. */
  addLabel: ReactNode;
  /** Disables the add row. */
  addDisabled?: boolean | undefined;
  /** The add row is activated. */
  onAdd?: (event: MouseEvent<HTMLButtonElement>) => void;
}

/**
 * Keys for the context facts, taken from their text. A fact whose text repeats an earlier one gets the next occurrence
 * number, so every key is unique and none is an array position.
 */
function factKeys(facts: ReactNode[]): { key: string; fact: ReactNode }[] {
  const seen = new Map<string, number>();
  return facts.map((fact) => {
    const text = typeof fact === 'string' || typeof fact === 'number' ? String(fact) : '';
    const occurrence = seen.get(text) ?? 0;
    seen.set(text, occurrence + 1);
    return { key: `${text}#${occurrence}`, fact };
  });
}

/** The stack of binding rows, ending with a dashed row to bind another property. */
export function InspectorBindings({
  addLabel,
  addDisabled = false,
  onAdd,
  variant,
  radius,
  size,
  className,
  children,
  ...props
}: InspectorBindingsProps): JSX.Element {
  const style = useMemo(() => ({ variant, radius, size }), [variant, radius, size]);
  return (
    <BindingsContext.Provider value={style}>
      <div
        data-slot="inspector-bindings"
        className={cn(inspectorBindingsVariants(), className)}
        {...props}
      >
        {children}
        <button
          type="button"
          data-slot="inspector-bindings-add"
          disabled={addDisabled}
          className={cn(
            inspectorBindingsAddVariants({ size }),
            inspectorBindingsFrameVariants({ radius }),
          )}
          onClick={onAdd}
        >
          <Plus aria-hidden />
          {addLabel}
        </button>
      </div>
    </BindingsContext.Provider>
  );
}

/** One bound property: its token in a selector, a context line, and Unbind (or a count when the selection is mixed). */
export function InspectorBindingsRow({
  binding,
  property,
  icon,
  token,
  selectorLabel,
  selectorAsChild = false,
  disabled = false,
  readOnly = false,
  mixedLabel,
  swatch,
  context,
  count,
  unbindLabel,
  onUnbind,
  onPick,
  options,
  value,
  placeholder,
  onValueChange,
  unbindDisabled = false,
  className,
  children,
  ...props
}: InspectorBindingsRowProps): JSX.Element {
  const { variant, radius, size } = useContext(BindingsContext);
  const mixed = binding === 'mixed';
  const rowBinding = binding ?? 'bound';
  const glyph = { variant, binding, size };
  const color = typeof swatch === 'string' ? swatch : undefined;
  const name = typeof property === 'string' ? property : selectorLabel.split(',')[0]?.trim();
  const inert = disabled || readOnly;
  const selectorProps = {
    'data-slot': 'inspector-bindings-selector',
    'aria-label': selectorLabel,
    'aria-disabled': readOnly || undefined,
    disabled: disabled || undefined,
    className: cn(inspectorBindingsSelectorVariants({ variant, binding, size })),
  };
  const nameText = mixed && mixedLabel ? mixedLabel : undefined;
  const selectorBody = (label: ReactNode) => (
    <>
      <Link2
        data-slot="inspector-bindings-link"
        aria-hidden
        className={cn(inspectorBindingsGlyphVariants(glyph))}
      />
      {swatch !== null && swatch !== undefined && (
        <span
          data-slot="inspector-bindings-swatch"
          aria-hidden
          className={inspectorBindingsSwatchVariants()}
          style={color ? cssVars({ '--swatch': color }) : undefined}
        >
          {color ? null : swatch}
        </span>
      )}
      <span data-slot="inspector-bindings-name" className={inspectorBindingsNameVariants()}>
        {nameText ?? label}
      </span>
      <ChevronDown
        data-slot="inspector-bindings-chevron"
        aria-hidden
        className={cn('ms-auto', inspectorBindingsGlyphVariants(glyph))}
      />
    </>
  );
  // The Select leading slot: the link glyph and the swatch, as the selector draws them.
  const leadingSlot = {
    leading: (
      <>
        <Link2
          data-slot="inspector-bindings-link"
          aria-hidden
          className={cn(inspectorBindingsGlyphVariants(glyph))}
        />
        {swatch !== null && swatch !== undefined && (
          <span
            data-slot="inspector-bindings-swatch"
            aria-hidden
            className={inspectorBindingsSwatchVariants()}
            style={color ? cssVars({ '--swatch': color }) : undefined}
          >
            {color ? null : swatch}
          </span>
        )}
      </>
    ),
  };
  return (
    <div
      data-slot="inspector-bindings-row"
      role="group"
      data-binding={binding ?? 'bound'}
      aria-label={name}
      aria-busy={readOnly || undefined}
      data-readonly={readOnly || undefined}
      className={cn(
        inspectorBindingsRowVariants({ size }),
        inspectorBindingsFrameVariants({ radius }),
        className,
      )}
      {...props}
    >
      <span data-slot="inspector-bindings-property" className={inspectorBindingsPropertyVariants()}>
        {icon !== null && icon !== undefined && (
          <span aria-hidden className={inspectorBindingsPropertyIconVariants()}>
            {icon}
          </span>
        )}
        {property}
      </span>
      <span
        data-slot="inspector-bindings-action"
        className={inspectorBindingsActionVariants({ reveal: !mixed })}
      >
        {mixed ? (
          <Badge tone="warning" role={mixedLabel ? 'img' : undefined} aria-label={mixedLabel}>
            {count}
          </Badge>
        ) : (
          <IconButton
            size="xs"
            label={unbindLabel}
            disabled={disabled || unbindDisabled}
            onClick={readOnly ? undefined : onUnbind}
          >
            <Unlink />
          </IconButton>
        )}
      </span>
      {options !== undefined ? (
        <Select
          {...selectorProps}
          aria-disabled={undefined}
          aria-busy={undefined}
          value={mixed || value === undefined ? '' : value}
          placeholder={mixed && mixedLabel ? mixedLabel : placeholder}
          disabled={disabled || readOnly}
          onValueChange={(next) => {
            if (!inert) onValueChange?.(next);
          }}
          {...leadingSlot}
        >
          {options.map((option, i) => (
            <Fragment key={option.value}>
              {option.group !== undefined && option.group !== options[i - 1]?.group && (
                <SelectHeading>{option.group}</SelectHeading>
              )}
              <SelectOption
                value={option.value}
                {...(option.disabled !== undefined ? { disabled: option.disabled } : {})}
              >
                {option.label}
              </SelectOption>
            </Fragment>
          ))}
        </Select>
      ) : selectorAsChild && isValidElement<ComponentProps<'button'>>(children) ? (
        cloneElement(children, selectorProps, selectorBody(children.props.children ?? token))
      ) : (
        <button
          type="button"
          aria-haspopup="dialog"
          {...selectorProps}
          data-slot="inspector-bindings-selector"
          onClick={inert ? undefined : onPick}
        >
          {selectorBody(token)}
        </button>
      )}
      {context !== null && context !== undefined && context.length > 0 && (
        <div
          data-slot="inspector-bindings-context"
          className={inspectorBindingsContextVariants({ binding: rowBinding })}
        >
          {factKeys(context).map(({ key, fact }) => (
            <span key={key}>{fact}</span>
          ))}
        </div>
      )}
    </div>
  );
}
