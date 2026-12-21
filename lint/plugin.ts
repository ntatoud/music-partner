import { definePlugin, defineRule } from "vite-plus/lint/plugins";

const noLet = defineRule({
  create: (context) => ({
    VariableDeclaration: (node) => {
      if (node.kind === "let") {
        context.report({
          message:
            "Use const: compute the value in one expression, or return the next state from a pure function. Only src/audio/realtime may use let.",
          node,
        });
      }
    },
  }),
});

export default definePlugin({
  meta: { name: "local" },
  rules: { "no-let": noLet },
});
