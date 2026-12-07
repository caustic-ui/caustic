export declare function runTokenBuild(options?: { checkOnly?: boolean; verbose?: boolean }): {
  readonly ok: boolean;
  readonly stale: readonly string[];
  readonly written: number;
};
