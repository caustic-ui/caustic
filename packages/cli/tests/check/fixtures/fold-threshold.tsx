import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Disclosure,
  Input,
  List,
  ListRow,
  Table,
} from '@caustic-ui/react';

export function Caught({ admin }: { admin: boolean }) {
  return (
    <div>
      <Disclosure title="Proxy">Requests go through the address below.</Disclosure>
      <Disclosure title="Advanced" defaultOpen>
        <div className="grid gap-fields">
          <Input aria-label="Timeout" />
          <Input aria-label="Retries" />
          {admin && <Input aria-label="Proxy" />}
        </div>
      </Disclosure>
      <Disclosure title="Files" count={2}>
        <List>
          <ListRow title="One" />
          <ListRow title="Two" />
        </List>
      </Disclosure>
      <Accordion>
        <AccordionItem value="a">
          <AccordionTrigger>Can I export?</AccordionTrigger>
          <AccordionContent>Yes, from the menu.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>Can I import?</AccordionTrigger>
          <AccordionContent>Yes, from a file.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export function Passes({ rows, note }: { rows: string[]; note: string }) {
  return (
    <div>
      <Disclosure title="From data">
        <ul>
          {rows.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </Disclosure>
      <Disclosure title="Runtime text">{note}</Disclosure>
      <Disclosure title="Six items">
        <ul>
          <li>One</li>
          <li>Two</li>
          <li>Three</li>
          <li>Four</li>
          <li>Five</li>
          <li>Six</li>
        </ul>
      </Disclosure>
      <Disclosure title="Long text">
        The agent reads every file in the folder you share, keeps a summary of each one, and sends
        only the parts it needs to answer. Nothing leaves this machine before you approve it.
      </Disclosure>
      <Disclosure title="Unknown size">
        <Table />
      </Disclosure>
      <Accordion>
        <AccordionItem value="short">
          <AccordionTrigger>Short</AccordionTrigger>
          <AccordionContent>Yes.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="runtime">
          <AccordionTrigger>Runtime</AccordionTrigger>
          <AccordionContent>{note}</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
