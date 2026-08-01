import { PrismaClient } from "@prisma/client";
import { hashSenha } from "../src/modules/auth/auth.service.js";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_USUARIO_EMAIL ?? "secretaria@escola.local";
  const senha = process.env.SEED_USUARIO_SENHA ?? "trocar-esta-senha";

  const senhaHash = await hashSenha(senha);

  await prisma.usuario.upsert({
    where: { email },
    update: {},
    create: { email, senhaHash },
  });

  // eslint-disable-next-line no-console
  console.log(`Usuário seed pronto: ${email}`);
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
