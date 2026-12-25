const sql = require('mssql');

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 200;

function applyPagination(request, baseQuery, req, defaultOrderBy = 'WcCode DESC') {
  const rawPage = req.body?.page ?? req.query?.page;
  const rawLimit = req.body?.limit ?? req.query?.limit;

  if (rawPage === undefined && rawLimit === undefined) {
    return { query: baseQuery, isPaginated: false };
  }

  const page = Math.max(1, parseInt(rawPage, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(rawLimit, 10) || DEFAULT_LIMIT));
  const offset = (page - 1) * limit;

  request.input('offset', sql.Int, offset);
  request.input('limit', sql.Int, limit);

  let query = baseQuery.replace(/;\s*$/, '').replace(/^\s*SELECT\s+/i, 'SELECT COUNT(*) OVER() AS __totalCount, ');
  if (!/\bORDER\s+BY\b/i.test(query)) {
    query += ` ORDER BY ${defaultOrderBy}`;
  }
  query += ' OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY';

  return { query, isPaginated: true, page, limit };
}

function extractPagination(recordset = [], meta = {}) {
  if (!meta.isPaginated) {
    return { rows: recordset, pagination: undefined };
  }

  const totalCount = recordset.length > 0 ? Number(recordset[0].__totalCount || 0) : 0;
  const rows = recordset.map(({ __totalCount, ...rest }) => rest);
  const totalPages = Math.max(1, Math.ceil(totalCount / meta.limit));

  return {
    rows,
    pagination: {
      page: meta.page,
      limit: meta.limit,
      totalCount,
      totalPages,
      hasMore: meta.page < totalPages,
    },
  };
}

module.exports = { applyPagination, extractPagination, DEFAULT_LIMIT, MAX_LIMIT };
