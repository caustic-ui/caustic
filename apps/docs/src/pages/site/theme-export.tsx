import { useEffect, useMemo, useState, type JSX } from 'react';
import { Check, Copy, Download } from '@caustic-ui/icons';
import {
  Button,
  Caption,
  CodeBlock,
  CopyLine,
  Dialog,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@caustic-ui/react';
import {
  EXPORT_FILE,
  encodeTheme,
  exportCss,
  uploadedFiles,
  type ThemeState,
} from '@caustic-ui/tokens/theme-input';
import { agentPrompt } from './theme-model.ts';

/*
 * The Export dialog of the theme tool: a Caustic Dialog with three tabs. In
 * order: a prompt for a coding agent (the way Caustic's users apply things),
 * the file itself to download or copy, and a share link. The footer holds the
 * one primary action of the open tab; each block also has its own copy button.
 *
 * `npx @caustic-ui/cli init` is the one command named, and only as the setup
 * step: it writes caustic.json and takes no theme option, so the file is
 * always added by the agent or by hand.
 *
 * A theme with uploaded fonts writes an @font-face rule per file that points
 * at fonts/<file name> beside the stylesheet. The files themselves are not in
 * the export: the prompt tells the agent, and the File tab tells the person,
 * where to put them.
 */

type ExportTab = 'agent' | 'file' | 'link';

function tabOf(value: string): ExportTab | undefined {
  return value === 'agent' || value === 'file' || value === 'link' ? value : undefined;
}

/** Copies text and reports it for a moment. */
function useCopy(): readonly [copied: boolean, copy: (text: string) => void] {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const copy = (text: string): void => {
    void navigator.clipboard.writeText(text).then(
      () => setCopied(true),
      () => setCopied(false),
    );
  };
  return [copied, copy];
}

function download(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/css' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // The download has its own reference by now; the address is released on the next turn.
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function ExportDialog({
  state,
  open,
  onClose,
}: {
  state: ThemeState;
  open: boolean;
  onClose: () => void;
}): JSX.Element {
  const [tab, setTab] = useState<ExportTab>('agent');
  const [copied, copy] = useCopy();

  const css = useMemo(() => exportCss(state), [state]);
  const prompt = useMemo(() => agentPrompt(css, state), [css, state]);
  const files = uploadedFiles(state);
  const query = encodeTheme(state);
  // The link works wherever this route is served; serving it is a matter of the deployment, not of this page.
  const link =
    typeof window === 'undefined'
      ? ''
      : `${window.location.origin}${window.location.pathname}${query ? `?${query}` : ''}`;

  const action =
    tab === 'file' ? (
      <Button iconStart={<Download />} onClick={() => download(EXPORT_FILE, css)}>
        Download {EXPORT_FILE}
      </Button>
    ) : (
      <Button
        iconStart={copied ? <Check /> : <Copy />}
        onClick={() => copy(tab === 'agent' ? prompt : link)}
      >
        {copied ? 'Copied' : tab === 'agent' ? 'Copy prompt' : 'Copy link'}
      </Button>
    );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      size="lg"
      title="Export theme"
      description="Only what differs from the Caustic defaults is written."
      showClose
      closeLabel="Close"
      footer={action}
    >
      <Tabs
        aria-label="Export as"
        variant="soft"
        size="sm"
        value={tab}
        onValueChange={(value) => {
          const next = tabOf(value);
          if (next) setTab(next);
        }}
      >
        <TabsList aria-label="Export as">
          <TabsTrigger value="agent">Agent prompt</TabsTrigger>
          <TabsTrigger value="file">File</TabsTrigger>
          <TabsTrigger value="link">Share link</TabsTrigger>
        </TabsList>

        <TabsContent value="agent">
          <div className="flex flex-col gap-12 pt-16">
            <Caption>
              A prompt with the file and where it goes. Paste it into your coding agent.
            </Caption>
            <CodeBlock
              aria-label="Prompt for a coding agent"
              text={prompt}
              size="sm"
              maxHeight={320}
              copyLabel="Copy prompt"
              copiedLabel="Prompt copied"
            />
          </div>
        </TabsContent>

        <TabsContent value="file">
          <div className="flex flex-col gap-12 pt-16">
            <Caption>
              Save it beside the stylesheet entry named in caustic.json and import it after the
              Caustic styles. No caustic.json yet? Run npx @caustic-ui/cli init first.
            </Caption>
            {files.length > 0 ? (
              <Caption>
                This theme uses fonts you uploaded. Put{' '}
                {files.length === 1 ? 'this file' : 'these files'} in a fonts folder beside{' '}
                {EXPORT_FILE}: {files.join(', ')}.
              </Caption>
            ) : null}
            <CodeBlock
              aria-label={EXPORT_FILE}
              text={css}
              size="sm"
              maxHeight={320}
              copyLabel="Copy CSS"
              copiedLabel="CSS copied"
            />
          </div>
        </TabsContent>

        <TabsContent value="link">
          <div className="flex flex-col gap-12 pt-16">
            <Caption>
              Opens this tool with the same theme. The stylesheet address of your own font and the
              files of an uploaded font are left out; only the family name travels.
            </Caption>
            <CopyLine
              aria-label="Share link"
              text={link}
              copyLabel="Copy link"
              copiedLabel="Link copied"
            />
          </div>
        </TabsContent>
      </Tabs>
      <span className="sr-only" role="status">
        {copied ? 'Copied' : ''}
      </span>
    </Dialog>
  );
}
