import next from "eslint-config-next/core-web-vitals";
export default [
  ...next,
  { ignores: ["out/**", ".next/**"] },
  {
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/purity": "off",
      "@next/next/no-img-element": "off",
    },
  },
];
