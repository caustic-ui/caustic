import { useState, type JSX } from 'react';
import { KeyRound, ShieldCheck } from '@caustic-ui/icons';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Button,
  Checkbox,
  ChoiceTiles,
  ChoiceTilesItem,
  Combobox,
  DatePicker,
  Dialog,
  DialogBody,
  DialogClose,
  FileUpload,
  Input,
  NavList,
  NavListGroup,
  NavListItem,
  NumberStepper,
  OtpInput,
  PageContainer,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectOption,
  SettingsList,
  SettingsNote,
  SettingsRow,
  Skeleton,
  Slider,
  Switch,
  TagInput,
  Textarea,
  toast,
  type ComboboxOptionData,
  type FileUploadItem,
} from '@caustic-ui/react';

type SettingsSectionKey = 'general' | 'security' | 'metering' | 'danger';

const REGION_OPTIONS: ComboboxOptionData[] = [
  { value: 'us-east-1', label: 'US East (Virginia)', meta: '12ms' },
  { value: 'eu-central-1', label: 'EU Central (Frankfurt)', meta: '24ms' },
  { value: 'ap-northeast-1', label: 'AP Northeast (Tokyo)', meta: '31ms' },
  { value: 'us-west-2', label: 'US West (Oregon)', meta: '19ms' },
];

const INITIAL_FILES: FileUploadItem[] = [
  {
    id: 'cert-1',
    name: 'lumen-saml-cert.pem',
    status: 'done',
    description: '4.2 KB, expires Nov 2027',
  },
];

