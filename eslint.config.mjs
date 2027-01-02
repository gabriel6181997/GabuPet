import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import expoConfig from "eslint-config-expo/flat.js";
import prettier from "eslint-config-prettier/flat";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import tailwindcss from "eslint-plugin-tailwindcss";
import { configs as tseslintConfigs } from "typescript-eslint";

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

  js.configs.recommended,
  ...tseslintConfigs.recommended,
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
      tailwindcss,
    },
    settings: {
      tailwindcss: {
        cssConfigPath: "./src/global.css",
        // Uniwind が React Native の部品に足す属性。.vscode/settings.json の tailwindCSS.classAttributes とそろえる
        attributes: [
          "className",
          "headerClassName",
          "contentContainerClassName",
          "columnWrapperClassName",
          "endFillColorClassName",
          "imageClassName",
          "tintColorClassName",
          "ios_backgroundColorClassName",
          "thumbColorClassName",
          "trackColorOnClassName",
          "trackColorOffClassName",
          "selectionColorClassName",
          "cursorColorClassName",
          "underlineColorAndroidClassName",
          "placeholderTextColorClassName",
          "selectionHandleColorClassName",
          "colorsClassName",
          "progressBackgroundColorClassName",
          "titleColorClassName",
          "underlayColorClassName",
          "colorClassName",
          "drawerBackgroundColorClassName",
          "statusBarBackgroundColorClassName",
          "backdropColorClassName",
          "backgroundColorClassName",
          "ListFooterComponentClassName",
          "ListHeaderComponentClassName",
        ],
        functions: ["clsx", "cn", "tv", "twMerge", "useResolveClassNames"],
      },
    },
    rules: {
      "no-console": ["error", { allow: ["warn", "info", "error"] }],
      "no-restricted-syntax": [
        "error",
        { selector: "TSEnumDeclaration", message: "Don't declare enums" },
        {
          // Web版（Chrome）では動くので、実機で開くまで気づけない
          selector: "MemberExpression[property.name=/^(toSorted|toReversed|toSpliced|findLast|findLastIndex)$/]",
          message: "iPhone・AndroidのHermesで動かないことがある。[...array].sort() などを使う",
        },
      ],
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
      "tailwindcss/classnames-order": "warn",
      "tailwindcss/no-custom-classname": "warn",
      "tailwindcss/no-contradicting-classname": "error",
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

  // データベースの項目名は、単語を _ でつなぐ。Supabase とやり取りするファイル（〜-api.ts）と、そのテストの中だけで使う
  {
    files: ["src/**/*-api.ts", "test/**/*-api.test.ts"],
    rules: {
      "@typescript-eslint/naming-convention": [
        "error",
        { selector: ["typeAlias", "typeParameter"], format: ["PascalCase"] },
        { selector: ["property", "parameterProperty", "method"], format: ["camelCase", "snake_case"] },
        {
          selector: "variable",
          types: ["boolean"],
          format: ["PascalCase"],
          prefix: ["is", "has", "should"],
        },
      ],
    },
  },

  // Edge Functions は Deno で動くので、アプリの tsconfig には入れない。型は deno check で確かめる
  {
    files: ["supabase/functions/**/*.ts"],
    languageOptions: { parserOptions: { projectService: false } },
    rules: {
      "import/no-default-export": "off",
      // Deno の import（npm: や .ts）は、ここでは探せない
      "import/no-unresolved": "off",
      // 型の情報が要る決まり（真偽値の名前）を除く
      "@typescript-eslint/naming-convention": [
        "error",
        { selector: ["typeAlias", "typeParameter"], format: ["PascalCase"] },
        { selector: ["property", "parameterProperty", "method"], format: ["camelCase", "snake_case"] },
      ],
    },
  },

  // metro.config.js は CommonJS で書くため require を許可する
  {
    files: ["*.config.js"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },

  prettier,
]);
