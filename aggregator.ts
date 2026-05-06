export interface BundleSpec {
  name: string;
  includePaths: string[];
  excludePaths?: string[];
  /** ファイル名の前方一致フィルタ（月別分割用: "2026-04" など） */
  filePrefix?: string;
}

export function getDefaultBundles(wikiRoot: string): BundleSpec[] {
  return [
    {
      name: "wiki-concepts",
      includePaths: [`${wikiRoot}/concepts`],
    },
    {
      name: "wiki-entities",
      includePaths: [`${wikiRoot}/entities`],
    },
    {
      name: "wiki-guides-main",
      includePaths: [`${wikiRoot}/guides`],
      excludePaths: [`${wikiRoot}/guides/tools`],
    },
    {
      name: "wiki-guides-tools-ecc",
      includePaths: [`${wikiRoot}/guides/tools/ecc`],
    },
    {
      name: "wiki-guides-tools-other",
      includePaths: [`${wikiRoot}/guides/tools`],
      excludePaths: [`${wikiRoot}/guides/tools/ecc`],
    },
    {
      name: "wiki-sources-main",
      includePaths: [`${wikiRoot}/sources`],
      excludePaths: [`${wikiRoot}/sources/hn`],
    },
    {
      name: "wiki-sources-hn",
      includePaths: [`${wikiRoot}/sources/hn`],
    },
    {
      name: "wiki-laws",
      includePaths: [`${wikiRoot}/laws`],
    },
    {
      name: "wiki-research",
      includePaths: [
        `${wikiRoot}/research-skill-graph`,
        `${wikiRoot}/tools`,
      ],
    },
    {
      name: "wiki-projects-2026-04",
      includePaths: [`${wikiRoot}/projects`],
      excludePaths: [`${wikiRoot}/projects/outputs`],
      filePrefix: "2026-04",
    },
    {
      name: "wiki-projects-2026-05",
      includePaths: [`${wikiRoot}/projects`],
      excludePaths: [`${wikiRoot}/projects/outputs`],
      filePrefix: "2026-05",
    },
    {
      name: "wiki-projects-outputs",
      includePaths: [`${wikiRoot}/projects/outputs`],
    },
  ];
}
