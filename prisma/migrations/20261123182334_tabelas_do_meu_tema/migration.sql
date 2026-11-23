/*
  Warnings:

  - You are about to drop the `categorias` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `chamados` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "chamados" DROP CONSTRAINT "chamados_categoriaId_fkey";

-- DropTable
DROP TABLE "categorias";

-- DropTable
DROP TABLE "chamados";

-- CreateTable
CREATE TABLE "modalidades" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "modalidades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "turmas" (
    "id" SERIAL NOT NULL,
    "diaSemana" TEXT NOT NULL,
    "horario" TEXT NOT NULL,
    "instrutor" TEXT NOT NULL,
    "vagas" INTEGER NOT NULL DEFAULT 10,
    "status" TEXT NOT NULL DEFAULT 'ativa',
    "modalidadeId" INTEGER,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "turmas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "modalidades_nome_key" ON "modalidades"("nome");

-- AddForeignKey
ALTER TABLE "turmas" ADD CONSTRAINT "turmas_modalidadeId_fkey" FOREIGN KEY ("modalidadeId") REFERENCES "modalidades"("id") ON DELETE SET NULL ON UPDATE CASCADE;
