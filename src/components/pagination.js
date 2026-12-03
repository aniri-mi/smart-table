import { getPages } from "../lib/utils.js";

export const initPagination = (pagination, createPage) => {
  const { pages, fromRow, toRow, totalRows } = pagination.elements;
  const pageTemplate = pages.firstElementChild.cloneNode(true);
  pages.firstElementChild.remove();

  // FIX: явно undefined до первого updatePagination — обрабатываем через fallback
  let pageCount;

  const applyPagination = (query, state, action) => {
    const limit = state.rowsPerPage || 10;
    let page = state.page || 1;

    if (action) {
      switch (action.name) {
        case "prev":
          page = Math.max(1, page - 1);
          break;
        case "next":
          page = Math.min(pageCount || 1, page + 1);
          break;
        case "first":
        case "reset":
          page = 1;
          break;
        case "last":
          page = pageCount || 1;
          break;
      }
    }

    page = Math.min(Math.max(1, page), pageCount || 1);

    return Object.assign({}, query, { limit, page });
  };

  const updatePagination = (total, { page = 1, limit = 10 } = {}) => {
    pageCount = Math.max(1, Math.ceil(total / limit));
    const currentPage = Math.min(Math.max(1, page), pageCount);

    const visiblePages = getPages(currentPage, pageCount, 5);
    pages.replaceChildren(
      ...visiblePages.map((pageNumber) => {
        const el = pageTemplate.cloneNode(true);
        return createPage(el, pageNumber, pageNumber === currentPage);
      }),
    );

    fromRow.textContent = total ? (currentPage - 1) * limit + 1 : 0;
    toRow.textContent = Math.min(currentPage * limit, total);
    totalRows.textContent = total;
  };

  return {
    updatePagination,
    applyPagination,
  };
};
