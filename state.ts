export interface ExportState {
  lastFullExportAt: string | null;
  lastDiffExportAt: string | null;
  bundleFileMtimes: Record<string, Record<string, number>>;
}

export const DEFAULT_STATE: ExportState = {
  lastFullExportAt: null,
  lastDiffExportAt: null,
  bundleFileMtimes: {},
};
