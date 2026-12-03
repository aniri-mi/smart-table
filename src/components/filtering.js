export function initFiltering(elements) {
  const updateIndexes = (elements, indexes) => {
    Object.keys(indexes).forEach((elementName) => {
      const el = elements[elementName];
      if (!el) return;

      // Сохраняем "пустую" опцию (плейсхолдер "—"), чтобы updateIndexes была идемпотентной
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

  // FIX: вынесена очистка DOM-полей, чтобы использовать и для clear, и для reset
  const clearFields = () => {
    Object.keys(elements).forEach((key) => {
      const el = elements[key];
      if (el && ["INPUT", "SELECT"].includes(el.tagName)) {
        el.value = "";
      }
    });
  };

  const applyFiltering = (query, state, action) => {
    // FIX: обрабатываем и clear (кнопка у поля), и reset (кнопка "Reset all filters")
    if (action && action.name === "reset") {
      clearFields();
    }

    if (action && action.name === "clear") {
      const field = action.parentElement.querySelector("input, select");
      if (field) {
        field.value = "";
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
