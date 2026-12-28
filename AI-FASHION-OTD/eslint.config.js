import js from "@eslint/js";

export default [
    js.configs.recommended,
    {
        ignores: ["dist/**", "node_modules/**", "ai-service/**"],
    },
    {
        files: ["src/**/*.ts", "tests/**/*.ts"],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "commonjs",
        },
        rules: {
            "no-unused-vars": "off",
            "no-undef": "off",
        },
    },
];
