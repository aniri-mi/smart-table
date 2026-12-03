const BASE_URL = "https://webinars.webdev.education-services.ru/sp7-api";

const toIndex = (list) => {
  if (!list) return {};
  if (Array.isArray(list)) {
    return Object.fromEntries(
      list.map((v) => [v.id, `${v.first_name} ${v.last_name}`]),
    );
  }
  return list;
};

export function initData() {
  let sellers;
  let customers;
  let lastResult;
  let lastQuery;

  // FIX: вынесли запрос индексов в отдельную функцию,
  // чтобы можно было гарантировать их загрузку внутри getRecords
  const loadIndexes = async () => {
    const [sellersList, customersList] = await Promise.all([
      fetch(`${BASE_URL}/sellers`).then((res) => res.json()),
      fetch(`${BASE_URL}/customers`).then((res) => res.json()),
    ]);
    sellers = toIndex(sellersList);
    customers = toIndex(customersList);
  };

  const mapRecords = (data) =>
    data.map((item) => ({
      id: item.receipt_id,
      date: item.date,
      seller: sellers?.[item.seller_id] ?? "",
      customer: customers?.[item.customer_id] ?? "",
      total: item.total_amount,
    }));

  const getIndexes = async (isUpdated = false) => {
    if (!sellers || !customers || isUpdated) {
      await loadIndexes();
    }
    return { sellers, customers };
  };

  const getRecords = async (query, isUpdated = false) => {
    // FIX: гарантируем загрузку индексов до маппинга записей.
    // Раньше при вызове getRecords без getIndexes поля seller/customer были пустыми.
    if (!sellers || !customers) {
      await loadIndexes();
    }

    const qs = new URLSearchParams(query);
    const nextQuery = qs.toString();

    if (lastQuery === nextQuery && !isUpdated) {
      return lastResult;
    }

    const response = await fetch(`${BASE_URL}/records?${nextQuery}`);
    const records = await response.json();

    lastQuery = nextQuery;
    lastResult = {
      total: Number(records.total ?? 0),
      items: mapRecords(records.items ?? []),
    };

    return lastResult;
  };

  return {
    getIndexes,
    getRecords,
  };
}
