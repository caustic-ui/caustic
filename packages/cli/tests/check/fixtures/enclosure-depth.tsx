import {
  Alert,
  BentoGrid,
  Card,
  Dialog,
  Input,
  List,
  SettingsList,
  WellCard,
  WellCardPanel,
} from '@caustic-ui/react';
import { Folder } from '@caustic-ui/react/icons';

export function Bad() {
  return (
    <div>
      <BentoGrid>
        <Card>
          <List variant="grouped" items={[]} />
        </Card>
      </BentoGrid>
      <WellCard>
        <WellCardPanel>
          <SettingsList variant="surface">rows</SettingsList>
        </WellCardPanel>
      </WellCard>
      <Dialog open title="Backup">
        <div className="rounded-md bg-bg-sunken p-card">
          <p>second</p>
          <div className="rounded-sm border p-popover">
            <p>third</p>
            <p>box</p>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export function Good({ look, framed }: { look: 'grouped' | 'ghost'; framed: boolean }) {
  return (
    <div>
      <BentoGrid>
        <Card>
          <List items={[]} />
          <List variant={look} items={[]} />
          <Alert>a notice is content</Alert>
          <Input aria-label="A field is content" />
          <span className="rounded-md bg-surface-muted p-8">text</span>
          <div className="grid size-card-tile rounded-md bg-surface-muted">
            <Folder />
          </div>
          <div className={framed ? 'rounded-md bg-bg-sunken p-card' : 'p-card'}>
            <p>one side only</p>
            <p>draws the box</p>
          </div>
        </Card>
      </BentoGrid>
      <BentoGrid>
        <Card>
          <Dialog open title="A new layer">
            <SettingsList>
              <Input aria-label="Path" />
            </SettingsList>
          </Dialog>
        </Card>
      </BentoGrid>
    </div>
  );
}
