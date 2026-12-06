import { useState, type JSX } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  CodeXml,
  Cpu,
  Globe,
  Shield,
  Webhook,
} from '@caustic-ui/icons';
import {
  Badge,
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
  ChoiceGroup,
  ChoiceGroupItem,
  Field,
  IconButton,
  Input,
  NumberStepper,
  PageContainer,
  SegmentedControl,
  SegmentedControlItem,
  Skeleton,
  Stepper,
  ToggleGroup,
  ToggleGroupItem,
  WellCard,
  WellCardHeader,
  WellCardPanel,
  toast,
  type StepperStep,
} from '@caustic-ui/react';

type PlanKey = 'core' | 'pro' | 'team';

const PLANS: Record<PlanKey, { name: string; base: number; seatRate: number; events: string }> = {
  core: { name: 'Core', base: 0, seatRate: 0, events: '1M events / mo' },
  pro: { name: 'Pro', base: 149, seatRate: 18, events: '50M events / mo' },
  team: { name: 'Scale', base: 399, seatRate: 24, events: '250M events / mo' },
};

const STEPS: StepperStep[] = [
  { id: 'workspace', label: 'Workspace' },
  { id: 'plan', label: 'Plan and Seats' },
  { id: 'confirm', label: 'Confirm' },
];

export function OnboardingScreen({ loading = false }: { loading?: boolean }): JSX.Element {
  const [step, setStep] = useState(2);
  const [tenantSlug, setTenantSlug] = useState('lumen-cloud');
  const [plan, setPlan] = useState<PlanKey>('pro');
  const [seats, setSeats] = useState(6);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [modules, setModules] = useState<string[]>(['webhooks', 'sso']);

  const selectedPlan = PLANS[plan];
  const extraSeats = Math.max(0, seats - 1);
  const rawMonthly = selectedPlan.base + extraSeats * selectedPlan.seatRate;
  const finalMonthly = billingCycle === 'annual' ? Math.round(rawMonthly * 0.85) : rawMonthly;

  const handleConfirm = () => {
    toast({
      tone: 'success',
      title: `Upgraded ${tenantSlug} to ${selectedPlan.name}`,
      description: `${seats} seats active at $${finalMonthly}/mo (${billingCycle}).`,
    });
  };

  return (
    <div className="grid min-h-full grid-rows-[auto_1fr_auto] bg-bg">
      <header className="border-b border-border-subtle bg-bg">
        <PageContainer
          width="lg"
          density="product"
          className="flex flex-wrap items-center justify-between gap-12 py-12"
        >
          <div className="flex items-center gap-8">
            <span className="font-ui text-small font-medium text-text">Plan upgrade</span>
            <Badge variant="soft" size="xs">
              Step {step} of {STEPS.length}
            </Badge>
          </div>

          <Stepper
            size="xs"
            value={step}
            steps={STEPS}
            onStepClick={(idx) => setStep(idx + 1)}
            className="w-full max-w-measure-narrow"
          />

          <Badge variant="soft" size="xs" className="font-mono">
            {tenantSlug}.lumen.cloud
          </Badge>
        </PageContainer>
      </header>

      <PageContainer width="lg" density="product" className="py-24">
        <div className="grid grid-cols-1 items-start gap-24 min-[960px]:grid-cols-[minmax(0,1.4fr)_minmax(280px,1fr)]">
          {/* Active Step Content */}
          <div className="grid min-w-0 gap-24">
            <div className="grid gap-4">
              <h1 className="m-0 font-ui text-title font-normal text-text text-balance">
                Upgrade Workspace Plan
              </h1>
              <p className="m-0 max-w-measure-body font-ui text-small text-text-secondary text-pretty">
                Configure event capacity, team seats, and billing cadence with instant activation.
              </p>
            </div>

            {loading ? (
              <div className="grid gap-24">
                <div className="grid grid-cols-1 gap-16 min-[640px]:grid-cols-3">
                  {[0, 1, 2].map((k) => (
                    <Card key={k} variant="surface" radius="md" size="md">
                      <CardBody className="grid gap-12">
                        <Skeleton width="40%" height={16} />
                        <Skeleton width="72%" height={12} />
                        <Skeleton width="52%" height={24} />
                      </CardBody>
                    </Card>
                  ))}
                </div>
                <Card variant="surface" radius="md" size="md">
                  <CardBody className="grid gap-24">
                    {[0, 1, 2].map((row) => (
                      <div
                        key={row}
                        className="flex items-center justify-between gap-16 border-b border-border-subtle pb-16 last:border-b-0 last:pb-0"
                      >
                        <div className="grid flex-1 gap-8">
                          <Skeleton width="30%" height={14} />
                          <Skeleton width="56%" height={12} />
                        </div>
                        <Skeleton width={128} height={32} radius="md" />
                      </div>
                    ))}
                  </CardBody>
                </Card>
              </div>
            ) : step === 1 ? (
              <Card variant="surface" radius="md" size="md">
                <CardHeader>
                  <CardHeading>
                    <CardTitle className="text-title-sm font-medium text-text">
                      Workspace identity
                    </CardTitle>
                    <CardDescription className="text-small text-text-secondary">
                      Choose your tenant subdomain and preferred ingestion runtime.
                    </CardDescription>
                  </CardHeading>
                </CardHeader>
                <CardBody className="grid gap-24">
                  <Field
                    label="Workspace slug"
                    hint="Used for ingestion endpoints and customer invoice headers."
                  >
                    <Input value={tenantSlug} onValueChange={setTenantSlug} suffix=".lumen.cloud" />
                  </Field>
                  <div className="grid gap-8 border-t border-border-subtle pt-24">
                    <span className="text-small font-medium text-text">Primary SDK runtime</span>
                    <span className="text-caption text-text-tertiary">
                      Pre-configures default ingestion snippets and webhook verification helpers.
                    </span>
                    <div className="pt-4">
                      <ButtonGroup variant="soft" aria-label="Primary SDK runtime">
                        <IconButton
                          label="TypeScript SDK"
                          onClick={() => toast({ tone: 'info', title: 'Selected TypeScript SDK' })}
                        >
                          <CodeXml />
                        </IconButton>
                        <IconButton
                          label="Edge Workers"
                          onClick={() => toast({ tone: 'info', title: 'Selected Edge Workers' })}
                        >
                          <Cpu />
                        </IconButton>
                        <ButtonGroupSeparator />
                        <IconButton
                          label="Global Edge Routing"
                          onClick={() =>
                            toast({ tone: 'info', title: 'Enabled Global Edge Routing' })
                          }
                        >
                          <Globe />
                        </IconButton>
                      </ButtonGroup>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ) : step === 2 ? (
              <div className="grid gap-24">
                <ChoiceGroup
                  layout="card"
                  variant="surface"
                  columns="3"
                  aria-label="Choose a plan"
                  value={plan}
                  onValueChange={(next) => {
                    if (next === 'core' || next === 'pro' || next === 'team') setPlan(next);
                  }}
                >
                  <ChoiceGroupItem
                    value="core"
                    title="Core"
                    description="1M events, 1 seat"
                    price="$0"
                    priceUnit="/ mo"
                  />
                  <ChoiceGroupItem
                    value="pro"
                    title="Pro"
                    description="50M events, webhooks"
                    price="$149"
                    priceUnit="/ mo"
                  />
                  <ChoiceGroupItem
                    value="team"
                    title="Scale"
                    description="250M events, SAML"
                    price="$399"
                    priceUnit="/ mo"
                  />
                </ChoiceGroup>

                <Card variant="surface" radius="md" size="md">
                  <CardBody className="grid gap-24">
                    <div className="flex flex-wrap items-center justify-between gap-16">
                      <div className="grid gap-4">
                        <span className="text-body font-medium text-text">Team seats</span>
                        <span className="text-small text-text-tertiary">
                          Additional seats billed at ${selectedPlan.seatRate}/mo each
                        </span>
                      </div>
                      <NumberStepper
                        aria-label="Team seat count"
                        min={1}
                        max={100}
                        value={seats}
                        onValueChange={setSeats}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-16 border-t border-border-subtle pt-24">
                      <div className="grid gap-4">
                        <span className="text-body font-medium text-text">Billing cadence</span>
                        <span className="text-small text-text-tertiary">
                          Annual billing applies a 15% discount automatically
                        </span>
                      </div>
                      <SegmentedControl
                        size="sm"
                        aria-label="Billing cadence"
                        value={billingCycle}
                        onValueChange={(next) => {
                          if (next === 'monthly' || next === 'annual') setBillingCycle(next);
                        }}
                      >
                        <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
                        <SegmentedControlItem value="annual">Annual</SegmentedControlItem>
                      </SegmentedControl>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-16 border-t border-border-subtle pt-24">
                      <div className="grid gap-4">
                        <span className="text-body font-medium text-text">Included modules</span>
                        <span className="text-small text-text-tertiary">
                          Provision add-on capabilities on activation
                        </span>
                      </div>
                      <ToggleGroup
                        type="multiple"
                        aria-label="Included modules"
                        value={modules}
                        onValueChange={(next) => {
                          if (Array.isArray(next)) setModules(next);
                        }}
                      >
                        <ToggleGroupItem value="webhooks" label="Webhook replay">
                          <Webhook />
                        </ToggleGroupItem>
                        <ToggleGroupItem value="sso" label="SAML SSO">
                          <Shield />
                        </ToggleGroupItem>
                        <ToggleGroupItem value="alerts" label="Quota alerts">
                          <Bell />
                        </ToggleGroupItem>
                      </ToggleGroup>
                    </div>
                  </CardBody>
                </Card>
              </div>
            ) : (
              <Card variant="surface" radius="md" size="md">
                <CardHeader>
                  <CardHeading>
                    <CardTitle className="text-title-sm font-medium text-text">
                      Ready to activate
                    </CardTitle>
                    <CardDescription className="text-small text-text-secondary">
                      Confirm {tenantSlug}.lumen.cloud on the {selectedPlan.name} plan.
                    </CardDescription>
                  </CardHeading>
                  <Badge variant="soft" tone="success" size="xs">
                    Instant activation
                  </Badge>
                </CardHeader>
                <CardBody className="grid gap-12 text-body text-text-secondary">
                  <div className="flex items-center gap-8">
                    <Check className="size-icon-sm shrink-0 text-text" />
                    <span>{selectedPlan.events} included every billing cycle</span>
                  </div>
                  <div className="flex items-center gap-8">
                    <Check className="size-icon-sm shrink-0 text-text" />
                    <span>{seats} provisioned seats with role-based access control</span>
                  </div>
                  <div className="flex items-center gap-8">
                    <Check className="size-icon-sm shrink-0 text-text" />
                    <span>
                      Active modules:{' '}
                      {modules.length > 0 ? modules.join(', ') : 'Core metering only'}
                    </span>
                  </div>
                </CardBody>
              </Card>
            )}
          </div>

          {/* Live Order Summary Nested Shell */}
          <aside className="min-[960px]:sticky min-[960px]:top-24">
            <WellCard variant="surface" radius="lg">
              <WellCardHeader>
                <div className="flex w-full items-center justify-between gap-8">
                  <span className="font-ui text-small font-medium text-text-secondary">
                    Order summary
                  </span>
                  <Badge variant="soft" size="xs">
                    {billingCycle === 'annual' ? '15% off' : 'Monthly'}
                  </Badge>
                </div>
              </WellCardHeader>
              <WellCardPanel className="grid gap-16">
                {loading ? (
                  <>
                    <div className="flex items-baseline justify-between gap-8">
                      <Skeleton width="35%" height={18} />
                      <Skeleton width="28%" height={24} />
                    </div>
                    <div className="grid gap-12 border-t border-border-subtle pt-16">
                      {[0, 1, 2, 3].map((k) => (
                        <div key={k} className="flex items-center justify-between gap-8">
                          <Skeleton width="36%" height={12} />
                          <Skeleton width="28%" height={12} />
                        </div>
                      ))}
                    </div>
                    <Skeleton width="100%" height={32} radius="md" />
                  </>
                ) : (
                  <>
                    <div className="flex items-baseline justify-between gap-8">
                      <span className="font-ui text-title-sm font-medium text-text">
                        {selectedPlan.name}
                      </span>
                      <span className="font-mono text-stat font-normal tabular-nums text-text">
                        ${finalMonthly}
                        <span className="text-caption text-text-tertiary"> / mo</span>
                      </span>
                    </div>

                    <div className="grid gap-12 border-t border-border-subtle pt-16 text-small">
                      <div className="flex items-center justify-between gap-8">
                        <span className="text-text-secondary">Workspace</span>
                        <span className="truncate font-mono text-text">
                          {tenantSlug}.lumen.cloud
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-8">
                        <span className="text-text-secondary">Included volume</span>
                        <span className="font-mono text-text">{selectedPlan.events}</span>
                      </div>
                      <div className="flex items-center justify-between gap-8">
                        <span className="text-text-secondary">Seats ({seats})</span>
                        <span className="font-mono tabular-nums text-text">
                          ${extraSeats * selectedPlan.seatRate}/mo
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-8">
                        <span className="text-text-secondary">Add-on modules</span>
                        <span className="font-mono text-text">{modules.length}</span>
                      </div>
                    </div>

                    <Button variant="solid" size="sm" className="w-full" onClick={handleConfirm}>
                      Upgrade workspace
                    </Button>
                  </>
                )}
              </WellCardPanel>
            </WellCard>
          </aside>
        </div>
      </PageContainer>

      <footer className="sticky bottom-0 z-20 border-t border-border-subtle bg-bg">
        <PageContainer
          width="lg"
          density="product"
          className="flex flex-wrap items-center justify-between gap-12 py-12"
        >
          <Button
            variant="ghost"
            size="sm"
            iconStart={<ArrowLeft />}
            disabled={step <= 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
          >
            Back
          </Button>
          <div className="flex items-center gap-12">
            <span className="font-ui text-small text-text-tertiary tabular-nums">
              {selectedPlan.name} plan at ${finalMonthly}/mo ({billingCycle})
            </span>
            {step < 3 ? (
              <Button
                variant="solid"
                size="sm"
                iconEnd={<ArrowRight />}
                onClick={() => setStep((s) => Math.min(3, s + 1))}
              >
                Continue
              </Button>
            ) : (
              <Button variant="solid" size="sm" onClick={handleConfirm}>
                Confirm upgrade
              </Button>
            )}
          </div>
        </PageContainer>
      </footer>
    </div>
  );
}
