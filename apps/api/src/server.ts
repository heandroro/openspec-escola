import { createApp } from "./app.js";
import { buildPrismaServices, PrismaClient } from "./container.js";

const prisma = new PrismaClient();
const app = createApp(buildPrismaServices(prisma));

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`API escutando na porta ${port}`);
});

process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
