const { z } = require("zod");
const { numericText } = require("./geo.schemas");

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
// Bounds how many documents a deep page can make the database skip.
const MAX_PAGE = 100;

const paginationQuery = {
  page: numericText.pipe(z.number().int().min(1).max(MAX_PAGE)).default(1),
  limit: numericText.pipe(z.number().int().min(1).max(MAX_LIMIT)).default(DEFAULT_LIMIT),
};

const toSkip = ({ page, limit }) => (page - 1) * limit;

// Expects one item more than `limit`, which reveals whether another page exists.
const toPage = (items, { page, limit }) => ({
  items: items.slice(0, limit),
  meta: { page, limit, hasMore: page < MAX_PAGE && items.length > limit },
});

module.exports = { DEFAULT_LIMIT, MAX_LIMIT, MAX_PAGE, paginationQuery, toPage, toSkip };
