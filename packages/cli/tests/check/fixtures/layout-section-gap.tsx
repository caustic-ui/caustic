import { Card, SettingsList } from '@caustic-ui/react';

export const Touching = () => (
  <div className="grid">
    <SettingsList title="One">{null}</SettingsList>
    <SettingsList title="Two">{null}</SettingsList>
  </div>
);

export const Spaced = () => (
  <div className="grid gap-24">
    <SettingsList title="One">{null}</SettingsList>
    <SettingsList title="Two">{null}</SettingsList>
  </div>
);

export const Stacked = () => (
  <section className="flex flex-col space-y-16">
    <Card>a</Card>
    <Card>b</Card>
  </section>
);

export const Bare = () => (
  <div>
    <Card>a</Card>
    <Card>b</Card>
  </div>
);

export const Single = () => (
  <div className="grid">
    <SettingsList title="One">{null}</SettingsList>
  </div>
);

export const Dynamic = ({ className }: { className: string }) => (
  <div className={className}>
    <SettingsList title="One">{null}</SettingsList>
    <SettingsList title="Two">{null}</SettingsList>
  </div>
);
