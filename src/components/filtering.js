export function initFiltering(elements) {
  const updateIndexes = (elements, indexes) => {
    Object.keys(indexes).forEach((elementName) => {
      const el = elements[elementName];
      if (!el) return;

      // FIX: сохраняем "пустую" опцию (первую), чтобы не терять плейсхолдер "—",
      // и заменяем остальные опции — так updateIndexes идемпотентна.
      const emptyOption = el.querySelector('option[value=""]');
      const nextOptions = Object.values(indexes[elementName]).map((name) => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        return option;
      });

      el.replaceChildren(...(emptyOption ? [emptyOption] : []), ...nextOptions);
    });
  };

  const applyFiltering = (query, state, action) => {
    // FIX: очистка поля — сбрасываем DOM-значение у input/select
    if (action && action.name === "clear") {
      const field = action.parentElement.querySelector("input, select");
      if (field) {
        field.value = "";
        // state здесь больше не мутируем: filter собирается из DOM,
        // а collectState() прочитает актуальное значение при следующем render.
      }
    }

    const filter = {};
    Object.keys(elements).forEach((key) => {
      const el = elements[key];
      if (el && ["INPUT", "SELECT"].includes(el.tagName) && el.value) {
        filter[`filter[${el.name}]`] = el.value;
      }
    });

    return Object.keys(filter).length
      ? Object.assign({}, query, filter)
      : query;
  };

  return {
    updateIndexes,
    applyFiltering,
  };
}
