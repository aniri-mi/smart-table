import { sortMap } from "../lib/sort.js";

export function initSorting(columns) {
  let activeField = null;
  let activeDirection = "none";

  return (query, state, action) => {
    if (action && action.name === "sort") {
      const field = action.dataset.field;
      const direction = sortMap[action.dataset.value];

      // FIX: убран пустой if. Сбрасываем визуальное состояние остальных колонок,
      // чтобы цикл none -> up -> down -> none оставался корректным при смене колонки.
      columns.forEach((column) => {
        if (column.dataset.field !== field) {
          column.dataset.value = "none";
        }
      });
      action.dataset.value = direction;

      // FIX: если направление стало "none" — сбрасываем активную сортировку целиком,
      // чтобы query не содержал устаревший sort при переключении на другую колонку.
      if (direction === "none") {
        activeField = null;
        activeDirection = "none";
      } else {
        activeField = field;
        activeDirection = direction;
      }
    } else {
      // Восстановление состояния из DOM (reset / первый рендер)
      columns.forEach((column) => {
        if (column.dataset.value !== "none") {
          activeField = column.dataset.field;
          activeDirection = column.dataset.value;
        }
      });
    }

    const sort =
      activeField && activeDirection && activeDirection !== "none"
        ? `${activeField}:${activeDirection}`
        : null;

    return sort ? Object.assign({}, query, { sort }) : query;
  };
}
