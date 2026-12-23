const toModuleKey = (className) =>
  className.replace(/-+([a-z])/g, (_, letter) => letter.toUpperCase());

export const cx = (styles, ...values) =>
  values
    .flatMap((value) => (typeof value === "string" ? value.trim().split(/\s+/) : []))
    .filter(Boolean)
    .map((className) => styles[className] || styles[toModuleKey(className)] || className)
    .join(" ");
