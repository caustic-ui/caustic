import { Input, Message } from '@caustic-ui/react';

export function Old() {
  return <Input aria-label="Search" appearance="sunken" />;
}

export function OldValue() {
  return (
    <>
      <Message variant="subtle">deprecated value</Message>
      <Message variant="soft">current value</Message>
    </>
  );
}
