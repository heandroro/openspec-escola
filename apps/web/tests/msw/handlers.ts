// Sem handlers padrão — cada teste registra o que precisa via server.use(...).
// onUnhandledRequest: "error" (setup.ts) garante que uma chamada não mockada falha o teste.
export const handlers = [];
