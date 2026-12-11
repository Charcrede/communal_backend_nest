"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.publicArticleSql = publicArticleSql;
function publicArticleSql(alias) {
    return `(${alias}.status = 'published' OR (${alias}.status = 'scheduled' AND ${alias}.publish_at <= :publicationNow))`;
}
//# sourceMappingURL=publication.js.map