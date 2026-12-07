export declare const meta: {
  readonly name: string;
  readonly version: string;
  readonly prefix: string;
};
export declare const categoryHues: readonly string[];
export declare const spaceCanonical: readonly number[];
export declare const space: Readonly<Record<string, number>>;
export declare const spaceSemantic: Readonly<Record<string, number>>;
export declare const radius: Readonly<Record<string, number>>;
export declare const pageWidth: Readonly<Record<string, string>>;
export declare const measure: Readonly<Record<string, string>>;
export declare const size: {
  readonly control: Readonly<Record<string, number>>;
  readonly row: Readonly<Record<string, number>>;
};
export declare const type: Readonly<
  Record<string, readonly [string, number, number, number, number]>
>;
