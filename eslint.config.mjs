import { defineConfig, globalIgnores } from "eslint/config";
import expoConfig from "eslint-config-expo/flat.js";
import prettier from "eslint-config-prettier/flat";
import simpleImportSort from "eslint-plugin-simple-import-sort";

export default defineConfig([
  globalIgnores([
    ".expo/**",
    "dist/**",
    "node_modules/**",
    "ios/**",
    "android/**",
    "src/uniwind-types.d.ts",
    "expo-env.d.ts",
  ]),

  expoConfig,

  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      "simple-import-sort": simpleImportSort,
    },
    rules: {
      "no-console": ["error", { allow: ["warn", "info", "error"] }],
      "no-restricted-syntax": ["error", { selector: "TSEnumDeclaration", message: "Don't declare enums" }],
      "prefer-arrow-callback": "error",
      "prefer-const": "error",
      "func-style": ["error", "expression"],
      "arrow-body-style": ["error", "always"],
      "no-restricted-imports": ["error", { paths: [{ name: "react", importNames: ["default"] }] }],
      "react/prop-types": "off",
      "react/react-in-jsx-scope": "off",
      "react/display-name": "error",
      "react/jsx-handler-names": [
        "error",
        {
          eventHandlerPrefix: "handle",
          eventHandlerPropPrefix: "on",
          checkLocalVariables: true,
          checkInlineFunction: true,
        },
      ],
      "react/destructuring-assignment": ["error", "never"],
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "import/newline-after-import": "error",
      "import/no-default-export": "error",
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-require-imports": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "@typescript-eslint/consistent-type-imports": ["warn", { prefer: "type-imports" }],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/naming-convention": [
        "error",
        { selector: ["typeAlias", "typeParameter"], format: ["PascalCase"] },
        {
          selector: ["property", "parameterProperty", "method"],
          format: ["camelCase"],
        },
        // "Content-Type" のような引用符が必要なキーは対象外にする
        { selector: "objectLiteralProperty", modifiers: ["requiresQuotes"], format: null },
        {
          selector: "variable",
          types: ["boolean"],
          format: ["PascalCase"],
          prefix: ["is", "has", "should"],
        },
      ],
    },
  },

  // Expo Router の画面（src/app）と設定ファイルは default export が必要
  {
    files: ["src/app/**/*.{ts,tsx}", "*.config.{js,mjs,ts}"],
    rules: { "import/no-default-export": "off" },
  },

  prettier,
]);