export function SettingsScreen({ loading = false }: { loading?: boolean }): JSX.Element {
  const [sectionTab, setSectionTab] = useState<SettingsSectionKey>('general');
  const [workspaceName, setWorkspaceName] = useState('Lumen Cloud');
  const [workspaceDesc, setWorkspaceDesc] = useState(
    'Primary production tenant for metered API events, webhooks, and compliance ledger exports.',
  );
  const [timezone, setTimezone] = useState('utc');
  const [region, setRegion] = useState<string>('eu-central-1');
  const [allowedDomains, setAllowedDomains] = useState<string[]>([
    'lumen.cloud',
    'ops.linearorbit.io',
  ]);
  const [retentionDays, setRetentionDays] = useState<number>(90);
  const [auditFreezeDate, setAuditFreezeDate] = useState('2026-12-15');
  const [enforceSso, setEnforceSso] = useState(true);
  const [requireSignedWebhooks, setRequireSignedWebhooks] = useState(true);
  const [exportAuditLogs, setExportAuditLogs] = useState(true);
  const [failoverPolicy, setFailoverPolicy] = useState('multi-region');
  const [rateLimit, setRateLimit] = useState(6500);
  const [exportFormat, setExportFormat] = useState('parquet');
  const [files, setFiles] = useState<FileUploadItem[]>(INITIAL_FILES);
  const [otpOpen, setOtpOpen] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  const handleReset = () => {
    setWorkspaceName('Lumen Cloud');
    setTimezone('utc');
    setRegion('eu-central-1');
    setRetentionDays(90);
    setRateLimit(6500);
    toast({
      tone: 'neutral',
      title: 'Draft settings restored',
      description: 'Reverted unsaved values to the last published snapshot.',
    });
  };

  return (
    <div className="min-h-full bg-bg pb-32">
      <PageContainer width="lg" density="product" className="grid gap-24 py-24">
        <header className="grid gap-4 border-b border-border-subtle pb-16">
          <h1 className="m-0 font-ui text-title font-normal text-text text-balance">
            Workspace Settings
          </h1>
          <p className="m-0 max-w-measure-body font-ui text-small text-text-secondary text-pretty">
            Configure tenant identity, regional ingestion defaults, and security controls.
          </p>
        </header>

        <div className="grid grid-cols-1 items-start gap-24 min-[900px]:grid-cols-[220px_minmax(0,1fr)]">
          <aside aria-label="Settings sections" className="min-[900px]:sticky min-[900px]:top-24">
            <NavList as="div" aria-label="Settings categories" variant="ghost" size="xs">
              <NavListGroup>
                <NavListItem
                  current={sectionTab === 'general'}
                  onSelect={() => setSectionTab('general')}
                >
                  General
                </NavListItem>
                <NavListItem
                  current={sectionTab === 'security'}
                  meta="2FA"
                  onSelect={() => setSectionTab('security')}
                >
                  Security
                </NavListItem>
                <NavListItem
                  current={sectionTab === 'metering'}
                  onSelect={() => setSectionTab('metering')}
                >
                  Metering
                </NavListItem>
                <NavListItem
                  current={sectionTab === 'danger'}
                  onSelect={() => setSectionTab('danger')}
                >
                  Danger
                </NavListItem>
              </NavListGroup>
            </NavList>
          </aside>

          <div className="grid min-w-0 max-w-page-narrow gap-24">
            {loading ? (
              <>
                {[0, 1].map((panel) => (
                  <div
                    key={panel}
                    className="grid gap-16 rounded-lg border border-border-subtle bg-surface p-24"
                  >
                    <div className="grid gap-8 border-b border-border-subtle pb-16">
                      <Skeleton width="32%" height={16} />
                      <Skeleton width="68%" height={12} />
                    </div>
                    {[0, 1, 2].map((row) => (
                      <div
                        key={row}
                        className="flex items-center justify-between gap-16 border-b border-border-subtle py-12 last:border-b-0 last:pb-0"
                      >
                        <div className="grid flex-1 gap-8">
                          <Skeleton width="28%" height={14} />
                          <Skeleton width="54%" height={12} />
                        </div>
                        <Skeleton width={160} height={32} radius="md" />
                      </div>
                    ))}
                  </div>
                ))}
              </>
            ) : (
              <>
                {/* General Section: Identity + Data Exports */}
                {sectionTab === 'general' ? (
                  <>
                    <SettingsList
                      variant="surface"
                      title="Tenant profile"
                      description="Core metadata shared across customer invoices, webhooks, and regional clusters."
                    >
                      <SettingsRow
                        label="Workspace name"
                        labelId="ws-name"
                        description="Appears on customer receipts and audit export headers."
                        layout="stacked"
                      >
                        <Input
                          aria-labelledby="ws-name"
                          value={workspaceName}
                          onValueChange={setWorkspaceName}
                        />
                      </SettingsRow>

                      <SettingsRow
                        label="Description"
                        labelId="ws-desc"
                        description="Internal summary visible to workspace admins."
                        layout="stacked"
                      >
                        <Textarea
                          aria-labelledby="ws-desc"
                          rows={3}
                          value={workspaceDesc}
                          onValueChange={setWorkspaceDesc}
                        />
                      </SettingsRow>

                      <SettingsRow
                        label="Billing timezone"
                        labelId="ws-tz"
                        description="Determines midnight boundaries for daily metered rollups."
                      >
                        <Select
                          aria-labelledby="ws-tz"
                          value={timezone}
                          onValueChange={setTimezone}
                        >
                          <SelectOption value="utc">UTC (Coordinated Universal Time)</SelectOption>
                          <SelectOption value="america-new-york">America / New York</SelectOption>
                          <SelectOption value="europe-berlin">Europe / Berlin</SelectOption>
                          <SelectOption value="asia-tokyo">Asia / Tokyo</SelectOption>
                        </Select>
                      </SettingsRow>

                      <SettingsRow
                        label="Primary ingestion region"
                        labelId="ws-region"
                        description="Cluster where raw usage streams land first."
                      >
                        <Combobox
                          mode="popup"
                          aria-label="Primary ingestion region"
                          options={REGION_OPTIONS}
                          value={region}
                          onValueChange={(next) => {
                            if (next) setRegion(next);
                          }}
                        />
                      </SettingsRow>

                      <SettingsRow
                        label="Allowed webhook domains"
                        labelId="ws-domains"
                        description="Press Enter or comma to add a verified callback host."
                        layout="stacked"
                      >
                        <TagInput
                          aria-labelledby="ws-domains"
                          value={allowedDomains}
                          onValueChange={setAllowedDomains}
                          placeholder="Add domain…"
                        />
                      </SettingsRow>
                    </SettingsList>

                    <SettingsList
                      variant="surface"
                      title="Ledger retention and exports"
                      description="Retention horizon and archive encoding for scheduled billing snapshots."
                    >
                      <SettingsRow
                        label="Event retention window (days)"
                        labelId="ws-retention"
                        description="Minimum 30 days, maximum 365 days."
                      >
                        <NumberStepper
                          aria-labelledby="ws-retention"
                          min={30}
                          max={365}
                          step={15}
                          value={retentionDays}
                          onValueChange={setRetentionDays}
                        />
                      </SettingsRow>

                      <SettingsRow
                        label="Compliance snapshot date"
                        labelId="ws-date"
                        description="Scheduled date for the next immutable ledger freeze."
                      >
                        <DatePicker
                          aria-label="Compliance snapshot date"
                          mode="single"
                          labels={{ today: 'Today' }}
                          value={auditFreezeDate}
                          onValueChange={(next) => {
                            if (typeof next === 'string') setAuditFreezeDate(next);
                          }}
                        />
                      </SettingsRow>

                      <SettingsRow
                        label="Export file format"
                        labelId="ws-format"
                        description="Default archive encoding for scheduled billing exports."
                        layout="stacked"
                      >
                        <ChoiceTiles
                          aria-labelledby="ws-format"
                          columns="4"
                          variant="surface"
                          value={exportFormat}
                          onValueChange={(next) => {
                            if (typeof next === 'string') setExportFormat(next);
                          }}
                        >
                          <ChoiceTilesItem value="parquet" title="Parquet" description="columnar" />
                          <ChoiceTilesItem value="ndjson" title="NDJSON" description="streaming" />
                          <ChoiceTilesItem value="csv" title="CSV" description="spreadsheet" />
                          <ChoiceTilesItem value="arrow" title="Arrow" description="zero-copy" />
                        </ChoiceTiles>
                      </SettingsRow>
                    </SettingsList>
                  </>
                ) : null}

                {/* Security Section: SSO, Webhooks, 2FA, Certificates */}
                {sectionTab === 'security' ? (
                  <>
                    <SettingsList
                      variant="surface"
                      title="Identity and verification"
                      description="Authentication policies and cryptographic verification for workspace actions."
                    >
                      <SettingsRow
                        label="Enforce SAML single sign-on"
                        labelId="ws-sso"
                        badges={
                          <Badge variant="soft" tone="success" size="xs">
                            Recommended
                          </Badge>
                        }
                        description="Require identity provider authentication for all workspace members."
                      >
                        <Switch
                          aria-labelledby="ws-sso"
                          checked={enforceSso}
                          onCheckedChange={setEnforceSso}
                        />
                      </SettingsRow>

                      <SettingsRow
                        label="Sign outbound webhook payloads"
                        labelId="ws-sign"
                        description="Attach HMAC-SHA256 signatures to every billing lifecycle event."
                        notes={
                          !requireSignedWebhooks ? (
                            <SettingsNote status="warning">
                              Unsigned webhooks cannot verify sender authenticity in production.
                            </SettingsNote>
                          ) : undefined
                        }
                      >
                        <Switch
                          aria-labelledby="ws-sign"
                          checked={requireSignedWebhooks}
                          onCheckedChange={setRequireSignedWebhooks}
                        />
                      </SettingsRow>

                      <SettingsRow
                        label="Authenticator verification"
                        labelId="sec-2fa"
                        description="Require a 6-digit TOTP challenge before rotating live signing secrets."
                      >
                        <Button
                          variant="soft"
                          size="sm"
                          iconStart={<KeyRound />}
                          onClick={() => setOtpOpen(true)}
                        >
                          Verify 2FA code
                        </Button>
                      </SettingsRow>

                      <SettingsRow
                        label="Session idle timeout"
                        labelId="sec-timeout"
                        description="Automatically revoke browser sessions after inactivity."
                      >
                        <Select aria-labelledby="sec-timeout" defaultValue="24h">
                          <SelectOption value="4h">4 hours</SelectOption>
                          <SelectOption value="24h">24 hours</SelectOption>
                          <SelectOption value="7d">7 days</SelectOption>
                        </Select>
                      </SettingsRow>

                      <SettingsRow
                        label="SAML signing certificate"
                        labelId="ws-cert"
                        description="Upload an X.509 PEM certificate issued by your identity provider."
                        layout="stacked"
                      >
                        <FileUpload
                          files={files}
                          accept=".pem,.crt,.png,.svg"
                          label="Drop a certificate or"
                          browseLabel="browse files"
                          hint="PEM or CRT up to 2 MB"
                          onFilesSelected={(selected) => {
                            const nextItems: FileUploadItem[] = selected.map((f, idx) => ({
                              id: `up-${Date.now()}-${idx}`,
                              name: f.name,
                              status: 'done',
                              description: `${Math.max(1, Math.round(f.size / 1024))} KB, verified`,
                            }));
                            setFiles((prev) => [...prev, ...nextItems]);
                            toast({
                              tone: 'success',
                              title: 'Certificate attached',
                              description: `${selected.length} file(s) verified and staged.`,
                            });
                          }}
                          onRemove={(id) =>
                            setFiles((prev) => prev.filter((item) => item.id !== id))
                          }
                        />
                      </SettingsRow>
                    </SettingsList>

                    <div className="grid gap-16">
                      <h2 className="m-0 font-ui text-title-sm font-medium text-text">
                        Advanced policies
                      </h2>
                      <Accordion variant="separated" type="multiple" defaultValue={['two-factor']}>
                        <AccordionItem value="two-factor">
                          <AccordionTrigger icon={<ShieldCheck />}>
                            Hardware and authenticator 2FA verification
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="flex flex-wrap items-center justify-between gap-12 pt-4">
                              <span className="text-small text-text-secondary">
                                Require a 6-digit TOTP code before rotating production signing keys
                                or updating payout bank accounts.
                              </span>
                              <Button
                                variant="soft"
                                size="xs"
                                iconStart={<KeyRound />}
                                onClick={() => setOtpOpen(true)}
                              >
                                Verify now
                              </Button>
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="ip-allowlist">
                          <AccordionTrigger icon={<KeyRound />}>
                            IP allowlist and API key scopes
                          </AccordionTrigger>
                          <AccordionContent>
                            <span className="text-small text-text-secondary">
                              Scoped API keys inherit the workspace CIDR allowlist automatically.
                              Key rotations keep the previous secret valid for a 10-minute grace
                              window.
                            </span>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    </div>
                  </>
                ) : null}

                {/* Metering Section: Reliability & Rate Limits */}
                {sectionTab === 'metering' ? (
                  <SettingsList
                    variant="surface"
                    title="Metering pipeline defaults"
                    description="Ingestion topology, burst rate ceilings, and compliance mirroring."
                  >
                    <SettingsRow
                      label="Deduplication window"
                      labelId="met-dedup"
                      description="Events with identical idempotency keys inside this window are ignored."
                    >
                      <Badge variant="soft" size="sm">
                        24 hours
                      </Badge>
                    </SettingsRow>

                    <SettingsRow
                      label="Failover topology"
                      labelId="ws-failover"
                      description="Select how ingestion responds during a regional outage."
                      layout="stacked"
                    >
                      <RadioGroup
                        aria-labelledby="ws-failover"
                        value={failoverPolicy}
                        onValueChange={setFailoverPolicy}
                      >
                        <RadioGroupItem
                          value="multi-region"
                          description="Automatic reroute within 300ms with zero duplicate charges."
                        >
                          Active-active multi-region
                        </RadioGroupItem>
                        <RadioGroupItem
                          value="warm-standby"
                          description="Manual promotion with lower cross-region transfer fees."
                        >
                          Warm regional standby
                        </RadioGroupItem>
                      </RadioGroup>
                    </SettingsRow>

                    <SettingsRow
                      label="Burst ingestion rate limit"
                      labelId="ws-rate"
                      description="Maximum events per second accepted before backpressure."
                      layout="stacked"
                    >
                      <Slider
                        aria-labelledby="ws-rate"
                        label="Events / sec"
                        field
                        min={1000}
                        max={20000}
                        step={500}
                        value={rateLimit}
                        onValueChange={setRateLimit}
                      />
                    </SettingsRow>

                    <SettingsRow
                      label="Compliance archive"
                      labelId="ws-archive"
                      description="Mirror nightly ledger deltas into your private object store."
                    >
                      <label className="inline-flex cursor-pointer items-center gap-8 text-body text-text">
                        <Checkbox
                          checked={exportAuditLogs}
                          onCheckedChange={(checked) => setExportAuditLogs(checked === true)}
                        />
                        <span>Include actor IP and token hashes</span>
                      </label>
                    </SettingsRow>
                  </SettingsList>
                ) : null}

                {/* Danger Section */}
                {sectionTab === 'danger' ? (
                  <SettingsList
                    variant="surface"
                    title="Destructive actions"
                    description="Irreversible operations affecting non-production partitions."
                  >
                    <SettingsRow
                      label="Purge staging meter events"
                      labelId="dan-purge"
                      description="Permanently deletes test usage records in the staging partition."
                    >
                      <Button
                        variant="soft"
                        tone="danger"
                        size="sm"
                        onClick={() =>
                          toast({
                            tone: 'warning',
                            title: 'Staging purge scheduled',
                            description:
                              'Test records queued for removal. Production data unaffected.',
                          })
                        }
                      >
                        Purge staging
                      </Button>
                    </SettingsRow>
                  </SettingsList>
                ) : null}
              </>
            )}
          </div>
        </div>

        {/* Sticky Footer Action Bar */}
        <div className="sticky bottom-16 z-20 flex flex-wrap items-center justify-between gap-12 rounded-xl border border-border bg-surface-raised px-16 py-8 shadow-md">
          <span className="text-small text-text-tertiary">
            Changes apply immediately across {region} and active webhooks.
          </span>
          <div className="flex items-center gap-8">
            <Button variant="ghost" size="sm" onClick={handleReset}>
              Reset
            </Button>
            <Button
              variant="solid"
              size="sm"
              onClick={() =>
                toast({
                  tone: 'success',
                  title: 'Workspace settings saved',
                  description: `Published configuration for ${workspaceName}.`,
                })
              }
            >
              Save changes
            </Button>
          </div>
        </div>
      </PageContainer>

      {/* Shared 2FA OTP Dialog */}
      <Dialog
        open={otpOpen}
        onOpenChange={setOtpOpen}
        title="Verify authenticator code"
        description="Enter the 6-digit code from your authenticator app to confirm key rotation."
        showClose
        closeLabel="Close"
        footer={
          <>
            <DialogClose asChild>
              <Button variant="ghost" size="sm">
                Cancel
              </Button>
            </DialogClose>
            <Button
              variant="solid"
              size="sm"
              disabled={otpCode.length < 6}
              onClick={() => {
                setOtpOpen(false);
                setOtpCode('');
                toast({
                  tone: 'success',
                  title: '2FA challenge verified',
                  description: 'Elevated session active for 15 minutes.',
                });
              }}
            >
              Confirm code
            </Button>
          </>
        }
      >
        <DialogBody className="grid justify-items-center gap-12 py-8">
          <OtpInput
            aria-label="Backup verification code"
            length={6}
            separatorAfter={3}
            value={otpCode}
            onValueChange={setOtpCode}
          />
          <span className="text-caption text-text-tertiary">
            Enter your 6-digit authenticator code to elevate this session.
          </span>
        </DialogBody>
      </Dialog>
    </div>
  );
}
