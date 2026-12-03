import { sortMap } from "../lib/sort.js";

export function initSorting(columns) {
  // FIX: храним состояние сортировки в замыкании, а не в dataset DOM-кнопок.
  // Так логика не зависит от побочных эффектов мутации DOM-атрибутов.
  let activeField = null;
  let activeDirection = "none";

  return (query, state, action) => {
    if (action && action.name === "sort") {
      const field = action.dataset.field;
      const direction = sortMap[action.dataset.value];

      if (field === activeField && direction === activeDirection) {
        // повторный клик по той же колонке с тем же направлением —
        // сохраняем поведение sortMap (циклический переход)
      }

      activeField = field;
      activeDirection = direction;

      // сбрасываем визуальное состояние у остальных колонок
      columns.forEach((column) => {
        if (column.dataset.field !== field) {
          column.dataset.value = "none";
        }
      });
      // синхронизируем dataset текущей кнопки с актуальным направлением
      action.dataset.value = direction;
    } else {
      // восстановление состояния из DOM (например, после reset или первого рендера)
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
