export function publicArticleSql(alias: string): string {
  return `(${alias}.status = 'published' OR (${alias}.status = 'scheduled' AND ${alias}.publish_at <= :publicationNow))`;
}
