import { useRef, useState, type JSX } from 'react';
import { Sparkles, Terminal } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import type { ComboboxOptionData } from '../combobox/combobox.tsx';
import { Textarea } from '../textarea/textarea.tsx';
import {
  SuggestionList,
  suggestionInputProps,
  type SuggestionListProps,
} from './suggestion-list.tsx';

const COMMANDS: ComboboxOptionData[] = [
  {
    value: 'summarize',
    label: '/summarize',
    description: 'Summarize the thread',
    leading: <Sparkles />,
  },
  { value: 'topic', label: '/topic', description: 'Set the channel topic', leading: <Terminal /> },
  { value: 'archive', label: '/archive', description: 'Archive this thread', meta: 'Admin' },
];

type DemoProps = Partial<Omit<SuggestionListProps, 'anchor'>>;

function Demo({
  open,
  options = COMMANDS,
  onSelect,
  onOpenChange,
  onActiveIndexChange,
  ...rest
}: DemoProps): JSX.Element {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState('/');
  const [shown, setShown] = useState(open ?? true);
  const [active, setActive] = useState(0);
  const listId = 'suggestions-demo';
  return (
    <div className="grid min-h-[260px] w-[360px] content-end">
      <Textarea
        ref={ref}
        aria-label="Message"
        autoFocus
        value={text}
        onValueChange={setText}
        {...suggestionInputProps({ listId, open: shown, activeIndex: active })}
      />
      <SuggestionList
        id={listId}
        label="Commands"
        anchor={ref}
        open={shown}
        options={options}
        activeIndex={active}
        onActiveIndexChange={(i) => {
          setActive(i);
          onActiveIndexChange?.(i);
        }}
        onSelect={(o, trigger) => {
          setText(o.label);
          setShown(false);
          onSelect?.(o, trigger);
        }}
        onOpenChange={(next) => {
          setShown(next);
          onOpenChange?.(next);
        }}
        {...rest}
      />
    </div>
  );
}

export const fixture: Fixture = defineFixture({
  id: 'suggestion-list',
  render: (props: DemoProps) => <Demo {...props} />,
  examples: {},
});
