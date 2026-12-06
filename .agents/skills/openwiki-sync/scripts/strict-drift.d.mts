export interface ModifiedOrRemovedSource {
  path: string;
  impactedPages: string[];
}

export interface SourceDriftReport {
  manifestHasFileHashes: boolean;
  sourceFingerprintChanged: boolean;
  addedSourceFiles: string[];
  modifiedSourceFiles: ModifiedOrRemovedSource[];
  removedSourceFiles: ModifiedOrRemovedSource[];
  uncoveredCodeAndTestFiles: string[];
}

export function analyzeSourceDrift(input: {
  files: string[];
  fileHashes: Map<string, string>;
  fileSizes: Map<string, number>;
  prevSourceFiles: Record<string, string> | null | undefined;
  manifestFingerprint: string | null | undefined;
  currentFingerprint: string;
  citedFilesToPages: Map<string, Set<string>>;
}): SourceDriftReport;

export function evaluateStrictDriftErrors(drift: SourceDriftReport): string[];
